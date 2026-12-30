# Clay and brass: 3D reel kit

Builds a small terracotta-and-brass world from code (no downloaded models): chariot, horses, elephants, two armies, a
bow with gold seams, Arjuna and Krishna. Faces stay plain; Krishna is known by blue skin, yellow cloth, crown, feather and flute.

- `kit.py`: shapes, materials, sky with sun, haze, camera, colour grading
- `props.py`: people (`STAND`, `KNEEL` poses), animals, chariot, banners, bow, hand, feather
- `shot1.py` chariot between the armies, `shot2.py` the bow breaks, `shot3.py` Krishna and Arjuna at sunrise
- `script.txt`: words of the first reel, `say.py`: reads them with a ready-made Kokoro voice

Needs Python with `bpy` 5.3, `numpy`, `pillow`; for the voice `kokoro-onnx`, `soundfile` and the two Kokoro model files.

    OUT=/tmp/clay python -I shot3.py "$PWD" 360 640 16              # folder, width, height, samples
    python -I say.py <folder with the Kokoro files> /tmp/clay/voice am_michael

`shot3.py` uses the feather picture that `shot1.py` paints, so run `shot1.py` first.

First reel, "He lets everything fall" (30 s). Story checked against the Gita: the bow
slips 1.30, he sits down 1.47, "teach me" 2.7, Krishna smiles and speaks 2.10. Captions: Mona Sans, capitals, one gold word,
15 to 27 % from the top. Every shot moves. No commercial song in the file: the song is added in the Instagram app and the
cuts are timed to its beat.

## The whole film (`film/`)

14 shots, 732 pictures, 24 a second. People move (their clay is rebuilt for every picture), cloth and feathers blow, the
crown falls by real physics, figures topple in a spiral, sand runs through two hands, and two lines of the Gita (2.11, 2.47)
become golden rings.

- `fk.py` poses, wind, sand, dust, physics; `film.py` the shots and their cut list `CUTS`; `grade.py` colour per shot
- `verse.py` paints the Sanskrit strips (Tiro Devanagari Sanskrit), `font.py` makes the caption font (Mona Sans); both fonts
  are open (OFL) and come from npm: `@fontsource/tiro-devanagari-sanskrit`, `@fontsource-variable/mona-sans`
- `sound.py` makes every sound from numbers, no samples: conch, bow string, breaking wood, crown on stone, toppling pieces,
  sand, bell. It writes one mix for adding a song in the Instagram app and one with a quiet drone and flute of its own
- `comp.py` adds colour and word-by-word captions and joins the film, `master.sh` sets the loudness, `export.sh` keeps the file small
- `strip.py` (movement sheet), `motion.py` (jumps, missing pictures) and `check.sh` (the finished file) are the checks

Steps:

    cd film
    python -I verse.py <tiro-devanagari-sanskrit-devanagari-400-normal.woff2> .
    python -I font.py <mona-sans-latin-standard-normal.woff2> mona.ttf
    PY=python ./draw.sh /tmp/tiny 162 288 3 4 s01:0:47 s02:0:52 ...     # small first: about six minutes on 4 cores
    python -I motion.py /tmp/tiny; python -I strip.py /tmp/tiny /tmp/tiny.jpg 13 112
    PY=python ./draw.sh /tmp/full 720 1280 16 2 s01:0:47 s02:0:52 ...   # full quality: about three hours on 4 cores
    python3 -I sound.py <voice.wav> /tmp/snd 30.5; ./master.sh /tmp/snd/mix_song.wav /tmp/snd/song.wav
    python -I comp.py /tmp/full /tmp/master.mp4; ./export.sh /tmp/master.mp4 /tmp/snd/song.wav reel.mp4 27; ./check.sh reel.mp4

For a new story: write the words, record them with `say.py`, take the word times, then change `CUTS`, the shots and `CAP` in
`comp.py`. Show the owner one picture and the voice first. To follow a song, put every cut on a beat: beat n falls at n x 60 / BPM.
Pictures, sound and videos stay out of the repository.
