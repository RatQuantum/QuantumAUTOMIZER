"""Telegram through the owner's own login (same session as tools/send_telegram.py).

Each brand has a private channel (ids in D:\\QuantumReels\\.cache\\autopilot\\telegram_channels.json):
  new_videos(brand, after_id)            -> [{id, text, file_name, size}] video posts newer than after_id
  download(brand, msg_id, dest)          -> path of the downloaded video
  messages(brand, after_id)              -> [(id, text, reply_to_id)] text messages newer than after_id
  send(brand, text, files=(), reply_to)  -> [message ids]; brand=None sends to Saved Messages
Every message we send is remembered so the system never reads its own messages as commands."""
import asyncio
import os

from common import PRIVATE, load_json, save_json

SESSION_DIR = os.environ.get("TG_SESSION_DIR", r"D:\QuantumReels\.cache\telegram")
CHANNELS = PRIVATE / "telegram_channels.json"
OURS = PRIVATE / "telegram_sent_ids.json"


class TelegramUnavailable(RuntimeError):
    pass


def _client():
    from common import secret
    api_id, api_hash = secret("TG_API_ID", False), secret("TG_API_HASH", False)
    session = os.path.join(SESSION_DIR, "owner")
    if not api_id or not api_hash or not os.path.exists(session + ".session"):
        raise TelegramUnavailable("Telegram is not set up (TG_API_ID/TG_API_HASH + send_telegram.py --login)")
    from telethon import TelegramClient
    return TelegramClient(session, int(api_id), api_hash, proxy=tg_proxy())


def tg_proxy():
    """This network blocks Telegram's servers, so go through Cloudflare WARP's local SOCKS proxy
    when it is listening. TG_PROXY overrides it (e.g. socks5://127.0.0.1:40000, or 'off')."""
    import socket
    p = os.environ.get("TG_PROXY", "socks5://127.0.0.1:40000")
    if p.lower() in ("", "off", "none"):
        return None
    scheme, rest = p.split("://", 1)
    host, port = rest.rsplit(":", 1)
    try:
        socket.create_connection((host, int(port)), timeout=1).close()
    except OSError:
        return None
    return (scheme, host, int(port))


def channel_id(brand):
    ch = load_json(CHANNELS, {}).get(brand)
    if not ch:
        raise TelegramUnavailable(f"no Telegram channel for {brand} in {CHANNELS}")
    return ch["id"]


def _run(fn):
    client = _client()

    async def go():
        await client.connect()
        try:
            if not await client.is_user_authorized():
                raise TelegramUnavailable("Telegram session expired: run send_telegram.py --login")
            return await fn(client)
        finally:
            await client.disconnect()

    return asyncio.run(go())


def _ours():
    return set(load_json(OURS, []))


def _remember(brand, ids):
    known = load_json(OURS, [])
    save_json(OURS, (known + [f"{brand or 'me'}:{i}" for i in ids])[-2000:])


def _is_video(m):
    if m.video:
        return True
    doc = m.document
    return bool(doc and (doc.mime_type or "").startswith("video/"))


def _file_name(m):
    for a in getattr(m.document, "attributes", []) or []:
        if getattr(a, "file_name", None):
            return a.file_name
    return f"{m.id}.mp4"


async def _entity(client, brand):
    if brand is None:
        return "me"
    return await client.get_entity(channel_id(brand))


def new_videos(brand, after_id=0):
    ours = _ours()

    async def fn(client):
        peer = await _entity(client, brand)
        out = []
        async for m in client.iter_messages(peer, min_id=int(after_id or 0), limit=200):
            if _is_video(m) and f"{brand}:{m.id}" not in ours:
                out.append({"id": m.id, "text": m.message or "", "file_name": _file_name(m),
                            "size": getattr(m.file, "size", None), "grouped_id": m.grouped_id})
        return sorted(out, key=lambda x: x["id"])

    return _run(fn)


def download(brand, msg_id, dest):
    async def fn(client):
        peer = await _entity(client, brand)
        m = await client.get_messages(peer, ids=int(msg_id))
        if not m:
            raise TelegramUnavailable(f"message {msg_id} is gone from the {brand} channel")
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        return await client.download_media(m, file=dest)

    return _run(fn)


def messages(brand, after_id=0):
    ours = _ours()

    async def fn(client):
        peer = await _entity(client, brand)
        out = []
        async for m in client.iter_messages(peer, min_id=int(after_id or 0), limit=200):
            if m.message and not _is_video(m) and f"{brand}:{m.id}" not in ours:
                out.append((m.id, m.message, m.reply_to_msg_id))
        return sorted(out)

    return _run(fn)


def send(brand, text, files=(), reply_to=None):
    async def fn(client):
        peer = await _entity(client, brand)
        ids = []
        for f in files:
            m = await client.send_file(peer, str(f), caption=os.path.basename(str(f)), force_document=False,
                                       supports_streaming=True, reply_to=reply_to)
            ids.append(m.id)
        for i in range(0, len(text), 4000):
            m = await client.send_message(peer, text[i:i + 4000], reply_to=reply_to, link_preview=False)
            ids.append(m.id)
        return ids

    ids = _run(fn)
    _remember(brand, ids)
    return ids
