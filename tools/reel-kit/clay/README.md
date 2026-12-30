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

First reel, "He lets everything fall" (30 s): the design waits for the owner's yes. Story checked against the Gita: the bow
slips 1.30, he sits down 1.47, "teach me" 2.7, Krishna smiles and speaks 2.10. Captions: Mona Sans, capitals, one gold word,
15 to 27 % from the top. Every shot moves. No commercial song in the file: the song is added in the Instagram app and the
cuts are timed to its beat.
