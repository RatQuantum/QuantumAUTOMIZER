import math
import numpy as np
pi = math.pi
LOOK = dict(s06=dict(bloom=.2), s13=dict(bloom=.17), s12=dict(bloom=.16))
def grade(a, exp=1.08, bloom=.12, thr=1.0, sat=1.04, con=1.17, vig=.3, grain=.014, seed=1, raw=None):
    from PIL import Image
    h, w, _ = a.shape; a = np.nan_to_num(a)*exp; b = np.maximum(a-thr, 0); b = np.minimum(b, 6); fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None]; d2 = fx**2+fy**2; F = np.fft.rfft2(b, axes=(0, 1)); acc = 0
    for s, k in ((w*.006, .5), (w*.02, .32), (w*.07, .3)): acc = acc+k*np.fft.irfft2(F*np.exp(-2*pi*pi*s*s*d2)[..., None], s=(h, w), axes=(0, 1))
    a = a+bloom*5*np.maximum(acc, 0); lum = (a*[.2126, .7152, .0722]).sum(-1, keepdims=True); a = np.maximum(lum+(a-lum)*sat, 0)
    m = np.maximum(a.max(-1, keepdims=True), 1e-6); mm = np.where(m < .62, m, .62+.38*(1-np.exp(-(m-.62)/.38))); a = a*(mm/m); a = a+(mm-a)*np.clip((m-1.5)/4.5, 0, .5); g = np.where(a <= .0031308, a*12.92, 1.055*np.power(np.maximum(a, 1e-6), 1/2.4)-.055); g = np.clip((g-.5)*con+.5, 0, 1)
    yy, xx = np.mgrid[-1:1:h*1j, -1:1:w*1j]; g = g*(1-vig*np.clip((xx**2*.6+yy**2*.7), 0, 1)[..., None]); rn = np.random.default_rng(seed).normal(0, grain*min(1, w/900), (h, w, 1)); return Image.fromarray((np.clip(g+rn, 0, 1)*255+.5).astype(np.uint8)) if raw is None else np.clip(g, 0, 1)
