"""Talk to the owner through their Telegram Saved Messages (same login as tools/send_telegram.py).

send(text, files)  -> list of message ids we sent
replies(after_id)  -> [(id, text)] of messages in Saved Messages newer than after_id, excluding the ones we sent"""
import asyncio
import os

from common import PRIVATE, load_json, save_json

SESSION_DIR = os.environ.get("TG_SESSION_DIR", r"D:\QuantumReels\.cache\telegram")
OURS = PRIVATE / "telegram_sent_ids.json"


class TelegramUnavailable(RuntimeError):
    pass


def _client():
    api_id, api_hash = os.environ.get("TG_API_ID"), os.environ.get("TG_API_HASH")
    session = os.path.join(SESSION_DIR, "owner")
    if not api_id or not api_hash or not os.path.exists(session + ".session"):
        raise TelegramUnavailable("Telegram is not set up (TG_API_ID/TG_API_HASH + send_telegram.py --login)")
    from telethon import TelegramClient
    return TelegramClient(session, int(api_id), api_hash)


def _remember(ids):
    known = load_json(OURS, [])
    save_json(OURS, (known + ids)[-500:])


def send(text, files=()):
    client = _client()

    async def go():
        await client.connect()
        if not await client.is_user_authorized():
            raise TelegramUnavailable("Telegram session expired: run send_telegram.py --login")
        ids = []
        for f in files:
            m = await client.send_file("me", str(f), caption=os.path.basename(str(f)), force_document=True)
            ids.append(m.id)
        for i in range(0, len(text), 4000):
            m = await client.send_message("me", text[i:i + 4000])
            ids.append(m.id)
        await client.disconnect()
        return ids

    ids = asyncio.run(go())
    _remember(ids)
    return ids


def replies(after_id):
    client = _client()
    ours = set(load_json(OURS, []))

    async def go():
        await client.connect()
        if not await client.is_user_authorized():
            raise TelegramUnavailable("Telegram session expired: run send_telegram.py --login")
        out = []
        async for m in client.iter_messages("me", min_id=int(after_id or 0), limit=100):
            if m.id not in ours and m.message:
                out.append((m.id, m.message))
        await client.disconnect()
        return sorted(out)

    return asyncio.run(go())
