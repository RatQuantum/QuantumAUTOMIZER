import sys, time; sys.path.insert(0, sys.argv[1]); from kit import *; from props import *
import os; D = (os.environ.get('OUT') or sys.argv[1]+'/out')+'/'; W, H, spp = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); t0 = time.time(); reset(W, H, spp)
d = sky(0, 8.2, 7.6, [(0, '#ff9a3a'), (.09, '#f4581c'), (.22, '#b3251f'), (.40, '#5a1238'), (.62, '#22103f'), (1, '#0c0826')], glow='#ff7a26', glow_s=.55, disc_col=('#ff6a1c', '#ffcf6e'), disc_s=1.35, fog='#7a2436', fogsun='#ff8a30', fog_len=120, fog_h=7, fill=1.7, bg=.85)
M = mats(); light('SUN', (0, 0, 0), 7.5, '#ffb066', target=(-d.x, -d.y, -d.z), angle=2.2); light('SUN', (0, 0, 0), 1.9, '#8f86ff', target=(.45, .8, -.5), angle=25); light('SUN', (0, 0, 0), 2.2, '#ffd2a0', target=(-.95, -.25, -.3), angle=12); light('SUN', (0, 0, 0), 2.2, '#ffd2a0', target=(.95, -.25, -.3), angle=12)
g = Geo(); n = 90; xs = np.concatenate([np.linspace(-160, -9, 26), np.linspace(-8, 8, 38), np.linspace(9, 160, 26)]); ys = np.concatenate([np.linspace(-16, 30, 74), np.geomspace(32, 420, 26)]); rr = np.random.default_rng(2); Z = rr.normal(0, .02, (len(ys), len(xs)))+np.where(np.abs(xs)[None] > 3.2, .05, 0)
g.put([(x, y, Z[i, j]-(.05 if abs(x) < 1.6 else 0)) for i, y in enumerate(ys) for j, x in enumerate(xs)], [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(len(ys)-1) for j in range(n-1)]); obj(g, [M['ground']]); hills(M)
A, B = soldier(0), soldier(1); q = random.Random(9)
for s, me, ms in ((-1, A, ('clay', 'brass', 'wood', 'maroon')), (1, B, ('dark', 'oldbrass', 'wood', 'indigo'))):
    for row in range(46):
        y = -9.5+row*1.5+row**1.55*.09
        for k in range(16 if row > 8 else 9):
            x = (3.5 if y < 7.5 else 2.35)+k*1.05+q.uniform(-.14, .14)+(.5 if row % 2 else 0)+row*.012; obj(me, [M[m] for m in ms], loc=(s*x, y+q.uniform(-.2, .2), 0), rot=(q.uniform(-.03, .03), 0, (pi/2 if s > 0 else -pi/2)+q.uniform(-.16, .16)), scale=q.uniform(.95, 1.08))
E = elephant()
for s, y, x, k in ((-1, 9, 6.2, 'maroon'), (1, 13, 6.4, 'indigo'), (-1, 22, 7.2, 'saff'), (1, 28, 7.2, 'maroon'), (-1, 40, 8.6, 'indigo'), (1, 46, 8.6, 'saff'), (-1, 62, 10, 'maroon'), (1, 70, 10, 'indigo')):
    me = E.copy(); me.materials.clear(); obj(me, [M['dark'], M[k], M['brass']], loc=(s*x, y, 0), rot=(0, 0, pi/2 if s > 0 else -pi/2))
for i, (s, y, x, h, c) in enumerate(((-1, -3, 4.4, 6.2, 'saff'), (-1, 5, 4.6, 7.2, 'maroon'), (1, 7, 4.6, 7.4, 'maroon'), (-1, 15, 5, 7.8, 'saff'), (1, 18, 5, 7.6, 'indigo'), (-1, 27, 5.4, 8, 'saff'), (1, 33, 5.4, 8, 'maroon'), (-1, 44, 6, 8.4, 'maroon'), (1, 52, 6, 8.4, 'indigo'), (-1, 60, 7, 8.6, 'saff'))): me, ms = banner(M, h, 1.5, c, i); obj(me, ms, loc=(s*x, y, 0), rot=(0, 0, 0 if s < 0 else pi))
c = chariot(M); c.location = (-.75, 2.7, 0); c.rotation_euler = (0, 0, float(sys.argv[5]) if len(sys.argv) > 5 else -.8)
sash = ribbon([(-.02, .19, 1.42), (-.16, .16, 1.36), (-.42, .22, 1.3), (-.72, .12, 1.4), (-1.05, .22, 1.3)], .2, wave=.16, taper=.2)
J = dict(STAND); J.update(elL=(.1, .33, 1.2), wrL=(.3, .3, 1.16), haL=(.4, .3, 1.16)); a, Hm, C = person(J, M, crown='band', sash=sash); a.parent = c; a.scale = (1.12,)*3; a.location = (0, -.52, .98); a.rotation_euler = (0, 0, pi/2); bg_, P, rr_ = bow(M, 1.75); b = obj(bg_, [M['wood'], M['brass'], M['molten'], M['cream']]); b.parent = a; b.location = (.36, .3, 1.16)
f_img = mat('feather', '#ffffff', .6, img=feather_img(D+'feather.png'), emit=.25); K = dict(STAND); K.update(elL=(.12, .26, 1.16), wrL=(.36, .2, 1.16), haL=(.46, .19, 1.16), elR=(.12, -.26, 1.16), wrR=(.36, -.2, 1.16), haR=(.46, -.19, 1.16))
k, Hk, Ck = person(K, M, skin='blue', cloth='yellow', crown='mukut', hair='long', garland=True); k.parent = c; k.scale = (1.12,)*3; k.location = (0, .52, .9); k.rotation_euler = (0, 0, pi/2); fo = obj(feather(f_img, .36)); fo.parent = k; fo.matrix_local = Matrix.Translation(Ck(-.05, .17)) @ Matrix.Rotation(-.3, 4, 'Y')
embers(M, 90, ((-3, 3), (-10, 9), (.2, 6)), 4, (.006, .017), lambda p: abs(p[0]) < .9 and p[2] < 2 and p[1] < -5)
cam((.05, -7.4, 1.95), (0.22, 3.2, 3.2), 34, 2.8, 10.4); print('built', round(time.time()-t0, 1)); t = time.time(); im = shoot(D+'s1.exr'); np.save(D+'s1.npy', im); grade(im).save(D+'s1.png'); print('drawn', round(time.time()-t, 1))
