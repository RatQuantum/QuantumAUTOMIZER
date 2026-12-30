# People, horses, elephants, chariot, bow and feather for the clay-and-brass world.
from kit import *
def mats():
    return dict(
        clay=mat('clay', '#b4552c', .82, vary=.32, bump=.35, bscale=34), dark=mat('dark', '#5a2413', .85, vary=.3, bump=.3, bscale=30), white=mat('white', '#f1e3c8', .8, vary=.18, bump=.3, bscale=30, col2='#d9b98c'),
        brass=mat('brass', '#ffc44d', .33, 1., bump=.12, bscale=60), oldbrass=mat('oldbrass', '#c98a32', .42, 1., vary=.35, bump=.25, bscale=40), wood=mat('wood', '#3a1710', .55, vary=.3, bump=.25, bscale=22, coat=.3),
        saff=mat('saff', '#ff7a12', .8, vary=.18, bump=.12, bscale=50), maroon=mat('maroon', '#8e1420', .8, vary=.2, bump=.12, bscale=50), indigo=mat('indigo', '#1d2a78', .8, vary=.2, bump=.12, bscale=50), cream=mat('cream', '#f6e7c4', .85, vary=.12, bump=.15, bscale=50), yellow=mat('yellow', '#ffb81c', .75, vary=.15, bump=.12, bscale=50),
        blue=mat('blue', '#2f62c4', .6, vary=.14, bump=.12, bscale=40), skin=mat('skin', '#8f5230', .75, vary=.2, bump=.22, bscale=36), hair=mat('hair', '#170b0a', .5), lips=mat('lips', '#6e1a26', .5), ruby=mat('ruby', '#c2122a', .12, coat=1., emit=.25), pink=mat('pink', '#ff9fb0', .6, vary=.2, col2='#ffe2d6'), sand=mat('sand', '#e9a740', .55, .35, bump=.8, bscale=420, vary=.2), glow=mat('glow', '#ffdf9a', .4, emit=3., ecol='#ffcf70', fog=False), molten=mat('molten', '#ffc24a', .4, emit=5.5, ecol='#ffa52e', fog=False), ember=mat('ember', '#ffa02a', .4, emit=2.4, ecol='#ffb03a', fog=False), ground=mat('ground', '#96441f', .95, vary=.35, bump=.55, bscale=1.3, col2='#5f2411'), rock=mat('rock', '#7a3a26', .95, vary=.35, bump=.4, bscale=5))
def ribbon(pts, w, th=.012, n=60, up=(0, 1, 0), wave=0., taper=0., mi=0):
    """A strip of cloth along a smooth path."""
    P = [Vec(p) for p in pts]; out = []; k = len(P)-1
    for i in range(n+1):
        t = i/n*k; j = min(int(t), k-1); f = t-j; a, b, c, d = P[max(j-1, 0)], P[j], P[j+1], P[min(j+2, k)]; out.append(.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
    rings = []; U = Vec(up)
    for i, p in enumerate(out):
        d = (out[min(i+1, n)]-out[max(i-1, 0)]).normalized(); s = d.cross(U); s = s.normalized() if s.length > 1e-3 else d.orthogonal().normalized(); q = d.cross(s); ww = w*(1-taper*i/n)/2*(1+.12*math.sin(i*.4)); s = (s+q*(wave*math.sin(i*.55))).normalized(); q = d.cross(s); r = []
        for a, b in ((-1, -1), (-.5, -1), (0, -1), (.5, -1), (1, -1), (1, 1), (.5, 1), (0, 1), (-.5, 1), (-1, 1)): r.append(p+s*(a*ww)+q*(b*th/2+math.sin(a*3+i*.3)*w*.05))
        rings.append(np.array(r))
    return Geo().grid(rings, mi)
def person(J, M, skin='skin', cloth='cream', belt='brass', voxel=.013, crown=None, sash=None, garland=False, hair='bun', up=None, face=None):
    """J: joints in metres, x is forward, z is up. Returns an empty that carries all the parts."""
    root = bpy.data.objects.new('person', None); bpy.context.scene.collection.objects.link(root); P = {k: Vec(v) for k, v in J.items()}
    def part(g, ms): o = obj(g, [M[x] for x in ms]); o.parent = root; return o
    g = Geo(); ch, pe, nk, hd = P['chest'], P['pelvis'], P['neck'], P['head']; sp = (ch-pe).normalized(); fw = Vec((sp.z, 0, -sp.x)); sd = sp.cross(fw); T = Matrix((fw, sd, sp)).transposed()
    g.ell(ch, (.112, .172, .15), M=T); g.ell(ch.lerp(pe, .52), (.092, .128, .15), M=T); g.ell(pe, (.11, .152, .11), M=T); g.capsule(ch+sp*.1, nk, .06, .05); g.capsule(nk, nk.lerp(hd, .5), .05, .048)
    ha = P.get('look', hd+fw)-hd; ha.normalize(); hs = Vec((0, 0, 1)).cross(ha).normalized(); hu = ha.cross(hs).normalized(); H = Matrix((ha, hs, hu)).transposed()
    g.ell(hd, (.098, .084, .118), M=H); g.ell(hd+H @ Vec((.045, 0, -.072)), (.052, .05, .045), M=H); g.capsule(hd+H @ Vec((.088, 0, .025)), hd+H @ Vec((.112, 0, -.018)), .011, .017)
    if face is not None:
        for q in (-1, 1): g.ell(hd+H @ Vec((.0795, q*.036, .012)), (.0145, .021, .0125), M=H); g.ell(hd+H @ Vec((-.004, q*.083, -.004)), (.02, .012, .03), M=H)
        g.capsule(hd+H @ Vec((.0915, -.013, -.0495)), hd+H @ Vec((.0915, .013, -.0495)), .0062); g.capsule(hd+H @ Vec((.0905, -.01, -.062)), hd+H @ Vec((.0905, .01, -.062)), .0068)
    for s in 'LR':
        sh, el, wr, hn = P['sh'+s], P['el'+s], P['wr'+s], P['ha'+s]; g.ell(sh, (.062, .062, .062)); g.capsule(sh, el, .052, .041); g.capsule(el, wr, .042, .028); d = (hn-wr).normalized(); g.capsule(wr, wr+d*.05, .028, .034, flat=(1, .62)); g.capsule(wr+d*.05, wr+d*.145, .034, .02, flat=(1.15, .5)); t = d.cross(Vec((0, 0, 1))).normalized() if abs(d.z) < .95 else Vec((1, 0, 0)); g.capsule(wr+d*.04, wr+d*.085+t*(.045 if s == 'L' else -.045), .014, .011)
        kn, an, to = P['kn'+s], P['an'+s], P['to'+s]; g.capsule(kn, an, .054, .036); g.capsule(an, to, .038, .026, flat=(1.12, .85)); fd = (to-an); fd.z = 0; fd.normalize(); fs = Vec((-fd.y, fd.x, 0))*(1 if s == 'L' else -1)
        for ti, (tw, tl, tr) in enumerate(((-.024, .03, .0135), (-.006, .033, .0105), (.008, .029, .01), (.02, .023, .0095), (.031, .015, .009))): g.capsule(to+fs*tw+fd*.004+Vec((0, 0, -.006)), to+fs*tw+fd*tl+Vec((0, 0, -.012)), tr, tr*.95, seg=10, k=4)
    sk_ = clay(g, voxel, 7); part(sk_, [skin])
    if face is not None:
        from mathutils.bvhtree import BVHTree
        bvh = BVHTree.FromPolygons([v.co for v in sk_.vertices], [tuple(p.vertices) for p in sk_.polygons]); F = {**dict(smile=0., brow=0., lid=0., tilak=None), **face}
        def line(q, r, m, n=18, tp=.7):
            pts = []
            for i in range(n+1):
                y, z = q(i/n); h = bvh.ray_cast(hd+H @ Vec((.3, y, z)), -ha, .4)
                if h[0] is not None: pts.append(h[0]+ha*.0006)
            if len(pts) > 3: part(Geo().tube(pts, [r*(1-tp*abs(2*i/(len(pts)-1)-1)**2.2) for i in range(len(pts))], 0, 8), [m])
        for q in (-1, 1):
            line(lambda t: (q*(.0145+.047*t), .036+.0115*math.sin(pi*min(1, t*1.05)**.8)-.004*t+F['brow']*(.5-t)*.02), .0027, 'hair')
            line(lambda t: (q*(.0165+.0435*t), .0115-.0088*(1-F['lid']*.35)*math.sin(pi*t)**.9+.0055*t*t), .0031, 'hair')
        s_ = F['smile']; line(lambda t: ((t-.5)*(.040+.011*s_), -.0555-.0012*(1-s_)*0+(-.0022+.0128*s_)*(2*t-1)**2-.0018*s_), .0029, 'lips')
        if F['tilak']:
            for q in (-1, 1): line(lambda t: (q*(.0028+.0068*min(1, t*4)**.6), .031+.050*t), .0023, F['tilak'], tp=.3)
            line(lambda t: ((t-.5)*.006, .0295), .0026, F['tilak'], n=6)
    c = Geo(); c.ell(pe+sp*.03, (.128, .17, .1), M=T)
    for s in 'LR':
        hp, kn, an = P['hp'+s], P['kn'+s], P['an'+s]; c.capsule(pe.lerp(hp, .7), kn, .118, .088); c.capsule(kn, kn.lerp(an, .72), .088, .078)
    cm = clay(c, voxel*.9, 9); co = np.empty(len(cm.vertices)*3); cm.vertices.foreach_get('co', co); co = co.reshape(-1, 3); legs = [(np.array(pe.lerp(P['hp'+s], .7)), np.array(P['kn'+s]), np.array(P['kn'+s].lerp(P['an'+s], .72))) for s in 'LR']; new = co.copy()
    for i, v in enumerate(co):
        best = None
        for h0, k0, a0 in legs:
            for p0, p1, o in ((h0, k0, 0.), (k0, a0, 1.)):
                e = p1-p0; t = float(np.clip(np.dot(v-p0, e)/max(1e-9, np.dot(e, e)), 0, 1)); q = v-(p0+e*t); dd = float(np.linalg.norm(q))
                if best is None or dd < best[0]: best = (dd, q, e, t+o)
        dd, q, e, t = best; e = e/np.linalg.norm(e); y_ = np.array([0, 1., 0]); x_ = np.cross(y_, e); x_ /= np.linalg.norm(x_); an = math.atan2(float(np.dot(q, y_)), float(np.dot(q, x_))); amp = .0095*min(1, .25+t*.75); new[i] = v+q/max(dd, 1e-6)*(amp*(math.cos(an*11+t*1.6)+.45*math.cos(an*5-t*2.2)))
    cm.vertices.foreach_set('co', new.reshape(-1)); cm.update(); part(cm, [cloth]); b = Geo()
    for s in 'LR':
        kn, an = P['kn'+s], P['an'+s]; b.torus(kn.lerp(an, .8), .078, .011, axis=(kn-an)); b.torus(kn.lerp(an, .72), .081, .007, axis=(kn-an))
    if pe.z > .6: part(ribbon([pe+Vec((.125, 0, .07)), pe+Vec((.16, 0, -.12)), pe+Vec((.165, .01, -.36)), pe+Vec((.15, 0, -.56))], .12, .02, 24, up=(1, 0, 0), wave=.1, taper=-.5), [cloth])
    if False: b = Geo(); b.torus(pe+sp*.085, .137, .018, axis=sp, sq=(.86, 1.12)); b.torus(pe+sp*.05, .147, .011, axis=sp, sq=(.86, 1.12)); b.ell(pe+sp*.07+fw*.128, (.02, .036, .036), M=T)
    for s in 'LR':
        sh, el, wr = P['sh'+s], P['el'+s], P['wr'+s]; q = sh.lerp(el, .42); b.torus(q, .055, .011, axis=(el-sh)); b.torus(wr.lerp(el, .1), .036, .009, axis=(wr-el)); b.torus(wr.lerp(el, .2), .038, .008, axis=(wr-el)); b.torus(P['an'+s].lerp(P['kn'+s], .12), .046, .01, axis=(P['kn'+s]-P['an'+s]))
    if face is not None:
        for q in (-1, 1): b.torus(hd+H @ Vec((0, q*.094, -.05)), .019, .0052, axis=H @ Vec((.35, 1, 0)), seg=24, k=8); b.ell(hd+H @ Vec((0, q*.095, -.079)), (.009, .009, .011), M=H)
    b.torus(ch+sp*.12+fw*.03, .092, .013, axis=(sp+fw*.55), sq=(1, 1.15)); part(b, [belt]); h = Geo(); C = lambda x, z: hd+H @ Vec((x, 0, z))
    h.ell(C(-.018, .022), (.1, .094, .112), M=H)
    if hair == 'bun': h.ell(C(-.05, .145), (.05, .05, .046), M=H); h.capsule(C(-.085, -.02), C(-.1, -.12), .06, .04)
    if hair == 'long': h.capsule(C(-.075, 0), C(-.1, -.2), .075, .045)
    part(clay(h, .014, 5), ['hair']); k = Geo()
    if crown == 'band': k.torus(C(-.005, .055), .1, .012, axis=hu, sq=(1.02, .95)); k.torus(C(-.05, .118), .042, .01, axis=hu); k.ell(C(.098, .068), (.012, .02, .028), M=H)
    if crown == 'mukut':
        k.lathe(C(-.004, .05), [(.099, 0), (.112, .012), (.106, .03), (.112, .046), (.1, .06), (.105, .09), (.088, .12), (.09, .14), (.066, .172), (.068, .186), (.04, .215), (.042, .226), (.012, .25), (.001, .275)], M=H)
        for i in range(9): a = (i-4)*.36; k.capsule(C(-.004, .06)+H @ Vec((math.cos(a)*.108, math.sin(a)*.1, 0)), C(-.004, .115)+H @ Vec((math.cos(a)*.118, math.sin(a)*.11, 0)), .017, .003)
    if crown: part(k, [belt])
    if garland:
        fl = Geo(); q = []
        for a_ in np.linspace(-.1, pi+.1, 47):
            z = .15-.5*max(0, math.sin(a_))**.85; w_ = .115*math.cos(a_)*(1-.25*max(0, math.sin(a_))); front = .128 if z > -.12 else .128-.02*(-.12-z)/.23; q.append(ch+sp*z+sd*w_+fw*(front+.012-abs(w_)*.42-(.05 if z > .1 else 0)))
        for i, p in enumerate(q): fl.ell(p, (.0185, .0205, .0165), mi=1 if i % 6 == 0 else 0, seg=10, k=7)
        part(fl, ['yellow', 'maroon'])
    if sash: o = part(sash, ['saff'] if not isinstance(sash, tuple) else sash[1])
    root['up'] = tuple(hu); root['crown'] = tuple(C(-.03, .2)); return root, H, C
STAND = dict(pelvis=(0, 0, .96), chest=(.012, 0, 1.28), neck=(.02, 0, 1.455), head=(.045, 0, 1.61), shL=(0, .195, 1.385), shR=(0, -.195, 1.385), hpL=(0, .09, .93), hpR=(0, -.09, .93), knL=(.035, .1, .51), knR=(.0, -.1, .51), anL=(-.03, .11, .085), anR=(-.07, -.11, .085), toL=(.11, .13, .035), toR=(.07, -.13, .035), elL=(-.06, .27, 1.13), elR=(-.06, -.27, 1.13), wrL=(.06, .24, .92), wrR=(.06, -.24, .92), haL=(.12, .23, .82), haR=(.12, -.23, .82))
KNEEL = dict(pelvis=(-.12, 0, .33), chest=(-.02, 0, .64), neck=(.045, 0, .8), head=(.09, 0, .95), shL=(-.01, .185, .745), shR=(-.01, -.185, .745), hpL=(-.1, .09, .3), hpR=(-.1, -.09, .3), knL=(.31, .13, .1), knR=(.31, -.13, .1), anL=(-.17, .13, .07), anR=(-.17, -.13, .07), toL=(-.31, .13, .04), toR=(-.31, -.13, .04), elL=(.12, .235, .53), elR=(.12, -.235, .53), wrL=(.27, .055, .66), wrR=(.27, -.055, .66), haL=(.33, .012, .77), haR=(.33, -.012, .77))
def feather_img(path):
    from PIL import Image, ImageDraw, ImageFilter
    W, H = 512, 1152; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = random.Random(5); cx = W/2
    for k in range(1700):
        y = r.uniform(120, 1010); t = (y-120)/890; w = (math.sin(min(1, t*1.45+.12)*pi*.62)**.8)*205*(1-.62*max(0, t-.45)/.55); s = r.choice((-1, 1)); q = s*w*r.uniform(.72, 1.06); c = r.choice([(24, 118, 74), (38, 150, 88), (120, 160, 40), (20, 96, 96), (176, 150, 50)]); d.line([(cx, y+60), (cx+q*.5, y+16), (cx+q, y-46*(1-abs(q)/260))], fill=(*c, 235), width=3, joint='curve')
    d.line([(cx, 1150), (cx, 330)], fill=(232, 206, 140, 255), width=8); im = im.filter(ImageFilter.GaussianBlur(.8)); d = ImageDraw.Draw(im)
    for rx, ry, c in ((128, 150, (196, 160, 46, 255)), (112, 132, (52, 150, 70, 255)), (94, 110, (214, 142, 40, 255)), (74, 84, (22, 160, 176, 255)), (50, 56, (18, 34, 120, 255))): d.ellipse([cx-rx, 300-ry, cx+rx, 300+ry], fill=c)
    d.polygon([(cx-26, 372), (cx, 330), (cx+26, 372)], fill=(22, 160, 176, 255)); im.save(path); return path
def feather(M_img, size=.34, bend=.12):
    n, m = 14, 6; v = []; f = []
    for i in range(n+1):
        for j in range(m+1): t = i/n; x = (j/m-.5); v.append((-bend*t*t*size*2.2, x*size*.444, t*size))
    for i in range(n):
        for j in range(m): a = i*(m+1)+j; f.append((a, a+1, a+m+2, a+m+1))
    me = bpy.data.meshes.new('feather'); me.from_pydata(v, [], f); uv = me.uv_layers.new(name='u')
    for p in me.polygons:
        for li in p.loop_indices: vi = me.loops[li].vertex_index; uv.data[li].uv = ((vi % (m+1))/m, (vi//(m+1))/n)
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(M_img); return me
def bow_curve(L=1.75, n=80, amp=.3):
    out = []
    for i in range(n+1): t = -1+2*i/n; a = abs(t); x = amp*(1-a**1.7)-.02-.11*max(0, (a-.76)/.24)**1.5*-1*1.0; x -= .07*math.exp(-(t/.12)**2); out.append(Vec((x, 0, t*L/2*(1-.03*a))))
    return out
def bow(M, L=1.75, cut=None, crack=0., string=True, rad=.021):
    """cut: (from, to) share of the bow's length. crack: how strongly the gold seams show."""
    P = bow_curve(L); n = len(P)-1; a, b = cut or (0, 1); I = [i for i in range(n+1) if a-1e-6 <= i/n <= b+1e-6]; rr = lambda i: rad*(1.25-.75*abs(-1+2*i/n)**1.6)*(1.22 if abs(i/n-.5) < .055 else 1); g = Geo(); g.tube([P[i] for i in I], [rr(i) for i in I], 0, 16, up=(0, 1, 0)); r = random.Random(4)
    for s in (.035, .1, .18, .27, .36, .435, .565, .64, .73, .82, .9, .965):
        i = round(s*n)
        if I[0] < i < I[-1]: d = P[i+1]-P[i-1]; g.torus(P[i], rr(i)*1.02, rr(i)*.36, 1, axis=d, seg=24, k=8); g.torus(P[i]+d*.35, rr(i)*.98, rr(i)*.2, 1, axis=d, seg=24, k=8)
    for e in (0, n):
        if e in I: g.ell(P[e], (.026, .026, .03), 1)
    if crack:
        for c0 in np.linspace(a+.05, b-.05, max(2, int(9*(b-a)))):
            i = int(c0*n); ang = r.uniform(0, 2*pi); pts = []
            for k in range(8):
                j = min(max(i+k-3, I[0]), I[-1]); jj = min(j+1, n); d = (P[jj]-P[max(j-1, 0)]).normalized(); u = d.cross(Vec((0, 1, 0))).normalized(); w = d.cross(u); ang += r.uniform(-.75, .9); pts.append(P[j]+(u*math.cos(ang)+w*math.sin(ang))*rr(j)*1.0+d*r.uniform(-.004, .004))
            g.tube(pts, [.0052*crack*(1-abs(k-3.5)/5) for k in range(8)], 2, 6)
    if string and cut is None: g.tube([P[0], P[-1]], .0036, 3, 6)
    return g, P, rr
def horse():
    g = Geo(); g.capsule((0, -.52, 1.13), (0, .42, 1.16), .3, .28); g.ell((0, .52, 1.2), (.25, .22, .3)); g.ell((0, -.62, 1.18), (.27, .24, .28)); g.capsule((0, .55, 1.38), (0, .86, 1.98), .2, .125); g.capsule((0, .86, 2.02), (0, 1.2, 1.76), .135, .078); g.ell((0, .92, 2.0), (.12, .15, .14))
    for s in (-1, 1): g.capsule((s*.07, .84, 2.12), (s*.085, .82, 2.28), .04, .012); g.capsule((s*.17, -.58, 1.05), (s*.17, -.66, .55), .12, .075); g.capsule((s*.17, -.66, .55), (s*.17, -.56, .1), .075, .07)
    g.capsule((-.17, .48, 1.05), (-.17, .5, .55), .11, .07); g.capsule((-.17, .5, .55), (-.17, .5, .1), .07, .07); g.capsule((.17, .48, 1.05), (.17, .86, .86), .11, .075); g.capsule((.17, .86, .86), (.17, .8, .5), .07, .066); body = clay(g, .026, 6)
    m = Geo()
    for i in range(12): t = i/11; m.ell((0, .47+.36*t, 1.48+.66*t), (.045, .075, .1))
    m.tube([(0, -.82, 1.32), (0, -1.05, 1.36), (0, -1.2, 1.1), (0, -1.22, .7), (0, -1.12, .45)], [.05, .075, .085, .07, .02], 0, 12); mane = clay(m, .02, 4)
    b = Geo(); b.torus((0, .66, 1.5), .215, .026, axis=(0, .5, 1)); b.torus((0, .73, 1.66), .19, .02, axis=(0, .5, 1)); b.torus((0, .3, 1.16), .315, .026, axis=(0, 1, 0)); b.torus((0, 1.05, 1.88), .115, .014, axis=(0, .8, -.6)); b.torus((0, .94, 1.96), .145, .014, axis=(0, .8, -.6))
    for i in range(9): a = pi*(.15+.7*i/8); b.ell((math.cos(a)*.25, .76, 1.44-math.sin(a)*.16), (.028, .028, .034))
    b.lathe((0, .88, 2.13), [(.03, 0), (.045, .03), (.02, .07), (.035, .12), (.005, .22)]); s = Geo(); s.box((0, -.1, 1.44), (.5, .62, .05), b=.02)
    for q in (-1, 1): s.box((q*.31, -.1, 1.2), (.03, .62, .42), b=.012)
    z = Geo(); z.add(body, 0); z.add(mane, 1); z.add(b.mesh(), 2); z.add(s.mesh(), 3); return z.mesh('horse')
def elephant():
    g = Geo(); g.ell((0, 0, 2.0), (.95, 1.35, 1.0)); g.ell((0, 1.35, 2.45), (.62, .62, .72)); g.ell((-.22, 1.35, 2.95), (.3, .32, .28)); g.ell((.22, 1.35, 2.95), (.3, .32, .28)); g.tube([(0, 1.75, 2.35), (0, 2.12, 1.95), (0, 2.2, 1.35), (0, 2.2, .8), (0, 2.38, .5), (0, 2.6, .58)], [.33, .27, .2, .15, .12, .09], 0, 16)
    for x in (-.5, .5):
        for y in (-.8, .75): g.capsule((x, y, 1.6), (x, y, .25), .32, .27)
    body = clay(g, .06, 6); e = Geo()
    for s in (-1, 1): e.ell((s*.72, 1.12, 2.4), (.2, .16, .62), M=Matrix.Rotation(s*.5, 3, 'Z')); e.ell((s*.86, .98, 2.3), (.1, .34, .56), M=Matrix.Rotation(s*.35, 3, 'Z'))
    ears = clay(e, .05, 4); b = Geo(); b.ell((0, 0, 2.1), (.98, .8, .98), 0); t = Geo()
    for s in (-1, 1): t.tube([(s*.3, 1.75, 2.1), (s*.36, 2.2, 1.85), (s*.34, 2.55, 2.0)], [.085, .07, .015], 0, 10)
    t.box((0, -.05, 3.15), (1.15, 1.2, .12), b=.04); [t.box((sx*.52, -.05+sy*.52, 3.6), (.07, .07, .9), b=.02) for sx in (-1, 1) for sy in (-1, 1)]; t.lathe((0, -.05, 4.05), [(.86, 0), (.84, .08), (.5, .3), (.3, .55), (.12, .62), (.14, .7), (.02, .95)]); t.torus((0, 1.62, 2.75), .3, .03, axis=(0, 1, .3))
    z = Geo(); z.add(body, 0); z.add(ears, 0); z.add(b.mesh(), 1); z.add(t.mesh(), 2); return z.mesh('elephant')
def soldier(kind=0):
    g = Geo(); g.lathe((0, 0, 0), [(.17, .42), (.24, .4), (.21, .62), (.17, .95), (.2, 1.0), (.23, 1.28), (.2, 1.42), (.07, 1.47)], 0, 14)
    for s in (-1, 1): g.capsule((s*.09, 0, .5), (s*.1, 0, .06), .065, .05, 0, 8, 2); g.capsule((s*.24, 0, 1.37), (s*.3, .1, 1.1), .06, .045, 0, 8, 2)
    g.capsule((.3, .1, 1.1), (.3, .32, 1.22), .045, .035, 0, 8, 2); g.capsule((-.3, .1, 1.1), (-.2, .3, 1.15), .045, .035, 0, 8, 2); g.ell((0, .01, 1.6), (.105, .115, .13), 0, 10, 7); g.lathe((0, .01, 1.6), [(.125, .02), (.135, .06), (.1, .15), (.045, .2), (.05, .23), (.01, .32)], 1, 12); g.torus((0, 0, .98), .205, .022, 1, seg=16, k=6)
    g.capsule((.3, .33, .05), (.3, .33, 2.75), .016, .014, 2, 6, 1); g.lathe((.3, .33, 2.72), [(.02, 0), (.055, .08), (.045, .16), (.004, .4)], 1, 8)
    M = Matrix.Rotation(pi/2, 3, 'X'); g.lathe((-.2, .37, 1.12), [(.27, 0), (.275, .015), (.2, .05), (.08, .075), (.07, .1), (.01, .12)], 1 if kind else 3, 18, M=Matrix.Rotation(-pi/2, 3, 'X')); return g.mesh('soldier')
def banner(M, h=6.5, w=1.5, col='saff', seed=0, tri=True):
    g = Geo(); g.capsule((0, 0, 0), (0, 0, h), .045, .032, 0, 8, 2); g.lathe((0, 0, h), [(.05, 0), (.09, .06), (.03, .12), (.07, .2), (.005, .42)], 0, 12); n, m = 26, 8; v = []; f = []; r = random.Random(seed); ph = r.uniform(0, 6)
    for i in range(n+1):
        t = i/n; H = (1-t) if tri else 1.
        for j in range(m+1): q = (j/m-.5)*1.15*(H*.92+.08); v.append((t*w*1.9, math.sin(t*7+ph+q)*.16*t**.6, h-.75+q-.16*t+math.sin(t*5+ph)*.09*t))
    for i in range(n):
        for j in range(m): a = i*(m+1)+j; f.append((a, a+1, a+m+2, a+m+1))
    g.put(v, f, 1); return g.mesh('banner'), [M['brass'], M[col]]
def wheel(rad=.78):
    g = Geo(); X = (1, 0, 0); g.torus((0, 0, 0), rad, .055, 0, axis=X, seg=56, k=12); g.torus((0, 0, 0), rad+.035, .03, 1, axis=X, seg=56, k=8); g.torus((0, 0, 0), rad*.82, .018, 1, axis=X, seg=48, k=8); M = Matrix.Rotation(pi/2, 3, 'Y'); g.lathe((-.11, 0, 0), [(.02, 0), (.09, .01), (.13, .05), (.15, .11), (.13, .17), (.09, .21), (.02, .24)], 1, 24, M=M)
    for i in range(12): a = 2*pi*i/12; d = Vec((0, math.cos(a), math.sin(a))); g.capsule(d*.13, d*(rad-.03), .034, .024, 0, 10, 2); g.ell(d*rad*.5, (.05, .05, .05), 1, 10, 7); g.ell(d*(rad+.05), (.035, .045, .045), 1, 8, 6)
    return g.mesh('wheel')
def chariot(M, horses=True):
    root = bpy.data.objects.new('chariot', None); bpy.context.scene.collection.objects.link(root); made = []
    def put(me, ms, **k): o = obj(me, ms, **k); o.parent = root; made.append(o); return o
    g = Geo(); g.box((0, 0, .72), (1.15, 1.95, .2), 0, .05); g.box((0, 0, .87), (1.45, 2.15, .1), 1, .04); g.box((0, 0, .95), (1.38, 2.08, .07), 0, .03)
    for s in (-1, 1):
        g.box((s*.66, .15, 1.16), (.07, 1.7, .38), 0, .03); g.box((s*.66, .15, 1.37), (.1, 1.76, .05), 1, .02)
        for i in range(7): g.ell((s*.705, -.52+i*.22, 1.15), (.02, .07, .09), 1, 12, 8)
    g.box((0, 1.0, 1.24), (1.36, .08, .54), 0, .035); g.box((0, 1.0, 1.53), (1.44, .12, .06), 1, .025); [g.ell((-.48+i*.24, 1.045, 1.24), (.08, .02, .12), 1, 12, 8) for i in range(5)]
    for x in (-.62, .62):
        for y in (-.86, .86): g.lathe((x, y, .97), [(.05, 0), (.06, .05), (.034, .1), (.034, .9), (.055, .95), (.034, 1.0), (.034, 1.72), (.065, 1.8), (.05, 1.86)], 1, 14)
    z = 2.8; [(g.box((0, 0, z+h), (w, l, .1), i % 2, .045)) for i, (w, l, h) in enumerate(((1.62, 2.1, .04), (1.76, 2.24, .13), (1.36, 1.78, .24), (1.46, 1.88, .33), (1.02, 1.4, .45), (1.12, 1.5, .54), (.7, 1.0, .67)))]; g.lathe((0, 0, z+.7), [(.3, 0), (.36, .08), (.33, .2), (.16, .34), (.08, .38), (.14, .45), (.12, .54), (.03, .6), (.045, .66), (.004, .86)], 1, 24)
    for i in range(9): [g.lathe((s*.84, -1.0+i*.25, z-.04), [(.004, 0), (.02, -.03), (.03, -.1), (.045, -.14), (.004, -.15)], 1, 10) for s in (-1, 1)]
    for i in range(7): [g.lathe((-.72+i*.24, s*1.09, z-.04), [(.004, 0), (.02, -.03), (.03, -.1), (.045, -.14), (.004, -.15)], 1, 10) for s in (-1, 1)]
    put(g.mesh('car'), [M['wood'], M['brass']]); w = wheel(); [put(w, [M['wood'], M['brass']], loc=(s*.86, -.1, .83)) for s in (-1, 1)]; a = Geo(); a.capsule((-.9, -.1, .83), (.9, -.1, .83), .05, .05); a.capsule((0, .95, .72), (0, 3.35, 1.12), .055, .045); a.capsule((-1.5, 3.3, 1.42), (1.5, 3.3, 1.42), .04, .04); put(a.mesh('axle'), [M['wood']])
    if horses:
        h = horse(); [put(h, [M['white'], M['hair'], M['brass'], M['maroon']], loc=(x, 2.95+abs(x)*-.08, 0), rot=(0, 0, r)) for x, r in ((-1.28, .05), (-.43, .015), (.43, -.02), (1.28, -.05))]
    return root
def hills(M, y0=170, n=26, gap=20, seed=3, hmax=46):
    r = random.Random(seed); g = Geo()
    for i in range(n):
        x = r.uniform(-150, 150); q = max(0, abs(x)-gap)/130; h = 5+hmax*q**.75*r.uniform(.6, 1.1); y = y0+r.uniform(0, 70); k = r.randint(6, 9); w = h*r.uniform(.9, 1.5)+8; ph = r.uniform(0, 6); rings = [np.array([(x+math.cos(ph+2*pi*j/k)*w*s*r.uniform(.8, 1.15), y+math.sin(ph+2*pi*j/k)*w*s*r.uniform(.8, 1.15), z*h) for j in range(k)]) for s, z in ((1, -.05), (.66, .32), (.36, .66), (.1, .94), (.01, 1.0))]; g.grid(rings, 0)
    return facet(obj(g.mesh('hills', False), [M['rock']]))
def embers(M, n, box, seed=1, r=(.006, .02), avoid=None):
    q = random.Random(seed); g = Geo()
    for i in range(n):
        p = [q.uniform(a, b) for a, b in box]
        if avoid and avoid(p): continue
        s = q.uniform(*r); g.ell(p, (s, s, s*q.uniform(.8, 2.2)), 0, 7, 5)
    return obj(g.mesh('embers'), [M['ember']])

def hand(M, skin='skin'):
    """An open hand that has just let go. The arm comes from -x, the fingers point to +x and curl down."""
    g = Geo(); g.capsule((-.46, 0, .1), (-.06, 0, .012), .052, .031); g.ell((.03, 0, 0), (.058, .046, .02)); g.capsule((-.05, 0, .01), (.0, 0, .004), .031, .033, flat=(1.1, .7)); g.capsule((.07, -.032, 0), (.07, .032, 0), .017, .017)
    for y, l, sp, c in ((-.036, .066, -.2, .5), (-.012, .078, -.06, .34), (.012, .075, .07, .3), (.035, .06, .24, .42)):
        p = Vec((.078, y, .0)); d = Vec((math.cos(sp), math.sin(sp), -.12)).normalized(); q = p+d*l*.55; e = q+Vec((d.x*math.cos(c), d.y*math.cos(c), -math.sin(c)-.05)).normalized()*l*.42; t = e+Vec((d.x*math.cos(c*1.9), d.y*math.cos(c*1.9), -math.sin(c*1.9)-.05)).normalized()*l*.32; g.capsule(p, q, .0125, .0112, seg=12); g.capsule(q, e, .0112, .0102, seg=12); g.capsule(e, t, .0102, .0086, seg=12)
    p = Vec((.0, -.04, -.004)); q = Vec((.042, -.079, -.022)); e = Vec((.082, -.092, -.044)); g.capsule(p, q, .017, .0135, seg=12); g.capsule(q, e, .0135, .0095, seg=12); me = clay(g, .0042, 5); b = Geo(); d = (Vec((-.46, 0, .1))-Vec((-.06, 0, .012))).normalized()
    for t, r_, k in ((.025, .035, .006), (.05, .037, .0085), (.078, .037, .006), (.3, .049, .011), (.33, .05, .007)): b.torus(Vec((-.06, 0, .012))+d*t, r_, k, axis=d, seg=40, k=8)
    root = bpy.data.objects.new('hand', None); bpy.context.scene.collection.objects.link(root)
    for x, m in ((me, skin), (b.mesh('rings'), 'brass')): o = obj(x, [M[m]]); o.parent = root
    return root
