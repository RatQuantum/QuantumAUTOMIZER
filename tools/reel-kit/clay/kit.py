# A small clay-and-brass world, built from code. Used by the design picture and later by the film.
import bpy, math, random, sys
import numpy as np
from mathutils import Vector as Vec, Matrix
R = random.Random(11); pi = math.pi
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
def reset(w, h, spp=32, th=.03, bounces=5):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; c = sc.cycles
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = th; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = bounces; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 3
    r.use_persistent_data = True; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.film_transparent = False
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '16'; return sc
SKY = {}
def sky(sun_az=0, sun_el=6, disc=9, stops=None, glow='#ffb050', glow_s=1.2, disc_col=('#ff7a22', '#ffd27a'), disc_s=1.0, fog=None, fogsun=None, fog_len=90, fog_h=14, fill=1.0, bg=1.0):
    a, e = math.radians(sun_az), math.radians(sun_el); d = Vec((math.sin(a)*math.cos(e), math.cos(a)*math.cos(e), math.sin(e)))
    SKY.update(dir=d, fog=lin(fog), fogsun=lin(fogsun or fog), L=fog_len, H=fog_h)
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new; K = nt.links.new
    out = N('ShaderNodeOutputWorld'); co = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); K(co.outputs['Generated'], sp.inputs[0])
    rmp = N('ShaderNodeValToRGB'); mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -.05; mr.inputs['From Max'].default_value = .75; K(sp.outputs[2], mr.inputs['Value']); K(mr.outputs[0], rmp.inputs[0])
    el = rmp.color_ramp.elements
    for i, (p, c) in enumerate(stops):
        q = el[i] if i < 2 else el.new(p); q.position = p; q.color = (*lin(c), 1)
    dot = N('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = d; K(co.outputs['Generated'], dot.inputs[0])
    def math_(op, a, b=None):
        m = N('ShaderNodeMath'); m.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: K(v, m.inputs[i])
        return m.outputs[0]
    cl = math_('MAXIMUM', dot.outputs['Value'], 0.); g1 = math_('MULTIPLY', math_('POWER', cl, 26.), .55*glow_s); g2 = math_('MULTIPLY', math_('POWER', cl, 16.), .28*glow_s); g = math_('ADD', g1, g2)
    r1 = math.cos(math.radians(disc)); r0 = math.cos(math.radians(disc*1.018)); m2 = N('ShaderNodeMapRange'); m2.inputs['From Min'].default_value = r0; m2.inputs['From Max'].default_value = r1; K(dot.outputs['Value'], m2.inputs['Value'])
    lp = N('ShaderNodeLightPath'); dk = math_('MULTIPLY', math_('MULTIPLY', m2.outputs[0], disc_s), lp.outputs['Is Camera Ray'])
    def bgn(col, s):
        b = N('ShaderNodeBackground')
        if isinstance(col, str): b.inputs[0].default_value = (*lin(col), 1)
        else: K(col, b.inputs[0])
        if isinstance(s, (int, float)): b.inputs[1].default_value = s
        else: K(s, b.inputs[1])
        return b.outputs[0]
    def disc_ramp():
        q = N('ShaderNodeMapRange'); q.inputs['From Min'].default_value = math.sin(math.radians(sun_el-disc)); q.inputs['From Max'].default_value = math.sin(math.radians(sun_el+disc)); K(sp.outputs[2], q.inputs['Value']); k = N('ShaderNodeValToRGB'); k.color_ramp.elements[0].color = (*lin(disc_col[0]), 1); k.color_ramp.elements[1].color = (*lin(disc_col[1]), 1); k.color_ramp.elements[1].position = .85; K(q.outputs[0], k.inputs[0]); return k.outputs[0]
    base = math_('ADD', math_('MULTIPLY', lp.outputs['Is Camera Ray'], bg-fill), fill)
    A = N('ShaderNodeAddShader'); B = N('ShaderNodeAddShader'); K(bgn(rmp.outputs[0], base), A.inputs[0]); K(bgn(glow, g), A.inputs[1]); X = N('ShaderNodeMixShader'); K(math_('MULTIPLY', m2.outputs[0], lp.outputs['Is Camera Ray']) if disc_s else math_('MULTIPLY', 0., 0.), X.inputs[0]); K(A.outputs[0], X.inputs[1]); K(bgn(disc_ramp(), disc_s), X.inputs[2]); K(X.outputs[0], out.inputs[0]); return d
def mat(name, col, rough=.75, metal=0., emit=0., ecol=None, bump=.0, bscale=26., vary=.0, fog=True, coat=0., img=None, col2=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; K = nt.links.new
    out = N('ShaderNodeOutputMaterial'); p = N('ShaderNodeBsdfPrincipled'); I = p.inputs; I['Base Color'].default_value = (*lin(col), 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat
    if emit: I['Emission Color'].default_value = (*lin(ecol or col), 1); I['Emission Strength'].default_value = emit
    if vary or bump:
        tc = N('ShaderNodeTexCoord'); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; n.inputs['Detail'].default_value = 5; K(tc.outputs['Object'], n.inputs['Vector'])
        if vary:
            n2 = N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = bscale*.16; n2.inputs['Detail'].default_value = 4; K(tc.outputs['Object'], n2.inputs['Vector']); r = N('ShaderNodeValToRGB'); c0 = lin(col); c1 = lin(col2) if col2 else tuple(x*(1-vary) for x in c0)
            r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c0, 1); K(n2.outputs[0], r.inputs[0]); K(r.outputs[0], I['Base Color'])
        if bump: b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .02; K(n.outputs[0], b.inputs['Height']); K(b.outputs[0], I['Normal'])
    sh = p.outputs[0]
    if img:
        t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); K(t.outputs[0], I['Base Color']); K(t.outputs[0], I['Emission Color']); I['Emission Strength'].default_value = emit; K(t.outputs[1], I['Alpha'])
    if fog and SKY:
        cd = N('ShaderNodeCameraData'); ge = N('ShaderNodeNewGeometry'); sp = N('ShaderNodeSeparateXYZ'); K(ge.outputs['Position'], sp.inputs[0])
        def M(op, a, b=0.):
            q = N('ShaderNodeMath'); q.operation = op
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: K(v, q.inputs[i])
            return q.outputs[0]
        f = M('SUBTRACT', 1., M('EXPONENT', M('DIVIDE', cd.outputs['View Distance'], -SKY['L']))); f = M('MULTIPLY', f, M('EXPONENT', M('DIVIDE', M('MAXIMUM', sp.outputs[2], 0.), -SKY['H'])))
        dt = N('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; dt.inputs[1].default_value = tuple(-x for x in SKY['dir']); K(ge.outputs['Incoming'], dt.inputs[0]); s = M('POWER', M('MAXIMUM', dt.outputs['Value'], 0.), 14.)
        mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; K(s, mx.inputs['Factor']); q = [x for x in mx.inputs if x.type == 'RGBA']; q[0].default_value = (*SKY['fog'], 1); q[1].default_value = (*SKY['fogsun'], 1)
        em = N('ShaderNodeEmission'); K([x for x in mx.outputs if x.type == 'RGBA'][0], em.inputs[0]); ms = N('ShaderNodeMixShader'); K(f, ms.inputs[0]); K(sh, ms.inputs[1]); K(em.outputs[0], ms.inputs[2]); sh = ms.outputs[0]
    K(sh, out.inputs[0]); return m
class Geo:
    def __init__(s): s.v, s.f, s.m, s.n = [], [], [], 0
    def put(s, v, f, mi=0): v = np.asarray(v, float).reshape(-1, 3); s.v.append(v); s.f += [tuple(i+s.n for i in q) for q in f]; s.m += [mi]*len(f); s.n += len(v); return s
    def grid(s, rings, mi=0, cap=True):
        n = len(rings[0]); f = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(rings)-1) for j in range(n)]
        if cap: f += [tuple(reversed(range(n))), tuple((len(rings)-1)*n+j for j in range(n))]
        return s.put(np.concatenate(rings), f, mi)
    def capsule(s, a, b, ra, rb=None, mi=0, seg=16, k=5, flat=(1, 1)):
        a, b = Vec(a), Vec(b); rb = ra if rb is None else rb; d = (b-a); L = d.length or 1e-6; d /= L; u = d.orthogonal().normalized() if abs(d.z) > .95 else d.cross(Vec((0, 0, 1))).normalized(); w = d.cross(u); T = [2*pi*j/seg for j in range(seg)]; rings = []
        def ring(c, r): rings.append(np.array([c+u*(math.cos(t)*r*flat[0])+w*(math.sin(t)*r*flat[1]) for t in T]))
        for i in range(k+1): q = pi/2*i/k; ring(a-d*(ra*math.cos(q)), max(1e-4, ra*math.sin(q)))
        for i in range(k+1): q = pi/2*(1-i/k); ring(b+d*(rb*math.cos(q)), max(1e-4, rb*math.sin(q)))
        return s.grid(rings, mi)
    def ell(s, c, r, mi=0, seg=20, k=12, M=None):
        c = Vec(c); rings = []
        for i in range(k+1):
            q = pi*i/k; p = [Vec((r[0]*max(1e-4, math.sin(q))*math.cos(2*pi*j/seg), r[1]*max(1e-4, math.sin(q))*math.sin(2*pi*j/seg), -r[2]*math.cos(q))) for j in range(seg)]; rings.append(np.array([c+(M @ x if M else x) for x in p]))
        return s.grid(rings, mi)
    def lathe(s, c, prof, mi=0, seg=28, M=None):
        c = Vec(c); return s.grid([np.array([c+((M @ Vec((r*math.cos(2*pi*j/seg), r*math.sin(2*pi*j/seg), z))) if M else Vec((r*math.cos(2*pi*j/seg), r*math.sin(2*pi*j/seg), z))) for j in range(seg)]) for r, z in prof], mi)
    def tube(s, P, rad, mi=0, seg=10, flat=(1, 1), up=(0, 0, 1)):
        P = [Vec(p) for p in P]; rings = []; n = len(P); rad = rad if hasattr(rad, '__len__') else [rad]*n
        for i, p in enumerate(P):
            d = (P[min(i+1, n-1)]-P[max(i-1, 0)]).normalized(); u = d.cross(Vec(up)); u = u.normalized() if u.length > 1e-3 else d.orthogonal().normalized(); w = d.cross(u); rings.append(np.array([p+u*(math.cos(2*pi*j/seg)*rad[i]*flat[0])+w*(math.sin(2*pi*j/seg)*rad[i]*flat[1]) for j in range(seg)]))
        return s.grid(rings, mi)
    def box(s, c, d, mi=0, b=.02, M=None):
        c = Vec(c); x, y, z = (q/2 for q in d); b = min(b, x*.9, y*.9, z*.9); rings = []
        def rr(X, Y, Z, r): return np.array([c+(M @ p if M else p) for p in [Vec((sx*(X-r)+r*math.cos(t+o), sy*(Y-r)+r*math.sin(t+o), Z)) for sx, sy, o in ((1, 1, 0), (-1, 1, pi/2), (-1, -1, pi), (1, -1, 1.5*pi)) for t in (0, pi/6, pi/3, pi/2)]])
        for Z, i in ((-z, b), (-z+b*.3, b*.3), (-z+b, 0), (z-b, 0), (z-b*.3, b*.3), (z, b)): rings.append(rr(x-i, y-i, Z, max(b*.9, 1e-3)))
        return s.grid(rings, mi)
    def torus(s, c, R_, r, mi=0, axis=(0, 0, 1), seg=40, k=10, sq=(1, 1)):
        M = Vec((0, 0, 1)).rotation_difference(Vec(axis)).to_matrix(); c = Vec(c); v = [c+M @ Vec(((R_+r*math.cos(b))*math.cos(a)*sq[0], (R_+r*math.cos(b))*math.sin(a)*sq[1], r*math.sin(b))) for a in (2*pi*i/seg for i in range(seg)) for b in (2*pi*j/k for j in range(k))]
        return s.put(v, [(i*k+j, ((i+1) % seg)*k+j, ((i+1) % seg)*k+(j+1) % k, i*k+(j+1) % k) for i in range(seg) for j in range(k)], mi)
    def add(s, me, mi=0, M=None):
        v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        if M is not None: A = np.array(M); v = v @ A[:3, :3].T + A[:3, 3]
        return s.put(v, [tuple(p.vertices) for p in me.polygons], mi)
    def mesh(s, name='g', smooth=True):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in np.concatenate(s.v)], [], s.f); me.polygons.foreach_set('material_index', s.m); me.polygons.foreach_set('use_smooth', [smooth]*len(s.f)); me.update(); return me
def obj(me, mats=(), loc=(0, 0, 0), rot=(0, 0, 0), scale=1, name=None):
    if isinstance(me, Geo): me = me.mesh()
    if mats and not me.materials: [me.materials.append(m) for m in mats]
    o = bpy.data.objects.new(name or me.name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = (scale,)*3 if isinstance(scale, (int, float)) else scale; return o
def clay(g, voxel=.014, it=8, f=.6):
    """Melt simple shapes into one soft, hand-made clay form."""
    o = obj(g.mesh()); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = f; q.iterations = it
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); return me
def facet(o, ang=None): o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); return o
def light(kind, loc, energy, col, size=1., target=None, rot=None, angle=None):
    l = bpy.data.lights.new('l', kind); l.energy = energy; l.color = lin(col)
    if kind == 'AREA': l.size = size
    if kind == 'SUN': l.angle = math.radians(angle or 2)
    if kind == 'POINT': l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = loc
    if target is not None: o.rotation_euler = (Vec(target)-Vec(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def cam(loc, target, lens=35, fstop=None, focus=None, roll=0):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_end = 2000; o = bpy.data.objects.new('c', c); sc = bpy.context.scene; sc.collection.objects.link(o); sc.camera = o; o.location = loc; q = (Vec(target)-Vec(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis('Z', roll)
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus or (Vec(target)-Vec(loc)).length
    return o
def shoot(path):
    sc = bpy.context.scene; sc.render.filepath = path; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(path, check_existing=False); w, h = im.size; a = np.empty(w*h*4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1, :, :3].copy()
def grade(a, exp=1.08, bloom=.12, thr=1.0, sat=1.04, con=1.17, vig=.3, grain=.014, seed=1):
    from PIL import Image
    h, w, _ = a.shape; a = np.nan_to_num(a)*exp; b = np.maximum(a-thr, 0); b = np.minimum(b, 6); fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None]; d2 = fx**2+fy**2; F = np.fft.rfft2(b, axes=(0, 1)); acc = 0
    for s, k in ((w*.006, .5), (w*.02, .32), (w*.07, .3)): acc = acc+k*np.fft.irfft2(F*np.exp(-2*pi*pi*s*s*d2)[..., None], s=(h, w), axes=(0, 1))
    a = a+bloom*5*np.maximum(acc, 0); lum = (a*[.2126, .7152, .0722]).sum(-1, keepdims=True); a = np.maximum(lum+(a-lum)*sat, 0)
    m = np.maximum(a.max(-1, keepdims=True), 1e-6); mm = np.where(m < .62, m, .62+.38*(1-np.exp(-(m-.62)/.38))); a = a*(mm/m); a = a+(mm-a)*np.clip((m-1.5)/4.5, 0, .5); g = np.where(a <= .0031308, a*12.92, 1.055*np.power(np.maximum(a, 1e-6), 1/2.4)-.055); g = np.clip((g-.5)*con+.5, 0, 1)
    yy, xx = np.mgrid[-1:1:h*1j, -1:1:w*1j]; g = g*(1-vig*np.clip((xx**2*.6+yy**2*.7), 0, 1)[..., None]); rn = np.random.default_rng(seed).normal(0, grain*min(1, w/900), (h, w, 1)); return Image.fromarray((np.clip(g+rn, 0, 1)*255+.5).astype(np.uint8))
