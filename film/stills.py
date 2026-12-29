# sharp pictures of the stops -> website pictures (AVIF + WebP) and the map of open water. python stills.py tall|wide [draft]
import sys, os, numpy as np; from PIL import Image, ImageChops, ImageFilter
D=os.path.dirname(os.path.abspath(__file__))+'/'+'out/'; V=D+'../../public/view/'; name=sys.argv[1]; SRC=os.environ.get('SRC',name); draft='draft' in sys.argv; WIDE=name=='wide'
STOPS=dict(top=0,website=66,plans=110,agent=168,hello=217) if WIDE else dict(top=0,website=68,plan0=100,plan1=130,plan2=160,agent=211,hello=262)
size=(1920,1080) if WIDE else (1080,2340); rng=np.random.default_rng(2); tot=0
def near(f): h=[int(x[:3]) for x in os.listdir(D+SRC) if x.endswith('.png')]; return min(h,key=lambda x:abs(x-f))
for k,f in list(STOPS.items())+([] if draft else [('evening',-1)]):
    p=D+(f'{SRC}/{near(f):03d}.png' if draft else f'still-{name}/{f:03d}.png' if f>=0 else f'still-{name}/evening.png')
    set_='quiet' if not draft and f>=0 and os.path.exists(D+f'quiet-{name}/{f:03d}.png') else 'still'; p=p.replace(f'still-{name}',f'{set_}-{name}')   # quiet: no fireflies right behind small words
    if not os.path.exists(p): print('missing',p); continue
    im=Image.open(p).convert('RGB').resize(size,Image.LANCZOS); a=np.asarray(im,'f4')+rng.normal(0,1.1,(size[1],size[0],1)); im=Image.fromarray(np.clip(a+.5,0,255).astype('u1'))
    out=k
    im.save(V+f'{out}-{name}.avif',quality=64,speed=4); im.save(V+f'{out}-{name}.webp',quality=80,method=6); s=os.path.getsize(V+f'{out}-{name}.avif'); tot+=s; print(out,s//1024,'KB avif',os.path.getsize(V+f'{out}-{name}.webp')//1024,'KB webp',end='; ')
    m=D+(f'mk-tall/mask-{min((0,100,211),key=lambda x:abs(x-f)):03d}.png' if draft else f'{set_}-{name}/mask-{f:03d}.png')
    if f>=0 and os.path.exists(m):
        w=Image.open(m).convert('L').resize((size[0]//2,size[1]//2)); 
        e=255-np.asarray(w); u=np.lib.stride_tricks.sliding_window_view(e,60,axis=0).min(-1); u=np.lib.stride_tricks.sliding_window_view(np.pad(u,((59,59),(0,0))),60,axis=0).max(-1)   # long upright lines: the edges of the glass panels
        w=w.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))   # no small holes where petals float
        w=ImageChops.darker(w,Image.fromarray(np.where(u>60,0,255).astype('u1')).filter(ImageFilter.MinFilter(5)))   # glass stands still
        w=w.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6)); q=np.asarray(w).copy(); q[:int(q.shape[0]*.578)]=0; Image.fromarray(q).save(V+f'{out}-{name}-water.webp',quality=70,method=6)
    if draft and WIDE: q=np.full((size[1]//2,size[0]//2),255,'u1'); q[:int(q.shape[0]*.578)]=0; Image.fromarray(q).save(V+f'{out}-{name}-water.webp',quality=70)
print('\nsum',tot//1024,'KB')
