"""@QuantumAutomize on X through the bot Chrome (port 9333): 5 posts a day + up to 20 replies, paced like a person.
  python xbot.py tick      Task Scheduler, every 10 min: posts a due slot, or sends one due reply
  python xbot.py feed      collect + write (Task Scheduler, 3 times a day)
  python xbot.py collect   fresh posts from big crypto accounts -> content/x/candidates.json
  python xbot.py write     one Sonnet call: candidates -> replies.json (rules in content/x/reply-rules.md)
  python xbot.py scout     verified accounts likely to follow back -> content/x/follow-queue.json (in feed)
  python xbot.py bio       set the approved bio, clear the old sales link
  python xbot.py status
  python xbot.py article [--dry]   next ready content/x/articles/*/article.md as an X Article (every 2 days)
Posts come from content/x/qa-posts.json, replies from content/x/replies.json (written by xreply.cmd).
If X shows any warning, content/x/STOP is created and nothing runs until the owner deletes it."""
import datetime as dt, json, os, random, re, sys, time
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
X = ROOT / "content" / "x"
POSTS, STATE, REPLIES, CANDS, STOP = (X / n for n in ("qa-posts.json", "state.json", "replies.json",
                                                      "candidates.json", "STOP"))
FOLLOWQ = X / "follow-queue.json"
LOG = X / "xbot.log"
RUNLOG = Path(r"D:\QuantumTrader\data\run.log")
ME = "QuantumAutomize"
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
# owner 7 Dec: 2 images + 2 videos a day (xmedia.py draws them from the bot's own data); trades image replaces "trade"
SLOTS = [("08:30", "numbers"), ("10:30", "overnight"), ("13:00", "trades"), ("15:30", "evergreen"), ("18:00", "crowd"),
         ("20:30", "week")]
MEDIA = {"overnight", "trades", "crowd", "week"}
REPLY_HOURS = (10, 23)          # replies only between 10:00 and 23:00 IST
REPLY_GAP_MIN = (35, 55)        # random gap between replies
REPLY_MAX = 20
# owner 5 Dec: follow verified accounts likely to follow back (500 verified followers for X payouts), slowly.
# Never unfollow: follow/unfollow churn is what X locks accounts for.
FOLLOW_MAX = 15                 # a day, same hours as replies
FOLLOW_GAP_MIN = (30, 50)
MAX_POST_AGE_H = 6              # never reply to stale posts
# owner 4 Dec: replies never mention the bot or the account, they only add to the post
SELF = re.compile(r"\b(bot|bots|paper|our|my|i'm|i am|i've|follow|profile|account)\b", re.I)
BANNED = re.compile(r"https?://|www\.|\b(100x|1000x|moon|lambo|buy now|dm me|giveaway|airdrop|follow me|"
                    r"follow back|check my|link in bio|guaranteed|financial freedom)\b", re.I)
WARN = re.compile(r"automated|your account is (locked|suspended|temporarily)|unusual activity|"
                  r"temporarily (limited|restricted)|violat|spam|you are over the daily limit", re.I)
TARGETS = ["rektcapital", "DaanCrypto", "CryptoDonAlt", "Pentosh1", "CryptoMichNL", "scottmelker", "MilesDeutscher",
           "lookonchain", "cryptoquant_com", "glassnode", "WuBlockchain", "CredibleCrypto", "AltcoinDaily",
           "TheCryptoLark", "IncomeSharks", "HsakaTrades", "CryptoKaleo", "Ashcryptoreal", "AltcoinGordon",
           "CryptoCapo_", "el_crypto_prof", "CryptoTony__", "Trader_XO", "CryptoHayes", "santimentfeed"]


def now():
    return dt.datetime.now(IST)


def log(msg):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(f"{now():%Y-%m-%d %H:%M} {msg}\n")


def load(p, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def save(p, data):
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, p)


# ---------- numbers from the paper-trading bot ----------

def bot_numbers():
    """Latest hourly card + last main-70 close from run.log (mixed UTF-16/UTF-8, so decode both ways)."""
    raw = RUNLOG.read_bytes()[-3_000_000:]
    txt = raw.decode("utf-16-le", "ignore") if raw.count(b"\x00") > len(raw) // 4 else raw.decode("utf-8", "ignore")
    cards = [l for l in txt.splitlines() if "hourly update" in l]
    if not cards:
        return None
    c = cards[-1]
    m = re.search(r"main-70: \$([\d.]+) .*?\(([-+]?[\d.]+%)\), (\d+) open", c)
    t = re.search(r"trend-ema \(50/200 EMA\): \$([\d.]+) .*?\(([-+]?[\d.]+%)\)", c)
    b = re.search(r"BTC ([\d,]+)", c)
    if not (m and t and b):
        return None
    d = {"main": m[1], "main_pct": m[2], "open": m[3], "trend": t[1], "trend_pct": t[2], "btc": b[1]}
    cl = re.findall(r"main-70: CLOSE (LONG|SHORT) (\w+) \((\w+)\) \| ([\d.]+) -> ([\d.]+), PnL \$([-+][\d.]+)", txt)
    if cl:
        side, coin, reason, entry, exit_, pnl = cl[-1]
        d.update(side=side.lower(), coin=coin, reason={"stop": "hit its stop", "take": "hit its target",
                 "expiry": "timed out", "time": "timed out"}.get(reason, reason), entry=entry, exit=exit_,
                 pnl=("+$" if pnl[0] == "+" else "-$") + pnl[1:])
    return d


def fill(text, nums, state):
    day = (now().date() - dt.date.fromisoformat(load(POSTS, {})["start_date"])).days + 1
    return text.format(day=day, **nums)


# ---------- browser ----------

def chrome(handle=ME):
    import socialbot
    if not socialbot._up():
        raise socialbot.NotReady("bot Chrome is not running")
    from playwright.sync_api import sync_playwright
    pw = sync_playwright().start()
    b = pw.chromium.connect_over_cdp(f"http://127.0.0.1:{socialbot.PORT}")
    page = b.contexts[0].new_page()
    page.bring_to_front()
    try:
        as_account(page, handle)
    except Exception:
        page.close(); pw.stop()
        raise
    return pw, page


def as_account(page, handle):
    """The bot Chrome also holds the owner's @ratishkrishnaa login: act only as `handle`, switching if needed."""
    page.goto("https://x.com/home"); page.wait_for_timeout(5000)
    cur = lambda: (page.locator('a[data-testid="AppTabBar_Profile_Link"]').get_attribute("href") or "").strip("/")
    if cur().lower() != handle.lower():
        page.locator('[data-testid="SideNav_AccountSwitcher_Button"]').click(); page.wait_for_timeout(2000)
        page.get_by_text(f"@{handle}", exact=True).first.click(); page.wait_for_timeout(6000)
        page.goto("https://x.com/home"); page.wait_for_timeout(5000)
    if cur().lower() != handle.lower():
        raise RuntimeError(f"X is on @{cur()}, not @{handle}: nothing done")


def check_warn(page, where):
    # only X's own UI (toasts, alerts, lock pages), never tweet text, which can say "spam" for any reason
    texts = [page.url] + [e.inner_text() for e in page.locator('[data-testid="toast"], [role="alert"]').all()]
    hit = WARN.search(" ".join(texts)) or re.search(r"/account/access|/i/flow/login", page.url)
    if hit:
        STOP.write_text(f"{now():%Y-%m-%d %H:%M} {where}: X showed '{hit[0]}'. Delete this file to resume.\n",
                        encoding="utf-8")
        log(f"STOP: '{hit[0]}' at {where}")
        try:
            import telegram_bridge
            telegram_bridge.send("temple", f"X bot stopped: X showed '{hit[0]}' at {where}. Check @{ME}, "
                                           f"then delete content/x/STOP to resume.")
        except Exception as e:
            log(f"telegram: {e}")
        raise SystemExit(1)


def type_text(page, box, text):
    page.locator(box).first.click()
    for i, line in enumerate(text.split("\n")):
        if i:
            page.keyboard.press("Enter")
        page.keyboard.insert_text(line)
    page.wait_for_timeout(800)


def compose(page, parts, media=None, dry=False):
    """Post one tweet, or a thread when parts has more than one; media (an image or mp4) goes on the first part."""
    page.goto("https://x.com/compose/post"); page.wait_for_timeout(4000)
    check_warn(page, "compose")
    for i, part in enumerate(parts):
        if i:
            page.locator('[data-testid="addButton"]').first.click(); page.wait_for_timeout(700)
        type_text(page, f'[data-testid="tweetTextarea_{i}"]', part)
        if media and i == 0:
            from socialbot_sites import set_file
            set_file(page, 'input[data-testid="fileInput"]', media)
            page.wait_for_selector('[data-testid="attachments"]', timeout=60000)
    # a video keeps the button disabled while it uploads
    page.wait_for_selector('[data-testid="tweetButton"]:not([aria-disabled="true"])', timeout=180000)
    if dry:
        return page.screenshot(path=str(X / "compose-dry.png"))
    page.locator('[data-testid="tweetButton"]').first.click()
    page.wait_for_timeout(5000)
    check_warn(page, "after post")


def latest_url(page, starts, who=ME):
    page.goto(f"https://x.com/{who}"); page.wait_for_timeout(5000)
    for art in page.locator("article").all()[:6]:
        if starts[:40] in art.inner_text():
            return "https://x.com" + art.locator('a[href*="/status/"]:has(time)').first.get_attribute("href")
    return None


def pin(page, url):
    page.goto(url); page.wait_for_timeout(4000)
    page.keyboard.press("Escape"); page.wait_for_timeout(500)  # X's "promote" pop-up blocks clicks after posting
    page.locator('article [data-testid="caret"]').first.click(); page.wait_for_timeout(800)
    page.get_by_role("menuitem").filter(has_text="Pin to your profile").first.click(); page.wait_for_timeout(800)
    page.locator('[data-testid="confirmationSheetConfirm"]').click(); page.wait_for_timeout(2000)


def reply(page, url, text):
    page.goto(url); page.wait_for_timeout(5000)
    check_warn(page, "open post")
    box = page.locator('[data-testid="tweetTextarea_0"]')
    if not box.count():
        return False  # replies limited by the author
    type_text(page, '[data-testid="tweetTextarea_0"]', text)
    page.locator('[data-testid="tweetButtonInline"]').first.click()
    page.wait_for_timeout(4000)
    check_warn(page, "after reply")
    return True


# ---------- scheduling ----------

def due_slot(state, t):
    today = t.strftime("%Y-%m-%d")
    done = {p["slot"] for p in state["posts"] if p["date"] == today}
    for hhmm, kind in SLOTS:
        h, m = map(int, hhmm.split(":"))
        jitter = random.Random(today + hhmm).randint(-8, 12)   # same jitter all day, so ticks agree
        at = t.replace(hour=h, minute=m, second=0) + dt.timedelta(minutes=jitter)
        if hhmm not in done and at <= t < at + dt.timedelta(hours=2):
            return hhmm, kind
    return None


def post_text(kind, state, cfg, nums):
    """Return (parts, label). The thread goes first, once."""
    if not state.get("thread_url") and nums:
        return [fill(p, nums, state) for p in cfg["thread"]], "thread"
    if kind == "numbers":
        return [fill(cfg["numbers"], nums, state)], kind
    if kind == "trade" and nums.get("coin"):
        t = fill(cfg["trade"], nums, state)
        if t not in {p["text"] for p in state["posts"]}:
            return [t], kind
    i = state.get("evergreen_next", 0)
    if i < len(cfg["evergreen"]):
        state["evergreen_next"] = i + 1
        return [cfg["evergreen"][i]], "evergreen"
    return None, None


def reply_ok(text, state):
    if (len(text) > 260 or BANNED.search(text) or SELF.search(text)
            or text.count("$") > 2 or text.count("@") > 0):
        return False
    head = text.lower()[:40]
    return all(r["text"].lower()[:40] != head for r in state["replies"])


def tick():
    if STOP.exists():
        return log("STOP file present, doing nothing")
    state = load(STATE, {"posts": [], "replies": []})
    cfg, t = load(POSTS, {}), now()
    today = t.strftime("%Y-%m-%d")

    slot = due_slot(state, t)
    if slot:
        try:
            nums = bot_numbers()
        except OSError:
            nums = None
        media = None
        if slot[1] in MEDIA:
            try:
                import xmedia
                media, text = xmedia.make(slot[1]); parts, label = [text], slot[1]
            except Exception as e:   # no chart today: an evergreen post instead
                log(f"xmedia {slot[1]} failed: {e!r}"[:300]); slot = (slot[0], "evergreen")
        elif nums is None and (slot[1] != "evergreen" or not state.get("thread_url")):
            slot = (slot[0], "evergreen")   # numbers unreadable: never guess them
        if not media:
            parts, label = post_text(slot[1], state, cfg, nums or {})
        if parts and (nums or media or label == "evergreen"):
            pw, page = chrome()
            try:
                compose(page, parts, media)
                url = latest_url(page, parts[0])
                if label == "thread" and url:
                    state["thread_url"] = url
                    try:
                        pin(page, url)
                    except Exception as e:  # never lose the posted record over a failed pin
                        log(f"pin failed: {e!r}"[:200])
            finally:
                page.close(); pw.stop()
            state["posts"].append({"date": today, "slot": slot[0], "kind": label, "text": parts[0], "url": url,
                                   "at": f"{t:%H:%M}", "media": str(media) if media else None})
            save(STATE, state); log(f"posted {label} at slot {slot[0]}: {url}")
        else:
            state["posts"].append({"date": today, "slot": slot[0], "kind": "skipped", "text": "", "url": None})
            save(STATE, state); log(f"slot {slot[0]}: nothing to post ({slot[1]})")
        return

    if article_due(state, t):
        return article(dry=False)

    if follow_tick(state, t):
        return

    # one reply per tick at most, spaced out
    sent_today = [r for r in state["replies"] if r["date"] == today]
    if not (REPLY_HOURS[0] <= t.hour < REPLY_HOURS[1]) or len(sent_today) >= REPLY_MAX:
        return
    if sent_today:
        last = dt.datetime.fromisoformat(sent_today[-1]["iso"])
        if t - last < dt.timedelta(minutes=random.Random(sent_today[-1]["iso"]).randint(*REPLY_GAP_MIN)):
            return
    queue = load(REPLIES, [])
    authors_today = {r["author"].lower() for r in sent_today}
    done_urls = {r["url"] for r in state["replies"]}
    for q in queue:
        if q.get("status"):
            continue
        age = t - dt.datetime.fromisoformat(q["posted"]).astimezone(IST)
        why = ("stale" if age > dt.timedelta(hours=MAX_POST_AGE_H) else "author done today"
               if q["author"].lower() in authors_today else "duplicate" if q["url"] in done_urls
               else "failed checks" if not reply_ok(q["reply"], state) else None)
        if why:
            q["status"] = "skipped: " + why
            continue
        pw, page = chrome()
        try:
            ok = reply(page, q["url"], q["reply"])
        finally:
            page.close(); pw.stop()
        q["status"] = "sent" if ok else "skipped: replies closed"
        if ok:
            state["replies"].append({"date": today, "iso": t.isoformat(), "author": q["author"], "url": q["url"],
                                     "text": q["reply"]})
            log(f"replied to @{q['author']}: {q['url']}")
        break
    save(REPLIES, queue); save(STATE, state)


def count(txt):
    """'413.6K Followers' -> 413600."""
    m = re.match(r"([\d.,]+)\s*([KM]?)", txt.strip())
    return int(float(m[1].replace(",", "")) * {"": 1, "K": 1e3, "M": 1e6}[m[2]]) if m else 0


def follow_tick(state, t):
    """At most one follow per tick: the first queued account that still checks out on its profile."""
    today = t.strftime("%Y-%m-%d")
    done = state.setdefault("follows", [])
    todays = [f for f in done if f["date"] == today]
    if not (REPLY_HOURS[0] <= t.hour < REPLY_HOURS[1]) or len(todays) >= FOLLOW_MAX:
        return False
    if todays and t - dt.datetime.fromisoformat(todays[-1]["iso"]) < dt.timedelta(
            minutes=random.Random(todays[-1]["iso"]).randint(*FOLLOW_GAP_MIN)):
        return False
    queue, seen = load(FOLLOWQ, []), {f["handle"].lower() for f in done}
    q = next((q for q in queue if not q.get("status") and q["handle"].lower() not in seen), None)
    if not q:
        return False
    pw, page = chrome()
    try:
        page.goto(f"https://x.com/{q['handle']}"); page.wait_for_timeout(random.randint(4000, 7000))
        check_warn(page, f"profile @{q['handle']}")
        box = page.locator('[data-testid="placementTracking"]').first
        if not page.locator('[data-testid="UserName"] [data-testid="icon-verified"]').count():
            q["status"] = "skipped: not verified"
        elif box.locator('[data-testid$="-unfollow"]').count():
            q["status"] = "skipped: already following"
        elif not box.locator('[data-testid$="-follow"]').count():
            q["status"] = "skipped: no follow button"
        else:
            box.locator('[data-testid$="-follow"]').first.click(); page.wait_for_timeout(4000)
            check_warn(page, f"follow @{q['handle']}")
            ok = box.locator('[data-testid$="-unfollow"]').count() > 0
            q["status"] = "followed" if ok else "skipped: follow did not stick"
            if ok:
                done.append({"date": today, "iso": t.isoformat(), "handle": q["handle"], "why": q["why"]})
                log(f"followed @{q['handle']} ({q['why']})")
    finally:
        page.close(); pw.stop()
    save(FOLLOWQ, queue); save(STATE, state)
    return True


def vet(page, handle):
    """Profile check: verified, active size, follows plenty of people back. None if it doesn't fit."""
    page.goto(f"https://x.com/{handle}"); page.wait_for_timeout(random.randint(3500, 6000))
    if not page.locator('[data-testid="UserName"] [data-testid="icon-verified"]').count():
        return None
    if page.locator('[data-testid="placementTracking"] [data-testid$="-unfollow"]').count():
        return None   # already following
    get = lambda suf: page.locator(f'a[href$="/{suf}"]')
    fing = count(get("following").first.inner_text()) if get("following").count() else 0
    fers = count(get("verified_followers").first.inner_text()) if get("verified_followers").count() else 0
    # 7 Dec: 1 follow-back from 17 at ratio >= 0.5. Now only accounts that follow MORE people than follow them,
    # and a bio that says it follows back goes to the front of the queue.
    if not (100 <= fers <= 50000 and fing >= 300 and fing >= fers):
        return None
    bio = page.locator('[data-testid="UserDescription"]')
    fb = bool(bio.count() and FOLLOWS_BACK.search(bio.first.inner_text()))
    return {"handle": handle, "why": f"verified, {fers} followers, follows {fing}" + (", bio: follows back" if fb else ""), "fb": fb}

SEARCHES = ['"follow back" crypto filter:blue_verified', '"follow back" bitcoin filter:blue_verified',
            '#followback trading filter:blue_verified']

FOLLOWS_BACK = re.compile(r"follow\s*back|followback|#?ifb\b|#?f4f\b|#?fbo\b|i follow back|100% follow", re.I)


def scout(posts=10, max_new=25):   # 7 Dec: posts 4 -> 10, the queue ran dry at 13 follows a day
    """Queue: verified followers we don't follow back yet, then verified repliers under fresh posts from TARGETS."""
    queue = load(FOLLOWQ, [])
    have = {q["handle"].lower() for q in queue} | {f["handle"].lower() for f in load(STATE, {}).get("follows", [])}
    new, t0 = [], len(queue)
    pw, page = chrome()
    try:
        page.goto(f"https://x.com/{ME}/verified_followers"); page.wait_for_timeout(6000)
        check_warn(page, "verified_followers")
        for c in page.locator('[data-testid="primaryColumn"] [data-testid="UserCell"]').all():   # not the sidebar
            h = re.search(r"@(\w+)", c.inner_text())
            if h and "Follows you" in c.inner_text() and c.locator('[data-testid$="-follow"]').count()                     and h[1].lower() not in have:
                new.append({"handle": h[1], "why": "verified follower, follow back", "fb": True}); have.add(h[1].lower())
        repliers = []
        for cand in load(CANDS, [])[:posts]:
            page.goto(cand["url"]); page.wait_for_timeout(random.randint(5000, 8000))
            for art in page.locator('[data-testid="primaryColumn"] article').all()[1:15]:
                name = art.locator('[data-testid="User-Name"]')
                if name.count() and name.locator('[data-testid="icon-verified"]').count():
                    h = re.search(r"@(\w+)", name.first.inner_text())
                    if h and h[1].lower() not in have and h[1] != ME and h[1] not in repliers:
                        repliers.append(h[1])
        for s in SEARCHES:   # 8 Dec: replies alone found 2 a day; verified posters who say they follow back
            page.goto("https://x.com/search?f=live&q=" + quote(s)); page.wait_for_timeout(random.randint(5000, 8000))
            check_warn(page, "search")
            for name in page.locator('[data-testid="primaryColumn"] article [data-testid="User-Name"]').all()[:20]:
                h = re.search(r"@(\w+)", name.inner_text())
                if h and h[1].lower() not in have and h[1] != ME and h[1] not in repliers:
                    repliers.append(h[1])
        for h in repliers:
            if len(new) >= max_new:
                break
            v = vet(page, h); have.add(h.lower())
            if v:
                new.append(v)
    finally:
        page.close(); pw.stop()
    pending = [q for q in queue if not q.get("status")]   # stable sort below: follow-backs first, the rest keep order
    save(FOLLOWQ, [q for q in queue if q.get("status")] + sorted(pending + new, key=lambda x: not x.get("fb"))); log(f"scout: queued {len(new)} to follow ({len(queue) + len(new) - t0} new)")
    print(len(new), "queued")


def collect():
    """Newest original posts (< 3 h old) from TARGETS, for the reply writer."""
    state = load(STATE, {"posts": [], "replies": []})
    done = {r["url"] for r in state["replies"]} | {q["url"] for q in load(REPLIES, [])}
    out, t = [], dt.datetime.now(dt.timezone.utc)
    pw, page = chrome()
    try:
        for h in TARGETS:
            page.goto(f"https://x.com/{h}"); page.wait_for_timeout(random.randint(3500, 6000))
            for art in page.locator("article").all()[:5]:
                if art.locator('[data-testid="socialContext"]').count():   # pinned / repost
                    continue
                tm = art.locator("time")
                if not tm.count():
                    continue  # ads have no time
                when = dt.datetime.fromisoformat(tm.first.get_attribute("datetime").replace("Z", "+00:00"))
                url = "https://x.com" + art.locator('a[href*="/status/"]:has(time)').first.get_attribute("href")
                text = art.locator('[data-testid="tweetText"]').first.inner_text() if art.locator(
                    '[data-testid="tweetText"]').count() else ""
                if t - when < dt.timedelta(hours=3) and len(text) > 40 and url not in done and f"/{h}/" in url:
                    out.append({"author": h, "url": url, "posted": when.isoformat(), "text": text[:600]})
    finally:
        page.close(); pw.stop()
    out.sort(key=lambda c: c["posted"], reverse=True)
    save(CANDS, out); log(f"collected {len(out)} candidates")
    print(len(out), "candidates")


def bio():
    cfg = load(POSTS, {})
    pw, page = chrome()
    try:
        page.goto("https://x.com/settings/profile"); page.wait_for_timeout(5000)
        page.locator('textarea[name="description"]').fill(cfg["bio"])
        page.locator('input[name="url"]').fill(cfg.get("url", ""))
        page.locator('input[name="location"]').fill("")
        page.locator('[data-testid="Profile_Save_Button"]').click()
        page.locator('[data-testid="Profile_Save_Button"]').wait_for(state="detached", timeout=60000)  # leaving early drops the save
    finally:
        page.close(); pw.stop()
    log("bio updated")


CLAUDE = r"D:\Tools\claude\claude.exe"  # own copy: npm auto-updates leave a 500-byte placeholder in the npm bin


def write(n=7):
    """One Sonnet call turns candidates.json into replies.json entries; reply_ok() still checks each one."""
    import subprocess
    cands = load(CANDS, [])[:25]
    if not cands:
        return log("write: no candidates")
    prompt = ((X / "reply-rules.md").read_text(encoding="utf-8").replace("{n}", str(n))
              + "\n\nALREADY REPLIED TODAY: "
              + ", ".join({r["author"] for r in load(STATE, {"replies": []})["replies"]
                           if r["date"] == f"{now():%Y-%m-%d}"} | {q["author"] for q in load(REPLIES, [])
                                                                    if not q.get("status")}) + "\n\nPOSTS:\n" + json.dumps(cands, ensure_ascii=False, indent=0))
    env = dict(os.environ, CLAUDE_CONFIG_DIR=r"D:\ClaudeProfiles\B")
    out = subprocess.run([CLAUDE, "-p", "--model", "sonnet"], input=prompt, capture_output=True, text=True,
                         encoding="utf-8", env=env, cwd=str(X), timeout=600).stdout
    m = re.search(r"\[.*\]", out, re.S)
    if not m:
        return log(f"write: no JSON from claude: {out[:200]!r}")
    by_url = {c["url"]: c for c in cands}
    state, queue = load(STATE, {"posts": [], "replies": []}), load(REPLIES, [])
    queued = {q["url"] for q in queue}
    added = 0
    for r in json.loads(m[0]):
        c = by_url.get(r.get("url"))
        if c and c["url"] not in queued and reply_ok(r.get("reply", ""), state):
            queue.append({**c, "reply": r["reply"].strip()}); queued.add(c["url"]); added += 1
    save(REPLIES, queue); log(f"write: queued {added} replies")
    print(added, "replies queued")


def feed():
    collect(); write()
    try:
        scout()
    except Exception as e:   # following is extra: never lose the reply feed over it
        log(f"scout failed: {e!r}"[:200])


def status():
    s = load(STATE, {"posts": [], "replies": []}); today = now().strftime("%Y-%m-%d")
    print("STOP" if STOP.exists() else "running", "| thread:", s.get("thread_url"))
    print("posts today:", [(p["slot"], p["kind"]) for p in s["posts"] if p["date"] == today])
    print("replies today:", sum(r["date"] == today for r in s["replies"]),
          "| queued:", sum(not q.get("status") for q in load(REPLIES, [])))
    print("follows today:", sum(f["date"] == today for f in s.get("follows", [])),
          "| to follow:", sum(not q.get("status") for q in load(FOLLOWQ, [])))
    n = bot_numbers(); print("numbers:", n)


DOC = "ratishkrishnaa"


ARTICLES = X / "articles"
ARTICLE_EVERY = dt.timedelta(hours=44)   # owner 7 Dec: an article every 2 days (slack so the hour can drift)
ARTICLE_HOURS = (12, 14)
PASTE = """(html) => {const el = document.querySelector('[data-testid="composer"]'); el.focus();
  const d = new DataTransfer(); d.setData('text/html', html); d.setData('text/plain', html.replace(/<[^>]+>/g, ''));
  el.dispatchEvent(new ClipboardEvent('paste', {clipboardData: d, bubbles: true, cancelable: true}));}"""


def read_article(d):
    """article.md = yaml front matter (title, header, status) + markdown; [[img:file.png]] puts an image there."""
    import yaml
    _, head, body = (d / "article.md").read_text(encoding="utf-8").split("---", 2)
    meta = yaml.safe_load(head)
    chunks = re.split(r"\[\[img:([^\]]+)\]\]", body.strip())   # text, img, text, img, ...
    return meta, chunks


def next_article(state):
    done = {a["dir"] for a in state.get("articles", [])}
    for d in sorted(p for p in ARTICLES.iterdir() if (p / "article.md").exists()):
        meta, _ = read_article(d)
        if d.name not in done and meta.get("status") == "ready" and (d / meta["header"]).exists():
            return d
    return None


def article_due(state, t):
    last = max((dt.datetime.fromisoformat(a["iso"]) for a in state.get("articles", [])), default=None)
    return (ARTICLE_HOURS[0] <= t.hour < ARTICLE_HOURS[1] and (last is None or t - last >= ARTICLE_EVERY)
            and next_article(state) is not None)


def article(dry="--dry" in sys.argv):
    import markdown
    from socialbot_sites import set_file
    if STOP.exists():
        return log("STOP file present, article skipped")
    state = load(STATE, {"posts": [], "replies": []})
    d = next_article(state)
    if not d:
        return log("article: nothing ready")
    meta, chunks = read_article(d)
    pw, page = chrome()
    try:
        page.goto("https://x.com/compose/articles"); page.wait_for_timeout(5000)
        check_warn(page, "articles")
        page.locator('[aria-label="create" i], [aria-label="Create" i]').first.click()   # new draft
        title = page.locator('textarea[placeholder="Add a title"]'); title.wait_for(timeout=60000)
        set_file(page, 'input[data-testid="fileInput"]', d / meta["header"]); page.wait_for_timeout(6000)
        for name in ("Apply", "Save", "Done"):   # a crop dialog may follow the header upload
            b = page.get_by_role("button", name=name, exact=True)
            if b.count() and b.first.is_visible():
                b.first.click(); page.wait_for_timeout(2000); break
        title.fill(meta["title"])
        page.locator('[data-testid="composer"]').click()
        # all text in one paste with a marker paragraph per image: a paste after an image block is dropped by DraftJS
        md = "".join(c if i % 2 == 0 else f"\n\nIMGMARK{i // 2}\n\n" for i, c in enumerate(chunks))
        page.evaluate(PASTE, markdown.markdown(md.strip())); page.wait_for_timeout(3000)
        for k, c in enumerate(chunks[1::2]):
            mark = page.locator('[data-testid="composer"] [data-block]').filter(has_text=f"IMGMARK{k}").last
            mark.click(click_count=3); page.keyboard.press("Backspace"); page.wait_for_timeout(500)   # caret in the emptied block
            page.get_by_text("Insert", exact=True).first.click(); page.wait_for_timeout(1000)
            page.get_by_role("menuitem", name="Media").first.click()   # opens an "Insert" dialog with its own file input
            page.locator('[role="dialog"] input[data-testid="fileInput"]').wait_for(state="attached", timeout=30000)
            set_file(page, '[role="dialog"] input[data-testid="fileInput"]', d / c)
            page.locator('[role="dialog"]').wait_for(state="detached", timeout=60000); page.wait_for_timeout(4000)
        page.wait_for_timeout(5000)
        left = page.locator('[data-testid="composer"]').inner_text()
        imgs, want = left.count("Provide a caption"), len(chunks) // 2   # each inserted image gets a caption field
        if "IMGMARK" in left or imgs != want or len(left.split()) < 0.8 * len(md.split()):
            page.screenshot(path=str(d / "draft-failed.png"), full_page=True)
            raise RuntimeError(f"article body incomplete ({len(left.split())} of ~{len(md.split())} words, {imgs}/{want} images); draft left unpublished")
        page.wait_for_timeout(4000)
        page.screenshot(path=str(d / "draft.png"), full_page=True)
        if dry:
            return log(f"article dry run: draft left in X Articles, screenshot {d / 'draft.png'}")
        page.get_by_role("button", name="Publish", exact=True).first.click(); page.wait_for_timeout(3000)
        dlg = page.locator('[role="dialog"]').get_by_role("button", name="Publish", exact=True)
        if dlg.count():
            dlg.first.click()
        page.wait_for_timeout(8000)
        check_warn(page, "after article")
        url = latest_url(page, meta["title"])
    finally:
        page.close(); pw.stop()
    state.setdefault("articles", []).append({"dir": d.name, "iso": now().isoformat(), "title": meta["title"], "url": url})
    save(STATE, state); log(f"article published: {meta['title'][:60]} {url}")


def doc():
    """Owner 6 Dec: post as the doctor account. xbot.py doc "post" ["2/ ..." ...]; a thread gets pinned."""
    if STOP.exists():
        return log("STOP file present, doctor post skipped")
    parts = sys.argv[2:]
    if not parts or any(len(p) > 280 for p in parts):
        raise SystemExit("give 1+ parts, each 280 characters or fewer")
    pw, page = chrome(DOC)
    try:
        compose(page, parts)
        url = latest_url(page, parts[0], DOC)
        if url and len(parts) > 1:
            pin(page, url)
        log(f"doc: posted as @{DOC}: {url or 'posted, url not found'}")
        print(url or "posted, url not found")
    finally:
        try:
            as_account(page, ME)   # leave X on the bot account; xbot's own check is the backstop
        finally:
            page.close(); pw.stop()


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).parent))
    from common import Lock
    try:
        cmds = {"tick": tick, "collect": collect, "write": write, "feed": feed, "bio": bio, "status": status,
                "scout": scout, "doc": doc, "article": article}
        if sys.argv[1] == "status":
            status()
        else:
            with Lock("x"):   # doc switches the shared X login: never overlap it with a bot run
                cmds[sys.argv[1]]()
    except Exception as e:  # pythonw has no console: keep the error
        import traceback
        log(f"ERROR {sys.argv[1]}: {e!r}\n{traceback.format_exc()}")
        raise
