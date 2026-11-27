"""Connect all brands to Meta in one go. The owner runs this once (and again only if a token is revoked):

  D:\\QuantumReels\\venv\\Scripts\\python.exe tools\\autopilot\\meta_token.py

It asks for a short-lived user token from Graph API Explorer (input hidden; needs META_APP_ID / META_APP_SECRET),
swaps it for Page tokens that do not expire, matches each Facebook Page's linked Instagram account to the brands in
content/autopilot/accounts.json, and saves FB_PAGE_ID_<BRAND>, IG_USER_ID_<BRAND> and META_PAGE_TOKEN_<BRAND> with
setx. Nothing is printed or written to the repo."""
import getpass
import subprocess
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import accounts, config, http, secret  # noqa: E402

GRAPH = "https://graph.facebook.com"


def get(path, **params):
    r = http("GET", f"{GRAPH}/{config()['graph_version']}/{path}", params=params)
    body = r.json()
    if "error" in body:
        raise SystemExit(f"Meta said: {body['error'].get('message')}")
    return body


def main():
    app_id, app_secret = secret("META_APP_ID"), secret("META_APP_SECRET")
    short = getpass.getpass("Paste the short-lived user token from Graph API Explorer (input hidden): ").strip()
    long_user = get("oauth/access_token", grant_type="fb_exchange_token", client_id=app_id,
                    client_secret=app_secret, fb_exchange_token=short)["access_token"]
    pages = get("me/accounts", access_token=long_user, limit="100",
                fields="id,name,access_token,instagram_business_account{id,username}").get("data", [])
    by_ig = {(p.get("instagram_business_account") or {}).get("username", "").lower(): p for p in pages}
    for key, b in accounts().items():
        p = by_ig.get(b["instagram"].lower())
        if not p:
            print(f"  {key}: @{b['instagram']} is not linked to any Facebook Page on this login, skipped")
            continue
        ig = p["instagram_business_account"]["id"]
        for name, value in ((f"FB_PAGE_ID_{key.upper()}", p["id"]), (f"IG_USER_ID_{key.upper()}", ig),
                            (f"META_PAGE_TOKEN_{key.upper()}", p["access_token"])):
            subprocess.run(["setx", name, value], check=True, capture_output=True)
        print(f"  {key}: connected @{b['instagram']} + Page '{p['name']}'")
    print("Done. The scheduled jobs pick the keys up on their next run.")


if __name__ == "__main__":
    main()
