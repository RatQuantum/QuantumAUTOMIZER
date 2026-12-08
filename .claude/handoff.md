# Handoff (8 Dec 2026, 14:50, from the PC session on account B)

The owner asked for this: account B's weekly limit is at 90%. Continue on the laptop. Read CLAUDE.md first.

## Done today (do not repeat)
- clinic003-en (6 signs of low B12) is rendered and passed ship_check (r=0.82, 98% of the words heard). It is queued
  (`clinic-clinic003-en`) and was sent to the clinic Telegram channel with its caption.
- Indane day 17 (no cylinder-to-cylinder gas transfer) is rendered and passed ship_check (r=0.76). It is queued
  (`indane-day017`) and was sent to Telegram with its caption.
- ship_check.py: the voice envelope is now floored at about -60 dBFS (commit 86cdd16). A wrong voice track still fails.
- X scout: 6 follows queued. The poster queue merge fix and xbot are committed (e3d3dbb).
- `.cache/indane/vref.sh` (-fs moved to the output) and `snd.py` (D[17]; music -16 dB for day 17) are PC-only files.

## Waiting on the owner
- LinkedIn outreach: `content/social/linkedin-outreach.md` (Approved: no). Three questions need answers:
  1. Is the wording OK?
  2. DHA licence or exam?
  3. Any companies to leave out?

  Send nothing until the file says yes.

## Split (owner, 8 Dec 14:55: "maximise both accounts, don't let the system stop")
- PC, account B now: Indane day 18 (scene parts in .cache/indane/18, then build/sound/fin/queue). Then 19, 20.
- When B runs out: account A in the desktop app on this PC types /resume and carries on with Indane 19-20.
- Laptop: temple new render + clinic004 + the leftovers below. Indane is PC-only.
- Voices for Indane 17-20 are already made (reels/day0NN/voice, cta/voice). Scripts: reels/day0NN/script.md.

## Progress on the PC (B, 8 Dec ~15:30)
- Day 18: framing fixed, snd.py D[18] added (cue word "1906", not "1906." or "1906-க்கு"), caption.txt written.
  Rendering via `.cache/indane/d18fin.sh` (log d18fin.log). After it: check the ship_check line + final_sheet.jpg,
  then `poster.py add day018 --brand indane` and send to Telegram with caption.txt.
- Day 19: parts written in `.cache/indane/19/` (hose bend card fxHose, Durai/Ganesan(SEKAR)/Selvi). `d19.sh` builds it
  and shoots stills after day 18 (log d19.log, sheet studio/out/day019/stills_sheet.jpg). Then the snd.py D[19] map,
  sound.sh 19, fin.sh 019, caption, queue.
- Day 20: parts written in `.cache/indane/20/` (Kumar=ARUN outfit, Divya, Essaki Muthu; flare card, lighter string
  prop). `d20.sh` builds it + stills after day 19 (log d20.log). Then snd.py D[20], sound, fin, caption, queue.

## Next
1. Indane days 18-20: the pipeline is only on the PC (D:\QuantumReels\IndaneReels has no git remote, and the per-day
   parts are in D:\QuantumReels\.cache\indane). On the laptop, skip this unless those folders were copied over.
   On the PC, use day 17 (`.cache/indane/17/`) as the template:
   1. `build.sh N KEY "gift"`
   2. Look at the stills.
   3. Add a D[N] entry to snd.py.
   4. `sound.sh N`
   5. `fin.sh 0NN`
   6. `poster.py add day0NN --brand indane`
2. Temple: the next new render (read `content/autopilot/temple/lessons.md` and the newest research file).
3. Leftovers:
   - Facebook link post for the Rat long video;
   - update the FrostRatG handoff and youtube-plan.md;
   - Telegram "database is locked" errors (not investigated).

## Rules carried over
- Run one heavy GPU/RAM job at a time. clinic003 died of mkl_malloc OOM when it overlapped a build.
- Audio-only fixes: re-mix and re-mux, never re-render.
- Git identity for commits: `-c user.name=Claude -c user.email=noreply@anthropic.com`, plus the attribution lines.
