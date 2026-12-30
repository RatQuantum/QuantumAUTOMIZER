# Colour, captions and joining. usage: comp.py <frames folder> <out.mp4> [first] [last] [--stills f1,f2,.. sheet.jpg]
import sys, os, subprocess, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from grade import grade, LOOK
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 24; W, H = 1080, 1920; D = sys.argv[1]
CUTS = {k: (int(a), int(b)) for k, a, b in re.findall(r'(s\d\d)=\((\d+), (\d+)\)', open(HERE+'/film.py').read())}; LAST = max(b for _, b in CUTS.values())
# (from, to, lines of (word, spoken at)); a star marks the golden words
CAP = [(-1, 1.96, [[('BEFORE', -1), ('KRISHNA', -1)], [('MAKES', -1), ('YOU', -1), ('*STRONG', -1)]]), (2.04, 4.12, [[('HE', 2.04), ('LETS', 2.18)], [('*EVERYTHING', 2.42), ('*FALL', 3.02)]]),
 (4.2, 5.66, [[('ARJUNA', 4.22), ('WAS', 4.72)], [('THE', 5.16), ('*GREATEST', 5.30)]]), (5.68, 6.83, [[('*ARCHER', 5.68)], [('ALIVE', 6.22)]]), (6.98, 8.45, [[('THEN,', 7.0), ('BETWEEN', 7.24)], [('*TWO', 7.5), ('*ARMIES', 7.8)]]),
 (8.6, 9.98, [[('HIS', 8.66), ('HANDS', 8.82)], [('*SHOOK', 9.18)]]), (10.14, 11.40, [[('HIS', 10.18), ('BOW', 10.34)], [('*SLIPPED', 10.62)]]), (11.5, 12.82, [[('HIS', 11.52), ('PRIDE', 11.68)], [('*SLIPPED', 12.04)]]), (12.93, 14.57, [[('HIS', 12.95), ('PLANS', 13.12)], [('*SLIPPED', 13.50)]]),
 (14.7, 16.2, [[('HE', 14.72), ('SAT', 14.9), ('DOWN', 15.12)], [('AND', 15.5), ('SAID', 15.74)]]), (16.28, 17.37, [[('“I’M', 16.28), ('*LOST*.”', 16.56)]]), (17.48, 19.07, [[('“*TEACH', 17.5), ('*ME*.”', 17.86)]]), (19.12, 21.15, [[('AND', 19.14), ('KRISHNA', 19.40)], [('*SMILED', 19.80)]]),
 (21.26, 23.24, [[('THEN', 21.28), ('HE', 21.5), ('SPOKE', 21.62)], [('THE', 21.9), ('*GITA', 22.14)]]), (23.34, 24.78, [[('SO', 23.36), ('IF', 23.58), ('EVERYTHING', 23.74)], [('IS', 24.16), ('*SLIPPING', 24.50)]]), (24.8, 26.2, [[('FROM', 24.82), ('YOUR', 25.08), ('*HANDS', 25.24)], [('TONIGHT', 25.56)]]), (26.33, 27.46, [[('*LISTEN', 26.36)]]),
 (27.6, 99, [[('YOUR', 27.62), ('*GITA', 27.84), ('IS', 28.26)], [('ABOUT', 28.68), ('TO', 28.94), ('BEGIN', 29.12)]])]
SIZE = 78; TOP = 302; LINE = 90; GOLD = (255, 201, 77)
_c = {}
def layers():
    """Every word once, already drawn with its soft shadow: (picture, x, y, when, group from, group to)"""
    if _c: return _c['w']
    ft = ImageFont.truetype(HERE+'/mona.ttf', SIZE); sp = ft.getlength(' ')*1.06; tr = SIZE*.008; out = []
    for a, b, lines in CAP:
        for li, words in enumerate(lines):
            P = [[(s, k % 2 == 1) for k, s in enumerate(w.split('*')) if s] for w, _ in words]; P = [[(s, True) for s, _ in p] if (w.startswith('*') and w.count('*') == 1) else p for p, (w, _) in zip(P, words)]; wd = [sum(ft.getlength(s)+tr*len(s) for s, _ in p) for p in P]; x = (W-sum(wd)-sp*(len(wd)-1))/2; y = TOP+li*LINE
            for p, w_, (_, at) in zip(P, wd, words):
                m = 70; im = Image.new('L', (int(w_)+2*m, SIZE+2*m), 0); col = Image.new('RGB', im.size, (255, 255, 255)); d = ImageDraw.Draw(im); dc = ImageDraw.Draw(col); xx = m
                for s, g in p:
                    for ch_i, ch in enumerate(s): d.text((xx, m), ch, font=ft, fill=255); (dc.rectangle([xx-2, 0, xx+ft.getlength(ch)+tr+2, im.height], fill=GOLD) if g else None); xx += ft.getlength(ch)+tr+(ft.getlength(s[ch_i:ch_i+2])-ft.getlength(s[ch_i])-ft.getlength(s[ch_i+1]) if ch_i+1 < len(s) else 0)
                A = np.asarray(im, np.float32)/255; s1 = np.asarray(im.filter(ImageFilter.GaussianBlur(20)), np.float32)/255; s2 = np.asarray(im.filter(ImageFilter.GaussianBlur(4)), np.float32)/255; sh = np.clip(np.roll(s1, 6, 0)*.85+np.roll(s2, 3, 0)*.45, 0, .8); out.append((A, sh, np.asarray(col, np.float32)/255, int(round(x))-m, y-m, at, a, b)); x += w_+sp
    _c['w'] = out; g = np.interp(np.arange(H)/H, [0, .24, .42], [.60, .36, 0]); _c['g'] = g[:, None, None].astype(np.float32); return out
def paint(im, t):
    WD = layers(); g = _c['g']; im = im*(1-g)+np.array([8, 4, 20], np.float32)/255*g
    for A, sh, col, x, y, at, a, b in WD:
        if not (a <= t < b) or t < at-1e-3: continue
        k = min(1., (t-at)/.14+.34) if at >= 0 else 1.; out = min(1., (b-t)/.07) if b < 90 else 1.; k3 = 1-(1-k)**2; dy = int(round(14*(1-k3))); al = k3*out; y0 = y+dy; x0, x1 = max(0, x), min(W, x+A.shape[1]); sx = x0-x; r = im[y0:y0+A.shape[0], x0:x1]; aa, ss, cc = A[:, sx:sx+x1-x0, None]*al, sh[:, sx:sx+x1-x0, None]*al, col[:, sx:sx+x1-x0]; r[:] = r*(1-ss); r[:] = r*(1-aa)+cc*aa
    return im
def shot_of(f): return next((k, f-a) for k, (a, b) in CUTS.items() if a <= f < b)
def frame(f, words=True):
    s, i = shot_of(f); a = np.load(f'{D}/{s}_{i:03d}.npy').astype(np.float32); g = grade(a, raw=True, **LOOK.get(s, {})).astype(np.float32); im = Image.fromarray((np.clip(g, 0, 1)*255+.5).astype(np.uint8)); im = im.resize((W, H), Image.LANCZOS); im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2)); x = np.asarray(im, np.float32)/255
    if words: x = paint(x.copy(), f/FPS)
    n = np.random.default_rng(f).normal(0, .0046, (H, W, 1)).astype(np.float32); return (np.clip(x+n, 0, 1)*255+.5).astype(np.uint8)
def job(f): return frame(f).tobytes()
if __name__ == '__main__':
    if '--stills' in sys.argv:
        i = sys.argv.index('--stills'); F = [int(x) for x in sys.argv[i+1].split(',')]; w = int(sys.argv[i+3]) if len(sys.argv) > i+3 else 300; c = int(sys.argv[i+4]) if len(sys.argv) > i+4 else 5; h = w*16//9; S = Image.new('RGB', (c*(w+4), -(-len(F)//c)*(h+4)), (90, 90, 90))
        with Pool(4) as p:
            for k, b in enumerate(p.imap(job, F)): S.paste(Image.frombytes('RGB', (W, H), b).resize((w, h), Image.LANCZOS), ((k % c)*(w+4), (k//c)*(h+4)))
        S.save(sys.argv[i+2], quality=90); print(S.size)
    else:
        f0 = int(sys.argv[3]) if len(sys.argv) > 3 else 0; f1 = int(sys.argv[4]) if len(sys.argv) > 4 else LAST
        e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', sys.argv[2]], stdin=subprocess.PIPE)
        with Pool(4) as p:
            for b in p.imap(job, range(f0, f1), chunksize=2): e.stdin.write(b)
        e.stdin.close(); print('ffmpeg', e.wait(), f1-f0, 'frames')
