"""Send files to your own Telegram "Saved Messages" (up to 2 GB each), as your account, not a bot.

One-time setup (the owner does this; never paste the values in chat or commit them):
  1. my.telegram.org -> API development tools -> create an app -> copy api_id and api_hash.
  2. In PowerShell:  setx TG_API_ID 1234567   and   setx TG_API_HASH abcdef...   (then open a new terminal)
  3. First login, in a terminal (asks for your phone number and the code Telegram sends you):
       D:\\QuantumReels\\venv\\Scripts\\python.exe tools\\send_telegram.py --login
     The session is kept in D:\\QuantumReels\\.cache\\telegram\\ (outside the repo). Anyone with that file can use your
     account: never commit or share it. Log it out any time in Telegram: Settings > Devices.

Use:
  python tools/send_telegram.py <file> [<file> ...] [--caption "text"]
Exits 0 without sending if TG_API_ID / TG_API_HASH are not set or there is no session yet (so finish scripts never break)."""
import argparse, os, sys, asyncio

SESSION_DIR = os.environ.get("TG_SESSION_DIR", r"D:\QuantumReels\.cache\telegram")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="*")
    ap.add_argument("--caption", default="")
    ap.add_argument("--login", action="store_true", help="interactive first login")
    ap.add_argument("--text-file", help="also send this file's text as a plain message (the Instagram caption)")
    a = ap.parse_args()
    api_id, api_hash = os.environ.get("TG_API_ID"), os.environ.get("TG_API_HASH")
    if not api_id or not api_hash:
        print("send_telegram: TG_API_ID / TG_API_HASH not set, skipped"); return 0
    from telethon import TelegramClient
    os.makedirs(SESSION_DIR, exist_ok=True)
    session = os.path.join(SESSION_DIR, "owner")
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "autopilot"))
    from telegram_bridge import tg_proxy   # WARP SOCKS proxy: this network blocks Telegram
    client = TelegramClient(session, int(api_id), api_hash, proxy=tg_proxy())
    if a.login:
        client.start()   # prompts for phone, code and 2FA password in this terminal
        me = client.loop.run_until_complete(client.get_me())
        print("send_telegram: logged in as", me.first_name); client.disconnect(); return 0
    if not os.path.exists(session + ".session"):
        print("send_telegram: no session yet, run with --login first; skipped"); return 0

    async def go():
        await client.connect()
        if not await client.is_user_authorized():
            print("send_telegram: session expired, run --login again; skipped"); return
        for f in a.files:
            mb = os.path.getsize(f) / 1e6
            last = [0]
            def prog(done, total):
                p = int(done * 100 / total)
                if p >= last[0] + 20: last[0] = p; print(f"  {os.path.basename(f)} {p}%")
            # always as a file (document): Telegram does not recompress it, so the full quality reaches the phone
            await client.send_file("me", f, caption=a.caption or os.path.basename(f), progress_callback=prog, force_document=True)
            print(f"send_telegram: sent {f} ({mb:.1f} MB) to Saved Messages as a file")
        if a.text_file:   # the Instagram caption as a plain message, ready to copy and paste
            txt = open(a.text_file, encoding="utf-8").read().strip()
            for i in range(0, len(txt), 4000): await client.send_message("me", txt[i:i + 4000])
            print(f"send_telegram: sent the text of {a.text_file} as a message")
        await client.disconnect()
    asyncio.run(go()); return 0


if __name__ == "__main__":
    sys.exit(main())
