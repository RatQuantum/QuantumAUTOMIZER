# Reads the script line by line with a ready-made narrator voice and joins the lines with natural pauses.
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro(sys.argv[1]+'/kokoro-v1.0.int8.onnx', sys.argv[1]+'/voices-v1.0.bin'); out = sys.argv[2]; voice = sys.argv[3]
# text, speed, pause after it in seconds
L = [("Before Krishna makes you strong,", .95, .16), ("He lets everything fall.", .9, .62), ("Arjuna was the greatest archer alive.", 1.0, .34), ("Then, between two armies, his hands shook.", .97, .5),
     ("His bow slipped.", .95, .26), ("His pride slipped.", .95, .26), ("His plans, slipped.", .92, .6), ("He sat down, and said:", .97, .22), ("I'm lost.", .84, .3), ("Teach me.", .82, .75), ("And Krishna, smiled.", .88, .62), ("Then He spoke the Gita.", .9, .72),
     ("So if everything is slipping from your hands tonight,", .97, .26), ("listen.", .8, .5), ("Your Gita, is about to begin.", .88, .5)]
sr = 24000; T = .12; parts = [np.zeros(int(T*sr))]; times = []
for t, s, p in L:
    a, sr = K.create(t, voice=voice, speed=s, lang='en-us'); a = np.asarray(a, float); lim = np.abs(a).max()*.02; i = np.where(np.abs(a) > lim)[0]; a = a[max(0, i[0]-int(.02*sr)):i[-1]+int(.05*sr)]; f = int(.012*sr); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    times.append([t, round(T, 3), round(T+len(a)/sr, 3)]); parts += [a, np.zeros(int(p*sr))]; T += len(a)/sr+p
sf.write(out+'.wav', np.concatenate(parts), sr); json.dump(times, open(out+'.json', 'w'), indent=0); print(voice, 'length %.1f s' % T)
