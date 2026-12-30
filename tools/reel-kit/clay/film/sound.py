# All sounds of the first reel are made here from numbers: no samples, no songs. usage: sound.py <voice.wav> <out folder> [seconds]
import sys, json, wave, subprocess, numpy as np
from numpy.fft import rfft, irfft, rfftfreq
SR = 48000; VO, OUT = sys.argv[1], sys.argv[2]; D = float(sys.argv[3]) if len(sys.argv) > 3 else 30.5; N = int(D*SR); q = np.random.default_rng(7); pi = np.pi
T = lambda d: np.arange(int(d*SR))/SR
def band(x, lo=None, hi=None, o=4):
    f = rfftfreq(len(x), 1/SR); X_ = rfft(x)
    if lo: X_ = X_/np.sqrt(1+(lo/np.maximum(f, 1e-3))**(2*o))
    if hi: X_ = X_/np.sqrt(1+(f/hi)**(2*o))
    return irfft(X_, len(x))
noise = lambda d: q.standard_normal(int(d*SR)); norm = lambda x, p=1.: x*p/max(1e-9, np.abs(x).max())
def env(t, a, d): return np.minimum(1, t/a)*np.exp(-np.maximum(0, t-a)/d)
def room(x, d=1.8, wet=.3, lo=180, hi=6500, pre=.012):
    t = T(d); out = []
    for c in range(2): ir = band(q.standard_normal(len(t))*np.exp(-t*6.9/d), lo, hi, 2); ir = np.concatenate([np.zeros(int(pre*SR)+c*37), ir, np.zeros(37-c*37)]); ir /= np.sqrt((ir**2).sum()); n = len(x)+len(ir); m = 1 << int(np.ceil(np.log2(n))); y = x if x.ndim == 1 else x[:, c]; out.append(np.concatenate([y, np.zeros(len(ir))])*(1-wet*.5)+irfft(rfft(y, m)*rfft(ir, m), m)[:n]*wet)
    return np.stack(out, -1)
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
def put(buf, t, x, g=1., pan=0.):
    x = np.stack([x*(1-max(0, pan)), x*(1+min(0, pan))], -1) if x.ndim == 1 else x*np.array([1-max(0, pan), 1+min(0, pan)]); i = int(t*SR); j = max(0, -i); n = min(len(x)-j, N-max(i, 0))
    if n > 0: buf[max(i, 0):max(i, 0)+n] += x[j:j+n]*g
# ---- building blocks
def boom(f0=52, d=1.3, drop=1.9, click=.25): t = T(d*2.2); f = f0*(1+(drop-1)*np.exp(-t*22)); x = np.sin(2*pi*np.cumsum(f)/SR)*env(t, .004, d*.42); x += .35*np.sin(2*pi*np.cumsum(f*1.98)/SR)*env(t, .003, d*.16); x += click*band(noise(d*2.2), 60, 900)*env(t, .002, .05); return room(norm(np.tanh(x*1.5)), 1.6, .22, 60, 1800)
def whoosh(d=.7, lo=250, hi=2600, peak=.6): t = T(d); x = noise(d); k = 14; seg = np.zeros_like(x); e = np.clip(t/(d*peak), 0, 1)**2.2*np.clip((d-t)/(d*(1-peak)), 0, 1)**1.4; w = np.linspace(0, 1, k); [seg.__iadd__(band(x, lo*(hi/lo)**v, lo*(hi/lo)**v*1.9, 2)*np.exp(-((t/d-(.15+.7*v))/.22)**2)) for v in w]; return room(norm(seg*e), .9, .2)
def bell(f=620, d=3.5, soft=1.): t = T(d); x = sum(a*np.sin(2*pi*f*r*t+p)*np.exp(-t/(d*k)) for r, a, k, p in ((.5, .35, .42, 0), (1, 1, .33, .4), (1.003, .6, .33, 1), (1.19, .45, .2, 2), (1.5, .3, .18, .7), (2.0, .55, .16, .1), (2.51, .3, .1, 1.7), (2.66, .25, .1, .3), (3.01, .28, .07, 2.2), (4.1, .2*soft, .045, .5), (5.43, .14*soft, .03, 1.2))); x *= np.minimum(1, t/.0025); return room(norm(x), 2.6, .34, 200, 8000)
def clang(f=880, d=.9, seed=1): r = np.random.default_rng(seed); t = T(d); x = sum(np.sin(2*pi*f*m*t+r.uniform(0, 6))*np.exp(-t/(d*r.uniform(.05, .3)))*r.uniform(.3, 1)/m**.35 for m in (1, 1.47, 1.79, 2.32, 2.9, 3.43, 4.19, 5.3, 6.6)); x += .5*band(noise(d), 1500, 7000)*np.exp(-t/.012); return norm(x*np.minimum(1, t/.0006))
def crack(): t = T(1.2); x = np.zeros_like(t); r = np.random.default_rng(4)
def crack():
    r = np.random.default_rng(4); x = np.zeros(int(1.1*SR))
    for i in range(34): a = int(SR*min(1., abs(r.normal(0, .06))+(.0 if i < 5 else r.uniform(0, .22)))); d = r.uniform(.006, .05); t = T(d*4); s = band(r.standard_normal(len(t)), r.uniform(220, 1400), r.uniform(2200, 7500), 2)*np.exp(-t/d); s = s/np.abs(s).max()*r.uniform(.25, 1)*(1.5 if i < 5 else .6); n = min(len(s), len(x)-a); x[a:a+n] += s[:n]
    return room(norm(np.tanh(x*1.6)), 1.3, .25)
def shards(n=46, d=1.5, lo=1900, hi=6800, seed=5):
    r = np.random.default_rng(seed); x = np.zeros(int((d+.4)*SR))
    for i in range(n): a = int(SR*d*r.beta(1.1, 3.2)); t = T(r.uniform(.05, .32)); f = r.uniform(lo, hi); s = (np.sin(2*pi*f*t)+.5*np.sin(2*pi*f*2.71*t))*np.exp(-t/(len(t)/SR*.22))*r.uniform(.15, 1); m = min(len(s), len(x)-a); x[a:a+m] += s[:m]
    return room(norm(x), 1.6, .4, 500, 11000)
def twang(): t = T(.9); f = 92*(1+.35*np.exp(-t*30)); x = np.sin(2*pi*np.cumsum(f)/SR+2.2*np.sin(2*pi*np.cumsum(f*2.01)/SR)*np.exp(-t*9))*np.exp(-t/.13); x += .5*band(noise(.9), 700, 5000)*np.exp(-t/.018); return room(norm(x), .9, .16)
def creak(d=1.1): t = T(d); r = np.random.default_rng(9); rate = 26+30*t/d; ph = np.cumsum(rate)/SR; p = np.diff(np.floor(ph), prepend=0) > 0; x = np.convolve(p*r.uniform(.4, 1, len(t)), band(r.standard_normal(2400), 260, 1900, 2)*np.exp(-np.arange(2400)/420), 'full')[:len(t)]; return room(norm(x*np.sin(pi*t/d)**.6), .6, .12)
def ks(f, d=2.5, bright=.5, seed=0):
    r = np.random.default_rng(seed+int(f)); P = int(SR/f); b = r.uniform(-1, 1, P); b = np.convolve(np.r_[b, b], np.ones(3)/3, 'same')[:P]; n = int(d*SR); out = np.empty(n); k = 0; g = .996 if f > 200 else .9975
    while k < n: m = min(P, n-k); out[k:k+m] = b[:m]; b = g*(bright*b+(1-bright)*.5*(b+np.roll(b, 1))); k += P
    return out
def conch(d=2.0, f=208): t = T(d); g = f*(1-.16*np.exp(-t*7))*(1+.004*np.sin(2*pi*5.1*t)*np.clip(t-.5, 0, 1)); ph = 2*pi*np.cumsum(g)/SR; x = sum(np.sin(ph*k)*np.exp(-((k*f-430)/420)**2/1.1)*(1 if k > 1 else .8) for k in range(1, 14)); x = x*(1+.05*band(noise(d), 4, 30)); x += .10*band(noise(d), 500, 2400)*np.abs(x).max(); e = np.clip(t/.28, 0, 1)**1.3*np.clip((d-t)/.55, 0, 1); return room(norm(x*e), 2.8, .45, 120, 3200)
def sand(d, e): x = band(noise(d), 2600, 9500, 2)*.7+band(noise(d), 900, 3000, 2)*.35; t = T(d); gr = np.abs(band(noise(d), 12, 90, 2)); return np.stack([norm(x*(0.55+gr/gr.max())*e(t)), norm(np.roll(x, 311)*(0.55+np.roll(gr, 900)/gr.max())*e(t))], -1)
def flute(notes, breath=.10):
    """notes: (start, length, frequency, loudness)"""
    L = max(s+l for s, l, _, _ in notes)+.5; t = T(L); f = np.zeros_like(t); a = np.zeros_like(t); last = notes[0][2]
    for s, l, fr, v in notes: i, j = int(s*SR), int((s+l)*SR); tt = np.arange(j-i)/SR; f[i:j] = fr*(last/fr)**np.exp(-tt/.035); a[i:j] = v*np.minimum(1, tt/.09)*np.minimum(1, (l-tt)/.14); last = fr
    k = np.maximum.accumulate(np.where(f > 0, np.arange(len(f)), 0)); f = f[k]; f[f == 0] = notes[0][2]; a = band(np.r_[a, np.zeros(2000)], None, 14, 1)[:len(t)]; vib = 1+.0065*np.sin(2*pi*5.3*t)*np.clip(band(a, None, 1.2, 1)*1.6, 0, 1); ph = 2*pi*np.cumsum(f*vib)/SR; x = np.sin(ph)+.34*np.sin(2*ph+.4)+.13*np.sin(3*ph+1)+.05*np.sin(4*ph); x = x*a*(1+.08*np.sin(2*pi*5.3*t+1)); b = band(noise(L+.01)[:len(t)], 700, 5200, 2); x += breath*b*a/np.abs(b).std()*.33; return room(norm(x), 2.6, .42, 220, 6500)
# ---- the reel, times in seconds
C = dict(s02=1.958, s03=4.125, s04=6.833, s05=8.458, s06=10., s07=11.417, s08=12.833, s09=14.583, s10=17.375, s11=19.083, s12=21.167, s13=23.25, s14=27.5)
w = band(noise(D), 90, 620, 2); lfo = .55+.45*np.sin(2*pi*.13*T(D)+1)*np.sin(2*pi*.071*T(D)); t = T(D); lv = np.interp(t, [0, 9.9, 10.1, 14.5, 15.2, 18.8, 19.4, 23.2, 23.8, 26.0, 26.35, 27.4, 27.7, 30.5], [.9, .9, .5, .6, 1.1, .9, .5, .45, .35, .3, .02, .02, .6, .7]); air = np.stack([w, np.roll(w, 4801)], -1)/np.abs(w).max()*(lfo*lv)[:, None]; FX += air*.075
put(FX, -.18, conch(2.1), .13); put(FX, 0, boom(48, 1.3), .55); [put(FX, .15+i*.21+q.uniform(-.05, .05), clang(2600+400*(i % 3), .35, i), .016, (-1)**i*.5) for i in range(8)]
put(FX, C['s02']-.33, whoosh(.55), .16); put(FX, C['s02'], boom(44, 1.5), .75); put(FX, C['s02']+.1, whoosh(1.9, 180, 1500, .35), .16); put(FX, C['s02']+.35, shards(30, 1.6, 2100, 5200, 8), .045)
put(FX, C['s03'], boom(58, .9), .42); put(FX, C['s03']+.05, creak(1.25), .10); put(FX, C['s03']+1.66, twang(), .50); put(FX, C['s03']+1.66, whoosh(.5, 700, 5200, .16), .30, .35); put(FX, C['s03']+1.66, boom(66, .6), .35)
put(FX, C['s04']-.25, whoosh(.5, 160, 1400), .15); put(FX, C['s04'], boom(40, 1.8), .72); put(FX, C['s04']+.75, boom(40, 1.4), .40); [put(FX, C['s04']+.1+i*.13, clang(1500+230*(i % 5), .3, 20+i), .010, q.uniform(-.9, .9)) for i in range(11)]
[put(FX, C['s05']+.12+i*.052+q.uniform(-.012, .012), clang(3100+500*(i % 4), .16, 40+i), .012*min(1, i/8), q.uniform(-.3, .3)) for i in range(26)]; put(FX, C['s05']+.1, whoosh(1.45, 120, 700, .93), .15)
put(FX, C['s06']+.05, whoosh(.72, 260, 2400, .85), .22); put(FX, C['s06']+.74, crack(), .62); put(FX, C['s06']+.74, boom(38, 1.9), 1.0); put(FX, C['s06']+.76, shards(60, 1.4, 1500, 6200, 5), .13)
import os; cr = json.load(open(OUT+'/crown.json')) if os.path.exists(OUT+'/crown.json') else [(.68, 1.), (.88, .45), (1.05, .25)]; big = max(cr, key=lambda c: c[1])[0]; [put(FX, C['s07']+a, room(clang(640+70*i, 1.5, 60+i), 1.6, .3), .34*g_, .15*i) for i, (a, g_) in enumerate(cr)]; put(FX, C['s07']+max(0, big-.62), whoosh(min(.6, big), 300, 2000, .92), .18); put(FX, C['s07']+big, boom(50, 1.2), .72); put(FX, C['s07']+big, whoosh(.5, 900, 5200, .1), .10)
put(FX, C['s08'], boom(60, .8), .30)
for i in range(62): t_ = T(.09); f = q.uniform(620, 1500); s = (np.sin(2*pi*f*t_)+.5*np.sin(2*pi*f*2.4*t_))*np.exp(-t_/.011)+.35*band(q.standard_normal(len(t_)), 900, 5000, 2)*np.exp(-t_/.004); put(FX, C['s08']+.10+i*.0142+.27+q.uniform(-.004, .004), room(norm(s), .5, .18), .10*(.6+.4*q.random())*(1.5 if i % 9 == 4 else 1), .7*np.sin(i*.385))
put(FX, C['s08']+1.24, boom(46, 1.4), .62); put(FX, C['s09']+.35, creak(.7), .07); put(FX, C['s09']+1.0, boom(42, 1.6, 1.4, .08), .30)
put(FX, C['s10']+.2, whoosh(1.6, 300, 3200, .9), .09); put(FX, C['s11'], boom(46, 2.0, 1.5, .08), .55); put(FX, C['s11']+.74, bell(523.25, 3.4, .6), .17); put(FX, C['s11']+.74, shards(26, 1.5, 3000, 7600, 12), .035)
put(FX, C['s12']-.28, whoosh(.6, 200, 1800), .13); put(FX, C['s12']+.28, whoosh(1.1, 400, 3600, .45), .15); put(FX, C['s12']+.3, boom(44, 2.2, 1.5, .08), .60); put(FX, C['s12']+.45, shards(54, 1.7, 2600, 8200, 15), .055); put(FX, C['s12']+.5, bell(392, 3.2, .5), .09)
put(FX, C['s13']-.1, sand(3.1, lambda t: np.interp(t, [0, .25, 1.6, 2.3, 3.0], [0, .8, 1, .45, 0])), .085); put(FX, C['s13'], boom(42, 1.4, 1.4, .05), .28); put(FX, 27.0, bell(784, 2.2, .3), .055)
put(FX, C['s14']-.45, whoosh(.55, 200, 2600, .85), .16); put(FX, C['s14'], boom(40, 2.4), .92); put(FX, C['s14']+.05, shards(70, 1.6, 2400, 8600, 18), .07); put(FX, C['s14']+1.2, bell(523.25, 3.2, .6), .10)
# ---- quiet music for the version without a song: drone, a few plucked notes, a flute when Krishna smiles
SA = 130.81
for i in range(int(D/2.4)+1):
    for k, (r, o) in enumerate(((1.5, 0), (2, .55), (2.003, 1.1), (1, 1.65))): put(MU, i*2.4+o, norm(band(ks(SA*r/2*1, 4.5, .62, i*4+k), 60, 5200, 2)), .13, (-.4, -.1, .25, 0)[k])
pd = T(D); pad = sum(a*np.sin(2*pi*SA*r*pd*(1+.0007*k)+k) for k, (r, a) in enumerate(((.5, 1), (.75, .55), (1, .8), (1.5, .4), (2, .25), (2.5, .0)))); swell = np.interp(pd, [0, 2, 10, 14.5, 17, 19.2, 21.5, 23.2, 25.8, 26.3, 27.4, 27.9, 29.8, 30.5], [.4, .5, .5, .25, .3, 1, 1.1, .5, .3, 0, 0, 1.2, 1.2, .5]); MU += (norm(pad)*swell)[:, None]*.10
S_ = [SA*2*r for r in (1, 9/8, 5/4, 45/32, 3/2, 5/3, 15/8, 2)]
put(MU, 19.45, flute([(0, .55, S_[4], .7), (.55, .35, S_[5], .8), (.9, 1.25, S_[7], 1.), (2.15, .3, S_[6], .8), (2.45, .95, S_[4], .75)]), .15, .1); put(MU, 27.75, flute([(0, .3, S_[4], .7), (.3, .3, S_[6], .85), (.6, 1.7, S_[7], 1.)]), .16, .1)
for a, n_ in ((2.0, 0), (4.15, 4), (6.85, 0), (8.45, 2), (14.7, 4), (16.3, 2), (17.5, 1), (21.2, 7), (21.6, 6), (22.0, 4), (23.3, 2), (24.2, 1), (25.1, 0)): put(MU, a, room(norm(band(ks(S_[n_], 3., .7, 90), 120, 7000, 2)), 2.2, .35), .10, .3*np.sin(n_))
MU *= np.interp(t, [0, 26.1, 26.35, 27.4, 27.6, 30.2, 30.5], [1, 1, 0, 0, 1, 1, .4])[:, None]
# ---- voice, ducking, levels
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; v = np.frombuffer(raw, np.float32).astype(float); v = np.r_[v, np.zeros(N)][:N]
lvl = np.sqrt(np.maximum(band(v**2, None, 6, 1), 0)); duck = 1-.42*np.clip(lvl/np.percentile(lvl[lvl > .01], 60), 0, 1); dm = 1-.30*np.clip(lvl/np.percentile(lvl[lvl > .01], 60), 0, 1); vs = np.stack([v, v], -1); vr = room(v, 1.1, .07, 250, 5000)[:N]; vo = vs*.35+vr*.70
low = np.stack([band(FX[:, c], 28, None, 2) for c in (0, 1)], -1); FX = low*duck[:, None]*.62; MU = MU*dm[:, None]*.62; fade = np.interp(t, [0, .01, D-.35, D], [0, 1, 1, 0])[:, None]
def save(p, x):
    x = np.clip(x, -1, 1); w_ = wave.open(p, 'wb'); w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(SR); w_.writeframes((x*32767).astype('<i2').tobytes()); w_.close()
for n_, x in (('voice', vo), ('fx', FX), ('music', MU), ('mix_song', (vo+FX)*fade), ('mix_music', (vo+FX+MU)*fade)): pk = np.abs(x).max(); save(f'{OUT}/{n_}.wav', x/max(1, pk/.98)); print(n_, 'peak %.2f' % pk)
