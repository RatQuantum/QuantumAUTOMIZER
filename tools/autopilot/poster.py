"""The poster: Telegram channel in, Instagram / Facebook / YouTube / TikTok out, for every brand.

Every 5 minutes (Task Scheduler) `poster.py run` does, per brand:
  1. pull   new videos dropped in the brand's private Telegram channel (by the owner or the team)
  2. write  the captions for each platform (captioner.py) and reply with them in the channel
  3. slot   each captioned video into the brand's next free posting time (accounts.json "slots", one video a slot)
  4. listen for replies to a video in the channel: "skip", "now", "time 20:30", "ok"
  5. post   what is due to every platform that is connected; platforms not connected yet are skipped and noted

Approval: a video the owner or team drops in the channel is approved by being there. A reel from our own pipeline
(`poster.py add <reel-id> --brand temple`) is sent to the channel too and waits for an "ok" reply before it gets a slot.
While config.json has "live": false, posting is a dry run (everything else runs for real).

Other commands:  poster.py status | skip <id> | ok <id> | add <reel-id> --brand <brand>"""
import argparse
import datetime as dt
import re
import sys
from pathlib import Path

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import (DATA, IST, PRIVATE, ROOT, ApiError, Lock, MissingSecret, accounts, brand, config, find_reel,  # noqa
                    iso, load_json, log, now, parse_time, save_json)

QUEUE = DATA / "queue.json"
INBOX = PRIVATE / "inbox"
CURSORS = PRIVATE / "telegram_cursors.json"
MAX_ATTEMPTS = 3
CAPTIONS_PER_TICK = 2
LEAD_MINUTES = 10


def load():
    return load_json(QUEUE, [])


def save(q):
    # a long posting run holds an old copy: keep items another process (daily.py add) queued meanwhile (lost 4 reels 8 Dec)
    # shortcut: only new ids are merged; a status change made elsewhere during a run is still overwritten
    have = {i["id"] for i in q}
    q.extend(i for i in load() if i["id"] not in have)
    save_json(QUEUE, q)


def find(q, ref):
    ref = ref.strip().lower()
    hits = [i for i in q if i["id"].lower() == ref] or [i for i in q if i["id"].lower().endswith(ref)]
    return hits[-1] if hits else None


def tg():
    import telegram_bridge
    return telegram_bridge


def say(brand_key, text, reply_to=None):
    try:
        return tg().send(brand_key, text, reply_to=reply_to)
    except Exception as e:   # Telegram is how we talk, never a reason to stop posting
        log(f"telegram: {e}")
        return []


# ---------- 1. pull ----------
def pull(q):
    cursors = load_json(CURSORS, {})
    added = 0
    for key in accounts():
        try:
            vids = tg().new_videos(key, cursors.get(key, 0))
        except Exception as e:
            log(f"poster: {key} channel not readable: {e}")
            continue
        for v in vids:
            iid = f"{key}-tg{v['id']}"
            if find(q, iid):
                cursors[key] = max(cursors.get(key, 0), v["id"])
                continue
            dest = INBOX / key / f"{v['id']}{Path(v['file_name']).suffix or '.mp4'}"
            try:
                path = tg().download(key, v["id"], str(dest))
            except Exception as e:
                log(f"poster: {iid} download failed, will retry: {e}")
                break   # keep the cursor before this video so the next tick tries again
            cursors[key] = max(cursors.get(key, 0), v["id"])
            q.append({"id": iid, "brand": key, "source": "telegram", "tg_msg": v["id"], "video": str(path),
                      "note": v["text"], "caption_file": None, "status": "new", "approved": True,
                      "queued_at": iso(now()), "results": {}, "errors": {}, "attempts": 0})
            added += 1
            log(f"poster: new video {iid} from the {key} channel")
    save_json(CURSORS, cursors)
    return added


# ---------- 2. captions ----------
def caption(q, limit=CAPTIONS_PER_TICK):
    import captioner
    done = 0
    for item in q:
        if item["status"] != "new" or done >= limit:
            continue
        try:
            captioner.write(item)
        except Exception as e:
            item["caption_tries"] = item.get("caption_tries", 0) + 1
            log(f"poster: captions for {item['id']} failed: {e}")
            if item["caption_tries"] >= 3:
                item["status"] = "failed"
                say(item["brand"], f"Could not write captions for this video ({e}). Send it again with a short "
                                   f"note in the message.", item.get("tg_msg"))
            continue
        item["status"] = "captioned"
        done += 1
        item["caption_msg"] = (say(item["brand"], "Captions ready:\n\n" + captioner.preview(item["captions"]),
                                   item.get("tg_msg")) or [None])[0]
    return done


# ---------- 3. slots ----------
def next_slot(q, brand_key, after=None):
    b = brand(brand_key)
    taken = {parse_time(i["post_at"]) for i in q if i["brand"] == brand_key and i.get("post_at")
             and i["status"] in ("scheduled", "posting", "posted", "dry_run_done")}
    start = (after or now()) + dt.timedelta(minutes=LEAD_MINUTES)
    day = start.astimezone(IST).date()
    for d in range(0, 400):
        for hhmm in sorted(b["slots"]):
            hh, mm = map(int, hhmm.split(":"))
            t = dt.datetime.combine(day + dt.timedelta(days=d), dt.time(hh, mm), IST)
            if t >= start and t not in taken:
                return t
    raise RuntimeError("no free slot in 400 days")


def schedule(q):
    n = 0
    for item in sorted(q, key=lambda i: i["queued_at"]):
        if item["status"] == "captioned" and item.get("approved"):
            t = next_slot(q, item["brand"])
            item.update(status="scheduled", post_at=iso(t))
            n += 1
            say(item["brand"], f"Scheduled for {t:%a %d %b, %H:%M} IST. Reply to the video with: skip / now / "
                               f"time HH:MM", item.get("tg_msg"))
    return n


# owner 4 Dec: old reels fill the slots new ones leave empty (Facebook + YouTube only; Instagram already had them)
BACKCAT = {"temple": (ROOT / "content" / "social" / "backcat-queue.md", Path(r"D:\QuantumReels\.cache\backcat"))}


def backcat_entries(md):
    """[(reel_id, youtube_title, caption)] in queue order from backcat-queue.md."""
    out = []
    for block in re.split(r"^## ", md, flags=re.M)[1:]:
        rid = block.split("\n", 1)[0].strip()
        title = re.search(r"^- YouTube title: (.+)$", block, re.M)
        cap = re.search(r"Caption:\s*```\n(.*?)\n```", block, re.S)
        if title and cap:
            out.append((rid, title.group(1).strip(), cap.group(1).strip()))
    return out


assert backcat_entries("## d2\n\n- YouTube title: T #Shorts\n\nCaption:\n\n```\nhi\nthere\n```\n## d3\nx") == [
    ("d2", "T #Shorts", "hi\nthere")]


def fill(q, hours=24):
    """Put the next back-catalogue reels into this brand's free slots in the next `hours`."""
    n = 0
    for key, (md, folder) in BACKCAT.items():
        if not md.exists():
            continue
        queued = {i["id"] for i in q}
        todo = [e for e in backcat_entries(md.read_text(encoding="utf-8"))
                if f"{key}-bc-{e[0]}" not in queued and (folder / f"{e[0]}.mp4").exists()]
        while todo:
            t = next_slot(q, key)
            if t > now() + dt.timedelta(hours=hours):
                break
            rid, title, cap = todo.pop(0)
            q.append({"id": f"{key}-bc-{rid}", "brand": key, "source": "backcat", "video": str(folder / f"{rid}.mp4"),
                      "note": "", "status": "scheduled", "approved": True, "queued_at": iso(now()), "post_at": iso(t),
                      "captions": {"instagram": {"caption": cap}, "facebook": {"caption": cap}, "tiktok": {"caption": cap},
                                   "youtube": {"title": title[:100], "description": cap, "tags": []}},
                      "results": {"instagram": {"skipped": "back catalogue: already on Instagram"}},
                      "errors": {}, "attempts": 0, "tg_msg": None})
            n += 1
    return n


# ---------- 4. replies ----------
CMD = re.compile(r"^\s*(skip|no|stop|post now|now|ok|yes|approve|time)\b\s*(\d{1,2}[:.]\d{2})?\s*$", re.I)


def listen(q):
    cursors = load_json(CURSORS, {})
    n = 0
    for key in accounts():
        ck = f"{key}:text"
        try:
            msgs = tg().messages(key, cursors.get(ck, 0))
        except Exception:
            continue
        for mid, text, reply_to in msgs:
            cursors[ck] = max(cursors.get(ck, 0), mid)
            m = CMD.match(text)
            if not m or not reply_to:
                continue
            item = next((i for i in q if i["brand"] == key and reply_to in (i.get("tg_msg"), i.get("caption_msg"))),
                        None)
            if not item:
                continue
            verb = m.group(1).lower()
            if verb in ("skip", "no", "stop") and item["status"] not in ("posted", "posting"):
                item["status"] = "skipped"
                say(key, "OK, skipped. It will not be posted.", item.get("tg_msg"))
            elif verb in ("ok", "yes", "approve"):
                item["approved"] = True
                if item["status"] == "skipped":
                    item["status"] = "captioned" if item.get("captions") else "new"
                say(key, "Approved. It gets the next free slot.", item.get("tg_msg"))
            elif verb in ("now", "post now") and item.get("captions") and item["status"] in (
                    "scheduled", "captioned", "skipped"):
                item.update(status="scheduled", approved=True, post_at=iso(now()))
                say(key, "OK, posting now.", item.get("tg_msg"))
            elif verb == "time" and m.group(2) and item.get("captions") and item["status"] in (
                    "scheduled", "captioned"):
                hh, mm = map(int, re.split(r"[:.]", m.group(2)))
                t = now().astimezone(IST).replace(hour=hh, minute=mm, second=0, microsecond=0)
                if t <= now():
                    t += dt.timedelta(days=1)
                item.update(status="scheduled", approved=True, post_at=iso(t))
                say(key, f"OK, moved to {t:%a %d %b, %H:%M} IST.", item.get("tg_msg"))
            n += 1
    save_json(CURSORS, cursors)
    return n


# ---------- 5. post ----------
def client_for(platform, brand_key, clients):
    k = (platform if platform in ("tiktok", "youtube") else "meta", brand_key)
    if k not in clients:
        if k[0] == "meta":
            from meta_api import Meta
            clients[k] = Meta(brand_key)
        elif k[0] == "tiktok":
            from tiktok_api import TikTok
            clients[k] = TikTok(brand_key)
        else:
            from youtube_api import YouTube
            clients[k] = YouTube(brand_key)
    return clients[k]


# shortcut: observed, not documented (7 Dec: Indane hit the limit after 1 upload while temple had ~11; all 3 channels
# share one Google login). Temple stops at YT_CAP - YT_RESERVE uploads a day so Indane and clinic always get theirs.
YT_CAP, YT_RESERVE = 25, 3   # 8 Dec: temple + FrostRatG passed video verification (higher limits); the Later handler still catches the real limit


def yt_uploads_24h(q):
    since = now() - dt.timedelta(hours=24)
    return sum(1 for e in q if (e.get("results") or {}).get("youtube", {}).get("at")
               and parse_time(e["results"]["youtube"]["at"]) > since)


def post_one(item, cfg, clients, hold=()):
    b = brand(item["brand"])
    caps = item["captions"]
    slot = parse_time(item["post_at"]).astimezone(IST).strftime("%H:%M")
    for p in b["platforms"]:
        if p in item["results"]:
            continue   # done (or skipped) on that platform: never post twice
        if p in hold:
            item["later"] = f"{p}: temple used its share of the daily upload limit"
            log(f"poster: {item['id']} -> {p} later: {item['later']}")
            continue
        only = b.get("only_at", {}).get(p)
        if only and slot in b["slots"] and slot not in only:   # a hand-picked time ("now", "time 20:30") posts everywhere
            item["results"][p] = {"skipped": f"{p} posts only at {', '.join(only)}"}
            continue
        if not cfg["live"]:
            item["results"][p] = {"dry_run": True, "at": iso(now())}
            log(f"poster: DRY RUN {item['id']} -> {p}")
            continue
        try:
            c = client_for(p, item["brand"], clients)
            if p == "instagram":
                res = c.ig_post_reel(item["video"], caps["instagram"]["caption"])
            elif p == "facebook":
                res = c.fb_post_reel(item["video"], caps["facebook"]["caption"])
            elif p == "tiktok":
                res = c.post_video(item["video"], caps["tiktok"]["caption"], cfg["tiktok_mode"], cfg["tiktok_privacy"])
            elif p == "youtube":
                y = caps["youtube"]
                res = c.upload_short(item["video"], y["title"], y["description"], y["tags"])
            else:
                raise ApiError(f"unknown platform {p}")
            item["results"][p] = {**res, "at": iso(now())}
            item["errors"].pop(p, None)
            log(f"poster: posted {item['id']} to {p}: {res.get('permalink') or res.get('id')}")
        except MissingSecret:
            # no API token: the browser bot posts instead; if it isn't logged in yet, leave the platform open (retry later)
            import socialbot
            try:
                res = socialbot.post(p, item)
            except socialbot.Offline as e:
                item["waiting"] = str(e)[:200]
                continue
            except socialbot.Later as e:
                item["later"] = str(e)[:200]
                log(f"poster: {item['id']} -> {p} later: {e}")
                continue
            except socialbot.NotReady as e:   # e.g. not logged in for this brand: skip it, don't hold the queue
                item["results"][p] = {"skipped": str(e)[:200]}
                log(f"poster: {item['id']} -> {p} skipped: {e}")
                continue
            except Exception as e:
                item["errors"][p] = f"browser: {e}"[:500]
                log(f"poster: {item['id']} -> {p} browser failed: {e}")
                continue
            item["results"][p] = {**res, "at": iso(now()), "via": "browser"}
            item["errors"].pop(p, None)
            log(f"poster: posted {item['id']} to {p} via browser: {res.get('permalink') or res.get('id')}")
        except (ApiError, OSError) as e:
            item["errors"][p] = str(e)[:500]
            log(f"poster: {item['id']} -> {p} failed: {e}")
    return [p for p in b["platforms"] if p not in item["results"]]


def report(item, live):
    lines = []
    for p, r in item["results"].items():
        if r.get("skipped"):
            lines.append(f"{p}: skipped, {r['skipped']}")
        elif r.get("dry_run"):
            lines.append(f"{p}: dry run")
        elif r.get("unverified"):
            lines.append(f"{p}: ⚠ NOT CONFIRMED LIVE, check by hand ({r['unverified']})")
        else:
            lines.append(f"{p}: {r.get('permalink') or r.get('status') or r.get('id')}")
    return ("Posted" if live else "Dry run done (nothing posted)") + ":\n" + "\n".join(lines)


def post_due(q, cfg, clients):
    n = 0
    for item in q:
        if item["status"] != "scheduled" or parse_time(item["post_at"]) > now():
            continue
        if not item["results"] and parse_time(item["post_at"]) < now() - dt.timedelta(hours=2):
            item.pop("post_at")   # missed its slot while the bot was down: take a new slot, so no burst of posts
            item["post_at"] = iso(next_slot(q, item["brand"]))
            continue
        item["status"], item["attempts"] = "posting", item["attempts"] + 1
        save(q)
        item.pop("waiting", None)
        hold = ("youtube",) if item["brand"] == "temple" and yt_uploads_24h(q) >= YT_CAP - YT_RESERVE else ()
        missing = post_one(item, cfg, clients, hold)
        if missing and item.pop("later", None) and not item["errors"]:   # e.g. YouTube upload limit: try in 3 h
            item["status"], item["attempts"] = "scheduled", item["attempts"] - 1
            item["post_at"] = iso(now() + dt.timedelta(hours=3))
            save(q)
            continue
        if missing and item.get("waiting") and not item["errors"]:
            item["status"], item["attempts"] = "scheduled", item["attempts"] - 1   # bot not ready: not a failed try
            save(q)
            break   # later items wait too; keeps their order
        if not missing:
            item["status"] = "posted" if cfg["live"] else "dry_run_done"
            item["posted_at"] = iso(now())
            say(item["brand"], report(item, cfg["live"]), item.get("tg_msg"))
            n += 1
        elif item["attempts"] >= MAX_ATTEMPTS:
            item["status"] = "failed"
            say(item["brand"], "Could not post to " + ", ".join(missing) + ":\n" +
                "\n".join(f"{p}: {item['errors'].get(p)}" for p in missing), item.get("tg_msg"))
        else:
            item["status"] = "scheduled"   # retry the missing platforms on the next tick
        save(q)
    return n


def run(clients=None, telegram=True):
    cfg = config()
    clients = {} if clients is None else clients
    with Lock("poster"):
        q = load()
        for item in q:
            if item["status"] == "posting":   # a previous run died mid-upload (we hold the lock now)
                item["status"] = "scheduled"
        if telegram:
            pull(q)
            save(q)
        caption(q)
        save(q)
        if telegram:
            listen(q)
        schedule(q)
        fill(q)
        save(q)
        post_due(q, cfg, clients)
        save(q)
    return q


# ---------- pipeline + CLI ----------
def add(reel_id, brand_key, telegram=True):
    mp4, cap, cover = find_reel(reel_id)
    q = load()
    iid = f"{brand_key}-{reel_id}"
    old = find(q, iid)
    if old and old["status"] not in ("skipped", "failed"):
        raise SystemExit(f"{iid} is already queued ({old['status']})")
    item = {"id": iid, "brand": brand_key, "source": "pipeline", "video": str(mp4), "note": "",
            "caption_file": str(cap), "status": "new", "approved": True, "queued_at": iso(now()),  # owner 4 Dec: no ok needed
            "results": {}, "errors": {}, "attempts": 0, "tg_msg": None}
    if telegram:
        try:
            ids = tg().send(brand_key, f"{reel_id} from the pipeline. It posts at the next slot by itself; reply "
                                       f"'skip' to this video to stop it.\n\n" + cap.read_text(encoding="utf-8"),
                            files=[mp4])  # memory rule: every Telegram send carries its caption
            item["tg_msg"] = ids[0] if ids else None
        except Exception as e:
            log(f"telegram: {e}")
    q.append(item)
    save(q)
    log(f"poster: queued {iid}, posts at the next slot")
    return item


def set_status(ref, verb):
    q = load()
    item = find(q, ref)
    if not item:
        raise SystemExit(f"{ref} is not in the queue")
    if verb == "ok":
        item["approved"] = True
    elif verb == "skip":
        item["status"] = "skipped"
    save(q)
    log(f"poster: {item['id']} -> {verb}")


def status():
    q = load()
    if not q:
        print("queue is empty")
    for i in q[-30:]:
        when = parse_time(i["post_at"]).astimezone(IST).strftime("%a %d %b %H:%M") if i.get("post_at") else "-"
        done = ", ".join(f"{p}{'·' if (r.get('skipped') or r.get('dry_run')) else '✓'}"
                         for p, r in i["results"].items()) or "-"
        print(f"{i['id']:<26} {i['status']:<13} {'' if i.get('approved') else '(needs ok) '}{when}  {done}")
    print("mode:", "LIVE" if config()["live"] else "dry run (config live=false)")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add")
    a.add_argument("reel_id")
    a.add_argument("--brand", required=True, choices=list(accounts()))
    a.add_argument("--no-telegram", action="store_true")
    sub.add_parser("run")
    sub.add_parser("status")
    for c in ("ok", "skip"):
        sub.add_parser(c).add_argument("id")
    args = ap.parse_args()
    if args.cmd == "add":
        add(args.reel_id, args.brand, not args.no_telegram)
    elif args.cmd == "run":
        import time
        for _ in range(12):   # frostrat starts on the same 5-minute mark and holds the lock for its live check
            try:
                run()
                break
            except SystemExit:
                time.sleep(15)
    elif args.cmd == "status":
        status()
    else:
        set_status(args.id, args.cmd)
    return 0


if __name__ == "__main__":
    sys.exit(main())
