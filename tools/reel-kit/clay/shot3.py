# "Be still. Your Gita is about to begin."  Krishna and Arjuna in front of the rising sun.
import sys, time; sys.path.insert(0, sys.argv[1]); from kit import *; from props import *
import os; D = (os.environ.get('OUT') or sys.argv[1]+'/out')+'/'; W, H, spp = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); reset(W, H, spp)
d = sky(4.6, 8.0, 7.3, [(0, '#ffb04a'), (.10, '#f9701f'), (.24, '#b92f24'), (.40, '#5a1642'), (.56, '#241045'), (1, '#0c0826')], glow='#ff8a30', glow_s=.7, disc_col=('#ff6a1c', '#ffd077'), disc_s=1.35, fog='#7c2a40', fogsun='#ff9636', fog_len=110, fog_h=6, fill=1.25, bg=.86)
M = mats(); light('SUN', (0, 0, 0), 8.2, '#ffb870', target=(-d.x, -d.y, -d.z), angle=2.5); light('AREA', (-2.6, -4.2, 3.4), 240, '#ffd0a0', 3.2, target=(0, 0, 1)); light('AREA', (3.6, -3.4, 2.4), 190, '#7f8cff', 3.5, target=(0, 0, 1))
g = Geo(); n = 90; xs = np.linspace(-1, 1, n)*np.abs(np.linspace(-1, 1, n))**1.2*170; ys = np.concatenate([np.linspace(-9, 10, 70), np.geomspace(10.6, 420, 26)]); rr = np.random.default_rng(3); Z = rr.normal(0, .016, (len(ys), n))
g.put([(x, y, Z[i, j]-.012*max(0, y-3)) for i, y in enumerate(ys) for j, x in enumerate(xs)], [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(len(ys)-1) for j in range(n-1)]); obj(g, [M['ground']]); hills(M, 130, 24, 30, 5, 34)
r = random.Random(3); st = Geo()
for i in range(38): x, y = r.uniform(-3.4, 3.4), r.uniform(-3.2, 3); s = r.uniform(.012, .05)*(1.6 if abs(x) > 1.6 else 1); st.ell((x, y, s*.3), (s*r.uniform(.8, 1.5), s, s*.7), 0, 6, 4)
facet(obj(st.mesh('st', False), [M['rock']]))
A = dict(KNEEL); A.update(look=(.9, 0, 1.38)); sa = ribbon([(-.02, .17, .78), (-.15, .15, .7), (-.42, .18, .5), (-.7, .1, .42), (-1.0, .16, .5)], .15, wave=.16, taper=.25); a, Ha, Ca = person(A, M, crown='band', sash=sa, voxel=.009); a.location = (-.62, .06, 0); a.rotation_euler = (0, 0, .12)
K = dict(STAND); K.update(knL=(.14, .1, .52), anL=(.13, .11, .085), toL=(.27, .13, .035), knR=(-.05, -.1, .5), anR=(-.2, -.11, .085), toR=(-.06, -.13, .035), chest=(.045, 0, 1.28), neck=(.075, 0, 1.45), head=(.12, 0, 1.6), shL=(.03, .195, 1.385), shR=(.03, -.195, 1.385), look=(.9, 0, 1.3), elR=(.2, -.25, 1.2), wrR=(.42, -.19, 1.12), haR=(.52, -.18, 1.06), elL=(-.1, .3, 1.16), wrL=(.02, .27, .96), haL=(.07, .2, .92))
sk = ribbon([(.02, -.17, 1.43), (-.12, -.16, 1.34), (-.34, -.12, 1.05), (-.62, -.2, .82), (-.98, -.06, .84), (-1.3, -.16, .98)], .17, wave=.16, taper=.2); k, Hk, Ck = person(K, M, skin='blue', cloth='yellow', crown='mukut', hair='long', garland=True, sash=sk, voxel=.009); k.location = (.64, .12, 0); k.scale = (1.08,)*3; k.rotation_euler = (0, 0, pi-.12)
f_img = mat('feather', '#ffffff', .55, img=D+'feather.png', emit=.5); fo = obj(feather(f_img, .4)); fo.parent = k; fo.matrix_local = Matrix.Translation(Ck(-.02, .16)) @ Matrix.Rotation(-.28, 4, 'Y') @ Matrix.Rotation(1.15, 4, 'Z')
fl = Geo(); fl.capsule((.3, -.15, 1.13), (-.22, -.13, .9), .0135, .0135, 0, 12, 3); [fl.torus(Vec((.3, -.15, 1.13)).lerp(Vec((-.22, -.13, .9)), t), .015, .004, 1, axis=(.52, -.02, .23), seg=16, k=6) for t in (.05, .2, .8, .95)]; f2 = obj(fl, [M['oldbrass'], M['brass']]); f2.parent = k
bg_, P, rr_ = bow(M, 1.75, crack=1.5, rad=.025); b = obj(bg_, [M['wood'], M['brass'], M['molten'], M['cream']], loc=(-.02, -1.25, .075), rot=(0, 0, 0)); b.rotation_euler = (Matrix.Rotation(.1, 3, 'Z') @ Matrix.Rotation(pi/2, 3, 'Y') @ Matrix.Rotation(pi/2, 3, 'Z')).to_euler(); light('POINT', (.05, -.95, .22), 7, '#ff9a30', .12)
if '--car' in sys.argv: c = chariot(M); c.location = (3.2, 5.4, 0); c.rotation_euler = (0, 0, -.9)
q = random.Random(6); SA, SB = soldier(0), soldier(1)
for sd, me, ms in ((-1, SA, ('clay', 'brass', 'wood', 'maroon')), (1, SB, ('dark', 'oldbrass', 'wood', 'indigo'))):
    for row in range(16):
        for kk in range(26): obj(me, [M[m] for m in ms], loc=(sd*(2.6+kk*1.1+q.uniform(-.2, .2)+row*.1), 17+row*2.1+q.uniform(-.3, .3), -.16-row*.02), rot=(0, 0, (pi/2 if sd > 0 else -pi/2)+q.uniform(-.2, .2)))
    for i, (yy, xx, cc) in enumerate(((20, 3.4, 'saff' if sd < 0 else 'indigo'), (30, 5.2, 'maroon'), (42, 5.6, 'saff'))): me_s, mm = banner(M, 5.6, 1.3, cc, i+3); obj(me_s, mm, loc=(sd*xx, yy, -.3), rot=(0, 0, 0 if sd < 0 else pi))
embers(M, 48, ((-1.5, 1.5), (-2.5, 3), (.1, 3.6)), 8, (.004, .011)); cam((0, -5.9, .78), (.03, 0, 1.56), 50, 2.4, 5.9); im = shoot(D+'s3.exr'); np.save(D+'s3.npy', im); grade(im).save(D+'s3.png')
