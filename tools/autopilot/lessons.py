"""The lessons agent: judge each reel at 72 h and write lessons that feed the next plan.

  python tools/autopilot/lessons.py        (analytics.py runs it after every snapshot)

Each reel is compared with the median of our previous 15 reels on the same platform (so slow growth of the account
does not fool it). Then:
  hit  (>= hit_multiple x)  -> goes on the remake list: "remake with 3 new hooks"
  flop (<= flop_multiple x) -> gets one written lesson
and groups of reels that share a trait (hook type, series, length, posting time, hook length, share ask) are
compared, so patterns like "question hooks beat statement hooks for you" show up once there are enough reels.
Writes content/autopilot/lessons.md (rebuilt every run) and appends new verdicts to lessons-log.md (never rewritten)."""
import datetime as dt
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import (IST, REELS, accounts, brand_dir, config, load_json, log, median, parse_time,  # noqa: E402
                    save_json, video_seconds)

PLATFORM_NAME = {"instagram": "Instagram", "facebook": "Facebook", "youtube": "YouTube", "tiktok": "TikTok"}


def paths(key):
    d = brand_dir(key)
    return {"metrics": d / "metrics.json", "out": d / "lessons.md", "log": d / "lessons-log.md",
            "judged": d / "judged.json", "durations": d / "durations.json"}
BASELINE_N = 15


def judged_snapshot(entry, hours):
    for s in entry.get("snapshots", []):
        if (s.get("age_h") or 0) >= hours and s.get("views") is not None:
            return s, True
    snaps = [s for s in entry.get("snapshots", []) if s.get("views") is not None]
    return (snaps[-1], False) if snaps else (None, False)


def duration_of(reel_id, cache):
    if not reel_id:
        return None
    if reel_id not in cache:
        mp4s = [p for p in (REELS / reel_id).glob("*.mp4") if "cover" not in p.name.lower()] \
            if (REELS / reel_id).is_dir() else []
        cache[reel_id] = video_seconds(max(mp4s, key=lambda p: p.stat().st_mtime)) if mp4s else None
    return cache[reel_id]


def traits(r):
    f = r["features"]
    t = {"hook type": f.get("hook_type"), "series": f.get("series")}
    hw = f.get("hook_words") or 0
    t["hook length"] = "short hook (≤8 words)" if hw <= 8 else ("medium hook (9-14 words)" if hw <= 14
                                                               else "long hook (15+ words)")
    t["share ask"] = "asks to send/share" if f.get("share_ask") else "no share ask"
    d = r.get("duration")
    if d:
        t["length"] = "under 30 s" if d < 30 else ("30-40 s" if d < 40 else "40 s+")
    if r.get("posted_at"):
        h = parse_time(r["posted_at"]).astimezone(IST).hour
        t["post time"] = ("morning (before 12)" if h < 12 else "afternoon (12-17)" if h < 17
                          else "evening (17-21)" if h < 21 else "night (21+)")
    return {k: v for k, v in t.items() if v}


def build_rows(db, cfg, durations_file):
    cache = load_json(durations_file, {})
    by_platform = {}
    for key, e in db.items():
        snap, final = judged_snapshot(e, cfg["judge_after_hours"])
        if not snap or not e.get("posted_at"):
            continue
        r = {"key": key, "platform": e["platform"], "posted_at": e["posted_at"], "day": e.get("day"),
             "reel_id": e.get("reel_id"), "permalink": e.get("permalink"), "features": e.get("features", {}),
             "final": final, **{k: snap.get(k) for k in ("views", "reach", "likes", "comments", "shares", "saves",
                                                         "follows", "avg_watch_s", "age_h")}}
        r["duration"] = duration_of(r["reel_id"], cache)
        by_platform.setdefault(e["platform"], []).append(r)
    save_json(durations_file, cache)
    for rows in by_platform.values():
        rows.sort(key=lambda r: parse_time(r["posted_at"]))
        finals = [r for r in rows if r["final"]]
        for r in rows:
            prev = [p["views"] for p in finals if parse_time(p["posted_at"]) < parse_time(r["posted_at"])][-BASELINE_N:]
            if len(prev) < 5:
                prev = [p["views"] for p in finals if p is not r] or [r["views"]]
            base = median(prev) or 1
            r["baseline"] = base
            r["ratio"] = round(r["views"] / base, 2) if base else None
            r["verdict"] = ("pending" if not r["final"] else "hit" if r["ratio"] >= cfg["hit_multiple"]
                            else "flop" if r["ratio"] <= cfg["flop_multiple"] else "normal")
            r["traits"] = traits(r)
    return by_platform


def findings(rows, cfg):
    finals = [r for r in rows if r["final"]][-60:]
    out = []
    names = sorted({k for r in finals for k in r["traits"]})
    for name in names:
        values = sorted({r["traits"].get(name) for r in finals if r["traits"].get(name)})
        for v in values:
            grp = [r["ratio"] for r in finals if r["traits"].get(name) == v]
            rest = [r["ratio"] for r in finals if r["traits"].get(name) not in (None, v)]
            if len(grp) < cfg["min_group"] or len(rest) < cfg["min_group"]:
                continue
            mg, mr = median(grp), median(rest)
            if not mr:
                continue
            eff = mg / mr - 1
            if abs(eff) >= 0.2:
                out.append({"trait": name, "value": v, "effect": eff, "n": len(grp), "n_rest": len(rest),
                            "med": mg, "med_rest": mr})
    out.sort(key=lambda f: -abs(f["effect"]))
    return out


def finding_text(f, platform):
    word = "better" if f["effect"] > 0 else "worse"
    return (f"**{f['value'][0].upper() + f['value'][1:]}** ({f['trait']}) does {abs(f['effect']):.0%} {word} than the "
            f"rest on {PLATFORM_NAME.get(platform, platform)}: median {f['med']:.2f}× vs {f['med_rest']:.2f}× usual "
            f"views (n={f['n']} vs {f['n_rest']}).")


def label(r):
    return f"Day {r['day']}" if r.get("day") else (r["features"].get("hook") or r["key"])[:40]


def flop_lesson(r, found):
    hook = r["features"].get("hook", "")
    worse = [f for f in found if f["effect"] < 0 and r["traits"].get(f["trait"]) == f["value"]]
    better = [f for f in found if f["effect"] > 0 and f["trait"] in r["traits"] and r["traits"][f["trait"]] != f["value"]]
    msg = f"{label(r)} got {r['ratio']}× our usual views. Hook ({r['features'].get('hook_type')}): \"{hook}\". "
    if worse:
        msg += f"It was a {worse[0]['value']} reel, and those run {abs(worse[0]['effect']):.0%} below the rest. "
    if better:
        msg += f"Next time try {better[0]['value']} ({better[0]['effect']:+.0%})."
    if not worse and not better:
        msg += ("No pattern explains it yet: open its retention graph and check where people left "
                "(first 3 s = hook, mid = re-hook, end = CTA).")
    return msg


def hit_task(r, found):
    own = r["features"].get("hook_type")
    ranked = [f["value"] for f in found if f["trait"] == "hook type" and f["effect"] > 0 and f["value"] != own]
    options = ranked + [t for t in ("question", "number", "you", "negation", "statement") if t != own and t not in ranked]
    return (f"{label(r)} hit {r['ratio']}× usual views. Remake the same story with 3 new hooks: "
            f"{', '.join(options[:3])} (the original was a {own} hook: \"{r['features'].get('hook', '')}\").")


def fmt(n):
    if n is None:
        return "-"
    return f"{n / 1000:.1f}K" if n >= 1000 else (f"{n:g}" if isinstance(n, float) else str(n))


def run(key=None):
    if key is None:
        return {k: run(k) for k in accounts()}
    P = paths(key)
    cfg = config()
    db = load_json(P["metrics"], {})
    by_platform = build_rows(db, cfg, P["durations"])
    stamp = dt.datetime.now(IST).strftime("%Y-%m-%d %H:%M IST")
    lines = [f"# Lessons for {accounts()[key]['name']} (rebuilt automatically by tools/autopilot/lessons.py; "
             "do not edit by hand)", "",
             f"Last run {stamp}. Each reel is judged at {cfg['judge_after_hours']} h against the median of our "
             f"previous {BASELINE_N} reels on the same platform. Hit ≥ {cfg['hit_multiple']}×, flop ≤ "
             f"{cfg['flop_multiple']}×. Read this before planning the next reel; our own data beats any reference.", ""]
    if not by_platform:
        lines += ["No numbers yet: analytics.py has not pulled any posts (keys not set up, or nothing posted)."]
    judged = set(load_json(P["judged"], []))
    new_log = []
    for platform in ("instagram", "facebook", "youtube", "tiktok"):
        rows = by_platform.get(platform)
        if not rows:
            continue
        found = findings(rows, cfg)
        name = PLATFORM_NAME[platform]
        lines += [f"## {name}", "", "### Patterns"]
        lines += [f"- {finding_text(f, platform)}" for f in found[:8]] or [
            f"- Not enough judged reels yet (each group needs {cfg['min_group']}+ reels on both sides)."]
        hits = [r for r in rows if r["verdict"] == "hit"][-5:]
        flops = [r for r in rows if r["verdict"] == "flop"][-5:]
        lines += ["", "### Remake list (hits)"] + ([f"- {hit_task(r, found)}" for r in reversed(hits)] or ["- None yet."])
        lines += ["", "### Lessons from flops"] + ([f"- {flop_lesson(r, found)}" for r in reversed(flops)] or ["- None yet."])
        lines += ["", "### Last 15 reels", "",
                  "| Reel | Hook type | Views | × usual | Shares | Saves | Follows | Avg watch | Verdict |",
                  "|---|---|---|---|---|---|---|---|---|"]
        for r in reversed(rows[-15:]):
            name_cell = f"[{label(r)}]({r['permalink']})" if r.get("permalink") else label(r)
            verdict = r["verdict"] + ("" if r["final"] else f" ({r['age_h']:.0f} h)")
            watch = f"{r['avg_watch_s']} s" if r.get("avg_watch_s") is not None else "-"
            lines.append(f"| {name_cell} | {r['features'].get('hook_type', '-')} | {fmt(r['views'])} | {r['ratio']}× | "
                         f"{fmt(r.get('shares'))} | {fmt(r.get('saves'))} | {fmt(r.get('follows'))} | {watch} | {verdict} |")
        lines.append("")
        for r in rows:
            if r["final"] and r["key"] not in judged:
                judged.add(r["key"])
                if r["verdict"] == "hit":
                    new_log.append(f"- {dt.date.today()} · {name} · HIT · {hit_task(r, found)}")
                elif r["verdict"] == "flop":
                    new_log.append(f"- {dt.date.today()} · {name} · FLOP · {flop_lesson(r, found)}")
                else:
                    new_log.append(f"- {dt.date.today()} · {name} · normal · {label(r)} {r['ratio']}× "
                                   f"({fmt(r['views'])} views)")
    P["out"].write_text("\n".join(lines) + "\n", encoding="utf-8")
    if new_log:
        head = "# Lessons log: one line per reel when it is judged at 72 h (newest first, never rewritten)\n\n"
        old = P["log"].read_text(encoding="utf-8") if P["log"].exists() else head
        body = old[len(head):] if old.startswith(head) else old
        P["log"].write_text(head + "\n".join(new_log) + "\n" + body, encoding="utf-8")
    save_json(P["judged"], sorted(judged))
    log(f"lessons {key}: {sum(len(v) for v in by_platform.values())} reels, {len(new_log)} newly judged -> lessons.md")
    return by_platform


if __name__ == "__main__":
    run()
