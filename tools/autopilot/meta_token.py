"""Turn a short-lived Meta user token (from Graph API Explorer) into a Page token that does not expire,
and print the Page id and Instagram account id to put in env vars. The owner runs this once:

  D:\\QuantumReels\\venv\\Scripts\\python.exe tools\\autopilot\\meta_token.py

It asks for the short-lived token in the terminal (hidden), needs META_APP_ID and META_APP_SECRET set, and saves
FB_PAGE_ID, IG_USER_ID and META_PAGE_TOKEN with setx. Nothing is printed or written to the repo."""
import getpass
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import config, http, secret  # noqa: E402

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
    pages = get("me/accounts", access_token=long_user,
                fields="id,name,access_token,instagram_business_account{id,username}").get("data", [])
    if not pages:
        raise SystemExit("No Facebook Pages on this login. The Instagram account must be linked to a Page.")
    for i, p in enumerate(pages):
        ig = p.get("instagram_business_account") or {}
        print(f"  [{i}] Page '{p['name']}' ({p['id']})  Instagram: @{ig.get('username', '-')} ({ig.get('id', '-')})")
    pick = 0 if len(pages) == 1 else int(input("Which page number? "))
    p = pages[pick]
    ig = (p.get("instagram_business_account") or {}).get("id", "")
    import subprocess
    for name, value in (("FB_PAGE_ID", p["id"]), ("IG_USER_ID", ig), ("META_PAGE_TOKEN", p["access_token"])):
        subprocess.run(["setx", name, value], check=True, capture_output=True)
    print(f"\nSaved FB_PAGE_ID, IG_USER_ID and META_PAGE_TOKEN for Page '{p['name']}' (user environment).")
    print("The scheduled jobs pick them up on their next run. The token is never printed or written to the repo.")


if __name__ == "__main__":
    main()
