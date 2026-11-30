# Knowledge base: what we've learned about making reels grow

Read this before planning any reel or series. Every entry is either a reference video the owner sent (summarised,
never stored) or our own account data. Each entry ends with **→ For us**: what it changes in how we build.
Newest first. When a new lesson contradicts an old one, our own data wins over any reference.

---

## KB-30 · "Rich vs Poor, Part 1" (owner sent, Nov 29): a serial that ends on a cliffhanger

A 79.8 s Roblox-style story, first person, 334 words at **4.3 words/s**, voice from frame 0 to 77.1 s, then a 3 s
"PART 2" card. Measured shape:
- **0-4 s, rule + in medias res:** "In this town, if anyone climbs the wall, the whole town starves." / "And right now,
  I'm halfway up." A forbidden act with a cost to everyone, and the narrator already doing it.
- **4-26 s, the world's rules in one-fact lines:** who lives where, who carries goods, who holds the only key. One
  character is planted with three "harmless" facts: Mr. Jeffrey has the only key, he is the poorest, he begs everyone
  not to climb. (He is the answer to the final question.)
- **27-47 s, motive and obstacles:** the 18th birthday, "I wanted to be rich", tools cost more than the house, stolen
  carrots as spikes, the town pointing, a carrot snaps, "I almost fell".
- **48-73 s, a ladder of reveals,** each answer opening a bigger question (KB-26): the rich side looks the same as ours
  -> a kid there points at OUR side as "rich" -> "So where was all the money going?" -> a golden staircase above the
  clouds -> a golden house -> on the TV screen is the narrator himself, watched.
- **74-77 s, the cliffhanger is withheld identity, not danger:** "The chair started to turn, and it was someone I
  knew." The face is never shown. "Follow for part two." The planted clue lets viewers guess (comments) but not be sure
  (follow).
- **Picture:** colour carries the story: grey stone and blue sky for the poor town, pink sky at the turn, everything
  gold at the reveal. A wall shot recurs as the spine of the story. A word-by-word white caption, small and centred.
- **Sound:** one steady, heavily compressed bed under the voice (LRA 1.9 LU, every 4 s window within 2.5 dB; quiet
  overall at -20 LUFS). No drops. On the last line the low end falls away (bass/mid 0.40 -> 0.14 in the final
  window): the music thins out under "someone I knew" and leaves the voice exposed.

**→ For us: a new serial format, "Krishna serials" (Part 1 / 2 / 3...):**
1. First person ("I"), told by someone inside the story (a servant, a cowherd boy, a guard), never by "Krishna".
2. Line 1 = the rule of the world + the forbidden act. Line 2 = "And right now, I'm..." (in medias res).
3. Plant the answer early in plain sight: one character gets 2-3 innocent facts in the setup.
4. 60-80 s at about 4 words/s; a reveal ladder in the second half where every answer asks a bigger question.
5. End on withheld identity or a withheld choice, mid-gesture (a chair turning, a door opening, a face in shadow).
   Last words: "Follow for part two." Then a 2-3 s PART 2 card. No "Comment X" CTA on a cliffhanger part. The comment
   bait is the guess ("Who was it?").
6. Music: one steady bed with no drops, thinning out to almost nothing under the final line.
7. Colour script per part: an everyday palette that turns to one strong colour at the reveal.
8. Part 2 opens with the frame Part 1 ended on ("Last time, the chair turned...") so new viewers catch up in 3 s.
**Build notes (Day 116 = Syamantaka Part 1):** `story.ts` sets `END_CARD = B(<last line>, "follow")`, `CTA_LABEL =
"FOLLOW FOR"`, `CTA_WORD = "PART 2"`, `TOTAL = VOICE_END + 75` (the card holds 2.5 s); `overlays.tsx` reads `CTA_LABEL`.
Sound: the music swell steps down from "and" on the last real line to about -30 dB under "Follow for part two"
(KB-30 #6). Caption ends with a guessing question ("Who do you think is in the cave?") + "Follow for Part 2", no keyword CTA.
Serial order (owner, Nov 29): Syamantaka (4 parts) -> Barbarik -> Jarasandha.

---

## KB-31 · Reverse-engineered: the parachute-hole short (owner sent, Nov 28; @whothefukboris, 720x1280 60 fps, 55.5 s)

This is the house style `cartoon-3d-short` was built from (our `cast.ts` still carries the template's title, "Stopped by
Thin Air"). Measured from the file (frames every 1 s, Whisper word times, frame-difference motion, EBU R128):
- **Story (25 lines, 255 words):** odd act as fact ("He cut a hole in the top of his own parachute.", 1.8 s) → "You see,"
  context + stakes (first parachute ever, jumps tomorrow) → rival copies it → night test fails ("swings wider and wider until
  it slams into the ground") → can't cancel, cuts a fist-sized hole → "Will it work? He has no idea." → rival spies, rips the
  hole "as wide as a wagon wheel" → the jump: the rival's perfect parachute opens, the hero sees the giant hole, "But it's too
  late." → second "You see," with an everyday analogy (a full bucket slops side to side; a parachute is that bucket upside
  down, full of air) → payoff: the sabotage made his hole just right; the rival swings "wider and wider, just like the
  dummy" (the last line calls back to the test: the loop). Exactly KB-29's formula, with the twist that the villain's act saves the hero.
- **Voice:** 4.6 words/s (~275 wpm), pauses between lines 0.1-0.3 s. Only 6.8 s of the 55.5 s has no speech.
- **Camera:** only 3 hard cuts. Instead the camera is moving in 70 % of frames (median frame change 16/255), and the framing
  changes about every 1.2 s (45 big jumps): a **snap push-in or pull-back over ~4 frames that lands on a new expression**
  (worried → eyes shut → sly), whips between sets, overheads of the crowd, inside-the-canopy looks up at the hole.
- **Sets:** dense and lived-in. Workshop at night with lamps, a city street of lit windows, a square with **hundreds of
  instanced townsfolk**, balloons over a valley at dawn, a cathedral square at noon. Warm bloom on every light; deep saturated
  skies; one strong colour motif (red/white stripes for the hero, purple/yellow for the rival) so we always know whose parachute it is.
- **Cast:** the same round-head card people we use, one clear prop/costume each (goggles + leather apron; tricorn, monocle,
  moustache). Expressions swap on the beat with a small pop.
- **Captions:** one word at a time, small (~5 % of frame height), white with a soft shadow, a little below the centre.
- **Sound:** -17.3 LUFS, LRA 2.4 (very compressed). In the pauses the bed sits only ~7 dB under the voice, bass-heavy:
  music + ambience are loud and constant, with SFX on actions.
**→ For us (both accounts; Indane uses the same studio):**
1. **Beat punches:** add a "punch" key to `story.ts` cameras: on chosen words the lens dollies 25-40 % closer (or back) over
   4 frames and the face swaps expression on the same frame. Target a framing change every ~1.5 s, not one per shot.
   Our Day 6 has 8 shots on slow rails: about one change every 5 s.
2. **Fill the sets:** instanced crowds (dozens to hundreds of simple card people) in every outdoor wide; lamps and lit windows
   with bloom in night scenes; nothing empty in frame (Day 6's sand lots and box-town are the weak frames).
3. **A colour per character's key object** (hero vs rival) carried through the whole story.
4. **Tighter voice:** keep the gap between lines at 0.1-0.3 s. Temple: TIGHT=1 already; Indane: trim the IndicF5 line gaps
   in the join step.
5. **The callback ending:** the last line repeats a phrase from the middle (the dummy, "wider and wider") so the loop lands.
6. Keep our captions bigger for Tamil (readability on phones won over size in KB-18); everything else above applies.

---

## KB-30 · "Steal my Claude prompt to break 1K views": a hook check before posting (owner sent, Nov 28; @minolee.mp4, 11 likes at 2 h)

27 s. Face-to-camera hook in front of a city window ("Steal my Claude prompt to break 1K views", title pinned at the top), then a
white stick figure on black pressing a stack of labelled buttons that grows one per line, each new button lit red: CLEAR HOOK →
3RD GRADE WORDS → NAMES + NUMBERS (or emotional) → BEST LINE FIRST → CUT THE FLUFF → PAYOFF LATE, then a close-up of the
figure frowning: "and make no mistakes". CTA in the caption: comment CLASS for a free live class. Too new to prove anything by
its numbers; the same creator's method is already the source of `IndaneReels/content/hook-bank.md`.
The six tests, as he runs them on a script before posting (Claude rewrites the hook when one fails):
1. **Clear hook:** plain, direct words; no setup before the point.
2. **3rd-grade words:** a 9-year-old understands every line.
3. **Names + numbers, or emotion:** a specific name or number, or a felt emotion, in the hook.
4. **Best line first:** the strongest line is not hiding after the first 10 s.
5. **Cut the fluff:** every line earns its place.
6. **Payoff late:** the hook, title card and thumbnail don't give away the answer.
Format note: the growing button stack is a cheap, readable way to show a list; each item lands on its word with a lit state.
**→ For us (both accounts):**
1. A hook-check gate before any voice is recorded: run `content/hook-check.md` (the prompt, in both repos) on the script and fix
   every FAIL. It does not replace checklist 4 and 14; it is the pass that checks them.
2. Test 6 applies to the **title card** too. Indane Day 6 broke it: the 0-3 s title says "உங்க வீட்டு நண்பன்", the line
   the reel pays off at 44 s. From Day 7 the title asks; the last line answers.
3. For Indane, "3rd-grade" means spoken Tamil a paati and a schoolchild both follow: no English jargon a customer wouldn't use.
4. The button-stack visual is a candidate for Indane list reels ("5 checks when the cylinder arrives"): each check lights up on its word.

---

## KB-29 · Owner: "install claude-shorts-skills and redo the animation and story with the 3D skill" (Nov 27)

Installed github.com/fahniazz/claude-shorts-skills (MIT) into `.claude/skills/` (cartoon-3d-short, captions, minecraft-shorts,
minecraft-story). Day 106 rebuilt with `cartoon-3d-short` in a new Remotion + three.js project `studio/` (copied from the Indane
studio, the same pinned deps: three 0.170.0, postprocessing 6.36.6, @react-three/postprocessing 3.0.4; `npm ls postprocessing`
must show one copy). Code-drawn 2D cast cards in a lit 3D world with ink lines, lens blur, bloom, grade and camera rails.
- Story: the skill's formula on top of KB-26: paradox hook as fact -> setting -> escalation -> stakes ("One curse from him could
  burn them all") -> "Wait." mystery -> **"You see,"** pivot with the real mechanism ("Krishna lives in every heart. When He is
  full, the whole world is full") -> payoff + CTA that loops into the hook. 34.8 s at TIGHT=1 HYPE=1.
- Picture: 11 shots over three sets (forest hermitage with the copper pot, river bank, a toy-model forest for the "You see" beat);
  KB-27 kept: 4 framings in the hook, lens kicks + radial zoom blur on impacts, one-word captions with red keys, gold CTA pill.
- Sound: 34 cues (one whoosh/hit per hard cut, magic sweeps into Krishna and the explainer, fire on "curse", campfire bed).
**→ For us (default from Day 107):**
1. Make a day: copy `studio/src/videos/day106/` to `dayNNN/`, edit `layout.ts` (sets), `home.ts` (geometry), `indfx.ts`
   (cast outfits: Krishna = blue skin, `hat: "crown"`, `plume` = peacock feather, `build: "tall"`), `story.ts` (shots keyed
   to words), `cast.ts` (who stands where per shot); register it in `studio/src/Root.tsx`.
2. Voice as before (`day_build.py N --stages voice`, TIGHT=1 HYPE=1), then `python -X utf8 studio/scripts/words_temple.py N`,
   then `tools/sound/sfx_mix.py N`, mix voice + bed with loudnorm -14 to `studio/out/dayNNN/mix.wav`.
3. In `studio/`: `$env:COMP="DayNNN"; $env:REMOTION_TMP=...; node scripts/bridge-stills.mjs out/stills/x_ <frames> 0.4`
   → contact sheet → fix → `node scripts/render_draft.mjs DayNNN out/dayNNN/x.mp4 out/dayNNN/mix.wav --scale 1 --concurrency 2`.
   From Day 107 the template is `day107/`: `home.ts` returns `{ update(id, f, shot, night) }` for its own moving parts
   (world.ts no longer changes per day), `story.ts` exports `CTA_WORD` and `KEY_WORDS` (the gold pill and red captions),
   and `cast.ts` `stand()` takes `cardRoll` (someone lying down / fallen). Day 110 adds a `goblet` prop in its toon.ts.
   Stills + contact sheet in one step: `python -X utf8 studio/scripts/temple_stills.py N v1 "1:word:offset ..."`.
   Before rendering, check every word story.ts pins to exists in the real words.json (Whisper drops words: Day 110 lost
   "Comment"; patch both studio/stories/dayNNN/words.json and the reel's assets/data.js + words.json).
   **Faster day builds (Days 111+):** write the events/shots/marks block and the camera block as two files, then
   `python studio/scripts/splice_story.py N mid.ts cams.ts "<title>" "<layout imports>" CTA "kw,..." "KICKS" "zoom" "{quoted}"`
   splices them into the copied template's story.ts. Sound: `python -X utf8 studio/scripts/sound_plan.py spec.json`
   (cues keyed to [line, word prefix, k, offset] resolved to seconds from the real take; writes sound.json, runs
   sfx_mix and the -14 LUFS mix). Check every cue's sound id exists in D:\QuantumReels\sfx\mixkit first.
   **From Day 111 (owner, Nov 28: "use it for the next 5 videos"; 107-110 stay as rendered):** add the atmosphere with
   `python studio/scripts/add_atmos.py NNN` after copying the template day. It copies `studio/templates/atmos/atmos.ts`
   (3D toon clouds marched in the sky shader + instanced particle layers: pollen, golden motes, fireflies, tumbling
   petals, embers; technique from MengTo/Skills `ride-particles-and-clouds` + `3d-falling-leaves`, MIT) and a starter
   `atmoscfg.ts`; edit `atmosFor()` per shot (e.g. petals on the divine moment). First use: check stills for particle
   size/density and cloud bands before the full render (the module is typechecked by its first day, not yet rendered).
4. Traps found on Day 106: macro shots closer than ~1 m to the pot fill the frame with a blurred rim (keep the lens 1 m+ away,
   narrow fov ~17-20, cInf ≤ 2); ray bursts at macro scale must be ~0.2 m; a camera under ~5.5 m from a two-shot crops both
   people on 9:16; the stills script may not exit after the last still (stop it once all files exist).
   Days 107-110: no pale additive glow spheres round props (a lotus halo washed out the shot, as in KB-27); a cave must be
   an open dome with DoubleSide walls or the lens sees solid rock; a ribbon/cloth needs emissive colour or it renders
   brown under golden light; a figure "in the sky" needs the lens to look up at it (Krishna above the hall was cropped).

---

## KB-28 · "Steal my $10,000/month Instagram content agent" (owner sent, Nov 27; @shanepduggan, 1.3K likes, 2.2K comments, 1.4K shares in 17 h)

A 77 s explainer: one fixed two-line title ("STEAL MY $10,000/MONTH / INSTAGRAM CONTENT AGENT", orange + white) over a dark
node-graph that the camera flies along node by node, one white caption pill per phrase with one word in orange. The VO walks
a daily loop: 6 am a research agent scans the last 30 reels of 10 niche accounts and keeps the outliers (10x the account's
normal views) -> a hook agent saves how each starts into a hook bank -> a strategy agent picks a topic from a content map that
worked for them and you haven't made -> the script reuses a winning hook -> a second check flags any fact it can't back and
sends it back -> picks a style (blocky 3D, cats, linocut, stick figures) -> voice, every frame, captions timed to words -> a
frame check redraws bad frames (a six-finger hand) -> cover + caption -> texts you the video, you tap yes -> posts at 7 pm to
Instagram, TikTok, YouTube Shorts -> a reply agent answers comments and DMs the guide to everyone who comments the keyword
-> 3 days later an analytics agent pulls views, shares, saves, follows -> a hit gets remade with 3 new hooks, a flop gets one
written lesson ("question hooks beat list hooks for you") that feeds the content map. CTA: "Comment AGENT and I'll send it."
The comments (2.2K) beat the likes (1.3K): the keyword-for-a-guide CTA is the engine.

**→ For us (both accounts):** we already have most of this loop (hook bank, fact check, styles, voice, frame/contact-sheet check,
captions, cover, Telegram approval). The missing parts: (1) **outlier research** on niche accounts before picking a topic;
(2) a **comment-keyword CTA with a DM'd guide** (Indane: "Comment BOOK and we'll send you the 5 numbers"; needs a DM tool or the
owner replying); (3) an **analytics pass at 72 h** that writes one lesson per reel back into the plan (KB-6 already asks for
it); (4) remaking hits with 3 new hooks. **Built Nov 27 in `tools/autopilot/`:** (1) research, (3) analytics and lessons,
(4) the remake list, plus auto-posting to Instagram, Facebook and TikTok. Every post still needs the owner's yes on Telegram.

---

## KB-27 · Owner: "high-energy first 3 s, like the TikTok/Roblox videos" (Day 106 re-cut, Nov 27)
- Watching Day 106 like a viewer: 0.3 s of silence before the voice, music fading in over 1.2 s, a soft "choir shine" on frame 0, 6 s of the same calm river shot, a stock "Stay till the end", small karaoke captions, and a pale ghost circle from the `flash` fx on close shots.
- Re-cut: 37.1 s → 28.6 s, first-3 s visual change 4.3 → 15.6, sound hits 0.97 → 1.43/s, score 100.
**→ For us (default from Day 107):**
- Voice: `TIGHT=1 HYPE=1` on the voice stage (Chatterbox takes sped up by mood, hook mood `hype`), about 3.4 words/s.
- Captions: spec `one: true`, `red: [...]`, and `whip: 3` for speed lines on the hook cuts.
- Hook visuals: 4 shots in the first 4 s, each a different framing, and `shakes` on the hook's key nouns.
- Sound: on frame 0, an impact (2908) and drums (m680 `from: 1`, `fade_in: 0.02`). No soft shimmer as the opening sound.
- Lock-in: the brain needs "stay" before 5.5 s. Make it carry a mystery ("Stay, the answer is in the pot"), not "till the end".
- Never use `flash` with close shots (it draws a big pale sphere). Use `shakes` (hit-stop + 2-frame invert) instead.
- The critic's "sound effects: none found" is a false negative when SFX are baked into bed.wav.

## KB-26 · "Every line answers one question and opens another" (owner sent, Nov 25; @markbrazil clip of Kallaway)

A podcast clip; on screen a script doc: line 1 -> a question -> "Answer that question in the next line." The rule: each line pays off the
question the last line raised and plants the next one, so there is never a moment where the viewer has nothing left to wonder.
**→ For us:** write scripts as a chain. Before rendering, read each line and name the question it opens; the next line must answer it
(Day 102: "Why would God walk?" -> "Because a rich man promised..." -> "Who saw you promise?" -> "Only the statue saw..."). No line may
only add colour. Re-hooks ("But", "Wait") are where a new question opens.

---


## KB-25 · Owner: voice with emotion, Hormozi + ginyboi, bigger sound library (Nov 25)

Owner: "The voice needs emotions", "more retention and different sounds and sound effects from a vast library", follow Alex Hormozi
and @ginyboi (Gin Lee, video editor, 367K). Their most-liked advice we use: Hormozi, a hook that states the value in one sentence, then
story, then one CTA, with captions that carry the story; ginyboi, hide jump cuts with B-roll, fade every audio clip in and out, end on a
reverb tail, set audio levels first, A/B test versions.
- **Voice:** Chatterbox TTS (free, local, `D:\Tools\chatterbox`; needs `safetensors==0.4.5` with torch 2.6, or it crashes loading weights;
  close ComfyUI first or the GPU runs out of memory). `tools/reel-kit/chatter_voice.py` reads each line at the script row's mood
  (urgent/punch/awe/whisper/warm/calm -> exaggeration and cfg) in our own Kokoro narrator's timbre (`D:\QuantumReels\models\narrator_ref.wav`,
  a synthetic voice: never a real person's). `voice_build.py` uses those takes when `assets/audio/cb_<line>.wav` exist.
- **Sound:** a per-reel `docs/sound.json` (Mixkit WAVs on words, `tools/sound/sfx_mix.py`), music chosen per mood by earshot rank.
  Owner can still add a trending audio in the app when posting (Instagram's own library; we never rip audio from other reels).

---

## KB-24 · "Use this music for your educational reels": a save-bait list reel (owner sent, Nov 25; @katihaim, 880 likes, 879 sends, 15 comments in 11 h)

A 51 s talking head (she lip-syncs and gestures, no voice-over) under one fixed title, "USE THIS MUSIC FOR YOUR *educational reels*"
(white caps plus one italic yellow keyword). An Instagram audio card (cover, title, artist, a moving waveform) swaps every ~3-4 s while that
track plays: 12 tracks. Dragonfly (Dana and Alden), Dramamine (Flawed Mangoes), Lot Lizards (Chris Carbene), Particle Emission (Silver Maple),
Nights Like This (The Kid LAROI), Surround Sound freestyle (dread scott), Don't Stop 'Til You Get Enough (Michael Jackson), Echo Sax End
(Caleb Arredondo), Runaway (Kanye West), Chopin Nocturne Op. 9 No. 2 (Jim Paterson), Carmen Prelude piano (yo suzuki), Sentamento
Agressivo (DJ Weriky). Caption: "Save and send to a friend 🎶 Comment below if you want more music". The comments are all "more please",
"saving these". The 879 next to the paper plane is about equal to the likes: a list people keep is the reel's whole engine.

**→ For us (both accounts):**
1. **Music is chosen in the Instagram app at posting, not baked into the render.** Our file carries voice + SFX + a quiet own-made bed;
   the trending sound is added from the in-app library at low volume so the reel can ride that sound's page. Never render a
   commercial song (MJ, Kanye) into the file: it gets muted or blocked, and a **business account (the Indane agency) only gets the
   royalty-free library**, so check the sound is offered to that account before planning around it.
2. **Calm beds suit explainers**: half the list is soft piano, lo-fi or ambient (Nocturne, Carmen piano, Particle
   Emission, Dragonfly). For our story reels, keep the bed under the voice (KB-25 sound: -14 LUFS mix, voice on top).
3. **A "save this" list reel is its own format**: one fixed title, one item swapped every 3-4 s, the caption asks for save + send + "comment
   for more". Indane can run it monthly ("4 numbers to keep in your phone", "5 checks when the cylinder arrives"); every item
   still needs a picture (KB-22 "every noun gets a visual"), and every number is VERIFY until the agency confirms it.
4. Title-card rule confirmed again: white caps, one keyword in italic colour (Ginyboi).

---

## KB-23 · The hook ladder: stack layers (owner sent, Nov 25; @robertmckeaveney, 46.9K likes, 9.5K shares)

A talking-head reel that rebuilds one hook layer by layer with rising mock view counts: basic value ("how to make a good hook", 100)
→ + bold claim ("the best way", 1,003) → + payoff ("a hook people can't scroll past", 10.2K) → + a number ("3 ways", 108K)
→ + credibility (1M) → + what it turns *you* into ("better than the best creators in the world", 10.2M). Caption: "Good hook =
adding layers to strengthen question". The counts are illustrative, not data.

**→ For us (both accounts):** every hook goes through the ladder before it's final: odd act, a number with stakes, the viewer's
payoff, credibility, "you". The voice carries the first two in under ~14 words; the on-screen title card carries the rest.
Details and the Indane Day 1 example: `D:\QuantumReels\IndaneReels\content\hook-bank.md`.

---

## KB-22 · 2.5D stick-cartoon shorts: "Cartoon Shorts Kit" by @CAESARSCALES (owner sent, Nov 25)

Owner sent a 59 s reference ("flying thunder", a samurai-camp dud bomb story) plus the creator's written pipeline, for a stickman reel
for **Chidambaravalli Indane** (a separate client, not the temple account). Watched it: 24 shots in 59 s, a moonlit Blender night camp
(campfires, tents, banners, smoke, real 3D props: bomb, gold coins, wooden spool, a mushroom-cloud payoff), flat 2D cutout characters with
round pure-white heads, thin stick limbs and patterned robes, one or two bold white words per caption at ~70% height.
The story: a narrator in quick present tense, a hidden-mechanism mystery ("so what's in there?") answered in the last 10 s, ending on the bang.
Their pipeline (ours already has most of it):
1. Script from the idea; every clause gets a story action AND a camera move; a line that can't be acted out is rewritten.
2. Voice: one take (theirs ElevenLabs; ours Kokoro/edge-tts, free); ffmpeg speeds it up slightly and trims silences without clipping words.
3. Whisper word times drive everything (we have faster-whisper in `D:\QuantumReels\venv`).
4. Cast drawn in code on canvas (same face every shot), each pose/expression a flat cutout; a design sheet the owner approves first (our `ep/cast.js`).
5. three.js plans the camera path and actor marks per frame (our `ep/storykit.js`/`director.js`).
6. Blender Python builds the sets from simple shapes, toon lighting + dark outline; props are real 3D (we have `D:\QuantumReels\blender`).
7. EEVEE renders on the local GPU (GTX 1060 6 GB is enough for EEVEE), cutouts placed as camera-facing cards.
8. ~8 real SFX per 10 s on the exact frames, under the voice (our Mixkit set + `tools/sound/sfx_mix.py`).
9. Captions of 1-2 words from the word times. 10. ffmpeg joins frames, soft glow on faces, burns captions, mixes. 11. Heavy steps run from a `.bat`.
Their rules: the character does exactly what the narrator says on that word; expressions change every 0.3-0.8 s, eyes dart, mouths move on
quoted lines; **faces stay pure white under any lighting**; 3+ characters on screen in at least 25% of frames; background always alive
(water, smoke, birds, crowds); only characters are 2D; every noun gets a visual; a contact sheet of every shot before the render.
Their warnings: the topic makes the video, not the kit; vary story and cast every time (YouTube demotes mass-produced repeats).
The kit itself is gated (paste an X post link + follow on X) so it is not downloaded; the owner can fetch it (MIT licence) if wanted.

Data (25 Nov, public counts): the reference is from YouTube @RicksClips3000. Top Shorts 35.6M / 31.5M / 19.1M / 17.0M, all 61-65 s
story-about-an-object titles ("The Ancient Jar That Warned an Empire", "Why Perfect Railroads Don't Work"); plain explainers flop
("How Painkillers Actually Work" 0.33M). Reference measured at -14.1 LUFS, LRA 2.4, only 6 hard cuts in 59 s (one camera flight).
Full formula and the Indane story titles: `D:\QuantumReels\IndaneReels\content\style-guide.md`.

**→ For us:** build the Indane reel in this look with our own stack: Blender sets + canvas cutout cast + Whisper-timed actions, faces
unlit (emission shader) so they stay white, a contact sheet before render, a `.bat` for the render. Original story and cast; never copy
their characters, scenes or the samurai story. A new design sheet for owner approval before any build.

---

## KB-21 · "Stuck at 1K views": five growth tips (owner sent, Nov 24; @artsywish.afreen, 19.5K likes)

A talking-head reel; the tips are in its caption (studied, not stored). The creator claims 1K -> 1M after these. Our read of each:
1. **Search engine visibility** (Settings > Account privacy / Sharing: "Allow public photos and videos to appear in search engine results"):
   a real setting for public professional accounts. Owner toggles it once.
2. **Similar account suggestions** (Settings > "Similar account suggestions" / suggest your account on profiles): real; owner toggles once.
3. **Alt text** (Advanced settings > Accessibility > Write alt text, before Share): real; descriptive, keyword-rich alt text helps Instagram
   understand the reel. We now write one per reel in `content/captions/dayN-en.alt.txt`.
4. **"Warm up the algorithm"** 5 min before / 10 min after: mostly folklore. The part with evidence: be active right after posting, pin our
   comment and reply to every comment in the first hour (already checklist 9).
5. **Shorter reels, rewatch signals:** a looping ending (the last frame flows into the first), a strong video hook, a quick on-screen detail
   that rewards a rewatch. Our reels run 43-50 s; test a tighter cut (~30-35 s) against our own Insights before changing the rule.
Note: its "Comment GROW and I'll DM it" is a lead-magnet comment bait, the same lever as our CTA word.

**→ For us:** owner flips settings 1 and 2 once; every reel ships with an alt-text file; plan the last shot to loop into shot 0; A/B one
~32 s cut. Keep KB-6/our Insights as the judge: our own data wins over a reference.

---

## KB-20 · Every scene moves, every detail sounds (owner, Nov 24)

Owner on Day 101 v1: "it's like static pictures, static camera, no movement", and asked for sound effects "for every tiny detail including,
raindrops, wind, cows, grasses, sunlight, footsteps, breathing". Chosen with the owner: local tools only (GTX 1060 6 GB can't run
image-to-video like Wan 2.1/FramePack), real recordings plus AI fill, a bansuri theme.
- **Camera:** DepthFlow (`D:\Tools\depthflow`, `tools/toonz/depth_cam.py`) gives each still a real 3D move: push, pull, orbit, crane, sink, drift.
  Amp 1.3-1.5; skies have little depth, so put the biggest moves on shots with a figure or a horizon.
- **Faces:** LivePortrait (ComfyUI-AdvancedLivePortrait, `tools/toonz/live_face.py`): soft smile, small head turns, blinks; only a head band
  goes through it (full frames ran the PC out of RAM); keep the loop around 114 frames.
- **OpenToonz** still composites particles with Glow on top (`day_toonz.py`, `cam`/`face` keys in `toonz_shots.json`).
- **Sound:** Mixkit WAVs (free license, no key: `tools/sound/mixkit_fetch.py`, files in `D:\QuantumReels\sfx\mixkit` with CREDITS.md),
  placed per word in `docs/sound.json` and mixed by `tools/sound/sfx_mix.py` (music ducked under the voice, swell on the story's turn).
  Music: Mixkit "Indian Meditations" 0:24-1:09 (earshot z +5.0 for a calm bansuri). Freesound needs the owner's API key (not set yet).
Result: visual change 2.2 -> 3.65 per s (first 3 s: 5.5), score 100, -14.5 LUFS, 59% of cuts with a sound within one frame (chance 36%).

**→ For us:** no still frame ever sits on screen without a camera move or a living face; every visible action gets its sound on the word.

---

## KB-19 · Painterly anime look, "@official_anime_artist_" (owner sent, Nov 24)

Owner: "I want the same style but for Krishna", and build it in OpenToonz. The account (393K followers) posts AI anime made with Dreamina
(their own credit line). From the grid:
- **Sky does the selling:** huge sunlit cumulus clouds, deep cobalt or teal sky, golden-hour or starry backlight. Saturated blues and golds, never grey.
- **Small figure, big world:** one character, often seen from behind or in profile, looking out at sea, a floating city or a meteor. The landscape
  is detailed (grass blades, waves, flowers) and the character is clean cel-shaded.
- **Light is a character:** rim light on hair, glowing butterflies or fireflies, god rays, a comet streak.
- **Gentle motion:** wind in grass and hair, drifting clouds, particles, a slow push-in. No fast cuts on the hero image.
- **Text:** one short title in white caps on the art ("THE LAST WISH"), nothing else.

**→ For us:** Day 101 onward in this look, with Krishna as the small figure in the big world. Make the stills with a local anime SDXL model
(ComfyUI in `D:\Tools\comfyui`, free; credit "made with AI" in the caption). Animate them in OpenToonz: cut each still into layers (sky, far, near,
Krishna), multiplane camera push, OpenToonz glow and light FX, particle petals or fireflies. Render with `tcomposer`. Keep KB-18: Krishna readable,
dark-saturated not pale (here: cobalt and gold), title in the grid-safe zone. Never copy their images or name the artist in prompts.

---

## KB-18 · The 3D chibi reels lost views: clarity first (owner, Nov 23)

Owner's grid on Nov 23: the two posted `render3d` reels got **502** (#68, Day 86) and **442** (#72, Day 90). The 2D toon reels
around them got **1,273 / 1,275 / 1,326** and Part 5 got **1,202**. Owner: "Both 3D videos performed poorly. We gotta up our game. More clarity."
Only two data points, and Day 90 may still be climbing, but the gap is more than 2x. Comparing contact sheets (Day 90 vs Day 85):
- **Washed out:** pale sky and pale grass behind white captions and pale characters. The 2D reels sit on deep red and gold, so text and Krishna pop.
- **Krishna not readable at thumbnail size:** Day 90's frame 0 is a grey, sad king's face (breaks reel-rules 1). Day 85 opens on blue Krishna with crown and feather.
  The 3D Surabhi is a white doll and doesn't read as "mother of cows".
- **Soft:** depth of field and bloom blur the frame; chibi heads cut by the frame edge.
- **Both styles:** the profile grid is a centre crop (about 1080x1440, y 240-1680). The title sits at y=150, so its first line is cut on the grid
  ("GOD HIS NAME" without "A COW GAVE").

**→ For us:** the story scenes go back to the 2D toon on dark, saturated sets (palace red and gold, dusk or night), never pale sky with pale ground.
Krishna must be recognisable in the first frames he appears. No depth of field on story scenes. The title goes inside the grid-safe zone
(top >= 270 px) and must make sense without its other line. Blender photoreal is kept only for wide hero shots (river, temple, lamps), where
there are no characters to read. Supersedes KB-16's "use render3d for special days".

---

## KB-17 · Water bug fix (owner feedback, Nov 22)

Owner: "the river or water is bugging" in all clips. Cause: the water was a flat plane at the exact height of the grass disc (z-fighting) and it cut through the bumpy ground, so its edges showed as blocky stair-steps.
Fixed in `ep/storykit.js` with the `WATER()` helper (river and sea sets): water raised to 0.11 with polygon offset, a glossy smooth surface, and sand banks that hide where water meets ground.

**→ For us:** never place a flat plane at the same height as another surface; any water, floor or decal goes through `WATER()` or gets its own height plus polygon offset. Check one wide frame of any water scene before rendering. Earlier reels stay as they are (owner: no remake).

---

## KB-16 · Rich 3D look, free on CPU (Nov 22)

Owner asked for "3D, ultra realistic" for Days 86-90 and chose "Rich 3D, free". Built in the kit, no paid tools:
- `render3d: true` in a storykit spec swaps the toon cast for real 3D chibi characters (`ep/char3d.js`): PBR skin, sheen fabric, gold crown, textured peacock feather, 3D eyes, brows and mouth moods, curly hair, zari hem.
- Post stack (`ep/post3d.js`, bundled from three@0.187.0): RoomEnvironment reflections, soft shadows, depth of field focused on the centre actor, light bloom.
- Tuning that fixed the first washed-out test: env 0.28, exposure 0.92, bloom 0.16 at threshold 0.93, fog halved, less hair sheen.
- Retention lesson from Part 5 (scored 85 vs reference 100): the brain flagged a still hook. The 2nd shot was a locked-off wide. Every shot in the first 3 s needs a dolly or push (`pov:` with dx,dy,dz) and one hit.

**→ For us:** use `render3d` for special days and series finales; keep 2D toon for speed on normal days. Never leave a shot static in the first 3 s. Blender on the owner's laptop is the next step up (Days 91-95) once it is attached.

---

## KB-15 · House rules from the new skills (Nov 22)

From motion-design (LottieFiles), video-shotcraft, huashu-art-motion, mg-styles-15 and video-talkcraft, now in the shared kit (`ep/director.js`, `ep/storykit.js`):
- **Hit-stop:** the camera holds for 3 frames on every impact (`shakes`), so hits read as heavy.
- **Impact frame:** 2 frames of an inverted picture on each hit (anime/shotcraft impact cut).
- **Speed lines:** radial streaks for 0.2 s on every POV whip pan.
- **Running POV:** arms pump with `arms: 'run'`.
- **Every opening scene moves from frame one** (dolly + a second shot inside 2 s) so the retention brain's "first 3 s" stays high; every scene has 2 shots, a cut every 2-3 s.
- **Next to add:** an anticipation pose before big actions, overlap on garlands and hair, and video-talkcraft's still-frame detector as a pre-render gate (the retention brain already flags dead seconds).

## KB-14 · POV disaster choice series + "the harness" (owner sent, Nov 19)

**1. The format (4 videos, 31M+ views, 18.8M on one):** a first-person disaster story that ends on a choice ("boat or helicopter?"). Comments push every video; the cliffhanger makes people follow.
- **True POV:** your two arms always visible in the bottom corners (reach, grab, point, shield); a 100° lens; head bob, panic sway, hard shakes on impact, whip pans; look up and down a lot.
- **Cut every 1.2-2.2 s,** one action and one line per shot. Lines of 1-4 words, **shouted**; the friend's name said twice; **one planted mystery** ("Is that really Jay?").
- **Beats:** 0-2 s mid-panic + HUD + red "YOU CHOSE X" badge · 2-12 s the plan works, then fails · 12-22 s trapped, the audio muffles, 0.5 s of silence · 22-34 s you surface, someone calls your name, a new threat, "One pass!" · 34-40 s cliffhanger, cut to black · 40-45 s a choice card for 3 s+.
- **Text:** a HUD at top-left ("[PLACE] · [TIME]" + the series and part in yellow); captions at 72% height, one colour per speaker. End card "WHAT WOULD YOU DO?", blue and red buttons, "Comment below ↓".
- **Audio:** 2-3 shouted voices, panting, impacts, a heartbeat while muffled; **only a tense drone** until the end-card swell.
**→ For us:** Arjuna's Charioteer from Part 4 is POV (you are Ishan). storykit `pov: {sleeve, skin, colors}`, `pov:x,y,z,tx,ty,tz[,dx,dy,dz]` shots (100° FOV), per-scene `arms` (grip, reach, up, point, shield, down, fall), `panic`, `roll`, `noArms`; voice_build takes per-line voices `[id, line, mood, voice, speed, pause]` and writes `lines.json` for the speaker colours; `ep/pov_bed.py` makes the drone, SFX, muffle and swell.

**2. "Good vs bad AI animation: the harness":** the same scene from a bad prompt vs a good one. The good one runs: a structured prompt (concept · beats · rules · assets · review) → a /motion-director skill → **house rules** (anticipation, arcs, overlap, squash and stretch, hit-stop) + tokens + rig/VFX → the renderer (deterministic, every value a function of the frame) → per-frame checks.
**→ For us:** this is our pipeline (spec → storykit/sci → HyperFrames → snapshot + retention brain + earshot). House rules to keep adding: an anticipation pose before big actions, hit-stop (2-3 held frames) on impacts, overlap on hair and garlands.

## KB-13 · "Real science of a superpower" explainer (owner sent, Nov 19)

58 s, gold-on-dark vector art. One shocking claim (a character turns into a black hole), then a **rising ladder of comparisons** (60 kg → car → blue whale → the Moon → Earth → a black hole), rolling counters ("922,184,710 kg"), formula chips (MASS × SPEED), and a **twist ending** that reframes the claim ("her final move wasn't a punch, it was a star"). Captions sit at the top in 2-4 word chunks with one bold key word. The narration is calm and confident; earshot hears "confident, cool" funk-electronic music with a bass groove under it (-14.2 LUFS, ~4.9 onsets/s).
- **→ For us:** a new format on both accounts: temple *"the real numbers of Krishna's miracles"* (Govardhan first), clinic *"your body, explained"* (the heart's lifetime first). Engine: `tools/reel-kit/sci/` (`sci.js` beats: portrait · tag · counter · ladder · eq · space · end; `bed.py` = funk groove + earshot SFX bank on every beat).
- **→ For us:** the retention brain (`tools/reel-kit/brain/retention_brain.py`) measured the reference vs our Day 70: **visual change in the first 3 s 2.56 vs 0.98, big reveals per 10 s 8.1 vs 3.8.** Our hooks are 2.6× too still and we reveal half as often. Rule: a new visual element every 1-2 s, and motion in frame 1.
- **→ Voice:** we never clone a real narrator. earshot + MFCC picked the closest free voice (Kokoro `am_onyx`).
- **→ Not possible here:** Meta's TRIBE brain-encoding model needs a GPU and ~3 large models; the retention brain is the CPU stand-in.

## KB-12 · The beat-sync "edit" (owner sent, Nov 19)

A 14.6 s fan edit: an icon intro, then **27 cuts** (one every ~0.5 s, often 2-3 in 0.3 s) on the beats of a song, with RGB/chromatic glitch, flash frames, diagonal wipes, zoom punches and neon outline frames. No words.
- **→ For us:** **one edit a week on each account** (temple and Krishnaa Clinic), from that week's best hero shots, re-rendered clean (no subtitles). Engine: `tools/reel-kit/edit/make_edit.py` (cuts from the song's beat grid, cuts under 0.22 s merged, six rotating effects, the handle in the last 2 s).
- **→ For us:** the owner chose the song from their reference video. It stays in the scratchpad, never committed; if Instagram mutes it, they add the same sound in-app.

## KB-11 · Owner feedback on the clinic test + the monster video again (Nov 19)

"Just text makes me want to scroll to the next reel in 1 second. It has to be more entertaining than educational." The gold-on-dark text explainer failed the owner's own scroll test.
- **→ For us (all accounts):** never a text-only reel. Every fact is wrapped in a **character story** with real scenes, and the camera cuts every 1-2 s.
- **→ For us:** monster-video subtitles: **one big word at a time**, bright yellow with a black stroke, and **red on 1-2 emphasis words** per reel (storykit `one: true`, `red: [...]`).
- **→ For us:** a deep male narrator for the clinic (`am_onyx`); the doctor tells it in first person.

## KB-10 · "Which easing for which moment" (owner sent, Nov 19)

A creator to camera, 18 s, with a gold curve icon for each rule ("Use this… for this"):

| Moment | Easing | → For us |
|---|---|---|
| Hooks and intros | **cubic-out** or **rebound-out** (back-out overshoot) | Title card and the first overlay slam in with back-out, not a hard pop. |
| Hard cuts and comedy beats | **none** (instant) | Scene cuts and "Wait…?" stay hard cuts. |
| Image or icon pop-ups | **ease-out / quad-out** | The "?" icons, location tag and badges scale up with quad-out. |
| Removing text | **ease-in / quad-in** | Title, location and comment pill leave fast with quad-in, never just vanish. |
| Long clips | **linear** (a slow, constant push) | Shots held over 3 s get a slow linear push-in so nothing sits still. |
| Animated CTAs | **rebound-out** | The comment word and follow badge bounce in with back-out. |

## KB-9 · "13.5M views from AI explainers made in Claude" (owner sent, Nov 19)

A creator to camera over dark/gold motion graphics: view counts (2.7M, 7.8M, 16.7M), "made with one Claude skill in 20 minutes", script + animations + captions + voice all automated. The voice is **Fish Audio Drama 3**, directed in plain English with tags like *[quiet wonder, slow build]*. The CTA is "comment EXPLAINER and I'll send the skill" (a keyword-for-gift DM).

- **→ For us:** we already have that pipeline (the krishna-reel skill + storykit). The gap is **acted narration**: Kokoro reads flat. Directed emotion per line (awe, whisper, urgency) is the upgrade.
- **→ For us:** the gold-on-dark kinetic word style ("13", "20 min", "SKILL" chips) works for list or "facts" formats.
- **→ For us:** keyword-for-gift CTA (KB-7 #29-30) proven again; still needs DM automation first.

---

## KB-8 · Production upgrade (Nov 18)

- **Krishna, detailed** (`tools/reel-kit/ep/cast.js`): a jewelled tiered mukut with a pearl rim, a full peacock feather, curly locks, makara kundala earrings, gold necklaces, the Kaustubha gem, a five-colour Vaijayanti garland, a pitambar with a zari border, a red sash with tassels and a green angavastram. Every character is now drawn at double resolution (512×1024).
- **Music** (`tools/reel-kit/ep/raga_bed.py`, replaces make_bed for new reels): a tanpura drone, a real tabla keherwa from samples, a bansuri melody generated on a raga (festive = Bhupali, devotional = Yaman-like, epic = Bhairavi-like), bell accents, a santoor shimmer, two short echoes, and **the music ducks under the narrator**. Each reel has a mood: devotional, festive or epic.
- **Sound effects**: real-sample bell, cinematic boom and impacts; synthesized shimmer, whoosh, conch and thunder.
- **ElevenLabs** music/SFX: wired up, but the account had only 10 credits (one music track costs about 900-1,650 credits). Top up to use it.
- **Skills**: skills.sh and GitHub are blocked by this environment's network policy; plugins come from the claude.ai catalog (Motion Reel, animation-studio, parallax-threejs and an AI music generator were suggested to the owner).

---

## KB-7 · "30 lessons from 80 billion views" (owner sent, Nov 17)

A creator with 45M followers, talking to camera. On-screen numbers count up 1-30, and a caption pinned at the top says "Number 25 will make you the most money 💰". That caption is a curiosity hook that holds people to the end.

**The lessons that apply to us** (her numbering, in her words, paraphrased):

| # | Lesson | → For us |
|---|---|---|
| 1 | Decide the exact **emotion** you want the viewer to feel before you make the video. | Every brief starts with one emotion word (awe, tears, laughter, pride, fear) and every shot serves it. |
| 2 | People are moved by four levers: **time, money, status, fear**. | Devotional versions: *fear* (danger, loss), *status* (being chosen by God), *time* ("for 5,000 years…"), *gain* ("He returns it a thousand times"). Name the lever in the brief. |
| 3 | **Write the comment section you want before you script.** | Write the 3 comments we hope to see ("A! Ishan must listen", "Jai Shri Krishna 🙏") and write the script so viewers will want to type them. |
| 4 | Reps beat waiting for the perfect message. | Keep 5 a day. Volume is how we learn. |
| 5 | The **first 3 seconds** matter more than the other 30. | Already our Strategy 8/10 hook rules; keep them strict. |
| 6 | **Split-test hook variations** before trusting your gut. | For the best stories, make 2 hook versions (two openings, same body) and post them as A/B over two days (see Strategy 7). |
| 7 | **Data over opinion.** | Every batch decision is checked against Insights (retention graph, shares, follows), never just against how we feel about it. |
| 8 | Niching down too early kills reach. | Don't narrow to one sub-topic yet. Krishna stories plus real temple footage plus series keeps it wide. |
| 9 | Consistent strong posting lifts everything after it. | 5 a day continues. |
| 10 | **Going wide** opens more doors than staying perfectly on brand. | Allow formats beyond "Why we do what we do": series, real temple clips, choice stories. |
| 11-12 | Not everything will resonate; stop trying to please everyone. | Commit to a strong POV and emotion rather than safe, flat retellings. |
| 13 | **Attention → trust → sale**, in that order. | Reach first (stories, series), then trust (real temple footage, consistency), then the offer (visits, sevas, classes). Don't sell in early reels. |
| 14 | Confidence in an idea is not proof. | New formats are tests until the numbers say otherwise; keep the checkpoint system. |
| 15 | **Entertaining earns the right to educate.** | Story first, the "why we do it" lesson only after the payoff. Already our structure; never lead with the lesson. |
| 16 | The version of you that built the audience isn't always the one that scales it. | Expect to evolve the format (checkpoint 1 → Strategy 10 → series). |
| 17 | **Reverse-engineer what already works** instead of inventing. | Study the owner's reference reels and our own top posts (the 34K real-temple video!) before inventing. |
| 18 | **Repackage a winner ~10 ways and repost every 90 days.** | Keep a "winners" list. Every 90 days, remake the top stories with a new hook, angle or format (story → series part → real-temple version). Day 41 (Krishna cried) and Day 40 (16,000 wives) are the first candidates. |
| 19 | What people *say* they want ≠ what they *watch*. | Trust the retention graph over comments. |
| 20 | **Design every video in reverse, starting from the opening shot**, not the topic and not the payoff. | Shot 0 (the hook frame) gets designed first, then the payoff, then the middle. |
| 21 | **Suspense separates the best creators.** | Every reel needs an unanswered question that holds until the end. |
| 22 | **Tension = retention.** | Add a stake at each re-hook (danger, a clock, a choice). |
| 23 | A retention drop almost always has a **specific, fixable cause**. | When a graph dips, find the exact second and fix that beat (we did this: the 4-5 s cliff led to the lock-in line). |
| 24 | The **first hour of the comment section** sets its tone. | Pin our own comment the moment we post, and reply to the first comments fast (the owner, within the first hour). |
| 25 | **Ask the audience what they want.** | Story polls ("Which story next?"), plus the A/B choice series. |
| 26 | **A struggle × a topic × a desire** mixes into ~90 fresh ideas. | Idea grid: struggles (grief, doubt, fear, family conflict, poverty, pride) × Krishna stories × desires (peace, protection, love, purpose). |
| 27 | The version of yourself you're most afraid to post is often the most magnetic. | The owner's own voice and face (optional) and real temple moments: test them. |
| 28 | The **smallest, weirdest detail** makes people stay and comment. | Plant one odd detail per reel (Krishna's crown left behind, a single grain of rice, a feather in the wrong place) that viewers will point out in the comments. |
| 29-30 | A comment keyword ("comment DOUBLE") repeated 3× with a promised gift. | Our comment word plus a reason works; promise a real gift only once there's DM automation. |

**Structure lesson:** a long list (30 items, 2:17) holds because of the visible counter, the pinned "#25 is the best" teaser, and the CTA repeated 3 times. **→ For us:** list formats ("10 times Krishna broke the rules") need a visible counter and a teaser.

---

## KB-6 · Our own account data (Nov 17)

- **A real temple clip ("Believe me, He can flip the…") got 34K views**, about 25× any animated reel.
  → Real footage and the owner's own voice are our strongest asset. Combine them: a real opening plus an animated story, and end on the real deity.
- Animated reels sit at **1.2K-1.6K views**, 99.9% non-followers (the test batch, no breakout).
- Day 45 retention: about half left by 4-5 s, then flat (~40% → 30%), with a drop at the end card.
- Shares 0-6 a reel; the emotional surprises (Day 41 "Krishna cried", Day 40 "16,000 wives") share best.

## KB-5 · Blockframe-style series ("the monster can only move in the dark") (owner sent)

- A **world rule** in the first line; a **first-person kid narrator**; constant escalation; a **cliffhanger** every part; the same cast and town every part; about 2 min long.
  → Series 1 "Arjuna's Charioteer" (Ishan, 12), with A/B comment choices.

## KB-4 · The script format: hook → lock-in → body → re-hook → body → re-hook → CTA (owner sent)

→ Strategy 10 (`content/strategy-10-lock-in-and-loop.md`).

## KB-3 · The watch-time ladder: 100 / 1k / 10k / 100k views (owner sent)

1.8 s means the hook failed · 6.2 s means the body loses people (re-hook with "but") · 13.5 s means the payoff came too early · 24 s means repeat what worked.
→ We're around 13-14 s average watch: hold the payoff back, keep re-hooking.

## KB-2 · The view ladder and the two-part hook (owner sent)

Lighting → editing → borrowed hook → unique story → 90 days of consistency → one ideal viewer + an offer. A hook = curiosity gap + emotion.
→ Strategy 8 (`content/strategy-8-ladder-and-hooks.md`).

## KB-1 · Camera moves (owner sent)

Dolly zoom, crane, pull-back, landing.
→ Strategy 9 (`content/strategy-9-camera-moves.md`).

---

## Checklist before any new reel (distilled from all of the above)

1. One **emotion** + one **lever** written in the brief.
2. The **3 comments** we want, written down.
3. **Shot 0 designed first**: mid-action, emotional, readable at thumbnail size.
4. Hook line = stakes + curiosity gap, spoken from 0.06 s; the lock-in by 5 s.
5. A re-hook ("But…", "Wait…?") every 8-10 s, each adding **tension**.
6. One **weird small detail** planted.
7. Payoff late (70-80%); the lesson only after the story.
8. CTA: comment word + reason, a share line, follow for the next part.
9. After posting: pin our comment within minutes; check the retention graph at 72 h; find the exact second of any dip and fix that beat next time.
10. Every 90 days: repackage the top winners.
11. **Visual QA before render** (KB-16, KB-17): every shot in the first 3 s moves; water and floors have no z-fighting or blocky edges; check one wide frame of each set.
12. **Clarity** (KB-18): dark saturated set behind every caption (no pale sky with pale ground); Krishna readable at thumbnail size;
    no depth-of-field blur on story scenes; the title sits inside the grid crop (top >= 270 px) and reads on its own.
13. **Nothing sits still** (KB-20): every shot has a camera move or a living face; every visible action gets its sound on the word (`docs/sound.json`).
14. **Script as a chain** (KB-26, KB-23): each line answers the last line's question and opens the next; the hook goes up the ladder
    (odd act, a number with stakes, the viewer's payoff, credibility, "you"); the voice carries the first two in under ~14 words.
15. **Emotional voice and sound** (KB-25, KB-24): Chatterbox takes at each line's mood, bed under the voice, mix about -14 LUFS;
    no commercial song in the file (the trending sound is added in the app at posting).
16. **Short and looping** (KB-21): aim for ~30-37 s, the last line or shot flows into shot 0; ship `content/captions/dayN-en.alt.txt` with every reel.
17. **Hook check before voice** (KB-30): run `content/hook-check.md` on the script: clear hook, 3rd-grade words, a name/number
    or emotion, best line first, no fluff, payoff late (the title card included). Every FAIL is fixed before recording.
