"""Machine half of content/ship-checklist.md: nothing goes to the owner unless this passes.
  python tools/reel-kit/ship_check.py <reel.mp4> [--voice assets/audio/voice.wav]
Checks: video + audio streams, 1080x1920, length vs voice, the VOICE IS AUDIBLE in the final mix (envelope match with
voice.wav), loudness -17..-13 LUFS, true peak <= -1 dBTP, caption.txt present. Exit 1 with every failure listed."""
import json, os, re, subprocess, sys
import numpy as np

mp4 = os.path.abspath(sys.argv[1])
reel = os.path.dirname(mp4)
voice = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else os.path.join(reel, "assets", "audio", "voice.wav")
fails, notes = [], []

st = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration",
                                "-of", "json", mp4], capture_output=True, text=True).stdout or "{}")
kinds = [s["codec_type"] for s in st.get("streams", [])]
dur = float(st.get("format", {}).get("duration", 0))
v = next((s for s in st.get("streams", []) if s["codec_type"] == "video"), None)
if not v: fails.append("no video stream")
elif (v["width"], v["height"]) != (1080, 1920): fails.append(f"size {v['width']}x{v['height']}, not 1080x1920")
if "audio" not in kinds: fails.append("no audio stream")


def pcm(f, sr=8000):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                                        capture_output=True).stdout, np.int16).astype(np.float32)


def env(x, n=400):   # 50 ms RMS envelope
    x = x[: len(x) // n * n].reshape(-1, n)
    return np.sqrt((x ** 2).mean(1) + 1e-9)


if os.path.exists(voice) and "audio" in kinds:
    vd = len(pcm(voice)) / 8000
    if abs(vd - dur) > 1.5: fails.append(f"length {dur:.1f}s vs voice {vd:.1f}s")
    a, b = env(pcm(mp4)), env(pcm(voice))
    n = min(len(a), len(b)); a, b = np.log(np.maximum(a[:n], 30)), np.log(np.maximum(b[:n], 30))  # floor ~-60 dBFS: padded digital silence in the ref must not swamp r
    r = float(np.corrcoef(a, b)[0, 1]) if n > 20 else 0
    if r < 0.45: fails.append(f"VOICE MISSING or buried: final audio follows voice.wav at r={r:.2f} (needs >= 0.45)")
    else: notes.append(f"voice present (r={r:.2f})")
elif "audio" in kinds:
    fails.append(f"no voice file to check against: {voice}")

words = os.path.join(os.path.dirname(voice), "words.json")
if "audio" in kinds and os.path.exists(words) and "--no-listen" not in sys.argv:   # hear it: Whisper must find the script's words
    from faster_whisper import WhisperModel
    norm = lambda s: re.findall(r"[a-z0-9']+", s.lower())
    want = norm(" ".join(w[2] for w in json.load(open(words, encoding="utf-8"))))
    segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(pcm(mp4, 16000) / 32768, language=None if "-ta" in reel else "en")
    got = set(norm(" ".join(s.text for s in segs)))
    hit = sum(w in got for w in want) / max(1, len(want))
    if hit < 0.8: fails.append(f"Whisper heard only {hit:.0%} of the script's words (needs >= 80%): voice missing, buried or cut")
    else: notes.append(f"Whisper heard {hit:.0%} of the script")

if "audio" in kinds:
    o = subprocess.run(["ffmpeg", "-hide_banner", "-i", mp4, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)[-1])
    if not -17 <= I <= -13: fails.append(f"loudness {I} LUFS, outside -17..-13")
    if tp > -1: fails.append(f"true peak {tp} dBFS, above -1")
    notes.append(f"{I} LUFS, peak {tp}")

cap = os.path.join(reel, "docs", "caption.txt")
if not (os.path.exists(cap) and len(open(cap, encoding="utf-8").read().strip()) > 40): fails.append("docs/caption.txt missing or empty")

print(("FAIL: " + "; ".join(fails)) if fails else "PASS: " + "; ".join(notes))
sys.exit(1 if fails else 0)
