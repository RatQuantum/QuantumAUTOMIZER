"""KB-25 emotional narrator: Chatterbox TTS (free, local, D:\\Tools\\chatterbox) reads each script line with an emotion level,
in the timbre of our own synthetic Kokoro narrator (am_michael reference clip; no real person's voice is ever used).
Writes reels/dayN-en/assets/audio/cb_<line>.wav; voice_build.py then uses those instead of Kokoro (same FX, timings, whisper).
  D:\\Tools\\chatterbox\\.venv\\Scripts\\python.exe tools/reel-kit/chatter_voice.py reels/day102-en [--ref D:\\QuantumReels\\models\\narrator_ref.wav]
Script rows: [id, text, mood]. mood -> (exaggeration, cfg_weight): higher exaggeration = more emotion; lower cfg = slower, more dramatic."""
import argparse, json, os, sys
import torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ap = argparse.ArgumentParser(); ap.add_argument("reel"); ap.add_argument("--ref", default=r"D:\QuantumReels\models\narrator_ref.wav")
ap.add_argument("--only", default="", help="comma-separated line ids to regenerate (e.g. c6); the other cb_ takes are kept"); a = ap.parse_args()
ONLY = set(filter(None, a.only.split(",")))
MOOD = {"hype": (1.0, 0.35), "urgent": (0.85, 0.45), "punch": (0.8, 0.45), "awe": (0.75, 0.3), "whisper": (0.45, 0.3), "warm": (0.6, 0.4), "calm": (0.5, 0.45), "": (0.6, 0.45)}
dev = "cuda" if torch.cuda.is_available() else "cpu"
m = ChatterboxTTS.from_pretrained(device=dev)
A = os.path.join(a.reel, "assets", "audio"); os.makedirs(A, exist_ok=True)
for row in json.load(open(os.path.join(a.reel, "docs", "script.json"), encoding="utf-8")):
    k, text = row[0], row[1]
    if ONLY and k not in ONLY: continue
    ex, cfg = MOOD.get(row[2] if len(row) > 2 else "", MOOD[""])
    torch.manual_seed(1234)   # deterministic take
    wav = m.generate(text, audio_prompt_path=a.ref, exaggeration=ex, cfg_weight=cfg)
    ta.save(os.path.join(A, f"cb_{k}.wav"), wav, m.sr); print("line", k, row[2] if len(row) > 2 else "", f"ex {ex} cfg {cfg}", flush=True)
