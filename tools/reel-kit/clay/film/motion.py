# looks for jumps between neighbouring pictures of a shot. usage: motion.py <folder> [shot ...]
import sys, os, glob, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grade import grade, LOOK
D = sys.argv[1]; names = sys.argv[2:] or sorted({os.path.basename(p)[:3] for p in glob.glob(D+'/s*.npy')})
for s in names:
    F = sorted(glob.glob(f'{D}/{s}_*.npy')); G = [np.clip(grade(np.load(p).astype(np.float32), raw=True, **LOOK.get(s, {})), 0, 1) for p in F]; d = np.array([np.abs(b-a).mean()*255 for a, b in zip(G, G[1:])]); bad = np.array([np.isnan(g).any() or g.mean() < .01 for g in G]); ids = [int(os.path.basename(p)[4:7]) for p in F]
    m = np.array([np.median(d[max(0, i-4):i+5]) for i in range(len(d))]); sp = [(ids[i+1], round(float(d[i]), 1), round(float(m[i]), 1)) for i in range(len(d)) if d[i] > 2.0*m[i]+.6]
    print(s, len(F), 'pictures, gaps', [i for i in range(ids[0], ids[-1]) if i not in ids][:5], 'broken', [ids[i] for i in np.flatnonzero(bad)], '| change median %.2f max %.2f at %d | jumps (picture, change, usual)' % (np.median(d), d.max(), ids[int(d.argmax())+1]), sp)
