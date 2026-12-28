# frames -> small AVIF pictures -> a few packed files (coarse to fine), plus the data the website needs. python pack.py tall|wide [quality]
import sys, os, io, json, hashlib; from concurrent.futures import ThreadPoolExecutor; from PIL import Image; import numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/'+'out/'; R=D+'../../'; name=sys.argv[1]; SRC=os.environ.get('SRC',name); Q=int(sys.argv[2]) if len(sys.argv)>2 else 52; WIDE=name=='wide'
I=json.load(open(D+name+'.json')); N=I['frames']; H=I['hold']
STOPS=[('top',0),('website',66),('plans',110),('agent',168),('hello',217)] if WIDE else [('top',0),('website',68),('plan0',100),('plan1',130),('plan2',160),('agent',211),('hello',262)]
KEY=dict(top='top',website='what',plans='plans',agent='agent',hello='hello',plan0='plan0',plan1='plan1',plan2='plan2')
UP=[(78,100),(74,96),(82,104)] if WIDE else [(74,95),(79,97),(108,127)]
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(min(1,max(0,(x-a)/(b-a))))
plans=[{} for _ in range(3)]
for f in range(N):
    for i,q in enumerate(I['quads'][f]):
        if not q: continue
        a,b=UP[i]; up=1-(1-min(1,max(0,(f-a)/(b-a))))**3
        if WIDE: up*=1-ss(117,130,f)
        o=min(1,max(0,(up-.86)/.14))*(1-ss(12.6,15.4,q[8]))*ss(1.7,3.4,q[8])
        near=o*(1-ss(7.6,9.4,q[8])); near*=ss(-.03,.03,q[0]) if not WIDE else 1; o*=ss(-.03,.03,q[0]) if not WIDE else 1   # far away only the name shows; no cut-off words at the left edge
        plans[i][f]=[round(c,4) for c in q[:8]]+[round(o,3),round(near,3)]
    
have=[f for f in range(N) if os.path.exists(D+f'{SRC}/{f:03d}.png')]; seen=set(); packs=[]
for step in (16,8,4,2,1): p=sorted({f for f in range(0,N,step)}|({N-1} if step==16 else set())); p=[f for f in p if f not in seen and f in have]; seen|=set(p); packs.append(p)
def enc(f):
    c=D+f'{SRC}/{f:03d}-{Q}.avif'; s=D+f'{SRC}/{f:03d}.png'
    if not os.path.exists(c) or os.path.getmtime(c)<os.path.getmtime(s): Image.open(s).convert('RGB').save(c,quality=Q,speed=6,subsampling='4:2:0')
    return open(c,'rb').read()
out=[]; H8=hashlib.sha256()
with ThreadPoolExecutor(4) as ex:
    for n,p in enumerate([p for p in packs if p]):
        b=list(ex.map(enc,p)); [H8.update(x) for x in b]; open(R+f'public/film/{name}-{n}.bin','wb').write(b''.join(b)); out.append([p,[len(x) for x in b]])
tv=18/(46 if WIDE else 40); json.dump(dict(id=H8.hexdigest()[:10],frames=N,view=[round(tv,5),round(tv*(16/9 if WIDE else 720/1560),5)],stops=[[k,*H[KEY[k]],s] for k,s in STOPS],packs=out,plans=plans),open(R+f'src/film/{name}.json','w'),separators=(',',':'))
print(name,len(have),'of',N,'frames;',' + '.join(f'{sum(o[1])/1e6:.2f}' for o in out),'MB =',round(sum(sum(o[1]) for o in out)/1e6,2),'; data',os.path.getsize(R+f'src/film/{name}.json')//1024,'KB')
