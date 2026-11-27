"""Step 1, the research agent: scan the last 30 reels of each niche account and keep the outliers.

  python tools/autopilot/research.py            # uses config.json "research_accounts"
  python tools/autopilot/research.py --accounts a b c

Uses Instagram Business Discovery (works for other Business/Creator accounts; private or personal accounts are
skipped). An outlier is a reel at >= outlier_multiple x that account's median. Writes:
  content/autopilot/research/YYYY-MM-DD.md   today's outliers, best first, with their hooks
  content/autopilot/hook-bank.md             every new outlier hook, appended once (newest first)"""
import argparse
import datetime as dt
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import DATA, IST, ApiError, MissingSecret, config, hook_type, load_json, log, median, save_json  # noqa

SEEN = DATA / "research" / "seen.json"
BANK = DATA / "hook-bank.md"


def score(m):
    """Views when Instagram gives them, else likes + comments (comments weigh more: they are rarer)."""
    if isinstance(m.get("view_count"), (int, float)):
        return m["view_count"], "views"
    return (m.get("like_count") or 0) + 3 * (m.get("comments_count") or 0), "engagement"


def outliers(account, multiple):
    media = [m for m in account["media"]
             if m.get("media_product_type") == "REELS" or m.get("media_type") == "VIDEO"]
    scored = [(score(m), m) for m in media]
    med = median([s for (s, _), _ in scored])
    out = []
    if not med:
        return out, med
    for (s, kind), m in scored:
        if s >= multiple * med:
            hook = ((m.get("caption") or "").strip().splitlines() or [""])[0][:200]
            out.append({"account": account["username"], "followers": account.get("followers"),
                        "multiple": round(s / med, 1), "score": s, "kind": kind, "hook": hook,
                        "hook_type": hook_type(hook), "permalink": m.get("permalink"),
                        "posted": (m.get("timestamp") or "")[:10]})
    return out, med


def write_report(day, rows, summary):
    lines = [f"# Research {day}: outlier reels in our niche", "",
             "An outlier is a reel at or above the account's usual (median) result by the multiple shown. "
             "Read the hooks before picking tomorrow's topic.", "",
             "| Account | Median | Reels | Status |", "|---|---|---|---|"]
    lines += [f"| @{a} | {m if m is not None else '-'} | {n} | {st} |" for a, m, n, st in summary]
    lines += ["", "| × | Account | Hook | Type | Posted | Link |", "|---|---|---|---|---|---|"]
    for r in rows:
        hook = r["hook"].replace("|", "/") or "(no caption)"
        lines.append(f"| {r['multiple']}× | @{r['account']} | {hook} | {r['hook_type']} | {r['posted']} | "
                     f"[open]({r['permalink']}) |")
    if not rows:
        lines.append("| - | - | no outliers today | - | - | - |")
    path = DATA / "research" / f"{day}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return path


def add_to_bank(rows, day):
    seen = set(load_json(SEEN, []))
    new = [r for r in rows if r["permalink"] and r["permalink"] not in seen]
    if not new:
        return 0
    head = "# Hook bank: hooks from outlier reels in our niche (newest first)\n\n"
    old = BANK.read_text(encoding="utf-8") if BANK.exists() else head
    body = old[len(head):] if old.startswith(head) else old
    block = "".join(f"- {day} · {r['multiple']}× @{r['account']} · *{r['hook_type']}* · {r['hook']} "
                    f"([link]({r['permalink']}))\n" for r in new)
    BANK.write_text(head + block + body, encoding="utf-8")
    save_json(SEEN, sorted(seen | {r["permalink"] for r in new}))
    return len(new)


def run(accounts=None, meta=None):
    cfg = config()
    accounts = accounts or cfg["research_accounts"]
    if not accounts:
        log("research: no accounts in content/autopilot/config.json 'research_accounts'; nothing to do")
        return None
    if meta is None:
        from meta_api import Meta
        meta = Meta()
    day = dt.datetime.now(IST).date().isoformat()
    rows, summary = [], []
    for name in accounts:
        name = name.lstrip("@")
        try:
            acc = meta.business_discovery(name, cfg["research_posts_per_account"])
        except ApiError as e:
            summary.append((name, None, 0, f"skipped: {str(e)[:80]}"))
            log(f"research: @{name} skipped: {e}")
            continue
        found, med = outliers(acc, cfg["outlier_multiple"])
        rows += found
        summary.append((name, med, len(acc["media"]), f"{len(found)} outliers"))
    rows.sort(key=lambda r: -r["multiple"])
    path = write_report(day, rows, summary)
    added = add_to_bank(rows, day)
    log(f"research: {len(rows)} outliers from {len(accounts)} accounts, {added} new hooks banked -> {path.name}")
    return path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--accounts", nargs="*")
    a = ap.parse_args()
    try:
        run(a.accounts)
    except MissingSecret as e:
        log(f"research: skipped, {e}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
