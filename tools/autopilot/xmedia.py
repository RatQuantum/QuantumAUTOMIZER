"""Images and short videos for @QuantumAutomize, drawn from the paper bot's own data (owner 7 Dec: 2 images + 2 videos
a day). Everything is a real chart of real logged numbers: no stock art, no AI pictures of charts.

    python xmedia.py crowd|trades|overnight|week [--out DIR]   -> prints the file path and the post text

crowd     image: 7 days of BTC with the StockTwits crowd's bullish share under it
trades    image: BTC, last 48 h, with every main-70 entry and exit marked
overnight video (~16 s): BTC over the last 12 h drawing itself, trades popping in
week      video (~16 s): 7 days of BTC with the crowd share, drawing itself"""
import datetime as dt, json, random, sqlite3, subprocess, sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import animation
from matplotlib.offsetbox import AnnotationBbox, OffsetImage

DB = r"D:\QuantumTrader\data\qtrader.db"
ROOT = Path(__file__).resolve().parents[2]
AVATAR = ROOT / "content" / "accounts" / "quantumautomize" / "profile-picture-1024.jpg"
MUSIC = Path(r"D:\QuantumReels\sfx\mixkit\music")
OUT = Path(r"D:\QuantumReels\.cache\xmedia")
BG, FG, DIM, GOLD, RED, GREEN = "#0e1116", "#e9e6df", "#8a8f98", "#f2b632", "#e5484d", "#30a46c"
UTC = dt.timezone.utc


def q(sql, *a):
    return sqlite3.connect(DB).execute(sql, a).fetchall()


def ts(s):
    return dt.datetime.fromisoformat(s)


def btc(hours):
    since = (dt.datetime.now(UTC) - dt.timedelta(hours=hours)).isoformat()
    return [(ts(t), p) for t, p in q("select ts, price from prices where symbol='BTC' and ts>=? order by ts", since)]


def crowd(hours):
    since = (dt.datetime.now(UTC) - dt.timedelta(hours=hours)).isoformat()
    return [(ts(t), s * 100) for t, s in q("select ts, share from snapshots where symbol='BTC' and ts>=? order by ts", since)]


def trades(hours):
    since = (dt.datetime.now(UTC) - dt.timedelta(hours=hours)).isoformat()
    out = []
    for t, typ, js in q("select ts, type, json from events where account='main-70' and type in ('open','close') "
                        "and ts>=? order by ts", since):
        j = json.loads(js)
        if j.get("symbol") == "BTC":
            out.append((ts(t), typ, j.get("side"), j.get("price") or j.get("exit") or j.get("entry"), j.get("pnl")))
    return out


def frame(fig_px=(1600, 900)):
    fig = plt.figure(figsize=(fig_px[0] / 100, fig_px[1] / 100), dpi=100, facecolor=BG)
    plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": FG, "axes.labelcolor": DIM,
                         "xtick.color": DIM, "ytick.color": DIM})
    return fig


def style(ax):
    ax.set_facecolor(BG)
    for s in ax.spines.values():
        s.set_visible(False)
    ax.grid(color="#222831", lw=0.8)
    ax.tick_params(labelsize=13)


def brand(fig, title, sub):
    fig.text(0.05, 0.93, title, fontsize=30, weight="bold", color=FG)
    fig.text(0.05, 0.885, sub, fontsize=15, color=DIM)
    fig.text(0.95, 0.03, "@QuantumAutomize  ·  paper trading, logged live  ·  not advice", fontsize=12, color=DIM, ha="right")
    if AVATAR.exists():
        img = plt.imread(str(AVATAR))
        ab = AnnotationBbox(OffsetImage(img, zoom=72 / img.shape[0] * fig.dpi / 100), (0.93, 0.92),
                            xycoords="figure fraction", frameon=False)
        fig.add_artist(ab)


def money(p):
    return f"{p:,.0f}"


# ---------- images ----------

def img_crowd(path):
    px, cr = btc(24 * 7), crowd(24 * 7)
    fig = frame()
    a1 = fig.add_axes([0.07, 0.36, 0.88, 0.46]); a2 = fig.add_axes([0.07, 0.09, 0.88, 0.22], sharex=a1)
    for a in (a1, a2):
        style(a)
    a1.plot([t for t, _ in px], [p for _, p in px], color=GOLD, lw=2.4)
    a2.fill_between([t for t, _ in cr], [s for _, s in cr], 50, color=GREEN, alpha=0.5, where=[s >= 50 for _, s in cr])
    a2.fill_between([t for t, _ in cr], [s for _, s in cr], 50, color=RED, alpha=0.5, where=[s < 50 for _, s in cr])
    a2.axhline(50, color=DIM, lw=1); a2.set_ylim(0, 100); a2.set_ylabel("% bullish", fontsize=13)
    a1.set_ylabel("BTC (USD)", fontsize=13); plt.setp(a1.get_xticklabels(), visible=False)
    a2.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d %b"))
    first, last = px[0][1], px[-1][1]
    chg = (last / first - 1) * 100
    brand(fig, f"The crowd says {cr[-1][1]:.0f}% bullish. BTC {money(last)}.",
          f"7 days of BTC ({chg:+.1f}%) and the StockTwits crowd under it. The bot trades against the crowd's extremes.")
    fig.savefig(path, facecolor=BG); plt.close(fig)
    lean = "bullish" if cr[-1][1] >= 50 else "bearish"
    hi = max(cr, key=lambda x: x[1]); lo = min(cr, key=lambda x: x[1])
    return (f"The StockTwits crowd is {cr[-1][1]:.0f}% {lean if lean == 'bullish' else 'bullish (so mostly bearish)'} on BTC right now.\n\n"
            f"This week it swung from {lo[1]:.0f}% to {hi[1]:.0f}%. BTC moved {chg:+.1f}% over the same 7 days.\n\n"
            "My bot reads the crowd as a contrarian signal. Paper trades only, logged as they happen. Not advice.")


def img_trades(path):
    px, tr = btc(48), trades(48)
    fig = frame(); a = fig.add_axes([0.07, 0.09, 0.88, 0.73]); style(a)
    a.plot([t for t, _ in px], [p for _, p in px], color=GOLD, lw=2.4)
    wins = losses = 0
    for t, typ, side, p, pnl in tr:
        if p is None:
            continue
        if typ == "open":
            a.scatter([t], [p], marker="v" if side == "short" else "^", s=260, color=RED if side == "short" else GREEN,
                      zorder=5, edgecolor=FG, lw=1)
        else:
            good = (pnl or 0) >= 0; wins += good; losses += not good
            a.scatter([t], [p], marker="X", s=220, color=GREEN if good else RED, zorder=5, edgecolor=FG, lw=1)
    a.set_xlabel("UTC", fontsize=12); a.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d %b %H:%M")); a.set_ylabel("BTC (USD)", fontsize=13)
    n_open = sum(1 for x in tr if x[1] == "open")
    brand(fig, f"Every BTC trade my bot took in 48 hours: {n_open}",
          "▲ long in   ▼ short in   ✕ out (green = profit, red = loss). Nothing deleted, losers included.")
    fig.savefig(path, facecolor=BG); plt.close(fig)
    return (f"Every BTC trade my bot took in the last 48 hours, on one chart: {n_open} entries, "
            f"{wins} closed green, {losses} closed red.\n\nI post the losers too. That's the point of the chart. "
            "Paper trades, not advice.")


# ---------- videos ----------

def vid(path, kind):
    hours = 12 if kind == "overnight" else 24 * 7
    px = btc(hours); tr = trades(hours) if kind == "overnight" else []; cr = crowd(hours) if kind == "week" else []
    W = (1080, 1080); fps, secs = 30, 14
    fig = frame(W); a = fig.add_axes([0.1, 0.12, 0.84, 0.62]); style(a)
    xs = [t for t, _ in px]; ys = [p for _, p in px]
    a.set_xlim(xs[0], xs[-1]); pad = (max(ys) - min(ys)) * 0.12 or 50; a.set_ylim(min(ys) - pad, max(ys) + pad)
    a.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%H:%M" if kind == "overnight" else "%d %b"))
    a.xaxis.set_major_locator(matplotlib.ticker.MaxNLocator(5))
    a.set_xlabel("UTC", fontsize=12)
    a.plot(xs, ys, color=DIM, lw=1.6, alpha=0.35)   # the whole path faint from frame 0: X uses frame 0 as the thumbnail
    line, = a.plot([], [], color=GOLD, lw=3.2); dot, = a.plot([], [], "o", color=GOLD, ms=12)
    chg = (ys[-1] / ys[0] - 1) * 100
    title = (f"BTC, the last 12 hours: {chg:+.1f}%" if kind == "overnight" else f"BTC this week: {chg:+.1f}%")
    sub = ("Gold: price.  Arrows: my bot's trades as they happened." if kind == "overnight"
           else "Gold: price.  Number: how bullish the StockTwits crowd was at that moment.")
    brand(fig, title, sub)
    big = fig.text(0.5, 0.79, "", fontsize=40, weight="bold", ha="center", color=FG)
    marks = []
    n = fps * secs; hold = fps * 2

    def upd(i):
        k = max(2, int(len(xs) * min(1, i / (n - hold))))
        line.set_data(xs[:k], ys[:k]); dot.set_data([xs[k - 1]], [ys[k - 1]])
        now = xs[k - 1]
        if kind == "week" and cr:
            share = min(cr, key=lambda c: abs((c[0] - now).total_seconds()))[1]
            big.set_text(f"${money(ys[k - 1])}    crowd {share:.0f}% bullish")
        else:
            big.set_text(f"${money(ys[k - 1])}")
        for t, typ, side, p, pnl in tr:
            if p is not None and t <= now and (t, typ) not in marks:
                marks.append((t, typ))
                if typ == "open":
                    a.scatter([t], [p], marker="v" if side == "short" else "^", s=420,
                              color=RED if side == "short" else GREEN, zorder=5, edgecolor=FG, lw=1.2)
                else:
                    a.scatter([t], [p], marker="X", s=360, color=GREEN if (pnl or 0) >= 0 else RED, zorder=5,
                              edgecolor=FG, lw=1.2)
        return line, dot, big

    raw = Path(str(path) + ".raw.mp4")
    animation.FuncAnimation(fig, upd, frames=n, blit=False).save(
        str(raw), writer=animation.FFMpegWriter(fps=fps, codec="libx264", extra_args=["-pix_fmt", "yuv420p", "-crf", "18"]))
    plt.close(fig)
    bed = random.Random(path.name).choice(sorted(MUSIC.glob("*.mp3")))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-ss", "8", "-i", str(bed), "-map", "0:v", "-map", "1:a",
                    "-af", f"afade=t=in:d=0.5,afade=t=out:st={secs - 1.5}:d=1.5,loudnorm=I=-16:TP=-1.5",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", str(path)], check=True)
    raw.unlink()
    if kind == "overnight":
        n_in = sum(1 for x in tr if x[1] == "open")
        return (f"BTC over the last 12 hours, {chg:+.1f}%, in 14 seconds. "
                + (f"The arrows are my bot's {n_in} trade{'s' * (n_in != 1)}, placed live." if n_in else
                   "My bot didn't take a single BTC trade. Sitting out is a position too.")
                + "\n\nPaper trading, not advice.")
    return (f"BTC this week, {chg:+.1f}%, in 14 seconds, with the StockTwits crowd's mood next to the price.\n\n"
            "Compare the crowd's mood with what price did next. Paper trading, not advice.")


MAKERS = {"crowd": ("png", img_crowd), "trades": ("png", img_trades),
          "overnight": ("mp4", lambda p: vid(p, "overnight")), "week": ("mp4", lambda p: vid(p, "week"))}


def make(kind, out=OUT):
    ext, fn = MAKERS[kind]
    out.mkdir(parents=True, exist_ok=True)
    path = out / f"{kind}-{dt.datetime.now():%Y%m%d-%H%M}.{ext}"
    text = fn(path)
    assert path.exists() and path.stat().st_size > 10_000, path
    assert len(text) <= 280, len(text)
    return path, text


if __name__ == "__main__":
    kind = sys.argv[1]
    out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else OUT
    p, t = make(kind, out)
    print(p); print(t)
