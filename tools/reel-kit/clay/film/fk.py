# Helpers for the moving film: poses, cloth in wind, particles, props that fall.
import sys, os; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT)
from kit import *; from props import *
FPS = 24; X, Y, Z = Vec((1, 0, 0)), Vec((0, 1, 0)), Vec((0, 0, 1)); rad = math.radians
def cl(x, a=0., b=1.): return min(b, max(a, x))
def ez(t, a, b): x = cl((t-a)/(b-a)); return x*x*(3-2*x)
def eo(t, a, b): x = cl((t-a)/(b-a)); return 1-(1-x)**3
def mx(a, b, t): return a+(b-a)*t
def vm(a, b, t): return Vec(a).lerp(Vec(b), t)
def ik(a, c, l1, l2, bend):
    a, c = Vec(a), Vec(c); d = c-a; L = min(d.length, (l1+l2)*.999); d.normalize(); x = (l1*l1-l2*l2+L*L)/(2*L); h = math.sqrt(max(0, l1*l1-x*x)); b = Vec(bend); b = (b-d*b.dot(d)).normalized(); return a+d*x+b*h
def body(pel=(0, 0, .96), lean=2., nod=6., look=0., shrug=0.):
    """Trunk and head. Angles in degrees, positive bends forward; look is how far the face points down."""
    a = rad(lean); sp = Vec((math.sin(a), 0, math.cos(a))); fw = Vec((math.cos(a), 0, -math.sin(a))); p = Vec(pel); ch = p+sp*.32; nk = ch+sp*.175; b = rad(lean+nod); hd = nk+Vec((math.sin(b), 0, math.cos(b)))*.157
    J = dict(pelvis=p, chest=ch, neck=nk, head=hd, look=hd+Vec((math.cos(rad(look)), 0, -math.sin(rad(look)))))
    for s, q in (('L', 1), ('R', -1)): J['sh'+s] = ch+sp*(.105+shrug)-fw*.01+Y*.195*q; J['hp'+s] = p+Vec((0, q*.09, -.03))
    return J
def arm(J, s, wrist, hand, bend=(0, 0, -1)):
    el = ik(J['sh'+s], wrist, .272, .246, bend); w = el+(Vec(wrist)-el).normalized()*.246; J['el'+s], J['wr'+s], J['ha'+s] = el, w, w+Vec(hand).normalized()*.117; return J
def leg(J, s, ankle, toe, bend=(1, 0, 0)): J['kn'+s] = ik(J['hp'+s], ankle, .4216, .43, bend); J['an'+s] = Vec(ankle); J['to'+s] = Vec(ankle)+Vec(toe); return J
def drop(root):
    for o in list(root.children)+[root]:
        me = o.data; bpy.data.objects.remove(o)
        if me is not None and me.users == 0: bpy.data.meshes.remove(me)
def co_set(o, g):
    v = np.concatenate(g.v) if isinstance(g, Geo) else g; o.data.vertices.foreach_set('co', v.reshape(-1).astype(np.float32)); o.data.update()
def wind(pts, t, amp=.03, sp=5.): return [Vec(p)+Vec((amp*.4*i*math.sin(t*sp*.8-i*.8), amp*i*math.sin(t*sp-i*1.1), amp*.8*i*math.sin(t*sp*.83-i*.9+1))) for i, p in enumerate(pts)]
class Cloth:
    def __init__(s, pts, w, ms, parent=None, amp=.03, sp=5., **k): s.a = (pts, w, amp, sp, k); s.o = obj(ribbon(wind(pts, 0, amp, sp), w, **k), ms); s.o.parent = parent
    def set(s, t): pts, w, amp, sp, k = s.a; co_set(s.o, ribbon(wind(pts, t, amp, sp), w, **k))
def flag(M, h, w, col, seed, loc, rot=0., sp=5.2):
    me, ms = banner(M, h, w, col, seed); o = obj(me, ms, loc=loc, rot=(0, 0, rot)); co = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); p0 = random.Random(seed).uniform(0, 6); i = np.arange(27)[:, None]/26; q = (np.arange(9)[None]/8-.5)*1.15*((1-i)*.92+.08)
    def go(t): ph = p0-t*sp; co[-243:] = np.stack([np.broadcast_to(i*w*1.9, q.shape), np.sin(i*7+ph+q)*.16*i**.6, h-.75+q-.16*i+np.sin(i*5+ph)*.09*i], -1).reshape(-1, 3); co_set(o, co)
    return go
class Dots:
    """Many tiny balls that are cheap to move: sparks, dust, sand."""
    def __init__(s, n, m, parent=None): s.pc = bpy.data.pointclouds.new('dots'); s.pc.resize(n); s.pc.materials.append(m); s.o = bpy.data.objects.new('dots', s.pc); bpy.context.scene.collection.objects.link(s.o); s.o.parent = parent; s.pc.attributes.new('radius', 'FLOAT', 'POINT') if 'radius' not in s.pc.attributes else None
    def set(s, P, r): s.pc.attributes['position'].data.foreach_set('vector', np.asarray(P, np.float32).ravel()); s.pc.attributes['radius'].data.foreach_set('value', np.asarray(r, np.float32).ravel()); s.pc.update_tag()
def sparks(m, n, box, seed=1, r=(.006, .018), up=.25, avoid=None):
    q = np.random.default_rng(seed); lo, hi = np.array(box).T; P = q.uniform(lo, hi, (n, 3)); R_ = q.uniform(*r, n)
    if avoid is not None: R_[avoid(P)] = 0
    D = Dots(n, m); f = q.uniform(.5, 1.5, (n, 3)); ph = q.uniform(0, 6.28, (n, 3)); A = (hi-lo).min()*.05
    def go(t): p = P+np.sin(t*f*1.7+ph)*A; p[:, 2] = P[:, 2]+up*f[:, 2]*t; D.set(p, R_*(.75+.25*np.sin(t*9*f[:, 0]+ph[:, 0])))
    return go
def aim(c, loc, tgt, roll=0., focus=None):
    c.location = loc; c.rotation_euler = (Vec(tgt)-Vec(loc)).to_track_quat('-Z', 'Y').to_euler(); c.rotation_euler.rotate_axis('Z', roll)
    if focus: c.data.dof.focus_distance = focus
def bake(objs, n, fn, blur=.5):
    """Write the movement of solid things down beforehand, so that fast ones get real motion blur."""
    sc = bpy.context.scene; sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = blur
    for f in range(-1, n+2):
        fn(f/FPS)
        for o in objs: o.rotation_mode = 'QUATERNION'; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f); o.keyframe_insert('scale', frame=f)
def bullet(items, n, floor=0., slow=1., S_=10., rest=.25, fr=.6):
    """Let the physics engine drop things. items: (mesh, matrix, mass). Returns a matrix for every item and frame."""
    sc = bpy.context.scene; sc.gravity = (0, 0, -9.81*S_); sc.frame_start = 1; sc.frame_end = n+5; bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.time_scale = slow; w.substeps_per_frame = 40; w.solver_iterations = 40; w.point_cache.frame_end = n+5; tmp = []
    def add(o, kind, shape, mass):
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]): bpy.ops.rigidbody.object_add(type=kind)
        b = o.rigid_body; b.collision_shape = shape; b.mass = mass; b.friction = fr; b.restitution = rest; b.use_margin = True; b.collision_margin = .004*S_; b.linear_damping = .02; b.angular_damping = .05; tmp.append(o)
    g = Geo(); g.box((0, 0, 0), (60, 60, 2)); fl_ = obj(g, loc=(0, 0, floor*S_-1)); add(fl_, 'PASSIVE', 'BOX', 1); act = []
    for me, m, mass in items: q = me.copy(); q.transform(Matrix.Scale(S_, 4)); o = obj(q); m = Matrix(m); l, r_, _ = m.decompose(); o.matrix_world = Matrix.Translation(l*S_) @ r_.to_matrix().to_4x4(); add(o, 'ACTIVE', 'CONVEX_HULL', mass); act.append(o)
    rec = []
    for f in range(1, n+4):
        sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); row = []
        for o in act: l, r_, _ = o.evaluated_get(dg).matrix_world.decompose(); row.append(Matrix.Translation(l/S_) @ r_.to_matrix().to_4x4())
        rec.append(row)
    bpy.ops.rigidbody.world_remove(); [bpy.data.objects.remove(o) for o in tmp]; sc.frame_set(0); return rec
# ---- things
def mukut():
    k = Geo(); pr = [(.099, 0), (.112, .012), (.106, .03), (.112, .046), (.1, .06), (.105, .09), (.088, .12), (.09, .14), (.066, .172), (.068, .186), (.04, .215), (.042, .226), (.012, .25), (.001, .275)]; k.lathe((0, 0, 0), pr, 0, 40)
    for i in range(12):
        a = 2*pi*i/12; c, s = math.cos(a), math.sin(a); k.capsule((c*.106, s*.106, .058), (c*.121, s*.121, .118 if i % 3 else .148), .0185, .003); k.ell((c*.114, s*.114, .029), (.0085, .0085, .0085), 1 if i % 2 else 0, 12, 8)
        k.ell((c*.108, s*.108, .092), (.0085, .0085, .013), 1 if i % 3 == 0 else 0, 10, 7)
    k.lathe((0, 0, -.002), [(.092, 0), (.088, .003)], 2, 32); return k.mesh('mukut')
def arrow(L=.85):
    g = Geo(); g.capsule((0, 0, -L/2), (0, 0, L/2), .0052, .0052, 0, 8, 2); g.lathe((0, 0, L/2-.004), [(.004, 0), (.017, .014), (.012, .03), (.001, .085)], 1, 10)
    for i in range(3): a = 2*pi*i/3; g.box((math.cos(a)*.016, math.sin(a)*.016, -L/2+.085), (.026, .003, .13), 2, .001, M=Matrix.Rotation(a, 3, 'Z'))
    return g.mesh('arrow')
def shield(): g = Geo(); g.lathe((0, 0, 0), [(.29, -.012), (.3, 0), (.24, .045), (.1, .08), (.08, .11), (.012, .13)], 0, 36); g.torus((0, 0, 0), .3, .017, 1, seg=48, k=8); g.torus((0, 0, .05), .2, .009, 1, seg=48, k=8); [g.ell((math.cos(a)*.245, math.sin(a)*.245, .04), (.02, .02, .014), 1, 10, 7) for a in np.linspace(0, 2*pi, 9)[:-1]]; g.ell((0, 0, .11), (.05, .05, .04), 1, 16, 10); return g.mesh('shield')
def gada():
    g = Geo(); g.capsule((0, 0, -.6), (0, 0, .25), .022, .026, 0, 12, 3); g.ell((0, 0, .38), (.16, .16, .17), 1, 24, 14)
    for i in range(8): a = 2*pi*i/8; g.tube([(math.cos(a)*.163*math.sin(b), math.sin(a)*.163*math.sin(b), .38-.173*math.cos(b)) for b in np.linspace(.35, 2.8, 12)], .012, 1, 8)
    g.lathe((0, 0, .54), [(.03, 0), (.05, .03), (.02, .06), (.004, .13)], 1, 14); [g.torus((0, 0, z), .03, .011, 1, seg=20, k=8) for z in (.2, .16, -.2, -.52)]; g.ell((0, 0, -.62), (.038, .038, .04), 1, 14, 9); return g.mesh('gada')
def coin(): g = Geo(); g.lathe((0, 0, -.005), [(.05, 0), (.055, .002), (.055, .008), (.05, .01)], 0, 24); g.ell((0, 0, .004), (.03, .03, .004), 0, 14, 7); return g.mesh('coin')
def bow_at(M, amp, nock, rad_=.021, crack=0.):
    """Bow with its grip at the origin and the arrow direction along x; the string runs over the point nock."""
    P = bow_curve(1.75, amp=amp); n = len(P)-1; c0 = P[n//2].copy(); P = [p-c0 for p in P]; rr = lambda i: rad_*(1.25-.75*abs(-1+2*i/n)**1.6)*(1.22 if abs(i/n-.5) < .055 else 1); g = Geo(); g.tube(P, [rr(i) for i in range(n+1)], 0, 16, up=(0, 1, 0))
    for s in (.035, .1, .18, .27, .36, .435, .565, .64, .73, .82, .9, .965): i = round(s*n); d = P[i+1]-P[i-1]; g.torus(P[i], rr(i)*1.02, rr(i)*.36, 1, axis=d, seg=24, k=8); g.torus(P[i]+d*.35, rr(i)*.98, rr(i)*.2, 1, axis=d, seg=24, k=8)
    for e in (0, n): g.ell(P[e], (.026, .026, .03), 1)
    g.tube([P[0], P[0].lerp(Vec(nock), .5), Vec(nock), Vec(nock).lerp(P[-1], .5), P[-1]], .0034, 2, 6); return g
def hand2(M, skin='skin', curl=1., spread=1., thread=False, rings=False, arm_=.46, bend=None):
    """An open palm. The arm comes from -x, the fingers point to +x and curl to -z."""
    A_ = Vec((-arm_, 0, .1*arm_/.46)) if bend is None else Vec((-.06, 0, .012))+Vec((-math.cos(rad(bend)), 0, math.sin(rad(bend))))*arm_; g = Geo(); g.capsule(A_, (-.06, 0, .012), .052, .031); g.ell((.03, 0, 0), (.058, .046, .02)); g.capsule((-.05, 0, .01), (.0, 0, .004), .031, .033, flat=(1.1, .7)); g.capsule((.07, -.032, 0), (.07, .032, 0), .017, .017); g.capsule((-.005, .03, -.006), (.05, .036, -.008), .017, .015); g.capsule((-.01, -.028, -.008), (.03, -.045, -.012), .02, .016)
    for y, l, sp, c in ((-.036, .066, -.2, .5), (-.012, .078, -.06, .42), (.012, .075, .07, .4), (.035, .06, .24, .48)):
        c *= curl; sp *= spread; p = Vec((.078, y, .0)); a0 = .12+c*.35; d = Vec((math.cos(sp)*math.cos(a0), math.sin(sp)*math.cos(a0), -math.sin(a0))); q = p+d*l*.55; a1 = a0+c; e = q+Vec((math.cos(sp)*math.cos(a1), math.sin(sp)*math.cos(a1), -math.sin(a1)))*l*.42; a2 = a1+c*.8; t = e+Vec((math.cos(sp)*math.cos(a2), math.sin(sp)*math.cos(a2), -math.sin(a2)))*l*.32; g.capsule(p, q, .0125, .0112, seg=12); g.capsule(q, e, .0112, .0102, seg=12); g.capsule(e, t, .0102, .0086, seg=12)
    p = Vec((.0, -.04, -.004)); q = Vec((.042, -.077, -.022)); e = Vec((.08, -.085, -.044)); g.capsule(p, q, .017, .0135, seg=12); g.capsule(q, e, .0135, .0095, seg=12); me = clay(g, .0042, 5); root = bpy.data.objects.new('hand', None); bpy.context.scene.collection.objects.link(root); o = obj(me, [M[skin]]); o.parent = root; b = Geo(); d = (A_-Vec((-.06, 0, .012))).normalized()
    if thread: [b.torus(Vec((-.06, 0, .012))+d*t, .0325+.02*t, .0026, 0, axis=d+Vec((0, .1*k, .06*k)), seg=40, k=8) for k, t in ((-1, .03), (0, .036), (1, .042), (0, .047))]; o = obj(b, [M['maroon']]); o.parent = root
    if rings: [b.torus(Vec((-.06, 0, .012))+d*t, r_, k, axis=d, seg=40, k=8) for t, r_, k in ((.025, .035, .006), (.05, .037, .0085), (.078, .037, .006), (.3, .049, .011), (.33, .05, .007))]; o = obj(b, [M['brass']]); o.parent = root
    return root
def fist(M, skin='skin', r0=.031):
    """A hand closed around an upright grip at the origin; the arm comes from -x."""
    g = Geo(); R_ = r0+.0115; at = lambda a, z, r=R_: Vec((r*math.cos(rad(a)), r*math.sin(rad(a)), z)); g.capsule((-.56, -.02, -.1), (-.125, .012, -.004), .054, .031); g.ell((-.062, .016, 0), (.05, .027, .045))
    for i, z in enumerate((.036, .0125, -.0115, -.0345)):
        k = 1-.06*abs(i-1.2); g.capsule((-.115, .014, z*.5), at(148, z, R_+.004), .018, .0148, seg=12); q = [at(a, z-.002*j, R_+(.003 if j == 1 else 0)) for j, a in enumerate((148, 92, 34, -26, -74))]
        for j in range(4): g.capsule(q[j], q[j+1], .0134*k-.0007*j, .0127*k-.0007*j, seg=12)
    g.capsule((-.085, -.004, .03), at(214, .05, R_+.004), .02, .0165, seg=12); g.capsule(at(214, .05, R_+.004), at(276, .056, R_+.002), .0165, .0142, seg=12); g.capsule(at(276, .056, R_+.002), at(330, .05, R_+.003), .0142, .0112, seg=12); me = clay(g, .004, 4); b = Geo(); d = (Vec((-.56, -.02, -.1))-Vec((-.125, .012, -.004))).normalized()
    for t, r_, k in ((.02, .0355, .0058), (.045, .0375, .0085), (.072, .0385, .0058), (.30, .05, .011), (.33, .051, .007)): b.torus(Vec((-.125, .012, -.004))+d*t, r_, k, axis=d, seg=40, k=8)
    root = bpy.data.objects.new('fist', None); bpy.context.scene.collection.objects.link(root)
    for x, m in ((me, skin), (b.mesh('rings'), 'brass')): o = obj(x, [M[m]]); o.parent = root
    return root
def ring(img, r1, r2, m, n=160):
    """A flat ring in the x-z plane whose picture reads clockwise from the top for someone looking along +y."""
    v = []; f = []
    for i in range(n+1): a = 2*pi*i/n; v += [(r*math.sin(a), 0, r*math.cos(a)) for r in (r1, r2)]
    f = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)]; me = bpy.data.meshes.new('ring'); me.from_pydata(v, [], f); uv = me.uv_layers.new(name='u')
    for p in me.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): uv.data[li].uv = ((vi//2)/n, vi % 2)
    me.materials.append(m); return obj(me)
def petal(): g = Geo(); g.ell((0, 0, 0), (.021, .003, .034), 0, 14, 9); me = g.mesh('petal'); co = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); co[:, 1] += (co[:, 0]/.021)**2*.007+(co[:, 2]/.034)**2*.006; me.vertices.foreach_set('co', co.ravel()); return me
def ground(M, y0=-16, y1=420, seed=2, rough=.02, lane=0., flat=30):
    n = 90; xs = np.linspace(-1, 1, n); xs = xs*np.abs(xs)**1.2*170; ys = np.concatenate([np.linspace(y0, flat, 74), np.geomspace(flat+1, y1, 26)]); q = np.random.default_rng(seed); h = q.normal(0, rough, (len(ys), n))+np.where(np.abs(xs)[None] > 3.2, .05, 0)*(lane > 0); g = Geo()
    g.put([(x, y, h[i, j]-(.05 if lane and abs(x) < 1.6 else 0)) for i, y in enumerate(ys) for j, x in enumerate(xs)], [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(len(ys)-1) for j in range(n-1)]); return obj(g, [M['ground']])
def army(M, y0=17, rows=16, cols=26, x0=2.6, z=-.16, seed=6, dy=2.1):
    q = random.Random(seed)
    for sd, me, ms in ((-1, soldier(0), ('clay', 'brass', 'wood', 'maroon')), (1, soldier(1), ('dark', 'oldbrass', 'wood', 'indigo'))):
        for row in range(rows):
            for k in range(cols): obj(me, [M[m] for m in ms], loc=(sd*(x0+k*1.1+q.uniform(-.2, .2)+row*.1), y0+row*dy+q.uniform(-.3, .3), z-row*.02), rot=(0, 0, (pi/2 if sd > 0 else -pi/2)+q.uniform(-.2, .2)))
