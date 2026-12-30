# "His bow slipped."  The great bow leaves the hand and breaks along seams of gold.
import sys; sys.path.insert(0, sys.argv[1]); from kit import *; from props import *
import os; D = (os.environ.get('OUT') or sys.argv[1]+'/out')+'/'; W, H, spp = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); reset(W, H, spp)
sky(150, 10, .1, [(0, '#7a2a3e'), (.13, '#43287a'), (.32, '#1c2f86'), (.6, '#101a56'), (.85, '#090d30'), (1, '#060820')], glow='#000000', glow_s=0, disc_s=0, fog='#182a78', fog_len=60, fog_h=50, fill=1.1, bg=1.); M = mats()
root = bpy.data.objects.new('b', None); bpy.context.scene.collection.objects.link(root); root.location = (.05, 0, .62); root.rotation_euler = (0, .62, 0)
P = bow_curve(1.75); mid = P[len(P)//2]
for cut, off, rot in (((0, .485), (-.045, -.02, -.035), .2), ((.515, 1), (.05, .02, .05), -.17)):
    g, _, rr = bow(M, 1.75, cut=cut, crack=1.7, rad=.027); o = obj(g, [M['wood'], M['brass'], M['molten'], M['cream']]); o.parent = root; o.matrix_local = Matrix.Translation(Vec(off)) @ Matrix.Translation(mid) @ Matrix.Rotation(rot, 4, 'Y') @ Matrix.Translation(-mid)
    e = Geo(); q = P[int(round((cut[1] if cut[0] == 0 else cut[0])*(len(P)-1)))]; e.ell(q, (.029, .029, .012), 0, 14, 8); x = obj(e, [M['molten']]); x.parent = root; x.matrix_local = o.matrix_local.copy()
r = random.Random(12); sh = Geo(); hot = Geo()
for i in range(110):
    a = r.uniform(0, 2*pi); k = abs(r.gauss(0, .17))+.05; p = mid+Vec((math.cos(a)*k*1.15, r.uniform(-.2, .2), math.sin(a)*k)); s = r.uniform(.005, .021)*(1.2 if k < .16 else .8); (hot if i % 4 == 0 else sh).ell(p, (s, s*.6, s*r.uniform(1, 2.2)*(1 if i % 4 else .75)), 0, 5, 3, M=Matrix.Rotation(r.uniform(0, 6), 3, 'X') @ Matrix.Rotation(r.uniform(0, 6), 3, 'Y'))
for g, m in ((sh, 'wood'), (hot, 'molten')): o = facet(obj(g.mesh('sh', False), [M[m]])); o.parent = root
top = Matrix.Rotation(-.17, 4, 'Y'); A = P[-1]; B = P[0]; st = [A+Vec((.05, .02, .05)), Vec((.02, -.08, .62)), Vec((-.2, -.14, .5)), Vec((-.24, -.1, .3)), Vec((-.1, -.05, .22)), Vec((-.12, 0, .06)), Vec((-.27, .02, -.02))]; k = ribbon(st, .0055, .0055, 90, wave=0); o = obj(k, [M['brass']]); o.parent = root
h = hand(M); h.location = (-.02, -.02, 1.2); h.scale = (1.6,)*3; h.rotation_euler = (.35, .3, -.1)
light('POINT', (.03, -.16, .64), 22, '#ffa040', .1); light('POINT', (-.02, .12, .62), 15, '#ffc070', .08); light('AREA', (-1.6, 1.4, 2.4), 95, '#6f8cff', 1.4, target=(0, 0, .9)); light('AREA', (1.9, -.6, 1.7), 34, '#ff9a5a', 1.2, target=(0, 0, 1)); light('AREA', (-1.2, -2.2, .4), 26, '#5a74ff', 2., target=(0, 0, .8))
embers(M, 90, ((-.8, .8), (-1.2, 1.4), (-.3, 1.7)), 3, (.0015, .0048)); cam((.0, -3.9, .78), (.02, 0, 1.0), 64, 1.6, 3.9); im = shoot(D+'s2.exr'); np.save(D+'s2.npy', im); grade(im, bloom=.2).save(D+'s2.png')
