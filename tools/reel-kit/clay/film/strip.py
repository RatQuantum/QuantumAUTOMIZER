# strip.py <folder> <out.jpg> <pictures per shot> <width> [shots]   one row per shot, no words
import sys, os, glob, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grade import grade, LOOK
from PIL import Image, ImageDraw
D, O, k, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); names = sys.argv[5:] or [f's{i:02d}' for i in range(1, 15)]; h = w*16//9; S = Image.new('RGB', (k*(w+2), len(names)*(h+4)), (90, 90, 90)); d = ImageDraw.Draw(S)
for r, s in enumerate(names):
    F = sorted(glob.glob(f'{D}/{s}_*.npy'))
    for c, i in enumerate(np.linspace(0, len(F)-1, k).round().astype(int)): im = Image.fromarray((np.clip(grade(np.load(F[i]).astype(np.float32), raw=True, **LOOK.get(s, {})), 0, 1)*255).astype(np.uint8)).resize((w, h), Image.LANCZOS); S.paste(im, (c*(w+2), r*(h+4))); d.text((c*(w+2)+3, r*(h+4)+2), f'{s} {i}', fill=(255, 255, 255))
S.save(O, quality=88); print(S.size)
