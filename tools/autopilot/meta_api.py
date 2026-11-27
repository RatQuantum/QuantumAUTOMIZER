"""Instagram + Facebook Page through Meta's Graph API (one Page access token covers both).

Env, one set per brand (suffix = brand key, e.g. _TEMPLE): META_PAGE_TOKEN_<BRAND> (long-lived Page token),
IG_USER_ID_<BRAND> (the Instagram professional account id), FB_PAGE_ID_<BRAND>. meta_token.py sets them."""
import time
from pathlib import Path

from common import ApiError, MissingSecret, accounts, brand_secret, config, http, log

GRAPH = "https://graph.facebook.com"
RUPLOAD = "https://rupload.facebook.com"

# Reels insights we ask for, one by one (Meta rejects the whole call if one metric is not valid for a media type).
IG_METRICS = ["views", "reach", "likes", "comments", "shares", "saved", "total_interactions", "follows",
              "ig_reels_avg_watch_time", "ig_reels_video_view_total_time"]


class Meta:
    def __init__(self, brand="temple", session=None):
        self.brand = brand
        self.v = config()["graph_version"]
        self.token = brand_secret(brand, "META_PAGE_TOKEN")
        self.ig = brand_secret(brand, "IG_USER_ID", False)
        self.page = brand_secret(brand, "FB_PAGE_ID", False)
        self.s = session

    @classmethod
    def any_connected(cls, session=None):
        """Business Discovery works from any of our connected Instagram accounts."""
        for key in accounts():
            try:
                m = cls(key, session)
                if m.ig:
                    return m
            except MissingSecret:
                continue
        raise MissingSecret("META_PAGE_TOKEN_<BRAND> (no brand is connected to Meta yet)")

    # ---- low level ----
    def _url(self, path):
        return f"{GRAPH}/{self.v}/{path.lstrip('/')}"

    def call(self, method, path, **params):
        params["access_token"] = self.token
        kw = {"params": params} if method == "GET" else {"data": params}
        r = http(method, self._url(path), session=self.s, **kw)
        try:
            body = r.json()
        except ValueError:
            raise ApiError(f"{method} {path}: HTTP {r.status_code} {r.text[:200]}")
        if r.status_code >= 400 or "error" in body:
            e = body.get("error", {})
            raise ApiError(f"{method} {path}: {e.get('message', r.text[:200])} (code {e.get('code')})")
        return body

    def _rupload(self, url, path):
        size = Path(path).stat().st_size
        with open(path, "rb") as f:
            r = http("POST", url, session=self.s, timeout=1800, data=f.read(), headers={
                "Authorization": f"OAuth {self.token}", "offset": "0", "file_size": str(size)})
        if r.status_code >= 400:
            raise ApiError(f"upload failed: HTTP {r.status_code} {r.text[:300]}")
        return r.json() if r.text else {}

    def need_ig(self):
        if not self.ig:
            raise ApiError(f"IG_USER_ID_{self.brand.upper()} is not set (run meta_token.py {self.brand})")
        return self.ig

    def need_page(self):
        if not self.page:
            raise ApiError(f"FB_PAGE_ID_{self.brand.upper()} is not set (run meta_token.py {self.brand})")
        return self.page

    # ---- Instagram ----
    def ig_post_reel(self, video, caption, thumb_offset_ms=None, wait_s=900):
        ig = self.need_ig()
        params = dict(media_type="REELS", upload_type="resumable", caption=caption, share_to_feed="true")
        if thumb_offset_ms is not None:
            params["thumb_offset"] = str(int(thumb_offset_ms))
        c = self.call("POST", f"{ig}/media", **params)
        cid = c["id"]
        uri = c.get("uri") or f"{RUPLOAD}/ig-api-upload/{self.v}/{cid}"
        self._rupload(uri, video)
        t0 = time.time()
        while True:
            st = self.call("GET", cid, fields="status_code,status")
            code = st.get("status_code")
            if code == "FINISHED":
                break
            if code in ("ERROR", "EXPIRED"):
                raise ApiError(f"Instagram could not process the video: {st.get('status')}")
            if time.time() - t0 > wait_s:
                raise ApiError("Instagram is still processing after 15 min; container " + cid)
            time.sleep(10)
        pub = self.call("POST", f"{ig}/media_publish", creation_id=cid)
        mid = pub["id"]
        info = self.call("GET", mid, fields="permalink,timestamp")
        return {"id": mid, "permalink": info.get("permalink"), "posted_at": info.get("timestamp")}

    def ig_media(self, limit=50):
        ig = self.need_ig()
        body = self.call("GET", f"{ig}/media", limit=str(limit),
                         fields="id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count")
        return body.get("data", [])

    def ig_insights(self, media_id):
        out = {}
        for m in IG_METRICS:
            try:
                body = self.call("GET", f"{media_id}/insights", metric=m)
            except ApiError:
                continue   # metric not offered for this media / API version
            for item in body.get("data", []):
                vals = item.get("values") or [{}]
                v = item.get("total_value", {}).get("value", vals[0].get("value"))
                if isinstance(v, (int, float)):
                    out[item["name"]] = v
        return {
            "views": out.get("views"), "reach": out.get("reach"), "likes": out.get("likes"),
            "comments": out.get("comments"), "shares": out.get("shares"), "saves": out.get("saved"),
            "follows": out.get("follows"),
            "avg_watch_s": round(out["ig_reels_avg_watch_time"] / 1000, 1) if "ig_reels_avg_watch_time" in out else None,
        }

    def business_discovery(self, username, n=30):
        ig = self.need_ig()
        base = "id,caption,like_count,comments_count,media_type,media_product_type,permalink,timestamp"
        for fields in (base + ",view_count", base):   # view_count is not offered on every API version
            q = f"business_discovery.username({username}){{username,followers_count,media.limit({n}){{{fields}}}}}"
            try:
                body = self.call("GET", ig, fields=q)
                bd = body["business_discovery"]
                return {"username": bd.get("username", username), "followers": bd.get("followers_count"),
                        "media": bd.get("media", {}).get("data", [])}
            except ApiError as e:
                last = e
        raise last

    # ---- Facebook Page ----
    def fb_post_reel(self, video, caption, wait_s=900):
        page = self.need_page()
        start = self.call("POST", f"{page}/video_reels", upload_phase="start")
        vid = start["video_id"]
        self._rupload(start.get("upload_url") or f"{RUPLOAD}/video-upload/{self.v}/{vid}", video)
        self.call("POST", f"{page}/video_reels", upload_phase="finish", video_id=vid,
                  video_state="PUBLISHED", description=caption)
        t0 = time.time()
        while time.time() - t0 < wait_s:
            st = self.call("GET", vid, fields="status,permalink_url").get("status", {})
            vs = st.get("video_status")
            if vs == "error":
                raise ApiError(f"Facebook could not process the reel: {st}")
            if (st.get("publishing_phase") or {}).get("status") == "complete" or vs == "ready":
                break
            time.sleep(10)
        info = self.call("GET", vid, fields="permalink_url,created_time")
        link = info.get("permalink_url")
        if link and link.startswith("/"):
            link = "https://www.facebook.com" + link
        return {"id": vid, "permalink": link, "posted_at": info.get("created_time")}

    def fb_reels(self, limit=50):
        page = self.need_page()
        return self.call("GET", f"{page}/video_reels", limit=str(limit),
                         fields="id,description,created_time,permalink_url").get("data", [])

    def fb_insights(self, video_id):
        try:
            body = self.call("GET", f"{video_id}/video_insights")
        except ApiError as e:
            log(f"facebook insights {video_id}: {e}")
            return {}
        raw = {}
        for item in body.get("data", []):
            v = (item.get("values") or [{}])[0].get("value")
            raw[item.get("name")] = v
        actions = raw.get("post_video_social_actions") or {}
        if not isinstance(actions, dict):
            actions = {}
        reactions = raw.get("post_video_likes_by_reaction_type") or {}
        likes = sum(reactions.values()) if isinstance(reactions, dict) and reactions else None
        avg = raw.get("post_video_avg_time_watched")
        return {
            "views": raw.get("blue_reels_play_count") or raw.get("fb_reels_total_plays"),
            "reach": raw.get("post_impressions_unique"),
            "likes": likes,
            "comments": actions.get("COMMENT"),
            "shares": actions.get("SHARE"),
            "saves": None,
            "follows": raw.get("post_video_followers"),
            "avg_watch_s": round(avg / 1000, 1) if isinstance(avg, (int, float)) else None,
        }
