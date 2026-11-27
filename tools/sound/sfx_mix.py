"""KB-20 sound design: music + per-detail SFX, placed on words or seconds, music ducked under the voice.
Writes reels/dayN-en/assets/audio/bed.wav (the page plays voice.wav on its own track over it).
  python tools/sound/sfx_mix.py 101        (reads reels/day101-en/docs/sound.json)
sound.json: {"music": {"file": ..., "from": 24, "gain_db": -6, "duck_db": -7, "swell": [[t, db], ...]},
             "cues": [{"f": "2427", "at": 0 | ["word", n], "len": 4.0, "from": 0, "db": -24, "fade": 0.4, "loop": true}, ...],
             "level": -19}
"f" is a Mixkit id in D:\\QuantumReels\\sfx\\mixkit (or a path). Times in seconds; "at" can be [word, nth] from the voice."""
import json, os, re, subprocess, sys
import numpy as np
SR = 48000; MK = r"D:\QuantumReels\sfx\mixkit"
N = int(sys.argv[1]); R = f"reels/day{N}-en"; S = json.load(open(f"{R}/docs/sound.json", encoding="utf-8"))
dj = open(f"{R}/assets/data.js", encoding="utf-8").read()
WORDS = json.loads(re.search(r"WORDS = (\[.*?\]);", dj, re.S).group(1)); DUR = float(re.search(r"DURATION = ([\d.]+)", dj).group(1))
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
def t_at(x):
    if isinstance(x, (int, float)): return float(x)
    w, n = x[0], x[1]; off = x[2] if len(x) > 2 else 0; k = 0
    for t0, t1, word in WORDS:
        if norm(word) == w:
            k += 1
            if k == n: return t0 + off
    raise SystemExit(f"word {x} not found")
def load(f, start=0.0, length=None):
    p = f if os.path.exists(f) else next(os.path.join(MK, f + e) for e in (".wav", ".mp3") if os.path.exists(os.path.join(MK, f + e)))
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start)] + (["-t", str(length)] if length else []) + ["-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def fade(x, fi, fo):
    n = len(x); a = np.ones(n, np.float32)
    i = min(int(fi * SR), n // 2); o = min(int(fo * SR), n // 2)
    if i: a[:i] = np.linspace(0, 1, i)
    if o: a[-o:] = np.minimum(a[-o:], np.linspace(1, 0, o))
    return x * a[:, None]
L = int(DUR * SR) + SR; mix = np.zeros((L, 2), np.float32); sfx = np.zeros((L, 2), np.float32)
# voice envelope for ducking (smoothed RMS of voice.wav)
v = load(f"{R}/assets/audio/voice.wav")[:L]; env = np.zeros(L, np.float32)
e = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(4800) / 4800, "same")); env[:len(e)] = e
duck = np.clip(env / (np.percentile(e[e > 0], 60) + 1e-9), 0, 1)
duck = np.convolve(duck, np.ones(9600) / 9600, "same")   # 200 ms smooth, so the music breathes, not pumps
for c in S["cues"]:
    t = t_at(c["at"]); ln = c.get("len"); x = load(c["f"], c.get("from", 0), None if c.get("loop") else ln)
    if c.get("loop") and ln:
        reps = int(np.ceil(ln * SR / len(x))) + 1; x = np.concatenate([x] * reps)[: int(ln * SR)]
    x = fade(x, c.get("fade_in", c.get("fade", 0.02)), c.get("fade", 0.02)) * (10 ** (c.get("db", -20) / 20))
    i = int(t * SR); j = min(L, i + len(x)); sfx[i:j] += x[: j - i]
m = S["music"]; mus = load(m["file"], m.get("from", 0), DUR + 1)[:L]
g = np.full(L, 10 ** (m.get("gain_db", -6) / 20), np.float32)
if m.get("swell"):   # [[t, db], ...] piecewise-linear music level (the bed rises on the first note)
    pts = [(t_at(a), b) for a, b in m["swell"]]; ts = np.arange(L) / SR
    g *= 10 ** (np.interp(ts, [p[0] for p in pts], [p[1] for p in pts]) / 20)
g *= 10 ** ((m.get("duck_db", -7) * duck) / 20)
mus = fade(mus, m.get("fade_in", 1.2), 2.0)   # "fade_in": 0.02 = the drums hit on frame 0; mix[: len(mus)] += mus * g[: len(mus), None]
mix += sfx; mix = mix[: int((DUR + 0.2) * SR)]
out = f"{R}/assets/audio/bed.wav"; raw = out + ".raw.wav"
import wave
pk = float(np.abs(mix).max()) or 1.0; pcm = (np.clip(mix / max(pk, 1.0), -1, 1) * 32767).astype(np.int16)
with wave.open(raw, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"loudnorm=I={S.get('level', -19)}:TP=-3:LRA=11", "-ar", str(SR), out], check=True)
os.remove(raw); print("bed", out, f"{DUR:.2f}s", len(S["cues"]), "cues")
