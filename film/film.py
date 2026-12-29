import bpy, sys, math, random, os, json, numpy as np; from mathutils import Vector
A=dict(a.split('=') for a in sys.argv[1:]); g=lambda k,d:type(d)(A.get(k,d)); random.seed(g('seed',4)); D=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=g('spp',48); c.use_adaptive_sampling=True; c.adaptive_threshold=g('th',.015); c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=g('mb',10); c.transmission_bounces=10; c.caustics_reflective=False; c.caustics_refractive=False; c.glossy_bounces=3; c.transparent_max_bounces=14; c.seed=7; r.use_persistent_data=True; c.sample_clamp_indirect=5; c.blur_glossy=.3
WIDE=g('wide',0); r.resolution_x,r.resolution_y=(1440,810) if WIDE else (720,1560); r.resolution_percentage=g('pc',50); sc.view_settings.view_transform='Standard'; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='16'; r.filepath=D+g('out','a')+'.exr'
def mat(n,f):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); N=lambda k,**v:(lambda q:([q.inputs[a.replace('_',' ')].__setattr__('default_value',b) for a,b in v.items()],q)[1])(t.nodes.new('ShaderNode'+k)); f(t,N,o,t.links.new); return m
def glass(tint=(.80,.94,1.),dens=.16,ior=1.46,disp=.018,rough=0.):
    def f(t,N,o,L):
        q=[N('BsdfGlass',Color=(*k,1),IOR=i,Roughness=rough) for k,i in (((1,0,0),ior-disp),((0,1,0),ior),((0,0,1),ior+disp))]; a,b=N('AddShader'),N('AddShader'); L(q[0].outputs[0],a.inputs[0]); L(q[1].outputs[0],a.inputs[1]); L(a.outputs[0],b.inputs[0]); L(q[2].outputs[0],b.inputs[1]); L(b.outputs[0],o.inputs['Surface']); v=N('VolumeAbsorption',Color=(*tint,1),Density=dens); L(v.outputs[0],o.inputs['Volume'])
    return mat('glass',f)
def picture(img,k=1.,alpha=False):
    def f(t,N,o,L):
        i=N('TexImage'); i.image=bpy.data.images.load(D+img); e=N('Emission',Strength=k); L(i.outputs['Color'],e.inputs['Color'])
        if alpha: x,s=N('MixShader'),N('BsdfTransparent'); L(i.outputs['Alpha'],x.inputs[0]); L(s.outputs[0],x.inputs[1]); L(e.outputs[0],x.inputs[2]); L(x.outputs[0],o.inputs['Surface'])
        else: L(e.outputs[0],o.inputs['Surface'])
    return mat(img,f)
def mesh(n,v,f,m=None,smooth=True):
    d=bpy.data.meshes.new(n); d.from_pydata(v,[],f); d.update(); d.polygons.foreach_set('use_smooth',[smooth]*len(f)); o=bpy.data.objects.new(n,d); sc.collection.objects.link(o); m and d.materials.append(m); return o
def board(n,w,h,m,loc,ry=0.):   # upright picture, bottom edge at loc
    v=[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)]; o=mesh(n,v,[(0,1,2,3)],m,False); u=o.data.uv_layers.new(); [u.data[i].uv.__init__() if 0 else setattr(u.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])]; o.location=loc; o.rotation_euler=(0,0,ry); return o
def apply(o,*mods):
    bpy.context.view_layer.objects.active=o; [x.select_set(x==o) for x in sc.objects]
    for k,v in mods: m=o.modifiers.new(k,k); [setattr(m,a,b) for a,b in v.items()]; bpy.ops.object.modifier_apply(modifier=m.name)
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def join(l):
    [x.select_set(x in l) for x in sc.objects]; bpy.context.view_layer.objects.active=l[0]; bpy.ops.object.join(); return l[0]
def gate(m,s=1.):
    P=[]; prim=bpy.ops.mesh
    for q in (-1,1): prim.primitive_cone_add(vertices=72,radius1=.27,radius2=.22,depth=5.3,location=(q*1.72,0,2.45),rotation=(0,-q*.035,0)); P.append(bpy.context.object)
    def beam(w,h,d,z,lift,over=0):
        n=48; v=[]; [v.extend([(x*(1+over*(k>1)),y,z+(h if k>1 else 0)+lift*abs(x/w)**2.5) for k,y in ((0,-d/2),(1,d/2),(2,d/2),(3,-d/2))]) for x in [-w+2*w*i/n for i in range(n+1)]]; f=[(4*i+a,4*i+(a+1)%4,4*i+4+(a+1)%4,4*i+4+a) for i in range(n) for a in range(4)]+[(3,2,1,0),(4*n,4*n+1,4*n+2,4*n+3)]; P.append(mesh('b',v,f))
    beam(2.95,.30,.72,5.25,.42,.05); beam(2.75,.26,.50,5.02,.40); beam(2.45,.32,.24,4.05,0); beam(.2,.75,.22,4.33,0); [(x.select_set(True),setattr(bpy.context.view_layer.objects,'active',x),bpy.ops.object.transform_apply(location=True,rotation=True,scale=True),x.select_set(False)) for x in P]; o=join(P); o.data.materials.clear(); apply(o,('REMESH',dict(mode='VOXEL',voxel_size=.026)),('SMOOTH',dict(factor=.5,iterations=9))); o.data.materials.append(m); o.scale=(s,)*3; return o
def words(w,W=None,size=None,m=None,ext=.1,bev=.05,off=None,align='CENTER',f=None):
    k=bpy.data.curves.new(w,'FONT'); k.body=w; k.font=f or F; k.align_x=align; k.extrude=ext; k.bevel_depth=bev; k.bevel_resolution=8; k.resolution_u=16; k.space_character=1.075; k.offset=-bev*.62 if off is None else off; o=bpy.data.objects.new(w,k); sc.collection.objects.link(o); bpy.context.view_layer.update(); q=size or W/o.dimensions.x; o.scale=(q,)*3; o.rotation_euler=(math.pi/2,0,0); m and k.materials.append(m); bpy.context.view_layer.update(); return o

sys.path.insert(0,D); from grade import load,grade; from bpy_extras.object_utils import world_to_camera_view as see
F=bpy.data.fonts.load(D+'title.ttf'); U=random.uniform; lin=lambda c:tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c); KF=1000/95; PS=1.42 if WIDE else 1.; LENS=46 if WIDE else 40; TV=18/LENS; TH=TV*r.resolution_x/r.resolution_y
mix=lambda a,b,k:tuple(x+(y-x)*k for x,y in zip(a,b)); ease=lambda k:k*k*(3-2*k)
def track(keys,f,e=True):   # keys: [(frame, value or tuple)]
    if f<=keys[0][0]: return keys[0][1]
    for (a,x),(b,y) in zip(keys,keys[1:]):
        if f<=b: k=(f-a)/(b-a); k=ease(k) if e else k; return mix(x,y,k) if isinstance(x,tuple) else x+(y-x)*k
    return keys[-1][1]
def tod(L,t): i=min(int(t),2); return [mix(a,b,t-i) if isinstance(a,tuple) else a+(b-a)*(t-i) for a,b in zip(L[i],L[i+1])]
emit={}
def lamp(n,col,k):
    def f(t,N,o,L): e=N('Emission',Color=(*col,1),Strength=k); L(e.outputs[0],o.inputs['Surface']); emit[n]=e
    return mat(n,f)
# ---- the story, in frames: camera y, x, z; hour of the day (0 dawn, 1 noon, 2 sunset, 3 night)
if WIDE:
    N=222; YS=[17.4,17.4,17.4]; XS=[-2.12,0.,2.12]; ROT=[.20,0.,-.20]; L2,G2,GY,GS=39.,49.,-2.5,1.2; Y=[(0,-15.9),(12,-15.1),(33,-8.8),(50,-1.),(62,3.2),(70,4.),(104,11.05),(116,11.4),(160,31.5),(175,32.),(213,53.5),(221,54.2)]; X=[(0,0.),(221,0.)]
    H=[(0,0.),(12,.06),(33,.45),(50,1.),(70,1.2),(104,2.),(116,2.12),(140,2.7),(160,3.),(221,3.)]; UP=[(78,100),(74,96),(82,104)]; ON=(146,162); UP2=(118,146); HOLD=dict(top=(0,12),what=(62,70),plans=(104,116),agent=(160,175),hello=(213,221))
else:
    N=268; YS=[14.,18.7,23.4]; XS=[-.9,1.27,-.9]; ROT=[.15,-.15,.15]; L2,G2,GY,GS=37.4,46.4,0.,.94; Y=[(0,-15.1),(12,-14.75),(36,-8.8),(54,-1.),(64,3.),(72,3.8),(96,7.55),(104,7.9),(126,12.25),(134,12.6),(156,16.95),(164,17.3),(203,31.),(219,31.6),(258,50.5),(267,51.2)]
    X=[(0,0.),(72,0.),(96,-.66),(104,-.66),(126,1.03),(134,1.03),(156,-.66),(164,-.66),(196,0.),(267,0.)]; H=[(0,0.),(12,.06),(36,.45),(54,1.),(72,1.2),(96,2.),(104,2.06),(126,2.2),(134,2.28),(156,2.5),(164,2.58),(203,3.),(267,3.)]
    UP=[(74,95),(79,97),(108,127)]; ON=(186,204); UP2=(160,190); HOLD=dict(top=(0,12),what=(64,72),plan0=(96,104),plan1=(126,134),plan2=(156,164),agent=(203,219),hello=(258,267))
Z=[(0,1.5),(16,1.52),(Y[2][0],1.98),(Y[3][0],1.7),(Y[4][0],1.5),(HOLD['agent'][1],1.5),(190 if WIDE else 233,1.98),(HOLD['hello'][0]-8,1.62),(HOLD['hello'][0],1.5),(N,1.5)]
SKY=[[(1,.91,.82),(1,.86,.77),(.99,.80,.82),(.74,.75,.90),(.37,.56,.85),(.16,.36,.70)],[(.90,.95,.98),(.79,.89,.97),(.62,.80,.95),(.43,.68,.92),(.24,.52,.86),(.12,.36,.74)],[(1,.82,.60),(.99,.73,.53),(.90,.60,.56),(.62,.50,.62),(.30,.33,.56),(.13,.19,.40)],[(.17,.25,.39),(.125,.20,.35),(.070,.125,.27),(.045,.088,.21),(.030,.060,.165),(.012,.022,.075)]]
WLD=[[(.95,.62,.50),(.82,.62,.68),(.28,.42,.70),(.05,.15,.38)],[(.80,.88,.97),(.55,.72,.93),(.22,.45,.80),(.06,.20,.52)],[(1.,.56,.34),(.80,.44,.44),(.26,.24,.44),(.04,.06,.18)],[(.050,.085,.18),(.035,.060,.14),(.014,.025,.075),(.006,.010,.035)]]
LMP=[[3.,1500.,420.,(1,.80,.52),(.86,.94,1),1.05,1.],[4.,1500.,420.,(1,.96,.90),(1,1,1),1.05,1.],[3.4,900.,300.,(1,.66,.32),(1,.80,.74),.50,.6],[.35,190.,60.,(.86,.92,1),(.62,.76,1),.15,0.]]
SUN=[(0,(3.,12.4)),(.06,(3.,13.1)),(.5,(9.,40.)),(1.,(16.,74.)),(1.28,(17.,42.)),(1.6,(16.2,21.)),(2.,(14.4,8.7)),(2.16,(14.2,7.0)),(2.4,(14.,3.)),(3.,(14.,-6.))]; SUN=[(0,(-1.45,13.1)),(.06,(-1.3,13.7))]+SUN[2:] if WIDE else SUN; MOON=[(2.3,(-5.,2.)),(2.62,(-3.2,14.)),(3.,(.9,31.2 if WIDE else 28.3))]
# ---- sky, stars, sun, moon and mountain, painted into one backdrop for every frame
BX,BZ,BP=(76,58,g('bp',15)) if WIDE else (40,72,g('bp',19)); bw,bh=2*BX*BP,BZ*BP; gx=((np.arange(bw)+.5)/BP-BX).astype('f4'); gz=((np.arange(bh)+.5)/BP).astype('f4'); from PIL import Image as PI
srgb=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4).astype('f4'); MW,MH=4420/2400*62*PS,534/2400*62*PS
def paint(p,x0,x1,z0,z1,mode):   # a picture placed on the backdrop, given its edges in backdrop units
    im=PI.open(D+p).convert(mode); W2,H2=im.size; kx,kz=W2/(x1-x0),H2/(z1-z0); im=im.transform((bw,bh),PI.AFFINE,(kx/BP,0,(-BX-x0)*kx,0,kz/BP,(z1-BZ)*kz),PI.BICUBIC) if kx/BP<1.3 else im.resize((int(W2/kx*BP),int(H2/kz*BP)),PI.LANCZOS).transform((bw,bh),PI.AFFINE,(1,0,(-BX-x0)*BP,0,1,(z1-BZ)*BP),PI.BICUBIC); return np.asarray(im,'f4')[::-1]/255
MT=[]
for k in ('dawn','day','dusk','night'): q=paint(f'mount-{k}.webp',-1*PS-MW/2,-1*PS+MW/2,-.06,MH-.06,'RGBA'); MT.append(srgb(q[...,:3]))
MA=q[...,3:]; MA[:int(.5*BP)]=np.where(MA[:int(.5*BP)]>0,1,MA[:int(.5*BP)]); ST=srgb(paint('stars.webp',-75,75,2,82,'L'))[...,None]
yy,xx=np.mgrid[-1:1:240j,-1:1:240j]; rr=np.sqrt(xx*xx+yy*yy); rngm=np.random.default_rng(3); MO=np.zeros((240,240),'f4')
for o_,w_ in ((4,.42),(8,.30),(16,.18),(34,.10)): MO+=w_*np.asarray(PI.fromarray(rngm.random((o_,o_)).astype('f4')).resize((240,240),PI.BICUBIC))
MO=np.clip((MO-.40)/.20,0,1)[...,None]; MO=(np.array([.34,.38,.47])*(1-MO)+np.array([1,.98,.93])*MO)*1.15*np.clip(1.04-.20*rr[...,None]**4,0,1)
def glow2(cx,cz,a1,s1,a2,s2,y0=.004): d=np.sqrt((gx[None]-cx)**2+(gz[:,None]-cz)**2); return np.maximum(a1*np.exp(-d/s1)+a2*np.exp(-d/s2)-y0,0)[...,None]
def round_(cx,cz,rad,pic):   # pic: colour, or a square picture
    d=np.sqrt((gx[None]-cx)**2+(gz[:,None]-cz)**2); al=np.clip((rad-d)*BP+.5,0,1)[...,None]
    if isinstance(pic,np.ndarray) and pic.ndim==3: u=np.clip(((gx-cx)/rad+1)*120,0,239).astype(int); v=np.clip(((gz-cz)/rad+1)*120,0,239).astype(int); pic=pic[v][:,u]
    return al,pic
bpy_img=[None]
def backm(t,N,o,L): i=N('TexImage'); i.extension='EXTEND'; e=N('Emission'); L(i.outputs[0],e.inputs[0]); L(e.outputs[0],o.inputs['Surface']); emit['back']=i
bo=mesh('back',[(-BX*KF,1000,0),(BX*KF,1000,0),(BX*KF,1000,BZ*KF),(-BX*KF,1000,BZ*KF)],[(0,1,2,3)],mat('back',backm),False)
if not bo.data.uv_layers: bo.data.uv_layers.new()
for l,uv in zip(bo.data.uv_layers[0].data,((0,0),(1,0),(1,1),(0,1))): l.uv=uv
bo.data.uv_layers[0].active_render=True
def backdrop(h,sky,la,day,ngt):
    t=np.clip(gz/56.9,0,1); P=(0,.16,.30,.44,.66,1.); S2=np.array([lin(c) for c in sky]); a=np.stack([np.interp(t,P,S2[:,i]) for i in range(3)],1).astype('f4')[:,None].repeat(bw,1); col=np.array(la[3],'f4')
    sx,sz=[v*PS for v in track(SUN,h,False)]; mx_,mz_=track(MOON,h)
    if ngt>0: a+=ST*.9*ngt; a+=glow2(mx_,mz_,.26,4.6,.022,12.)*ngt*np.array([.38,.58,1.],'f4'); al,p=round_(mx_,mz_,1.75,MO); a=a*(1-al)+al*p
    if day>0: a+=glow2(sx,sz,.80,4.6,.20,16.)*day*(1-.55*max(0,min(1,1-abs(h-1)*1.6)))*col; al,p=round_(sx,sz,.60*PS**.5,col*46); a=a*(1-al)+al*p
    i=min(int(h),2); m=MT[i]*(1-(h-i))+MT[i+1]*(h-i); a=a*(1-MA)+m*MA
    k2=day*max(0,1-max(0,sz/PS-14)/14)
    if k2>0: a+=glow2(sx,sz,.26,5.5,.04,14.)*k2*col
    im=bpy.data.images.new('b',bw,bh,float_buffer=True,alpha=False); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(np.dstack([a,np.ones((bh,bw,1),'f4')]).astype('f4').ravel()); im.update(); old=bpy_img[0]; emit['back'].image=im; bpy_img[0]=im; old and bpy.data.images.remove(old)
# ---- lake
def lake(t,N,o,L):
    p=N('BsdfPrincipled',Base_Color=(.004,.020,.042,1),Roughness=.018,IOR=1.333); co=N('TexCoord'); prev=None; cd=N('CameraData'); dv=N('Math'); dv.operation='DIVIDE'; dv.inputs[1].default_value=38.; L(cd.outputs['View Distance'],dv.inputs[0]); ad=N('Math'); ad.operation='ADD'; ad.inputs[1].default_value=1.; L(dv.outputs[0],ad.inputs[0]); iv=N('Math'); iv.operation='DIVIDE'; iv.inputs[0].default_value=1.; L(ad.outputs[0],iv.inputs[1])
    for sx,sy,s,st in ((.35,1.,.55,.019),(.8,2.2,2.3,.0061),(1.,2.,9.,.0013)):
        mp=N('Mapping',Scale=(sx,sy,1)); L(co.outputs['Object'],mp.inputs[0]); q=N('TexNoise',Scale=s,Detail=3.); L(mp.outputs[0],q.inputs['Vector']); b=N('Bump',Distance=st); L(iv.outputs[0],b.inputs['Strength']); L(q.outputs[0],b.inputs['Height']); prev and L(prev,b.inputs['Normal']); prev=b.outputs[0]
    L(prev,p.inputs['Normal']); L(p.outputs[0],o.inputs['Surface'])
mesh('lake',[(-1500,-60,0),(1500,-60,0),(1500,1001,0),(-1500,1001,0)],[(0,1,2,3)],mat('lake',lake),False)
G=glass(); g1=gate(G,GS); g1.location=(0,GY,-.25); g2=g1.copy(); sc.collection.objects.link(g2); g2.location=(0,G2,-.25)
# ---- letters, standing in the water
veil=mat('veil',lambda t,N,o,L:(lambda x,a,b:(L(a.outputs[0],x.inputs[1]),L(b.outputs[0],x.inputs[2]),L(x.outputs[0],o.inputs['Surface'])))(N('MixShader',Fac=.55),N('BsdfTransparent'),N('Emission',Color=(.97,.98,1,1),Strength=1.)))
def corem(t,N,o,L): x=N('MixShader',Fac=0.); e=N('Emission',Color=(1.,.47,.145,1),Strength=1.5); L(N('BsdfTransparent').outputs[0],x.inputs[1]); L(e.outputs[0],x.inputs[2]); L(x.outputs[0],o.inputs['Surface']); emit['core']=x
core=mat('core',corem); LG=glass((.86,.96,1.),.10,1.48,.012)
def stand(text,W,y,inner):
    z=.02; P=[]
    for w in reversed(text.split('|')):
        o=words(w,W=W,m=LG,ext=.10,bev=.045,off=-.03); q=o.scale.x; lo=min(b[1] for b in o.bound_box)*q; h=o.dimensions.y; o.location=(0,0,z-lo); i=words(w,size=q,m=inner,ext=.012,bev=.0,off=-.034); i.location=(0,0,z-lo); P+=[o,i]; z+=h+.075
    e=bpy.data.objects.new('stand',None); sc.collection.objects.link(e); [setattr(p,'parent',e) for p in P]; e.location=(0,y,0); return e,z
w1,h1=stand('MADE CLEAR',5.7,-8.8,veil) if WIDE else stand('MADE|CLEAR',2.3,-8.8,veil); w2,h2=stand('DAY AND NIGHT',5.9,L2,core) if WIDE else stand('DAY AND|NIGHT',2.3,L2,core)
# ---- plans: clear, slightly smoked slabs. Their words are real text on the page, laid over the film
SG=glass((.70,.86,1.),g('ed',.5),1.48,.02); SW,SH=1.66,2.75; slabs=[]
def flatm(t,N,o,L): q=N('BsdfGlass',Color=(1,1,1,1),IOR=1.48,Roughness=0.); L(q.outputs[0],o.inputs['Surface']); v=N('VolumeAbsorption',Color=(.52,.58,.78,1),Density=13.); L(v.outputs[0],o.inputs['Volume'])
SGF=mat('flat',flatm)
for k in range(3):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(SW,.10,SH); bpy.ops.object.transform_apply(scale=True); apply(o,('BEVEL',dict(width=.022,segments=5,limit_method='ANGLE'))); o.data.polygons.foreach_set('use_smooth',[p.area<.05 for p in o.data.polygons]); o.data.materials.append(SG); o.data.materials.append(SGF); o.data.polygons.foreach_set('material_index',[int(p.area>=.05) for p in o.data.polygons]); slabs.append(o)
RIM=lamp('rim',(1,1,1),1.); RW=.0042
for o in slabs:   # light caught in the polished front edge
    V,P=[],[]
    for x0,x1,z0,z1 in ((-SW/2,SW/2,SH/2-.006,SH/2-.006),(-SW/2+.006,-SW/2+.006,-SH/2,SH/2),(SW/2-.006,SW/2-.006,-SH/2,SH/2)):
        n=len(V); h=RW if x0!=x1 else 0; w=RW if x0==x1 else 0; V+=[(x0-w,-.0475,z0-h),(x1+w,-.0475,(z0 if x0!=x1 else z0)-h),(x1+w,-.0475,z1+h),(x0-w,-.0475,(z1 if x0==x1 else z0)+h)]; P.append((n,n+1,n+2,n+3))
    e=mesh('rim',V,P,RIM,False); e.parent=o
CORN=[Vector((sx*SW/2,-.05,sz*SH/2)) for sx,sz in ((-1,1),(1,1),(1,-1),(-1,-1))]
# ---- petals
def petal(m,cup):
    nu,nv=8,9; v=[]
    for j in range(nv+1):
        t=j/nv; h=.40*math.sin(math.pi*min(1,.08+.80*t))**.75
        for i in range(nu+1): u=-1+2*i/nu; v.append((u*h,t-.13*max(0,1-abs(u)*2.2)*t**10,cup*(u*u*.16+.22*(t-.4)**2)))
    o=mesh('petal',v,[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)],m); return o
def pink(t,N,o,L):
    i=N('ObjectInfo'); q=N('ValToRGB'); q.color_ramp.elements[0].color=(1,.33,.47,1); q.color_ramp.elements[1].color=(1,.74,.80,1); L(i.outputs['Random'],q.inputs[0]); a,b,x=N('BsdfPrincipled',Roughness=.45),N('BsdfTranslucent'),N('MixShader',Fac=.45); L(q.outputs[0],a.inputs['Base Color']); L(q.outputs[0],b.inputs['Color']); L(a.outputs[0],x.inputs[1]); L(b.outputs[0],x.inputs[2]); L(x.outputs[0],o.inputs['Surface'])
PK=mat('pink',pink); 
base=[petal(PK,k) for k in (.6,1.,1.6)]; [setattr(b,'location',(0,-60,-5)) for b in base]
def put(x,y,z,s,rot): o=bpy.data.objects.new('p',random.choice(base).data); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=rot; sc.collection.objects.link(o); return o
cx=lambda y:track([(b,track(X,a)) for a,b in Y],y); SPREAD=9 if WIDE else 5
for _ in range(5200 if WIDE else 4200):
    y=U(-14,72); q=abs(random.gauss(0,1)); x=math.copysign(.55+q*SPREAD*.5,random.random()-.5)
    if random.random()<.5+.5*math.sin(y*.9+x*1.7): put(cx(y)+x,y,.012,U(.055,.10),(U(-.12,.12),U(-.12,.12),U(0,6.3)))
air=[]; HX=3.6 if WIDE else 1.7
for _ in range(190):
    y=random.choice([U(-13.4,6),U(-13.4,6),U(L2-13,L2+7)]); x=U(-HX,HX)
    if -13.4<y<-8.6 and abs(x)<(2.6 if WIDE else .8): x+=math.copysign(2.6 if WIDE else .8,x)
    if y>L2-13 and y<L2+.5 and abs(x)<(2.6 if WIDE else .9): continue
    o=put(x,y,0,U(.045,.075),(0,0,0)); air.append((o,x,U(0,5),[U(0,6.3) for _ in range(3)],[U(-.08,.08) for _ in range(3)],U(.010,.022)))
# ---- real sakura near the lens at every stop
BR,BL=[mat(n,(lambda n:lambda t,N,o,L:(lambda i,e,x:(setattr(i,'image',bpy.data.images.load(D+n+'.webp')),setattr(i,'extension','CLIP'),L(i.outputs[0],e.inputs[0]),L(i.outputs[1],x.inputs[0]),L(N('BsdfTransparent').outputs[0],x.inputs[1]),L(e.outputs[0],x.inputs[2]),L(x.outputs[0],o.inputs['Surface']),emit.__setitem__(n,e)))(N('TexImage'),N('Emission'),N('MixShader')))(n)) for n in ('right2','left2')]
stops=[HOLD[k] for k in HOLD]; twigs=[]
for i,(f0,f1) in enumerate(stops):
    f=-1 if i%2 else 1; b=1.45 if WIDE else 1.; top=lambda d:.575*2*TV*d
    for m,w,h,x,d,t in ((BR,2.2,2.88,.36,4.7,-.1),(BL,1.9,2.66,-.92,5.3,.1)):
        xx=x if not WIDE else math.copysign(TH*d-w*b*.36,x); o=board('b',w*b,h*b,m,(0,0,0),t*f); o.scale=(f,1,1); twigs.append((o,f0,f1,f*xx,d,top(d)-h*b-.02,math.copysign(1,f*x)*(w*b*1.15),t*f))
HOLD_Y=Y[-2][1]; fire=[]; FF=lamp('fly',(1,.70,.26),11.)
for _ in range(64): d=U(2.6,17); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=U(.006,.0115)); o=bpy.context.object; o.data.materials.append(FF); fire.append((o,U(-1.1,1.1)*TH*d,(31.5 if WIDE else 31.)+d,abs(random.gauss(0,.9))+.14,U(0,6.3)))
RR=random.Random(9)
for _ in range(46): d=RR.uniform(3.,15); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=RR.uniform(.006,.0115)); o=bpy.context.object; o.data.materials.append(FF); fire.append((o,RR.uniform(-1.1,1.1)*TH*d,HOLD_Y+d,abs(RR.gauss(0,.8))+.12,RR.uniform(0,6.3)))
# ---- light
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; t=wd.node_tree; t.nodes.clear(); NN=lambda k:t.nodes.new('ShaderNode'+k); L=t.links.new; co,sp,rp,bg,out,bk,mx=NN('TexCoord'),NN('SeparateXYZ'),NN('ValToRGB'),NN('Background'),NN('OutputWorld'),NN('MapRange'),NN('MixRGB'); L(co.outputs['Generated'],sp.inputs[0]); L(sp.outputs['Z'],rp.inputs[0]); e=rp.color_ramp.elements; e[0].position=0; e[1].position=.75; e.new(.16); e.new(.38); bk.inputs[1].default_value=-.6; bk.inputs[2].default_value=.35; bk.inputs[3].default_value=.10; bk.inputs[4].default_value=1.; L(sp.outputs['Y'],bk.inputs[0]); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1.; L(rp.outputs[0],mx.inputs[1]); L(bk.outputs[0],mx.inputs[2]); L(mx.outputs[0],bg.inputs[0]); L(bg.outputs[0],out.inputs[0])
def light(k,loc,to,**v): l=bpy.data.lights.new(k,k); [setattr(l,a,b) for a,b in v.items()]; o=bpy.data.objects.new(k,l); o.location=loc; aim(o,to); sc.collection.objects.link(o); return o
def aim(o,to): o.rotation_euler=(Vector(to)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
slamp=light('SUN',(0,0,9),(0,0,0),angle=.012); rig=bpy.data.objects.new('rig',None); sc.collection.objects.link(rig); wx=2.2 if WIDE else 1.
soft=[light('AREA',(-1.5,-.5,12),(0,7,1),shape='RECTANGLE',size=9.*wx,size_y=1.6),light('AREA',(6*wx,2,3),(0,6.4,.8),shape='RECTANGLE',size=.6,size_y=6.),light('AREA',(-6*wx,2,3),(0,6.4,.8),shape='RECTANGLE',size=.6,size_y=6.)]; [setattr(o,'parent',rig) for o in soft]
warm=light('AREA',(0,L2-.9,.10),(0,L2+.4,.4),shape='RECTANGLE',size=5.6 if WIDE else 2.2,size_y=.1,color=(1,.52,.20))
dry=bpy.data.collections.new('dry'); dry.objects.link(bpy.data.objects['lake']); dry.collection_objects[0].light_linking.link_state='EXCLUDE'; warm.light_linking.receiver_collection=dry   # it lights the letters, never the water: that left a straight edge in the lake
k=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',k); sc.collection.objects.link(cam); sc.camera=cam; cam.rotation_euler=(math.pi/2,0,0); k.sensor_fit='VERTICAL'; k.sensor_height=36; k.lens=LENS; k.shift_y=.075; k.clip_end=3000; k.dof.use_dof=True; k.dof.aperture_fstop=5.
FOC=[(0,7.),(12,6.6),(30,9.),(50,20.),(Y[5][0],16.),(Y[6][0],6.6),(HOLD['agent'][0]-34,7.),(HOLD['agent'][0]-14,8.),(HOLD['agent'][0],6.6),(HOLD['agent'][1],6.6),(HOLD['hello'][0]-12,12.),(HOLD['hello'][0],16.)]
WORDS=json.load(open(D+'words.json'))['wide' if WIDE else 'tall'] if 'quiet' in A else []
NOW=None   # an hour, to draw another time of day than the story asks for
def pose(f,paintit=False):
    h=track(H,f) if NOW is None else NOW; y,x,z=track(Y,f),track(X,f),track(Z,f); cam.location=(x,y,z); k.dof.focus_distance=track(FOC,f); rig.location=(x,y,0); tt=min(h,2.9999)
    ws=tod(WLD,tt); [setattr(q,'color',(*c,1)) for q,c in zip(sorted(rp.color_ramp.elements,key=lambda q:q.position),ws)]
    sx,sz=[v*PS for v in track(SUN,h,False)]; mxx,mz=[v for v in track(MOON,h)]; day=max(0,min(1,(2.45-h)/.3)); ngt=max(0,min(1,(h-2.25)/.5)); la=tod(LMP,tt)
    sc3=la[3]; paintit and backdrop(tt,tod(SKY,tt),la,day,ngt)
    slamp.data.energy=la[0]*(1 if h<2.02 else max(.12,1-(h-2.02)*1.5)); slamp.data.color=sc3; tx,tz=(sx,sz) if h<2.3 else (mxx,mz); slamp.location=(tx*.25,20,max(tz,4)*.25-1); aim(slamp,(0,0,.4))
    side=track([(60,1.),(70,0.),(130,0.),(146,1.)] if WIDE else [(62,1.),(72,0.),(180,0.),(196,1.)],f)   # off while the panels are up, or they would flash as white strips in the turning glass
    for o,e in zip(soft,(la[1],la[2]*side,la[2]*side)): o.data.energy=e*wx; o.data.color=la[4]
    for n in ('right2','left2'): emit[n].inputs[1].default_value=la[5]
    emit['rim'].inputs[0].default_value=(*mix((1,.93,.86),(.72,.84,1.),max(0,min(1,h-2))),1); emit['rim'].inputs[1].default_value=.95-.35*max(0,min(1,h-2))
    on=ease(max(0,min(1,(f-ON[0])/(ON[1]-ON[0])))); flick=on*(1 if on in (0,1) else 1-.45*abs(math.sin(f*2.1))*(1-on)); emit['core'].inputs[0].default_value=flick*.96; warm.data.energy=26*flick*(2.4 if WIDE else 1); emit['fly'].inputs[1].default_value=11*on
    [setattr(q,'hide_render',f>60) for e in (g1,w1) for q in (e,*e.children)]   # behind the camera: they would mirror in the panels
    rise=lambda a,b:1-(1-max(0,min(1,(f-a)/(b-a))))**3
    for i,o in enumerate(slabs): q=rise(*UP[i])*(1-ease(max(0,min(1,(f-117)/13))) if WIDE else 1); turn=0 if WIDE else track([(HOLD[f'plan{i}'][1],0.),(HOLD[f'plan{i}'][1]+16,1.)],f); o.location=(XS[i]+math.copysign(.5,XS[i])*turn*(not WIDE),YS[i],SH/2-.25-(1-q)*(SH+.3)); o.rotation_euler=(0,0,ROT[i]+(1-q)*.5*(1 if i%2 else -1)+turn*1.05*(1 if XS[i]<0 else -1))
    q=rise(*UP2); w2.location.z=-(1-q)*(h2+.4); g2.location.z=-.25-(1-q)*7.6
    for o,f0,f1,bx,d,bz,sx1,t in twigs:
        a,b=max(0,min(1,(f-f0+20)/20)),max(0,min(1,(f-f1)/14)); off=(1-a)**2.4+b*b; o.hide_render=off>=1 or f<f0-20 or f>f1+14; q=min(max(f,0),f0) if f<f0 else f0
        o.location=(track(X,q)+bx+sx1*off,track(Y,q)+d,track(Z,q)+bz+.55*off); o.rotation_euler=(0,(.16*(1-a)+.02*math.sin(f*.13+bx))*math.copysign(1,bx),t)
    for o,x0,z0,r0,rv,v in air: o.location.x=x0+.18*math.sin(f*.05+r0[0]); o.location.z=(z0-v*f)%5.+.05; o.rotation_euler=[a+b*f for a,b in zip(r0,rv)]
    for o,x0,y0,z0,p in fire: o.location=(x0+.16*math.sin(f*.11+p),y0,z0+.10*math.sin(f*.17+p*2)); o.hide_render=on==0
    bpy.context.view_layer.update()
    if WORDS and f>=HOLD['hello'][0]:   # quiet=1: no firefly and no golden glitter right behind the small words of the last stop
        for o,*_ in fire:
            q=o.matrix_world.translation; a,b=see(sc,cam,q),see(sc,cam,Vector((q.x,q.y,-q.z))); o.hide_render=o.hide_render or any(x0-.02<a.x<x1+.02 and y0-.01<1-a.y<y1+.01 or x0-.012<b.x<x1+.012 and y0-.025<1-b.y<y1+.025 for x0,y0,x1,y1 in WORDS)
NAME='wide' if WIDE else 'tall'; OUT=D+'out/'+g('to','')+NAME+'/'; os.makedirs(OUT,exist_ok=True)
info=dict(frames=N,hold=HOLD,quads=[])
for f in range(N):
    pose(f); row=[]
    for i,o in enumerate(slabs):
        d=o.location.y-cam.location.y; ok=.8<d<16 and f>UP[i][0]; row.append([round(c,4) for q in CORN for c in (lambda s:(s.x,1-s.y))(see(sc,cam,o.matrix_world@q))]+[round(d,2)] if ok else 0)
    info['quads'].append(row)
json.dump(info,open(D+f'out/{NAME}.json','w'),separators=(',',':'))
if 'bare' in A: [setattr(q,'hide_render',True) for o in slabs for q in (o,*o.children)]
r.use_border='crop' in A
if r.use_border: r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(q) for q in A['crop'].split(',')]
if 'strips' in A:   # the same view at eight times of day, one strip each: python film.py wide=1 pc=150 spp=48 th=.025 bp=28 strips=1 to=str-
    HOURS=[0.,.3,.7,1.,1.6,2.,2.45,3.]; n=len(HOURS); r.use_border=True; SUN0,MOON0=SUN,MOON; [setattr(q,'hide_render',True) for o in slabs for q in (o,*o.children)]
    for i,NOW in enumerate(HOURS):
        SUN=[(0,(-40.6,7.4)),(3.,(-40.6,7.4))] if i==0 else SUN0; MOON=[(0,(54.,15.5)),(3.,(54.,15.5))] if i==n-1 else MOON0   # sun in the first strip, moon in the last
        r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=max(0,i/n-.012),min(1,(i+1)/n+.012),0,1; pose(66,True); r.filepath=OUT+f'{i}.exr'; bpy.ops.render.render(write_still=True); grade(r.filepath,OUT+f'{i}.png',grain=0); os.remove(r.filepath); [bpy.data.images.remove(q) for q in list(bpy.data.images) if q.filepath.endswith('.exr')]; print('strip',i,flush=True)
    sys.exit()
todo=[int(q) for q in A['only'].split(',')] if 'only' in A else []
if not todo:
    s=64
    while s>=1: todo+=[q for q in range(0,N,s) if q not in todo]; s//=2
    N-1 in todo and todo.remove(N-1); todo.insert(1,N-1)
if 'part' in A: todo=todo[int(A['part'])::2]
import time
for f in todo:
    t0=time.time()
    p=OUT+f'{f:03d}.png'
    if os.path.exists(p) and 'only' not in A: continue
    pose(f,True); r.filepath=OUT+f'{f:03d}.exr'; bpy.ops.render.render(write_still=True); grade(r.filepath,p+'.tmp.png',grain=0); os.replace(p+'.tmp.png',p); os.remove(r.filepath); [bpy.data.images.remove(i) for i in list(bpy.data.images) if i.filepath.endswith('.exr')]; print('done',NAME,f,round(time.time()-t0,1),flush=True)

if 'mask' in A:   # white where a visitor can see and touch open water, black for everything standing in it
    for m in bpy.data.materials:
        t=m.node_tree
        if not t: continue
        o=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0]
        if m.name in ('right2','left2'): e=[n for n in t.nodes if n.type=='EMISSION'][0]; [t.links.remove(l) for l in list(t.links) if l.to_node==e]; e.inputs[1].default_value=0; continue
        [t.links.remove(l) for l in list(t.links) if l.to_node==o]
        if m.name=='flat': n=t.nodes.new('ShaderNodeBsdfTransparent')
        else: n=t.nodes.new('ShaderNodeEmission'); q=float(m.name=='lake'); n.inputs[0].default_value=(q,q,q,1)
        t.links.new(n.outputs[0],o.inputs['Surface'])
    bg.inputs[1].default_value=0; [setattr(o,'hide_render',True) for o in bpy.data.objects if o.type=='LIGHT']; c.use_denoising=False; c.samples=12; r.resolution_percentage=50; r.image_settings.file_format='PNG'; r.image_settings.color_mode='BW'; r.image_settings.color_depth='8'
    for f in todo: pose(f); [setattr(o,'hide_render',True) for o in bpy.data.objects if o.type=='LIGHT']; r.filepath=OUT+f'mask-{f:03d}.png'; bpy.ops.render.render(write_still=True)
    print('masks done',flush=True)
