"""YouTube (Shorts) upload, our own channel stats, and public channel research through the YouTube Data API v3.

Setup (once): a Google Cloud project with "YouTube Data API v3" enabled, an OAuth client of type "Desktop app" saved
as D:\\QuantumReels\\.cache\\autopilot\\google_client.json, then `youtube_login.py <brand>` per brand (pick that brand's
channel on Google's screen). Research of other channels also works with just an API key in YOUTUBE_API_KEY."""
import json
import time
from pathlib import Path

from common import PRIVATE, ApiError, MissingSecret, accounts, http, load_json, now, save_json, secret

API = "https://www.googleapis.com/youtube/v3"
UPLOAD = "https://www.googleapis.com/upload/youtube/v3/videos"
TOKEN_URL = "https://oauth2.googleapis.com/token"
CLIENT_FILE = PRIVATE / "google_client.json"
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


def token_file(brand):
    return PRIVATE / f"youtube_{brand}.json"


def client():
    c = load_json(CLIENT_FILE, None)
    if not c:
        raise MissingSecret(f"Google OAuth client file {CLIENT_FILE}")
    c = c.get("installed") or c.get("web") or c
    return c["client_id"], c["client_secret"]


def store_token(body, brand, old=None):
    tok = dict(old or {})
    tok.update({"access_token": body["access_token"],
                "expires_at": int(now().timestamp()) + int(body.get("expires_in", 3600))})
    if body.get("refresh_token"):
        tok["refresh_token"] = body["refresh_token"]
    save_json(token_file(brand), tok)
    return tok


class YouTube:
    def __init__(self, brand="temple", session=None, api_key_only=False):
        self.brand, self.s = brand, session
        self.key = secret("YOUTUBE_API_KEY", required=False)
        self.tok = None if api_key_only else load_json(token_file(brand), None)
        if not self.tok and not (api_key_only and self.key):
            raise MissingSecret(f"YouTube login for {brand} (run youtube_login.py {brand})")

    @classmethod
    def for_research(cls, session=None):
        if secret("YOUTUBE_API_KEY", required=False):
            return cls(session=session, api_key_only=True)
        for key in accounts():
            if token_file(key).exists():
                return cls(key, session)
        raise MissingSecret("YOUTUBE_API_KEY or any brand's youtube_login.py")

    def _auth(self):
        if not self.tok:
            return {}
        if now().timestamp() > self.tok.get("expires_at", 0) - 120:
            cid, csec = client()
            r = http("POST", TOKEN_URL, session=self.s, data={
                "client_id": cid, "client_secret": csec, "grant_type": "refresh_token",
                "refresh_token": self.tok["refresh_token"]})
            body = r.json()
            if "access_token" not in body:
                raise ApiError(f"YouTube token refresh failed: {body.get('error_description') or body}"
                               f" (run youtube_login.py {self.brand})")
            self.tok = store_token(body, self.brand, self.tok)
        return {"Authorization": f"Bearer {self.tok['access_token']}"}

    def get(self, path, **params):
        headers = self._auth()
        if not headers:
            params["key"] = self.key
        r = http("GET", f"{API}/{path}", session=self.s, params=params, headers=headers)
        body = r.json()
        if r.status_code >= 400 or "error" in body:
            raise ApiError(f"YouTube {path}: {body.get('error', {}).get('message', r.text[:200])}")
        return body

    # ---- upload ----
    def upload_short(self, video, title, description, tags, category="22", wait_s=0):
        size = Path(video).stat().st_size
        meta = {"snippet": {"title": title[:100], "description": description[:5000], "tags": tags,
                            "categoryId": category, "defaultLanguage": None},
                "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": False}}
        meta["snippet"] = {k: v for k, v in meta["snippet"].items() if v}
        r = http("POST", UPLOAD, session=self.s, params={"uploadType": "resumable", "part": "snippet,status"},
                 data=json.dumps(meta), headers={**self._auth(), "Content-Type": "application/json; charset=UTF-8",
                                                 "X-Upload-Content-Length": str(size),
                                                 "X-Upload-Content-Type": "video/mp4"})
        loc = r.headers.get("Location") if hasattr(r, "headers") else None
        if r.status_code >= 400 or not loc:
            raise ApiError(f"YouTube upload start failed: HTTP {r.status_code} {r.text[:300]}")
        with open(video, "rb") as f:
            up = http("PUT", loc, session=self.s, timeout=3600, data=f.read(),
                      headers={**self._auth(), "Content-Type": "video/mp4"})
        if up.status_code not in (200, 201):
            raise ApiError(f"YouTube upload failed: HTTP {up.status_code} {up.text[:300]}")
        vid = up.json()["id"]
        return {"id": vid, "permalink": f"https://www.youtube.com/shorts/{vid}", "posted_at": None}

    # ---- our channel ----
    def my_videos(self, n=50):
        ch = self.get("channels", part="contentDetails", mine="true")["items"][0]
        return self.uploads(ch["contentDetails"]["relatedPlaylists"]["uploads"], n)

    def uploads(self, playlist, n=30):
        ids, page = [], None
        while len(ids) < n:
            params = {"part": "contentDetails", "playlistId": playlist, "maxResults": "50"}
            if page:
                params["pageToken"] = page
            body = self.get("playlistItems", **params)
            ids += [i["contentDetails"]["videoId"] for i in body.get("items", [])]
            page = body.get("nextPageToken")
            if not page:
                break
        ids = ids[:n]
        out = []
        for i in range(0, len(ids), 50):
            body = self.get("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))
            out += body.get("items", [])
        return out

    # ---- research ----
    def channel(self, handle_or_id):
        h = handle_or_id.strip()
        params = {"part": "snippet,statistics,contentDetails"}
        if h.startswith("UC") and len(h) == 24:
            params["id"] = h
        else:
            params["forHandle"] = "@" + h.lstrip("@")
        items = self.get("channels", **params).get("items", [])
        if not items:
            raise ApiError(f"no YouTube channel {h}")
        return items[0]

    def search_channels(self, query, n=10, region="IN"):
        body = self.get("search", part="snippet", q=query, type="channel", maxResults=str(n), regionCode=region)
        return [{"id": i["snippet"]["channelId"], "title": i["snippet"]["title"]} for i in body.get("items", [])]


def video_metrics(v):
    st = v.get("statistics", {})
    num = lambda k: int(st[k]) if k in st else None   # noqa: E731
    return {"views": num("viewCount"), "reach": None, "likes": num("likeCount"), "comments": num("commentCount"),
            "shares": None, "saves": None, "follows": None, "avg_watch_s": None}


def wait(seconds):
    time.sleep(seconds)
