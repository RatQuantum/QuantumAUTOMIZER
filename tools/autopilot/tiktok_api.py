"""TikTok Content Posting API + Display API (video list for analytics).

Env: TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET. The user token (with refresh token) is written by tiktok_login.py to
D:\\QuantumReels\\.cache\\autopilot\\tiktok_token.json and refreshed here automatically."""
import math
import time
from pathlib import Path

from common import PRIVATE, ApiError, config, http, load_json, now, save_json, secret

API = "https://open.tiktokapis.com"
TOKEN_FILE = PRIVATE / "tiktok_token.json"
MIN_CHUNK, MAX_CHUNK = 5 * 1024 * 1024, 64 * 1024 * 1024


def chunk_plan(size, chunk=10 * 1024 * 1024):
    """TikTok's rules: one chunk if the file is under 64 MB, else 5-64 MB chunks with the last one taking the rest."""
    if size <= MAX_CHUNK:
        return size, 1
    count = math.floor(size / chunk)
    return chunk, count


class TikTok:
    def __init__(self, session=None):
        self.s = session
        self.key = secret("TIKTOK_CLIENT_KEY")
        self.secret = secret("TIKTOK_CLIENT_SECRET")
        self.tok = load_json(TOKEN_FILE, None)
        if not self.tok:
            raise ApiError("no TikTok login yet: run tools/autopilot/tiktok_login.py once (see SETUP.md)")

    # ---- auth ----
    def _access(self):
        if now().timestamp() > self.tok.get("expires_at", 0) - 300:
            r = http("POST", f"{API}/v2/oauth/token/", session=self.s, data={
                "client_key": self.key, "client_secret": self.secret,
                "grant_type": "refresh_token", "refresh_token": self.tok["refresh_token"]})
            body = r.json()
            if "access_token" not in body:
                raise ApiError(f"TikTok token refresh failed: {body.get('error_description') or body}"
                               " (run tiktok_login.py again)")
            self.tok = store_token(body)
        return self.tok["access_token"]

    def call(self, path, json=None, params=None):
        r = http("POST", f"{API}{path}", session=self.s, params=params, json=json or {}, headers={
            "Authorization": f"Bearer {self._access()}", "Content-Type": "application/json; charset=UTF-8"})
        try:
            body = r.json()
        except ValueError:
            raise ApiError(f"TikTok {path}: HTTP {r.status_code} {r.text[:200]}")
        err = body.get("error", {})
        if r.status_code >= 400 or (err.get("code") not in (None, "ok")):
            raise ApiError(f"TikTok {path}: {err.get('code')} {err.get('message')}")
        return body.get("data", {})

    # ---- posting ----
    def creator_info(self):
        return self.call("/v2/post/publish/creator_info/query/")

    def post_video(self, video, caption, mode="inbox", privacy="PUBLIC_TO_EVERYONE", wait_s=900):
        size = Path(video).stat().st_size
        chunk, count = chunk_plan(size)
        source = {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": chunk, "total_chunk_count": count}
        if mode == "direct":
            info = self.creator_info()
            allowed = info.get("privacy_level_options") or []
            if privacy not in allowed:
                raise ApiError(f"TikTok will not allow privacy {privacy} for this account/app; allowed: {allowed}")
            init = self.call("/v2/post/publish/video/init/", json={
                "post_info": {"title": caption[:2200], "privacy_level": privacy, "disable_comment": False,
                              "disable_duet": False, "disable_stitch": False, "video_cover_timestamp_ms": 1000},
                "source_info": source})
        else:
            init = self.call("/v2/post/publish/inbox/video/init/", json={"source_info": source})
        self._upload(init["upload_url"], video, size, chunk, count)
        pid = init["publish_id"]
        t0 = time.time()
        while True:
            st = self.call("/v2/post/publish/status/fetch/", json={"publish_id": pid})
            status = st.get("status")
            if status in ("PUBLISH_COMPLETE", "SEND_TO_USER_INBOX"):
                ids = st.get("publicaly_available_post_id") or st.get("publicly_available_post_id") or []
                return {"id": str(ids[0]) if ids else pid, "publish_id": pid, "status": status,
                        "permalink": None, "posted_at": None}
            if status == "FAILED":
                raise ApiError(f"TikTok publish failed: {st.get('fail_reason')}")
            if time.time() - t0 > wait_s:
                return {"id": pid, "publish_id": pid, "status": status or "PROCESSING", "permalink": None,
                        "posted_at": None}
            time.sleep(10)

    def _upload(self, url, video, size, chunk, count):
        with open(video, "rb") as f:
            for i in range(count):
                start = i * chunk
                end = size - 1 if i == count - 1 else start + chunk - 1
                f.seek(start)
                data = f.read(end - start + 1)
                r = http("PUT", url, session=self.s, timeout=1800, data=data, headers={
                    "Content-Type": "video/mp4", "Content-Length": str(len(data)),
                    "Content-Range": f"bytes {start}-{end}/{size}"})
                if r.status_code not in (200, 201, 206):
                    raise ApiError(f"TikTok chunk {i + 1}/{count} upload failed: HTTP {r.status_code} {r.text[:200]}")

    # ---- analytics ----
    def videos(self, max_pages=3):
        out, cursor = [], None
        fields = "id,title,video_description,create_time,duration,share_url,view_count,like_count,comment_count,share_count"
        for _ in range(max_pages):
            body = {"max_count": 20}
            if cursor:
                body["cursor"] = cursor
            data = self.call("/v2/video/list/", json=body, params={"fields": fields})
            out += data.get("videos", [])
            if not data.get("has_more"):
                break
            cursor = data.get("cursor")
        return out


def store_token(body):
    tok = {"access_token": body["access_token"], "refresh_token": body["refresh_token"],
           "open_id": body.get("open_id"), "scope": body.get("scope"),
           "expires_at": int(now().timestamp()) + int(body.get("expires_in", 86400)),
           "refresh_expires_at": int(now().timestamp()) + int(body.get("refresh_expires_in", 0))}
    save_json(TOKEN_FILE, tok)
    return tok


def tiktok_metrics(v):
    return {"views": v.get("view_count"), "reach": None, "likes": v.get("like_count"),
            "comments": v.get("comment_count"), "shares": v.get("share_count"), "saves": None,
            "follows": None, "avg_watch_s": None}


def mode_and_privacy():
    c = config()
    return c["tiktok_mode"], c["tiktok_privacy"]
