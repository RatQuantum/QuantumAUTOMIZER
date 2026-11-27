"""One-time YouTube login per brand (the owner runs it; Google asks which channel to use):

  D:\\QuantumReels\\venv\\Scripts\\python.exe tools\\autopilot\\youtube_login.py temple   (or indane / clinic)

Needs D:\\QuantumReels\\.cache\\autopilot\\google_client.json (OAuth client, type Desktop app)."""
import base64
import hashlib
import http.server
import secrets
import sys
import urllib.parse
import webbrowser

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import brand, http as http_call  # noqa: E402
from youtube_api import SCOPES, TOKEN_URL, client, store_token  # noqa: E402

PORT = 8724
REDIRECT = f"http://127.0.0.1:{PORT}/"


def main():
    if len(sys.argv) != 2:
        raise SystemExit("usage: youtube_login.py <brand>  (temple, indane or clinic)")
    b = brand(sys.argv[1])
    cid, csec = client()
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    state = secrets.token_urlsafe(16)
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": cid, "redirect_uri": REDIRECT, "response_type": "code", "scope": SCOPES, "state": state,
        "access_type": "offline", "prompt": "consent select_account", "code_challenge": challenge,
        "code_challenge_method": "S256"})
    got = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            got.update({k: v[0] for k, v in urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(f"YouTube login received for {b['name']}. You can close this tab.".encode())

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Log in and pick the YouTube channel for {b['name']}. If the browser does not open:\n{url}")
    webbrowser.open(url)
    while "code" not in got and "error" not in got:
        srv.handle_request()
    srv.server_close()
    if got.get("state") != state or "code" not in got:
        print("YouTube login failed:", got.get("error") or "state mismatch")
        return 1
    body = http_call("POST", TOKEN_URL, data={
        "client_id": cid, "client_secret": csec, "code": got["code"], "grant_type": "authorization_code",
        "redirect_uri": REDIRECT, "code_verifier": verifier}).json()
    if "access_token" not in body:
        print("YouTube token exchange failed:", body.get("error_description") or body)
        return 1
    store_token(body, b["key"])
    print(f"YouTube connected for {b['name']}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
