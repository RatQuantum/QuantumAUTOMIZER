# Handoff: moving reel production to the owner's Windows laptop (Nov 23)

Read `CLAUDE.md`, `content/knowledge-base.md` (KB-15 to KB-17 are the newest) and `content/reel-rules.md` first.

## Where things stand
- Days 61-90 and Arjuna's Charioteer Parts 1-5 are delivered. Part 5 scored 100 on the retention brain.
- Next: **Days 91-95 with Blender** (owner's request: "elevate more with blender"), then Part 6 once the owner reports the Part 5 vote (A = ask Krishna why He's smiling, B = run to the fallen giant).
- Rules from the last batch: every shot in the first 3 s must move (push-in or hit); a "but/wait" twist at least every 14 s; water goes through `WATER()` in `tools/reel-kit/ep/storykit.js` (KB-17).
- Krishnaa Clinic: Day 1A/1B done; the real Instagram handle is still unknown (placeholder `@krishnaaclinic`). Build Days 2-7 only when the owner says go. The doctor reviews every clinic script.

## Laptop layout (everything on D:, C: is small)
```
D:\QuantumReels\QuantumAUTOMIZER   <- this repo, branch claude/quirky-euler-qhw92g
D:\QuantumReels\models\kokoro      <- kokoro-v1.0.onnx + voices-v1.0.bin
D:\QuantumReels\venv               <- Python venv
D:\QuantumReels\refs               <- owner's reference videos/songs (NEVER commit)
D:\QuantumReels\.cache             <- npm, temp, Blender temp, Hugging Face cache
```
Environment variables (set once with `setx`): `KOKORO_DIR`, `HF_HOME=D:\QuantumReels\.cache\hf`, `TEMP`/`TMP`.

## Pipeline (unchanged)
- Voice: `python tools/reel-kit/voice_build.py ...` (Kokoro, free). Narrator `am_michael` 1.08 for the temple series.
- Word timings: faster-whisper `medium`.
- Render: `npm run render` inside each `reels/<name>/` (HyperFrames). Finish with loudnorm -14.5 LUFS and a cover at 0.8 s.
- Score: `python -I tools/reel-kit/brain/retention_brain.py <mp4> --ref <ref mp4> --words <words.json>`.
- Blender: owner installs the `ahujasid/blender-mcp` addon; the `blender` MCP tools drive it. Use Blender (Cycles/EEVEE) for hero shots and render image sequences into the reel, keep captions and overlays in HyperFrames.

## Big files to the phone
Files over 30 MB can't reach the phone through Claude. `tools/send_telegram.py <files>` sends them to the owner's Telegram
Saved Messages (Telethon, up to 2 GB); Day 91's `tools/finish.py` calls it after every render. Setup and login steps are at
the top of the script. The session lives in `D:\QuantumReels\.cache\telegram\` (never commit it).

## Never
Commit mp4s, covers, renders, reference videos or songs, the owner's face or photos. Paste keys in chat. Post anywhere without approval. Use ElevenLabs or clone real voices.

## Resume here (Nov 26)

Days 91-106 are built and rendered (`reels/dayN-en`, captions and alt text in `content/captions/`, rows in `content/formats.md`).
Day 101 is the anime/OpenToonz one (KB-19/20); Days 102-106 use the Chatterbox emotional voice (KB-25), per-word Mixkit SFX
(`docs/sound.json`, `tools/sound/sfx_mix.py`), ~30-37 s looping cuts (KB-21) and question-chain scripts (KB-26). Day 106
(Draupadi's one grain) rendered last on Nov 26, score 100; send it with `tools/send_telegram.py` if it hasn't reached the phone.
- Anime pipeline (Day 101): ComfyUI `D:\Tools\comfyui` (Animagine XL 4.0) -> `tools/toonz/comfy_gen.py` stills -> `depth_cam.py`
  (DepthFlow) + `live_face.py` (LivePortrait) -> `day_toonz.py` (OpenToonz plate) -> `tools/reel-kit/ep/day_build.py`.
  Match future Krishna stills to "face 1" (`D:\QuantumReels\opentoonz\day101\stills\kface.png`): serene, about 19, golden halo,
  lotus-flame crown, yellow shawl. Keep prompt weights at 1.2 or below with a short negative.
- Voice: `tools/reel-kit/chatter_voice.py` (close ComfyUI first: the GPU runs out of memory), then `day_build.py N --stages voice,page,bed,render,send`
  (env: PYTHONUTF8=1, SONIC_PI_SAMPLES, KOKORO_DIR).
- Next: Day 107. Read the KB checklist (items 13-16 are new) before planning it.
