"""One-time TikTok login (the owner runs this; it opens TikTok in the browser and catches the reply on localhost).

  D:\\QuantumReels\\venv\\Scripts\\python.exe tools\\autopilot\\tiktok_login.py

Needs TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET, and http://localhost:8723/callback/ added as a redirect URI in the
TikTok developer app (Login Kit, Desktop). Saves the token to D:\\QuantumReels\\.cache\\autopilot\\tiktok_token.json."""
import hashlib
import http.server
import secrets
import sys
import urllib.parse
import webbrowser

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import brand, http as http_call, secret  # noqa: E402
from tiktok_api import API, store_token  # noqa: E402

PORT = 8723
REDIRECT = f"http://localhost:{PORT}/callback/"
SCOPES = "user.info.basic,video.upload,video.publish,video.list"


def main():
    if len(sys.argv) != 2:
        raise SystemExit("usage: tiktok_login.py <brand>  (temple, indane or clinic)")
    b = brand(sys.argv[1])["key"]
    key, sec = secret("TIKTOK_CLIENT_KEY"), secret("TIKTOK_CLIENT_SECRET")
    verifier = secrets.token_urlsafe(64)[:64]
    challenge = hashlib.sha256(verifier.encode()).hexdigest()   # TikTok desktop PKCE uses the hex digest
    state = secrets.token_urlsafe(16)
    url = "https://www.tiktok.com/v2/auth/authorize/?" + urllib.parse.urlencode({
        "client_key": key, "scope": SCOPES, "response_type": "code", "redirect_uri": REDIRECT, "state": state,
        "code_challenge": challenge, "code_challenge_method": "S256"})
    got = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got.update({k: v[0] for k, v in q.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write("TikTok login received. You can close this tab.".encode())

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(("127.0.0.1", PORT), Handler)
    print("Opening TikTok login in your browser. If it does not open, paste this link:\n" + url)
    webbrowser.open(url)
    while "code" not in got and "error" not in got:
        srv.handle_request()
    srv.server_close()
    if got.get("state") != state or "code" not in got:
        print("TikTok login failed:", got.get("error_description") or got.get("error") or "state mismatch")
        return 1
    r = http_call("POST", f"{API}/v2/oauth/token/", data={
        "client_key": key, "client_secret": sec, "code": got["code"], "grant_type": "authorization_code",
        "redirect_uri": REDIRECT, "code_verifier": verifier})
    body = r.json()
    if "access_token" not in body:
        print("TikTok token exchange failed:", body.get("error_description") or body)
        return 1
    tok = store_token(body, b)
    print(f"TikTok login saved for {b}. Scopes:", tok.get("scope"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
