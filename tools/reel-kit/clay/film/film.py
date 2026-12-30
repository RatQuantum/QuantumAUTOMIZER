# The first reel, shot by shot. usage: python -I film.py <shot> <out> <W> <H> <samples> <from> <to> [step]
import time; T0 = time.time()
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fk import *
HERE = os.path.dirname(os.path.abspath(__file__)); V = Vec
STONES = lambda M, n, bx, seed=3, s=(.012, .05): facet(obj((lambda g, r: [g.ell((r.uniform(*bx[0]), r.uniform(*bx[1]), .005), (r.uniform(*s), r.uniform(*s), r.uniform(*s)*.6), 0, 6, 4) for _ in range(n)] and g)(Geo(), random.Random(seed)).mesh('st', False), [M['rock']]))
NIGHT = [(0, '#7a2a3e'), (.13, '#43287a'), (.32, '#1c2f86'), (.6, '#101a56'), (.85, '#090d30'), (1, '#060820')]
def feather_obj(M, size, emit=.4):
    p = HERE+'/feather.png'; os.path.exists(p) or feather_img(p); return obj(feather(mat('feather', '#ffffff', .55, img=p, emit=emit), size))
def field(M, y0=-9.5, near=None):
    ground(M, lane=1, y0=y0-8); hills(M); A, B = soldier(0), soldier(1); q = random.Random(9)
    for s, me, ms in ((-1, A, ('clay', 'brass', 'wood', 'maroon')), (1, B, ('dark', 'oldbrass', 'wood', 'indigo'))):
        for row in range(46-int((y0+9.5)/1.5)):
            y = y0+row*1.5+max(0, row+(y0+9.5)/1.5)**1.55*.09
            for k in range(16 if y > 4 else 9): obj(me, [M[m] for m in ms], loc=(s*((3.5 if y < 7.5 else 2.35)+k*1.05+q.uniform(-.14, .14)+(.5 if row % 2 else 0)+row*.012), y+q.uniform(-.2, .2), 0), rot=(q.uniform(-.03, .03), 0, (pi/2 if s > 0 else -pi/2)+q.uniform(-.16, .16)), scale=q.uniform(.95, 1.08))
    E = elephant()
    for s, y, x, k in ((-1, 9, 6.2, 'maroon'), (1, 13, 6.4, 'indigo'), (-1, 22, 7.2, 'saff'), (1, 28, 7.2, 'maroon'), (-1, 40, 8.6, 'indigo'), (1, 46, 8.6, 'saff'), (-1, 62, 10, 'maroon'), (1, 70, 10, 'indigo')): me = E.copy(); me.materials.clear(); obj(me, [M['dark'], M[k], M['brass']], loc=(s*x, y, 0), rot=(0, 0, pi/2 if s > 0 else -pi/2))
    return [flag(M, h, 1.5, c, i, (s*x, y, 0), 0 if s < 0 else pi) for i, (s, y, x, h, c) in enumerate(((-1, -3, 4.4, 6.2, 'saff'), (-1, 5, 4.6, 7.2, 'maroon'), (1, 7, 4.6, 7.4, 'maroon'), (-1, 15, 5, 7.8, 'saff'), (1, 18, 5, 7.6, 'indigo'), (-1, 27, 5.4, 8, 'saff'), (1, 33, 5.4, 8, 'maroon'), (-1, 44, 6, 8.4, 'maroon'), (1, 52, 6, 8.4, 'indigo'), (-1, 60, 7, 8.6, 'saff')))]
def sunset(M=None):
    d = sky(0, 8.2, 7.6, [(0, '#ff9a3a'), (.09, '#f4581c'), (.22, '#b3251f'), (.40, '#5a1238'), (.62, '#22103f'), (1, '#0c0826')], glow='#ff7a26', glow_s=.55, disc_col=('#ff6a1c', '#ffcf6e'), disc_s=1.35, fog='#7a2436', fogsun='#ff8a30', fog_len=120, fog_h=7, fill=1.7, bg=.85); M = mats()
    light('SUN', (0, 0, 0), 7.5, '#ffb066', target=-d, angle=2.2); light('SUN', (0, 0, 0), 1.9, '#8f86ff', target=(.45, .8, -.5), angle=25); [light('SUN', (0, 0, 0), 2.2, '#ffd2a0', target=(q*.95, -.25, -.3), angle=12) for q in (-1, 1)]; return M
def crew(M, turn=-.8, at=(-.75, 2.7, 0)):
    c = chariot(M); c.location = at; c.rotation_euler = (0, 0, turn); J = dict(STAND); J.update(elL=(.1, .33, 1.2), wrL=(.3, .3, 1.16), haL=(.4, .3, 1.16)); a, _, _ = person(J, M, crown='band'); a.parent = c; a.scale = (1.12,)*3; a.location = (0, -.52, .98); a.rotation_euler = (0, 0, pi/2)
    sa = Cloth([(-.02, .19, 1.42), (-.16, .16, 1.36), (-.42, .22, 1.3), (-.72, .12, 1.4), (-1.05, .22, 1.3)], .2, [M['saff']], a, wave=.16, taper=.2); g, _, _ = bow(M, 1.75); b = obj(g, [M['wood'], M['brass'], M['molten'], M['cream']]); b.parent = a; b.location = (.36, .3, 1.16)
    K = dict(STAND); K.update(elL=(.12, .26, 1.16), wrL=(.36, .2, 1.16), haL=(.46, .19, 1.16), elR=(.12, -.26, 1.16), wrR=(.36, -.2, 1.16), haR=(.46, -.19, 1.16)); k, _, Ck = person(K, M, skin='blue', cloth='yellow', crown='mukut', hair='long', garland=True); k.parent = c; k.scale = (1.12,)*3; k.location = (0, .52, .9); k.rotation_euler = (0, 0, pi/2)
    fo = feather_obj(M, .36, .25); fo.parent = k; fo.matrix_local = Matrix.Translation(Ck(-.05, .17)) @ Matrix.Rotation(-.3, 4, 'Y'); hs = [o for o in c.children if o.data and o.data.name.startswith('horse')]; rz = [o.rotation_euler.z for o in hs]
    def go(t):
        sa.set(t)
        for i, o in enumerate(hs): o.rotation_euler = (.016*math.sin(t*2.6+i*1.7), .006*math.sin(t*1.9+i), rz[i]); o.location.z = .012*math.sin(t*2.6+i*1.7)
    return go
# 1 "Before Krishna makes you strong"
def s01():
    M = sunset(); F = field(M); C = crew(M); E = sparks(M['ember'], 110, ((-3, 3), (-10, 9), (.2, 6)), 4, (.006, .017), .5, lambda p: (abs(p[:, 0]) < .9) & (p[:, 2] < 2.2) & (p[:, 1] < -4)); c = cam((.05, -7.4, 1.95), (.22, 3.2, 3.2), 34, 2.8, 10.4)
    def go(t): [f(t) for f in F]; C(t); E(t); k = t/2; aim(c, vm((.05, -7.55, 1.95), (.12, -6.5, 1.8), k), vm((.22, 3.2, 3.2), (.05, 3.2, 3.1), k), 0, mx(10.5, 9.4, k))
    return go
# 2 "He lets everything fall"
def s02(n=54):
    d = sky(0, 9.5, 9.5, [(0, '#ff8a34'), (.07, '#dd421f'), (.19, '#7d1c40'), (.38, '#2a1450'), (.7, '#130c36'), (1, '#0a0620')], glow='#ff7a30', glow_s=.6, disc_col=('#ff5a1c', '#ffcf72'), disc_s=1.35, fog='#5a1c40', fogsun='#ff8030', fog_len=90, fog_h=8, fill=1.5, bg=.9); M = mats()
    light('SUN', (0, 0, 0), 8, '#ffae66', target=-d, angle=2.4); light('SUN', (0, 0, 0), 2.6, '#7f86ff', target=(.3, .8, -.6), angle=20); light('SUN', (0, 0, 0), 1.6, '#ffc59a', target=(-.8, .5, -.4), angle=14); ground(M, -12, flat=26); hills(M, 120, 24, 30, 5, 30); STONES(M, 60, ((-5, 5), (-6, 7)), 5, (.02, .09))
    J = body((0, 0, .96), -3, -14, -30); J = arm(arm(J, 'L', (.05, .42, 1.02), (.1, .5, -.3), (-1, .3, 0)), 'R', (.05, -.42, 1.02), (.1, -.5, -.3), (-1, -.3, 0)); J = leg(leg(J, 'L', (-.02, .15, .085), (.12, .05, -.05)), 'R', (-.02, -.15, .085), (.12, -.05, -.05)); a, _, _ = person(J, M, crown='band'); a.rotation_euler = (0, 0, pi/2); a.location = (0, 1.5, 0)
    sa = Cloth([(-.06, .17, 1.4), (-.2, .2, 1.3), (-.42, .3, 1.16), (-.66, .5, 1.1), (-.9, .75, 1.12)], .2, [M['saff']], a, .035, 4.6, wave=.16, taper=.2); r = random.Random(21); I = []; mk, wh, ar, sh, ga, co_ = mukut(), wheel(), arrow(), shield(), gada(), coin(); bg = bow(M, 1.75)[0].mesh('bow')
    def put(me, ms, sc_, p, v, rot, spin): o = obj(me, [M[m] for m in ms], scale=sc_); I.append((o, V(p), v, Matrix.Rotation(rot[0], 3, 'X') @ Matrix.Rotation(rot[1], 3, 'Y'), V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.4, .4))).normalized(), spin))
    put(mk, ('brass', 'ruby', 'maroon'), 3.3, (-.35, -.2, 4.7), .72, (.5, .55), .5); put(wh, ('wood', 'brass'), 1.0, (-1.75, 3.2, 5.3), 1.0, (.2, -.6), .5); put(bg, ('wood', 'brass', 'molten', 'cream'), 1.7, (1.35, 1.6, 4.6), .85, (.3, .75), .32); put(sh, ('maroon', 'brass'), 1.5, (1.75, 4.5, 7.4), 1.1, (1.2, .5), .7); put(sh, ('indigo', 'brass'), 1.3, (-2.3, 5.5, 8.2), 1.2, (.8, -.5), .8); put(ga, ('wood', 'brass'), 1.5, (-1.35, .4, 2.35), .7, (.4, 2.3), .5); put(ga, ('wood', 'brass'), 1.4, (2.6, 6, 6.6), 1.1, (.3, 2.9), .6)
    for i in range(16): put(ar, ('wood', 'brass', 'cream'), r.uniform(1.5, 1.9), ((r.choice((-1, 1))*r.uniform(.7, 3.6)), r.uniform(-1.2, 9), r.uniform(2.6, 9.5)), r.uniform(1.4, 2.1), (pi+r.uniform(-.28, .28), r.uniform(-.28, .28)), .04)
    for i in range(70): put(co_, ('brass',), r.uniform(1.0, 1.7), ((r.choice((-1, 1))*r.uniform(.45, 3.4)), r.uniform(-2.6, 8), r.uniform(1.2, 9)), r.uniform(.9, 1.5), (r.uniform(0, 6), r.uniform(0, 6)), r.uniform(1, 3))
    def fall(t):
        for o, p, v, R0, ax, sp in I: q = p-Z*(v*t+.35*t*t); o.location = q; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Matrix.Rotation(sp*t, 3, ax) @ R0).to_quaternion()
    bake([i[0] for i in I], n, fall); E = sparks(M['ember'], 90, ((-3.5, 3.5), (-6, 9), (.1, 7)), 5, (.006, .018), .3); c = cam((0, -7.2, .55), (0, 1.5, 2.75), 34, 3.2, 8.4)
    def go(t): sa.set(t); E(t); k = t/2.2; aim(c, vm((-.12, -7.1, .5), (.12, -6.5, .62), k), (0, 1.5, 2.85), 0, 8.2)
    return go
# 3 "Arjuna was the greatest archer alive"
REL = 1.66
def s03(n=68):
    d = sky(-90, 10.5, 9.6, [(0, '#ffb04a'), (.08, '#fb7a1f'), (.2, '#d3391d'), (.38, '#7a1a30'), (.6, '#2c1140'), (1, '#100826')], glow='#ff8a2c', glow_s=.8, disc_col=('#ff7a20', '#ffd884'), disc_s=1.4, fog='#8a2c30', fogsun='#ff9a3a', fog_len=100, fog_h=8, fill=1.6, bg=.92); M = mats()
    light('SUN', (0, 0, 0), 8, '#ffb870', target=-d, angle=2.4); light('AREA', (3.2, 2.6, 2.6), 170, '#ffca96', 2.4, target=(0, 0, 1.3)); light('AREA', (3.4, -3, 1.6), 120, '#7f8cff', 2.6, target=(0, 0, 1.2)); g = ground(M, -16, flat=30); g.rotation_euler = (0, 0, pi/2); h = hills(M, 120, 22, 34, 8, 26); h.rotation_euler = (0, 0, pi/2); STONES(M, 50, ((-6, 2.5), (-4, 4)), 7, (.02, .08))
    F = [flag(M, h_, 1.2, c_, i, (x, y, 0), -pi/2 if y < 0 else pi/2) for i, (x, y, h_, c_) in enumerate(((-9, -2.7, 4.2, 'maroon'), (-14, 3.6, 5.2, 'indigo'), (-20, -5.2, 6.2, 'saff'), (-26, 6.6, 7, 'maroon')))]; ar = obj(arrow(.86), [M['wood'], M['brass'], M['cream']]); trail = [None]; st = {}
    e = rad(27); ax = V((0, math.cos(e), math.sin(e))); up = V((0, -math.sin(e), math.cos(e))); full = V((.115, -.03, 1.5)); grip = full+ax*.70; RB = Matrix((ax, up.cross(ax), up)).transposed(); bo = [None]; sa = Cloth([(-.08, -.14, 1.42), (-.22, -.26, 1.36), (-.32, -.52, 1.28), (-.36, -.84, 1.36), (-.42, -1.15, 1.24)], .2, [M['saff']], None, .035, 5.4, up=(1, 0, 0), wave=.16, taper=.2)
    def pose(t):
        p = mx(.30, .70, ez(t, 0, 1.2)); shot = t >= REL; u = t-REL; nk = grip-ax*(p if not shot else .13+.06*math.exp(-9*u)*math.cos(70*u)); hr = grip-ax*(p+(.09*eo(u, 0, .35) if shot else 0))-(Z*.02*eo(u, 0, .5) if shot else Z*0); amp = mx(.33, .5, cl((p-.13)/.57) if not shot else 0)
        J = body((0, 0, .95), 1, 2, 0); J['look'] = J['head']+ax+X*.12; arm(J, 'L', grip-ax*.075, ax, (.1, -.2, -1)); arm(J, 'R', hr-ax*.1, ax, (-.3, -1, .35)); leg(J, 'L', (.02, .33, .085), (.1, .1, -.05)); leg(J, 'R', (-.04, -.31, .085), (.13, -.02, -.05)); return J, nk, amp, shot, u
    def go(t):
        [f(t) for f in F]; sa.set(t); J, nk, amp, shot, u = pose(t); key = round(min(t, REL+.55), 3)
        if key != st.get('k'):
            if st.get('p'): drop(st['p'])
            st['p'], _, _ = person(J, M, crown='mukut', voxel=.0115, face={}); st['k'] = key
        loc = RB.transposed() @ (nk-grip); me = bow_at(M, amp, loc).mesh('bow')
        if bo[0]: old = bo[0].data; bpy.data.objects.remove(bo[0]); bpy.data.meshes.remove(old)
        bo[0] = obj(me, [M['wood'], M['brass'], M['cream']]); bo[0].matrix_world = Matrix.Translation(grip) @ RB.to_4x4()
        tail = nk if not shot else grip-ax*.13+ax*(7*u+42*u*u); ar.matrix_world = Matrix.Translation(tail+ax*.43) @ ax.to_track_quat('Z', 'X').to_matrix().to_4x4()
        if trail[0]: old = trail[0].data; bpy.data.objects.remove(trail[0]); bpy.data.meshes.remove(old); trail[0] = None
        if shot and u < .5: g = Geo(); a0 = grip+ax*max(.05, 7*u+42*u*u-2.6); g.capsule(a0, tail+ax*.1, .001, .0085*(1-u/.5), 0, 8, 2); trail[0] = obj(g, [M['glow']])
        E(t); k = t/2.75; aim(c, vm((5.35, .30, .55), (4.75, .02, .62), k), vm((0, .16, 1.60), (0, .16, 1.62), k), 0, 5)
    E = sparks(M['ember'], 80, ((-6, 3), (-2.2, 2.2), (.1, 4)), 6, (.004, .012), .35); c = cam((5.3, .2, .6), (0, .12, 1.6), 47, 2.6, 5); return go
# 4 "Then, between two armies"
def s04():
    M = sunset(); F = field(M, -21.5); C = crew(M, -.25, (0, 3.2, 0)); E = sparks(M['ember'], 120, ((-7, 7), (-14, 14), (1, 11)), 7, (.012, .03), .4); c = cam((0, -13, 13), (0, 8, 0), 32)
    def go(t): [f(t) for f in F]; C(t); E(t); k = t/1.6; aim(c, vm((-.9, -13.2, 12.6), (.5, -10.6, 9.4), k), vm((0, 9.6, 0), (0, 8.8, .3), k))
    return go
def night(): sky(150, 10, .1, NIGHT, glow='#000000', glow_s=0, disc_s=0, fog='#182a78', fog_len=60, fog_h=50, fill=1.1, bg=1.); return mats()
# 5 "his hands shook"
def s05():
    M = night(); R0 = bpy.data.objects.new('r', None); bpy.context.scene.collection.objects.link(R0); f = fist(M); f.parent = R0; b = obj(bow_at(M, .30, (-.12, 0, 0)), [M['wood'], M['brass'], M['cream']]); b.parent = R0; f.rotation_euler = (0, .16, 0)
    light('AREA', (-1.2, 1.5, 1.3), 60, '#6f8cff', 1.2, target=(0, 0, 0)); light('AREA', (1.4, -.5, .8), 26, '#ff9a5a', .9, target=(0, 0, 0)); light('AREA', (-1., -1.6, -.3), 12, '#5a74ff', 1.6, target=(0, 0, 0)); E = sparks(M['ember'], 60, ((-.5, .5), (-.6, 1.4), (-.6, .7)), 3, (.0012, .0036), .05); c = cam((.1, -1.5, .05), (0, 0, 0), 58, 1.4, 1.45); q = np.random.default_rng(4); f1 = q.uniform(8.2, 11.5, 6); ph = q.uniform(0, 6.28, 6)
    def go(t): A = mx(.35, 1.25, ez(t, 0, 1.0)); w = [math.sin(2*pi*f1[i]*t+ph[i]) for i in range(6)]; R0.location = (.0022*A*w[0], .002*A*w[1], .0026*A*w[2]); R0.rotation_euler = (rad(.55*A*w[3]), rad(.6*A*w[4])+.14, rad(.5*A*w[5])); E(t); k = t/1.6; aim(c, vm((.20, -1.52, .10), (.12, -1.24, .07), k), V((-.035, 0, .055)), 0, mx(1.5, 1.24, k))
    return go
# 6 "His bow slipped"
TB = .74
def s06(n=36):
    M = night(); root = bpy.data.objects.new('b', None); bpy.context.scene.collection.objects.link(root); P = bow_curve(1.75); mid = P[len(P)//2]; H = []; ms = [M['wood'], M['brass'], M['molten'], M['cream']]
    for cut, off, ro in (((0, .485), (-.045, -.02, -.035), .2), ((.515, 1), (.05, .02, .05), -.17)):
        g, _, _ = bow(M, 1.75, cut=cut, crack=1.7, rad=.027); o = obj(g, ms); o.parent = root; e = Geo(); q = P[int(round((cut[1] if cut[0] == 0 else cut[0])*(len(P)-1)))]; e.ell(q, (.029, .029, .012), 0, 14, 8); x = obj(e, [M['molten']]); x.parent = o; H.append((o, V(off), ro))
    whole = obj(bow(M, 1.75, rad=.0268)[0], ms); whole.parent = root; r = random.Random(12); sh = []
    for i in range(120):
        a = r.uniform(0, 2*pi); k = abs(r.gauss(0, .17))+.05; s = r.uniform(.005, .021)*(1.2 if k < .16 else .8); g = Geo(); g.ell((0, 0, 0), (s, s*.6, s*r.uniform(1, 2.2)*(1 if i % 4 else .75)), 0, 5, 3); o = facet(obj(g.mesh('sh', False), [M['molten' if i % 4 == 0 else 'wood']])); o.parent = root; sh.append((o, V((math.cos(a)*k*1.15, r.uniform(-.2, .2), math.sin(a)*k)), V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized(), r.uniform(1, 5), r.uniform(0, 6)))
    A, B = P[-1], P[0]; st = [A+V((.05, .02, .05)), V((.02, -.08, .62)), V((-.2, -.14, .5)), V((-.24, -.1, .3)), V((-.1, -.05, .22)), V((-.12, 0, .06)), V((-.27, .02, -.02))]; straight = [A.lerp(B, i/6*.55) for i in range(7)]; wire = obj(ribbon(st, .0055, .0055, 90, wave=0), [M['brass']]); wire.parent = root
    def fall(t):
        k = ez(t, -.1, TB) ; root.rotation_mode = 'QUATERNION'; root.location = V((.05, 0, .62+.40*(1-cl((t+.1)/(TB+.1))**1.7)-.10*max(0, t-TB))); root.rotation_quaternion = Matrix.Rotation(mx(.10, .62, k)+.05*max(0, t-TB), 3, 'Y').to_quaternion(); s = eo(t, TB, TB+1.0); on = t >= TB-1e-6; whole.scale = (0,)*3 if on else (1,)*3
        for o, off, ro in H: o.scale = (1,)*3 if on else (0,)*3; m = Matrix.Translation(off*(.1+1.15*s)) @ Matrix.Translation(mid) @ Matrix.Rotation(ro*(.05+1.15*s), 4, 'Y') @ Matrix.Translation(-mid); o.location = m.to_translation(); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = m.to_quaternion()
        for o, d, ax, w, p in sh: o.location = mid+d*(.12+1.02*s)-Z*.09*max(0, t-TB)**2; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Matrix.Rotation(p+w*max(0, t-TB), 3, ax).to_quaternion(); o.scale = (1,)*3 if on else (0,)*3
    bake([root, whole]+[h[0] for h in H]+[s[0] for s in sh], n, fall, .4); h = hand(M); h.location = (-.02, -.02, 1.2); h.scale = (1.6,)*3; L1 = light('POINT', (.03, -.16, .64), 22, '#ffa040', .1); L2 = light('POINT', (-.02, .12, .62), 15, '#ffc070', .08)
    light('AREA', (-1.6, 1.4, 2.4), 95, '#6f8cff', 1.4, target=(0, 0, .9)); light('AREA', (1.9, -.6, 1.7), 34, '#ff9a5a', 1.2, target=(0, 0, 1)); light('AREA', (-1.2, -2.2, .4), 26, '#5a74ff', 2., target=(0, 0, .8)); E = sparks(M['ember'], 90, ((-.8, .8), (-1.2, 1.4), (-.3, 1.7)), 3, (.0015, .0048), .06); c = cam((.0, -3.9, .78), (.02, 0, 1.0), 64, 1.6, 3.9)
    def go(t):
        s = eo(t, TB, TB+.5); q = [vm(a, b, s) for a, b in zip(straight, st)]; co_set(wire, ribbon(q, .0055, .0055, 90, wave=0)); k = t-TB; f = 0 if k < 0 else 1+2.4*math.exp(-k*7); L1.data.energy = 22*f; L2.data.energy = 15*f; h.rotation_euler = (.35, .3+.10*eo(t, 0, .5)-.10, -.1); h.location = (-.02, -.02, 1.2+.02*eo(t, 0, .6)); E(t); j = t/1.42; aim(c, vm((-.05, -4.05, .80), (.02, -3.78, .77), j), (.02, 0, 1.0), 0, mx(4.05, 3.78, j))
    return go
# 7 "His pride slipped"
def s07(n=38):
    d = sky(2.5, 7.5, 7.4, [(0, '#ff6a2a'), (.07, '#b52a22'), (.2, '#54163c'), (.42, '#1c1040'), (1, '#090618')], glow='#ff6a26', glow_s=.7, disc_col=('#ff4a18', '#ffb45a'), disc_s=1.2, fog='#4a1838', fogsun='#ff7030', fog_len=30, fog_h=5, fill=1.3, bg=.9); M = mats(); mk = mukut()
    light('SUN', (0, 0, 0), 7, '#ff9a58', target=-d, angle=2); light('AREA', (-.9, -.9, .9), 11, '#ffd9a8', .6, target=(0, 0, .1)); light('AREA', (1., -.5, .6), 9, '#7f8cff', .7, target=(0, 0, .1)); g = ground(M, -3, 300, 5, .006, flat=8); STONES(M, 90, ((-.9, .9), (-.7, 2.2)), 9, (.004, .02))
    o = obj(mk, [M['brass'], M['ruby'], M['maroon']]); best = None; r = random.Random(8)
    for k in range(34):
        m0 = Matrix.Translation((0, .02, .60)) @ Matrix.Rotation(r.uniform(.6, 1.5)*r.choice((-1, 1)), 4, 'Y') @ Matrix.Rotation(r.uniform(-.7, .7), 4, 'X') @ Matrix.Rotation(r.uniform(0, 6), 4, 'Z'); rec_ = bullet([(mk, m0, 1.)], 104, 0., .25, rest=.12, fr=.7); P_ = [m[0].to_translation() for m in rec_]; hit_ = next((i for i in range(2, len(P_)) if P_[i].z-P_[i-1].z > -.001), 10); up_ = (rec_[-1][0].to_quaternion() @ Z); c_ = up_*.1; far = max(abs((p+(m[0].to_quaternion() @ Z)*.1).x) for p, m in zip(P_, rec_)); go_ = sum((P_[i]-P_[i-1]).length for i in range(hit_, len(P_))); sc_ = far*2+abs((P_[-1]+c_).x)*2.5+abs(P_[-1].y)*1.2+abs(hit_-30)*.05-min(go_, .5)*.9+abs(up_.z)*.8+(1-abs(up_.x))*1.7+(.4 if up_.y > .25 else 0)
        if best is None or sc_ < best[0]: best = (sc_, rec_, hit_, far, up_)
    _, rec, hit, far, up_ = best; print('hit at frame', hit, 'farthest', round(far, 2), 'end', [round(v, 2) for v in rec[-1][0].to_translation()], 'top points to', [round(v, 2) for v in up_])
    TH = hit/96/.58; cx = np.array([(m[0] @ Vec((0, 0, .09))).x for m in rec]); cx = np.convolve(np.pad(cx, 24, mode='edge'), np.ones(49)/49, 'valid'); T2 = lambda t: cl((.58*t if t < TH else .58*TH+.9*(t-TH))*96, 0, len(rec)-1.01); print('hit at', round(TH, 2), 's')
    zz = np.array([(m[0] @ Vec((0, 0, .09))).z for m in rec]); vz = np.diff(zz)*96; dv = np.diff(vz); hits = []
    for i_ in np.argsort(-dv):
        if dv[i_] < .08 or len(hits) > 5: break
        if all(abs(i_-j) > 5 for j, _ in hits): hits.append((int(i_), float(dv[i_])))
    if os.path.isdir(HERE+'/snd'): import json; json.dump(sorted((round(i/96/.58 if i/96/.58 < TH else TH+(i/96-.58*TH)/.9, 3), round(v/hits[0][1], 2)) for i, v in hits), open(HERE+'/snd/crown.json', 'w'))
    def fall(t): f = T2(t); i = int(f); a, b = rec[i][0], rec[i+1][0]; o.location = a.to_translation().lerp(b.to_translation(), f-i); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = a.to_quaternion().slerp(b.to_quaternion(), f-i)
    bake([o], n, fall); q = np.random.default_rng(6); N = 3200; an = q.uniform(0, 2*pi, N); sp = np.abs(q.normal(.55, .28, N)); el = q.uniform(.25, 1.1, N); vel = np.stack([np.cos(an)*np.cos(el), np.sin(an)*np.cos(el), np.sin(el)], -1)*sp[:, None]; r0 = np.exp(q.normal(math.log(.0010), .45, N)); c0 = np.array(rec[hit][0].to_translation()); c0[2] = .004; D = Dots(N, M['sand']); E = sparks(M['ember'], 50, ((-.6, .6), (-.4, 1.4), (.02, .8)), 3, (.001, .0032), .05); c = cam((.0, -1.25, .11), (0, 0, .17), 52, 2., 1.25)
    def go(t):
        u = max(0, t-TH)*.8; p = c0+np.stack([np.cos(an)*.09, np.sin(an)*.09, 0*an], -1)+vel*u; p[:, 2] = np.maximum(.002, p[:, 2]-4.9*u*u); D.set(p, r0*(1 if u > 0 else 0)); E(t); k = t/1.45; px = float(np.interp(T2(t), np.arange(len(cx)), cx)); aim(c, vm((.10, -1.30, .10), (.02, -1.14, .12), k)+X*px*.72, vm((0, 0, .20), (.0, 0, .17), k)+X*px*.92, 0, 1.2)
    return go
# 8 "His plans slipped"
def s08():
    sky(0, -30, .1, [(0, '#2a1410'), (.3, '#120a1c'), (1, '#05040c')], glow='#000000', glow_s=0, disc_s=0, fog='#180c14', fog_len=40, fog_h=50, fill=.9, bg=1.); M = mats(); g = Geo(); g.lathe((0, 0, -.05), [(.66, 0), (.68, .012), (.68, .038), (.66, .05)], 0, 72); obj(g, [mat('table', '#34150d', .82, vary=.35, bump=.3, bscale=14)]); b = Geo()
    [b.torus((0, 0, .0005), r, .0022, seg=96, k=6) for r in (.62, .60, .41, .425, .065)]; b.torus((0, 0, -.025), .682, .006, seg=96, k=8)
    for i in range(24): a = 2*pi*i/24; b.capsule((math.cos(a)*.44, math.sin(a)*.44, 0), (math.cos(a)*.585, math.sin(a)*.585, 0), .002, .002, 0, 6, 1)
    obj(b, [M['brass']]); A, B, E_ = soldier(0), soldier(1), elephant(); T_ = []; sc_ = .052; n = 62; th = 0.
    for i in range(n):
        R_ = .365-.262*i/(n-1); th += .0385/R_; p = V((math.cos(th+1.9)*R_, math.sin(th+1.9)*R_, 0)); yaw = th+1.9+pi/2; big = i % 9 == 4; o = obj(E_ if big else (A if i % 2 else B), [M[m] for m in (('dark', 'maroon' if i % 2 else 'indigo', 'brass') if big else ('white', 'brass', 'brass', 'maroon') if i % 2 else ('clay', 'brass', 'brass', 'indigo'))], scale=sc_*(.62 if big else 1)); ba = Geo(); ba.lathe((0, 0, 0), [(.0175, 0), (.0175, .004), (.013, .007)], 0, 18); q = obj(ba, [M['brass']]); T_.append((o, q, p, yaw, i))
    lamp = Geo(); lamp.lathe((0, 0, 0), [(.022, 0), (.024, .005), (.008, .014), (.008, .026), (.028, .036), (.042, .05), (.039, .052), (.028, .043), (.004, .04)], 0, 28); lo = obj(lamp, [M['brass']], loc=(.0, .02, 0)); fl = Geo(); fl.ell((0, 0, 0), (.0062, .0062, .0155), 0, 14, 10); fo = obj(fl, [mat('flame', '#ffd080', .5, emit=26, ecol='#ffae42', fog=False)], loc=(0, .02, .064)); L = light('POINT', (0, .02, .10), 2.6, '#ff9a42', .03); light('AREA', (-.25, .85, 1.0), 26, '#ffc48a', .5, target=(0, 0, 0)); light('AREA', (-1., -.2, .8), 7, '#6f84ff', .8, target=(0, 0, 0)); light('AREA', (.8, -.9, .9), 6, '#ffc9a0', .8, target=(0, 0, 0))
    E = sparks(M['ember'], 46, ((-.7, .7), (-.6, 1.6), (.03, .7)), 9, (.0008, .0026), .05); c = cam((0, -1.05, .9), (0, 0, .02), 47, 2.8, 1.36)
    def go(t):
        for o, q, p, yaw, i in T_:
            u = max(0, t-.10-i*.0142); x = min(1, (u/.30)**2.1) if u > 0 else 0; bo = -.05*math.sin(min(pi, (u-.30)*16)) if u > .30 else 0; a = rad(71)*(x+bo); m = Matrix.Translation(p) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Translation((.0165, 0, 0)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((-.0165, 0, .006)); q.matrix_world = m @ Matrix.Translation((0, 0, -.006)); o.matrix_world = m @ Matrix.Rotation(-pi/2, 4, 'Z') @ Matrix.Scale(o.scale.x if o.scale.x < .06 else .052, 4)
        f = 1+.10*math.sin(t*23)+.06*math.sin(t*37+1); L.data.energy = 2.6*f; fo.scale = (1, 1, .9+.18*f); E(t); k = t/1.75; aim(c, vm((-.34, -1.14, .84), (.10, -1.02, .92), k), vm((0, .09, .02), (0, .08, .0), k), 0, 1.36)
    return go
# 9 "He sat down, and said: I'm lost."
def s09():
    d = sky(-16, 2.6, 3.4, [(0, '#c24a2c'), (.05, '#7e2a48'), (.15, '#2d2468'), (.4, '#111a4c'), (.75, '#080c2c'), (1, '#050718')], glow='#c8422a', glow_s=.7, disc_col=('#ff3a14', '#ff8a4a'), disc_s=1.2, fog='#222258', fogsun='#a83a38', fog_len=70, fog_h=7, fill=1.25, bg=.95); M = mats(); light('SUN', (0, 0, 0), 3.4, '#ff7a4a', target=-d, angle=3); light('AREA', (-3, -4.5, 4), 290, '#7f94ff', 3, target=(0, -1, 1.2)); light('AREA', (2.6, -3.4, 1.4), 105, '#ffab7a', 1.4, target=(0, -1, 1.3)); ground(M, -14, flat=26); hills(M, 130, 24, 30, 5, 30); army(M, 15, 12, 22, 3.4); STONES(M, 50, ((-5, 5), (-5, 5)), 3, (.015, .07)); F = [flag(M, 5.4, 1.3, c_, i, (x, y, -.2), 0 if x < 0 else pi, 3.2) for i, (x, y, c_) in enumerate(((-4.4, 16, 'maroon'), (4.6, 18, 'indigo'), (-6, 26, 'saff'), (6.4, 30, 'maroon')))]
    ch = chariot(M); hs = [o for o in ch.children if o.data and o.data.name.startswith('horse')]; g = Geo(); g.box((0, -1.36, .5), (.8, .34, .06), 0, .02); g.box((0, -1.36, .54), (.84, .38, .02), 1, .01); [g.capsule((x, -1.05, .7), (x, -1.32, .5), .02, .02, 1) for x in (-.34, .34)]; q = obj(g, [M['wood'], M['brass']]); q.parent = ch
    for cut, p, r_ in (((0, .485), (-.95, -2.9, .04), .5), ((.515, 1), (.75, -2.55, .04), 2.2)): b = obj(bow(M, 1.75, cut=cut, crack=.0, rad=.024)[0], [M['wood'], M['brass'], M['molten'], M['cream']]); b.rotation_euler = (Matrix.Rotation(r_, 3, 'Z') @ Matrix.Rotation(pi/2, 3, 'Y')).to_euler(); b.location = p
    st = {}; hold = bpy.data.objects.new('hold', None); bpy.context.scene.collection.objects.link(hold); hold.location = (0, -.98, 0); hold.rotation_euler = (0, 0, -pi/2); sa = Cloth([(-.02, .17, 1.52), (-.10, .24, 1.36), (-.14, .33, 1.14), (-.12, .42, .98), (.02, .5, .82)], .18, [M['saff']], hold, .012, 2.6, wave=.12, taper=.2)
    def go(t):
        s = ez(t, -.35, 1.35); J = body((0, 0, mx(1.13, 1.09, s)), mx(2, 31, s), mx(4, 40, s), mx(8, 62, s)); w = [vm((.10, q*.26, 1.10), (.36, q*.07, .98), s) for q in (1, -1)]; arm(J, 'L', w[0], vm((.2, .1, -1), (.25, -.18, -1), s), (-.3, 1, -.2)); arm(J, 'R', w[1], vm((.2, -.1, -1), (.25, .18, -1), s), (-.3, -1, -.2)); leg(J, 'L', (.44, .13, .60), (.13, .03, -.04), (.6, .1, 1)); leg(J, 'R', (.42, -.12, .60), (.13, -.02, -.04), (.6, -.1, 1)); key = round(s, 3)
        if key != st.get('k'):
            if st.get('p'): drop(st['p'])
            st['p'], _, _ = person(J, M, crown=None, voxel=.012); st['p'].parent = hold; st['k'] = key
        sa.set(t); [f(t) for f in F]; [setattr(o, 'rotation_euler', (.02*math.sin(t*1.8+i*1.7)-.02, 0, o.rotation_euler.z)) for i, o in enumerate(hs)]; E(t); k = ez(t, -.6, 3.4); aim(c, vm((2.05, -7.5, 1.15), (1.62, -6.25, 1.2), k), vm((.02, -.9, 2.44), (.0, -.95, 2.34), k), 0, mx(6.9, 5.5, k))
    E = sparks(M['ember'], 40, ((-3, 3), (-4, 5), (.1, 4)), 8, (.004, .011), .12); c = cam((2, -6.6, 1.2), (0, -.9, 2), 46, 2.4, 6); return go
# 10 "Teach me."
def s10():
    d = sky(-62, 7, .1, [(0, '#6a2a44'), (.1, '#33286e'), (.3, '#182a72'), (.6, '#0d1546'), (1, '#060818')], glow='#ff8a3a', glow_s=.0, disc_s=0, fog='#1a2460', fog_len=60, fog_h=9, fill=1.1, bg=.95); M = mats(); L = light('AREA', (2.3, .7, 2.1), 10, '#ffc070', .9, target=(0, 0, .85)); light('AREA', (-1.4, 1.7, 1.7), 60, '#6f8cff', 1.2, target=(0, 0, .8)); light('AREA', (1.4, -2.2, .7), 14, '#8a96ff', 1.4, target=(0, 0, .8)); ground(M, -8, flat=20); STONES(M, 40, ((-3, 3), (-1.5, 6)), 4, (.01, .05)); army(M, 9, 8, 16, -9.5); [flag(M, 5, 1.2, c_, i, (x, y, -.2), rad(20), 3)(0) for i, (x, y, c_) in enumerate(((-4.6, 9, 'maroon'), (-1.5, 13, 'indigo'), (-7, 14, 'saff')))]
    st = {}; sa = Cloth([(-.02, .17, .78), (-.15, .15, .7), (-.42, .18, .5), (-.7, .1, .42), (-1.0, .16, .5)], .15, [M['saff']], None, .012, 3, wave=.16, taper=.25); E = sparks(M['ember'], 50, ((-1.4, 1.6), (-1, 3), (.1, 2.2)), 8, (.002, .006), .12); c = cam((1.5, -1.5, .95), (0, 0, .82), 58, 1.8, 2.1)
    def go(t):
        s = ez(t, .0, 1.05); J = body((-.12, 0, .33), mx(24, 11, s), mx(30, -10, s), mx(46, -26, s)); hz = vm((.24, 0, .50), (.285, 0, .70), s); hd = vm((1, 0, .1), (.42, 0, 1), s)
        for q, w in (('L', 1), ('R', -1)): arm(J, q, hz+Y*.036*w, V(hd)-Y*.24*w, (-.1, w, -.55)); J['kn'+q], J['an'+q], J['to'+q] = (V(KNEEL[k+q]) for k in ('kn', 'an', 'to'))
        key = round(s, 3)
        if key != st.get('k'):
            if st.get('p'): drop(st['p'])
            st['p'], _, _ = person(J, M, crown='band', voxel=.0088, face=dict(smile=-.12, brow=.55*(1-s*.5), lid=0.)); st['k'] = key
        sa.set(t); E(t); L.data.energy = mx(9, 105, ez(t, .15, 1.5)); k = t/1.7; aim(c, vm((1.36, -1.55, .86), (1.22, -1.36, .80), k), vm((.03, 0, .93), (.06, 0, .98), k), 0, 1.95)
    return go
# 11 "And Krishna smiled"
def s11():
    d = sky(-7.3, 6.6, 7.6, [(0, '#ffb458'), (.08, '#f77f28'), (.17, '#c43d28'), (.28, '#741f42'), (.42, '#2a1350'), (1, '#0e0828')], glow='#ff8c34', glow_s=.55, disc_col=('#ff8a2a', '#ffe09a'), disc_s=1.35, fog='#8a3a40', fogsun='#ffa040', fog_len=100, fog_h=7, fill=1.5, bg=.92); M = mats(); light('SUN', (0, 0, 0), 6, '#ffc080', target=-d, angle=2.5); L = light('AREA', (-1.3, -2.3, 2.3), 30, '#ffd6a4', 1.3, target=(0, 0, 1.6)); light('AREA', (1.8, -1.6, 1.4), 26, '#8f9cff', 1.4, target=(0, 0, 1.6)); ground(M, -6, flat=24); hills(M, 110, 24, 26, 5, 30)
    F = [flag(M, 5.6, 1.3, c_, i, (x, y, -.3), 0 if x < 0 else pi, 4) for i, (x, y, c_) in enumerate(((-8.6, 13, 'saff'), (7.0, 16, 'maroon'), (-13.5, 24, 'indigo')))]; hold = bpy.data.objects.new('hold', None); bpy.context.scene.collection.objects.link(hold); hold.rotation_euler = (0, 0, -pi/2+.42); st = {}; fo = feather_obj(M, .42, .55); fo.parent = hold
    sa = Cloth([(.0, -.17, 1.43), (-.14, -.2, 1.36), (-.34, -.34, 1.26), (-.6, -.5, 1.24), (-.9, -.6, 1.34)], .17, [M['saff']], hold, .02, 4, wave=.16, taper=.2); r = random.Random(5); pm = petal(); PT = [(obj(pm, [M['pink']], scale=r.uniform(.6, 1.15)), V((r.uniform(-.75, .75), r.uniform(-.9, 1.6), r.uniform(.9, 2.7))), V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized(), r.uniform(.6, 1.8), r.uniform(0, 6)) for _ in range(34)]
    E = sparks(M['ember'], 40, ((-1, 1), (-1.4, 2), (.8, 2.8)), 8, (.002, .006), .15); c = cam((.35, -2.75, 1.5), (0, 0, 1.72), 70, 2., 2.7)
    def go(t):
        s = ez(t, .45, 1.35); J = body((0, 0, .96), mx(1, 3, s), mx(2, 7, s), mx(2, 12, s)); arm(J, 'L', (.12, .27, .98), (.2, 0, -1), (-1, .4, 0)); arm(J, 'R', (.12, -.27, .98), (.2, 0, -1), (-1, -.4, 0)); leg(J, 'L', STAND['anL'], (.14, .02, -.05)); leg(J, 'R', STAND['anR'], (.14, -.02, -.05)); key = round(s, 3)
        if key != st.get('k'):
            if st.get('p'): drop(st['p'])
            st['p'], st['H'], st['C'] = person(J, M, skin='blue', cloth='yellow', crown='mukut', hair='long', garland=True, voxel=.0085, face=dict(smile=s, brow=-.1, lid=.35*s, tilak='glow')); st['p'].parent = hold; st['k'] = key
        fo.matrix_local = Matrix.Translation(st['C'](.03, .17)) @ st['H'].to_4x4() @ Matrix.Rotation(-.10+.05*math.sin(t*2.4), 4, 'Y') @ Matrix.Rotation(-.22+.05*math.sin(t*1.9+1), 4, 'X') @ Matrix.Rotation(-.35, 4, 'Z'); sa.set(t); E(t); [f(t) for f in F]
        for o, p, ax, w, ph in PT: o.location = p+V((.10*math.sin(t*1.4+ph), 0, -.22*t+.04*math.sin(t*2+ph))); o.rotation_euler = Matrix.Rotation(ph+w*t, 3, ax).to_euler()
        L.data.energy = mx(24, 64, ez(t, .6, 1.6)); k = t/2.05; aim(c, vm((.36, -2.85, 1.50), (.29, -2.42, 1.53), k), vm((.02, 0, 1.80), (.01, 0, 1.80), k), 0, mx(2.75, 2.34, k))
    return go
# 12 "Then He spoke the Gita"
def s12():
    d = sky(0, 6.2, 5.6, [(0, '#ff9a3c'), (.07, '#d9461f'), (.16, '#7a1c3c'), (.28, '#30144e'), (.5, '#130c38'), (1, '#0a0622')], glow='#ff8a30', glow_s=.6, disc_col=('#ff7a22', '#ffdc92'), disc_s=1.35, fog='#5a2044', fogsun='#ff8c34', fog_len=90, fog_h=6, fill=1.4, bg=.9); M = mats(); light('SUN', (0, 0, 0), 6, '#ffb870', target=-d, angle=2.5); light('AREA', (-2.4, -3.4, 3), 120, '#ffc890', 2, target=(0, 0, 1.2)); light('AREA', (2.6, -2.6, 1.4), 60, '#8f9cff', 2, target=(0, 0, 1.2)); G_ = light('POINT', (0, .25, 1.5), 0, '#ffb650', .5); ground(M, -7, flat=24); hills(M, 110, 24, 30, 5, 26); STONES(M, 40, ((-3, 3), (-2.5, 4)), 4)
    J = body((0, 0, .96), 1, 2, 4); arm(J, 'R', (.29, -.24, 1.40), (.12, .02, 1), (-.2, -.7, -1)); arm(J, 'L', (.24, .20, 1.08), (.75, -.1, .15), (-.5, .8, -.4)); leg(J, 'L', (.10, .11, .085), (.14, .03, -.05)); leg(J, 'R', (-.08, -.11, .085), (.13, -.05, -.05)); k_, H, C = person(J, M, skin='blue', cloth='yellow', crown='mukut', hair='long', garland=True, voxel=.0095, face=dict(smile=.9, brow=-.1, lid=.3, tilak='glow')); k_.rotation_euler = (0, 0, -pi/2); fo = feather_obj(M, .4, .55); fo.parent = k_; sa = Cloth([(.0, -.17, 1.43), (-.12, -.22, 1.34), (-.28, -.42, 1.16), (-.4, -.68, 1.08), (-.5, -.98, 1.16)], .17, [M['saff']], k_, .025, 4.4, up=(1, 0, 0), wave=.16, taper=.2)
    KN = body((-.12, 0, .33), 9, -6, -18); [arm(KN, q, (.275, .036*w, .69), (.42, -.24*w, 1), (-.1, w, -.55)) for q, w in (('L', 1), ('R', -1))]; KN.update({k+q: V(KNEEL[k+q]) for q in 'LR' for k in ('kn', 'an', 'to')}); a, _, _ = person(KN, M, crown='band', voxel=.011); a.location = (-.60, -.78, 0); a.rotation_euler = (0, 0, .95); R_ = []
    for nm, r1, r2, y, w, t0 in (('v47', .80, 1.06, .50, .24, .28), ('v11', 1.14, 1.47, .56, -.17, .55)): m = mat(nm, '#ffffff', .5, img=HERE+f'/{nm}.png', emit=3.4, fog=False); R_.append((ring(None, r1, r2, m), y, w, t0, m))
    PQ = sparks(M['glow'], 260, ((-1.7, 1.7), (-1.6, .5), (.2, 3.4)), 12, (.0015, .0055), .3); c = cam((0, -4.6, 1.15), (0, 0, 1.5), 48, 2.8, 4.6)
    def go(t):
        fo.matrix_local = Matrix.Translation(C(.0, .17)) @ H.to_4x4() @ Matrix.Rotation(-.16+.05*math.sin(t*2.4), 4, 'Y') @ Matrix.Rotation(-.2, 4, 'X'); sa.set(t); PQ(t)
        for o, y, w, t0, m in R_:
            s = eo(t, t0, t0+.7); o.location = (0, y, 1.43); o.scale = (max(.001, .28+.52*s),)*3 if t > t0 else (0,)*3; o.rotation_euler = (0, w*(t-1.)-.9*(1-s)*(1 if w > 0 else -1), 0); [setattr(n_.inputs['Emission Strength'], 'default_value', 3.4*s) for n_ in m.node_tree.nodes if n_.type == 'BSDF_PRINCIPLED']
        G_.data.energy = 26*ez(t, .3, 1.2); k = t/2.1; aim(c, vm((.05, -5.5, 1.0), (0, -4.75, 1.08), k), vm((0, 0, 1.52), (0, 0, 1.56), k), 0, mx(5.1, 4.3, k))
    return go
# 13 "So if everything is slipping from your hands tonight, listen."
FE0, FE1 = 2.35, 3.75
def s13():
    sky(150, 10, .1, [(0, '#2a1c5a'), (.2, '#1c2f86'), (.5, '#101a56'), (.8, '#090d30'), (1, '#060820')], glow='#000000', glow_s=0, disc_s=0, fog='#182a78', fog_len=60, fog_h=50, fill=1.0, bg=.9); M = mats(); h = []
    for q in (-1, 1): o = hand2(M, curl=1.0, spread=.8, thread=q > 0, bend=40, arm_=.42); o.matrix_world = Matrix.Translation((q*.140, .012*q, .004+.007*q)) @ Matrix.Scale(-q, 4, X) @ Matrix.Rotation(rad(-3), 4, 'Y') @ Matrix.Rotation(rad(9), 4, 'X') @ Matrix.Rotation(pi, 4, 'X'); h.append(o)
    back = light('AREA', (0, 1.3, -.25), 34, '#ffb45a', .8, target=(0, 0, -.1)); light('AREA', (-1.3, .7, .9), 34, '#6f8cff', .9, target=(0, 0, 0)); light('AREA', (1.3, .5, .6), 22, '#6f8cff', .9, target=(0, 0, 0)); K = light('AREA', (.5, -1.1, .9), 24, '#ffc896', .6, target=(0, 0, 0)); dawn = light('AREA', (0, .25, 1.3), 0, '#ffc060', .4, target=(0, 0, 0)); g = Geo(); g.lathe((0, 0, -.012), [(.088, 0), (.082, .012), (.062, .026), (.038, .038), (.014, .047), (.001, .049)], 0, 40); mo = obj(clay(g, .003, 2), [M['sand']]); q = np.random.default_rng(3); N = 24000; em = np.sort(q.uniform(-1.2, 2.75, N)); em = np.where(em > 1.7, 1.7+(em-1.7)*q.uniform(.2, 1, N), em); li = q.choice(5, N, p=[.30, .34, .2, .08, .08]); x0 = np.array([-.040, .012, .062, -.082, .0])[li]+q.normal(0, 1, N)*np.array([.0075, .0095, .006, .004, .05])[li]; y0 = q.normal(-.004, .009, N); em = em+.05*np.sin(em*19+li*2)+.03*np.sin(em*41+li); vx = q.normal(0, .013, N); vy = q.normal(0, .013, N); v0 = q.uniform(.03, .11, N); r0 = np.exp(q.normal(math.log(.00088), .38, N)); D1 = Dots(N, M['sand']); D2 = Dots(N//14, M['glow']); fo = feather_obj(M, .185, .45); E = sparks(M['ember'], 60, ((-.4, .4), (-.5, .9), (-.6, .5)), 3, (.0008, .0026), .03); c = cam((0, -1.4, .3), (0, 0, -.08), 56, 2.2, 1.4)
    def go(t):
        u = np.maximum(0, t-em); p = np.stack([x0+vx*u, y0+vy*u, -.022-v0*u-.5*1.5*u*u], -1); on = (t > em) & (p[:, 2] > -.75); R_ = r0*on; D1.set(p, R_); D2.set(p[::14][:N//14], (R_[::14]*1.25)[:N//14]*(np.sin(t*21+x0[::14]*900)[:N//14] > .1)); left = 1-ez(t, -.4, 2.1); mo.scale = (max(.001, .22+.50*left), max(.001, .3+.5*left), max(.001, left)); mo.location = (.004, .004, .036-.018*(1-left)); mo.hide_render = left < .02
        s = cl((t-FE0)/(FE1-FE0)); k = 1-(1-s)**1.7; w = (1-k); fo.location = (.075*math.sin(s*5.6)*w+.002, -.012, mx(.62, .012, k)); fo.rotation_euler = (rad(-8)+.25*math.sin(s*7)*w, .55*math.sin(s*5.6+.8)*w+rad(9)*k, rad(-90)+.6*math.sin(s*4+1)*w); fo.hide_render = t < FE0-.01; dawn.data.energy = 15*ez(t, FE0+.1, FE1+.3); back.data.energy = mx(34, 14, ez(t, 1.8, 3)); E(t); j = ez(t, -.5, 4.6); aim(c, vm((-.10, -1.36, .27), (.04, -1.10, .44), j), vm((0, 0, -.095), (0, 0, .055), ez(t, 1.9, 3.6)), 0, mx(1.40, 1.2, j))
    return go
# 14 "Your Gita is about to begin."
def s14():
    d = sky(4.6, 8.0, 7.3, [(0, '#ffb04a'), (.10, '#f9701f'), (.24, '#b92f24'), (.40, '#5a1642'), (.56, '#241045'), (1, '#0c0826')], glow='#ff8a30', glow_s=.7, disc_col=('#ff6a1c', '#ffd077'), disc_s=1.35, fog='#7c2a40', fogsun='#ff9636', fog_len=110, fog_h=6, fill=1.25, bg=.86); M = mats(); light('SUN', (0, 0, 0), 8.2, '#ffb870', target=-d, angle=2.5); light('AREA', (-2.6, -4.2, 3.4), 240, '#ffd0a0', 3.2, target=(0, 0, 1)); light('AREA', (3.6, -3.4, 2.4), 190, '#7f8cff', 3.5, target=(0, 0, 1)); g = ground(M, -9, 420, 3, .016, flat=10); hills(M, 130, 24, 30, 5, 34); STONES(M, 38, ((-3.4, 3.4), (-3.2, 3)))
    A = dict(KNEEL); A.update(look=(.9, 0, 1.38)); a, _, _ = person(A, M, crown='band', voxel=.009, face={}); a.location = (-.62, .06, 0); a.rotation_euler = (0, 0, .12); sa = Cloth([(-.02, .17, .78), (-.15, .15, .7), (-.42, .18, .5), (-.7, .1, .42), (-1.0, .16, .5)], .15, [M['saff']], a, .02, 4, wave=.16, taper=.25)
    K = dict(STAND); K.update(knL=(.14, .1, .52), anL=(.13, .11, .085), toL=(.27, .13, .035), knR=(-.05, -.1, .5), anR=(-.2, -.11, .085), toR=(-.06, -.13, .035), chest=(.045, 0, 1.28), neck=(.075, 0, 1.45), head=(.12, 0, 1.6), shL=(.03, .195, 1.385), shR=(.03, -.195, 1.385), look=(.9, 0, 1.3), elR=(.2, -.25, 1.2), wrR=(.42, -.19, 1.12), haR=(.52, -.18, 1.06), elL=(-.1, .3, 1.16), wrL=(.02, .27, .96), haL=(.07, .2, .92)); k, _, Ck = person(K, M, skin='blue', cloth='yellow', crown='mukut', hair='long', garland=True, voxel=.009, face=dict(smile=.9, brow=-.1, lid=.3, tilak='cream')); k.location = (.64, .12, 0); k.scale = (1.08,)*3; k.rotation_euler = (0, 0, pi-.12); sk = Cloth([(.02, -.17, 1.43), (-.12, -.16, 1.34), (-.34, -.12, 1.05), (-.62, -.2, .82), (-.98, -.06, .84), (-1.3, -.16, .98)], .17, [M['saff']], k, .02, 4, wave=.16, taper=.2); fo = feather_obj(M, .4, .5); fo.parent = k
    fl = Geo(); fl.capsule((.3, -.15, 1.13), (-.22, -.13, .9), .0135, .0135, 0, 12, 3); [fl.torus(V((.3, -.15, 1.13)).lerp(V((-.22, -.13, .9)), t), .015, .004, 1, axis=(.52, -.02, .23), seg=16, k=6) for t in (.05, .2, .8, .95)]; f2 = obj(fl, [M['oldbrass'], M['brass']]); f2.parent = k; rot = (Matrix.Rotation(.1, 3, 'Z') @ Matrix.Rotation(pi/2, 3, 'Y') @ Matrix.Rotation(pi/2, 3, 'Z')).to_euler(); b = [None]; L = light('POINT', (.05, -.95, .22), 7, '#ff9a30', .12); army(M, 17, 16, 26, 2.6)
    F = [flag(M, 5.6, 1.3, cc, i+3, (sd*xx, yy, -.3), 0 if sd < 0 else pi, 4) for sd in (-1, 1) for i, (yy, xx, cc) in enumerate(((20, 3.4, 'saff' if sd < 0 else 'indigo'), (30, 5.2, 'maroon'), (42, 5.6, 'saff')))]; E = sparks(M['ember'], 60, ((-1.5, 1.5), (-2.5, 3), (.1, 3.6)), 8, (.004, .011), .3); c = cam((0, -5.9, .78), (.03, 0, 1.56), 50, 2.4, 5.9)
    def go(t):
        s = ez(t, .05, 1.35); 
        if b[0] is None or s < 1 or b[1:] == []:
            if b[0]: old = b[0].data; bpy.data.objects.remove(b[0]); bpy.data.meshes.remove(old)
            b[0] = obj(bow(M, 1.75, crack=max(.02, 1.5*s), rad=.025)[0], [M['wood'], M['brass'], M['molten'], M['cream']], loc=(-.02, -1.25, .075), rot=rot); b[1:] = [1] if s >= 1 else []
        L.data.energy = 9*s; sa.set(t); sk.set(t); fo.matrix_local = Matrix.Translation(Ck(-.02, .16)) @ Matrix.Rotation(-.28+.04*math.sin(t*2.2), 4, 'Y') @ Matrix.Rotation(1.15, 4, 'Z'); [f(t) for f in F]; E(t); j = ez(t, -.5, 2.6); aim(c, vm((-.10, -5.0, .50), (0, -5.95, .78), j), vm((.02, 0, 1.24), (.03, 0, 1.56), j), 0, mx(5., 5.9, j))
    return go
CUTS = dict(s01=(0, 47), s02=(47, 99), s03=(99, 164), s04=(164, 203), s05=(203, 240), s06=(240, 274), s07=(274, 308), s08=(308, 350), s09=(350, 417), s10=(417, 458), s11=(458, 508), s12=(508, 558), s13=(558, 660), s14=(660, 732))
if __name__ == '__main__':
    a = sys.argv; name, out, W, H, spp, f0, f1 = a[1], a[2], *(int(x) for x in a[3:8]); step = int(a[8]) if len(a) > 8 else 1; os.makedirs(out, exist_ok=True); sc = reset(W, H, spp, .045 if spp < 24 else .03, 4); cy = sc.cycles; cy.denoising_prefilter = 'FAST'; cy.sample_clamp_indirect = 3; cy.seed = int(os.environ.get('SEED', 3))
    try: cy.denoising_quality = 'BALANCED'
    except Exception as e: print('note', e)
    go = globals()[name](); print(name, 'built in %.1f s' % (time.time()-T0), flush=True)
    for f in range(f0, f1, step):
        p = f'{out}/{name}_{f:03d}'
        if os.path.exists(p+'.npy'): continue
        t = time.time(); sc.frame_set(f); go(f/FPS); t1 = time.time(); im = shoot(p+'.exr'); np.save(p+'.tmp.npy', im.astype(np.float16)); os.replace(p+'.tmp.npy', p+'.npy'); os.remove(p+'.exr'); print(f, 'set %.1f draw %.1f' % (t1-t, time.time()-t1), flush=True)
