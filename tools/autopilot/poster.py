"""The poster: queue a finished reel, get the owner's yes on the phone, post at the set time to Instagram,
Facebook and TikTok.

  python tools/autopilot/poster.py add day107-en [--at 19:00 | --at "2026-11-28 19:00"] [--platforms instagram tiktok]
        checks the reel and caption, queues it, and sends the video + caption to Telegram Saved Messages asking:
        reply  yes day107   (or: no day107 / time day107 20:30)
  python tools/autopilot/poster.py run         every 15 min from Task Scheduler: reads replies, posts what is approved and due
  python tools/autopilot/poster.py approve day107-en | reject day107-en | status | requeue day107-en

Nothing is ever posted without a yes (a Telegram reply or `approve` typed by the owner). While config.json has
"live": false every post is a dry run: the files are checked and the run is logged, but no API is called."""
import argparse
import datetime as dt
import re
import sys
from pathlib import Path

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import (DATA, IST, ApiError, Lock, MissingSecret, config, find_reel, iso, load_json, log,  # noqa: E402
                    now, parse_time, save_json)

QUEUE = DATA / "queue.json"
MAX_CAPTION = 2200
MAX_ATTEMPTS = 3


def load():
    return load_json(QUEUE, [])


def save(q):
    save_json(QUEUE, q)


def find(q, ref):
    ref = ref.lower().strip()
    exact = [i for i in q if i["id"].lower() == ref]
    if exact:
        return exact[-1]
    pref = [i for i in q if i["id"].lower().startswith(ref + "-")]
    return pref[-1] if len(pref) == 1 else None


def when(at, default_time):
    today = dt.datetime.now(IST)
    if at and re.fullmatch(r"\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}", at):
        return dt.datetime.fromisoformat(at.replace(" ", "T")).replace(tzinfo=IST)
    hh, mm = map(int, (at or default_time).split(":"))
    t = today.replace(hour=hh, minute=mm, second=0, microsecond=0)
    return t if t > today else t + dt.timedelta(days=1)


def check_caption(text):
    problems = []
    if len(text) > MAX_CAPTION:
        problems.append(f"caption is {len(text)} characters (limit {MAX_CAPTION})")
    tags = re.findall(r"(?<!\w)#\w+", text)
    if len(tags) > 30:
        problems.append(f"{len(tags)} hashtags (Instagram allows 30)")
    return problems


def notify(text, files=()):
    try:
        import telegram_bridge
        return telegram_bridge.send(text, files)
    except Exception as e:   # Telegram is a convenience; never block the poster on it
        log(f"telegram: {e}")
        return []


def add(reel_id, at=None, platforms=None, telegram=True):
    cfg = config()
    mp4, cap, cover = find_reel(reel_id)
    caption = cap.read_text(encoding="utf-8").strip()
    problems = check_caption(caption)
    if problems:
        raise SystemExit(f"{reel_id}: " + "; ".join(problems))
    q = load()
    old = find(q, reel_id)
    if old and old["status"] in ("awaiting_approval", "approved", "posting"):
        raise SystemExit(f"{reel_id} is already queued ({old['status']}); use requeue or reject first")
    post_at = when(at, cfg["post_time"])
    item = {"id": reel_id, "video": str(mp4), "caption_file": str(cap), "cover": str(cover) if cover else None,
            "platforms": platforms or cfg["platforms"], "post_at": iso(post_at), "status": "awaiting_approval",
            "queued_at": iso(now()), "results": {}, "errors": {}, "attempts": 0, "telegram_ids": []}
    short = re.sub(r"-[a-z]{2}$", "", reel_id)
    mode = "LIVE" if cfg["live"] else "DRY RUN (config live=false: nothing will really be posted)"
    msg = (f"Reel ready: {reel_id}\nPost at {post_at:%a %d %b, %H:%M} IST to {', '.join(item['platforms'])}.\n"
           f"Mode: {mode}\n\nReply with one of:\n  yes {short}\n  no {short}\n  time {short} 20:30\n\n"
           f"--- caption ---\n{caption}")
    if telegram:
        item["telegram_ids"] = notify(msg, [mp4] + ([cover] if cover else []))
    q.append(item)
    save(q)
    log(f"poster: queued {reel_id} for {post_at:%Y-%m-%d %H:%M} IST, waiting for the owner's yes"
        + ("" if item["telegram_ids"] else " (Telegram not sent: approve with `poster.py approve`)"))
    return item


REPLY = re.compile(r"^\s*(yes|ok|post|no|skip|time)\s+(day\s*\d+(?:-[a-z]{2})?|[\w-]+)(?:\s+(\d{1,2}:\d{2}))?\s*$", re.I)


def read_replies(q):
    waiting = [i for i in q if i["status"] in ("awaiting_approval", "approved")]
    if not waiting:
        return 0
    first = min((min(i["telegram_ids"]) for i in waiting if i["telegram_ids"]), default=None)
    if first is None:
        return 0
    try:
        import telegram_bridge
        msgs = telegram_bridge.replies(first - 1)
    except Exception as e:
        log(f"telegram: {e}")
        return 0
    changed = 0
    for mid, text in msgs:
        bare = text.strip().lower()
        pending = [i for i in q if i["status"] == "awaiting_approval"]
        if bare in ("yes", "ok", "post") and len(pending) == 1:
            m, item = ("yes", None, None), pending[0]
        else:
            r = REPLY.match(text)
            if not r:
                continue
            m = (r.group(1).lower(), r.group(2), r.group(3))
            item = find(q, re.sub(r"\s+", "", m[1].lower()))
        if not item or mid in item.get("handled_msgs", []):
            continue
        item.setdefault("handled_msgs", []).append(mid)
        verb = m[0]
        if verb in ("yes", "ok", "post") and item["status"] == "awaiting_approval":
            item["status"], item["approved_at"], item["approved_by"] = "approved", iso(now()), f"telegram:{mid}"
            log(f"poster: {item['id']} approved on Telegram")
            notify(f"OK, {item['id']} will post at {parse_time(item['post_at']).astimezone(IST):%a %H:%M} IST.")
        elif verb in ("no", "skip") and item["status"] in ("awaiting_approval", "approved"):
            item["status"] = "rejected"
            log(f"poster: {item['id']} rejected on Telegram")
            notify(f"OK, {item['id']} will not be posted.")
        elif verb == "time" and m[2] and item["status"] in ("awaiting_approval", "approved"):
            item["post_at"] = iso(when(m[2], m[2]))
            log(f"poster: {item['id']} moved to {item['post_at']}")
            notify(f"OK, {item['id']} moved to {parse_time(item['post_at']).astimezone(IST):%a %H:%M} IST.")
        changed += 1
    return changed


def post_one(item, cfg, clients=None):
    clients = clients or {}
    caption = Path(item["caption_file"]).read_text(encoding="utf-8").strip()
    for p in item["platforms"]:
        if p in item["results"]:
            continue   # already posted there; never post twice
        if not cfg["live"]:
            item["results"][p] = {"dry_run": True, "at": iso(now())}
            log(f"poster: DRY RUN {item['id']} -> {p} (would upload {item['video']})")
            continue
        try:
            if p in ("instagram", "facebook"):
                if "meta" not in clients:
                    from meta_api import Meta
                    clients["meta"] = Meta()
                meta = clients["meta"]
                res = meta.ig_post_reel(item["video"], caption) if p == "instagram" else \
                    meta.fb_post_reel(item["video"], caption)
            elif p == "tiktok":
                if "tiktok" not in clients:
                    from tiktok_api import TikTok
                    clients["tiktok"] = TikTok()
                res = clients["tiktok"].post_video(item["video"], caption, cfg["tiktok_mode"], cfg["tiktok_privacy"])
            else:
                raise ApiError(f"unknown platform {p}")
            item["results"][p] = {**res, "at": iso(now())}
            item["errors"].pop(p, None)
            log(f"poster: posted {item['id']} to {p}: {res.get('permalink') or res.get('id')}")
        except (ApiError, MissingSecret, OSError) as e:
            item["errors"][p] = str(e)[:500]
            log(f"poster: {item['id']} -> {p} failed: {e}")
    missing = [p for p in item["platforms"] if p not in item["results"]]
    return missing


def run(clients=None):
    cfg = config()
    with Lock("poster"):
        q = load()
        for item in q:
            if item["status"] == "posting":   # a previous run died mid-upload (we hold the lock now)
                item["status"] = "approved"
        read_replies(q)
        save(q)
        for item in q:
            if item["status"] != "approved" or parse_time(item["post_at"]) > now():
                continue
            item["status"], item["attempts"] = "posting", item["attempts"] + 1
            save(q)
            missing = post_one(item, cfg, clients)
            if not missing:
                item["status"] = "posted" if cfg["live"] else "dry_run_done"
                item["posted_at"] = iso(now())
                links = "\n".join(f"{p}: {r.get('permalink') or r.get('status') or r.get('id') or 'dry run'}"
                                  for p, r in item["results"].items())
                notify(f"{'Posted' if cfg['live'] else 'Dry run finished for'} {item['id']}.\n{links}")
            elif item["attempts"] >= MAX_ATTEMPTS:
                item["status"] = "failed"
                notify(f"{item['id']} could not post to {', '.join(missing)} after {MAX_ATTEMPTS} tries:\n"
                       + "\n".join(f"{p}: {item['errors'].get(p)}" for p in missing))
            else:
                item["status"] = "approved"   # try the missing platforms again on the next tick
            save(q)
    return q


def set_status(ref, status):
    q = load()
    item = find(q, ref)
    if not item:
        raise SystemExit(f"{ref} is not in the queue")
    if status == "approved":
        if item["status"] != "awaiting_approval":
            raise SystemExit(f"{item['id']} is {item['status']}, not waiting for approval")
        item.update(status="approved", approved_at=iso(now()), approved_by="cli")
    elif status == "rejected":
        item["status"] = "rejected"
    elif status == "requeue":
        item.update(status="awaiting_approval", attempts=0, errors={})
        if item["results"] and all(r.get("dry_run") for r in item["results"].values()):
            item["results"] = {}
    save(q)
    log(f"poster: {item['id']} -> {item['status']}")


def status():
    q = load()
    if not q:
        print("queue is empty")
    for i in q[-20:]:
        t = parse_time(i["post_at"]).astimezone(IST)
        done = ", ".join(f"{p}✓" for p in i["results"]) or "-"
        err = "; ".join(f"{p}: {e[:60]}" for p, e in i["errors"].items())
        print(f"{i['id']:<14} {i['status']:<18} {t:%a %d %b %H:%M}  done: {done}  {err}")
    print("mode:", "LIVE" if config()["live"] else "dry run (config live=false)")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add")
    a.add_argument("reel_id")
    a.add_argument("--at")
    a.add_argument("--platforms", nargs="*")
    a.add_argument("--no-telegram", action="store_true")
    sub.add_parser("run")
    sub.add_parser("status")
    for c in ("approve", "reject", "requeue"):
        sub.add_parser(c).add_argument("reel_id")
    args = ap.parse_args()
    if args.cmd == "add":
        add(args.reel_id, args.at, args.platforms, not args.no_telegram)
    elif args.cmd == "run":
        run()
    elif args.cmd == "status":
        status()
    else:
        set_status(args.reel_id, {"approve": "approved", "reject": "rejected", "requeue": "requeue"}[args.cmd])
    return 0


if __name__ == "__main__":
    sys.exit(main())
