import bpy, sys, numpy as np; from PIL import Image, ImageFilter
def load(p): i=bpy.data.images.load(p); w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1,:,:3].astype(float)
def blur(a,s):
    p=int(s*3)+1; q=np.pad(a,((p,p),(p,p),(0,0)),'edge'); h,w=q.shape[:2]; k=np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(h)[:,None]**2+np.fft.rfftfreq(w)[None]**2))[...,None]; return np.fft.irfft2(np.fft.rfft2(q,axes=(0,1))*k,s=(h,w),axes=(0,1))[p:h-p,p:w-p]
def soft(a,s):
    k=max(1,int(s//4)); h,w=a.shape[:2]; H,W=h//k*k,w//k*k; q=np.pad(a,((0,(-h)%k),(0,(-w)%k),(0,0)),'edge'); q=q.reshape(q.shape[0]//k,k,q.shape[1]//k,k,3).mean((1,3)); q=blur(q,s/k).astype('f4'); return np.dstack([np.asarray(Image.fromarray(q[...,i]).resize((q.shape[1]*k,q.shape[0]*k),Image.BICUBIC)) for i in range(3)])[:h,:w] if k>1 else blur(a,s)
def grade(p,out,glow=.16,warm=0.,sat=1.08,ex=1.,grain=.005):
    a=load(p)*ex; h=a.shape[0]; b=np.clip(a-.86,0,14); a=a+glow*(soft(b,h*.006)+.8*soft(b,h*.02)+.7*soft(b,h*.06)+.5*soft(b,h*.13)); t=.72; a=np.where(a>t,t+(1-t)*(1-np.exp(-(a-t)/(1-t))),a)
    l=(a@[.2126,.7152,.0722])[...,None]; a=np.clip(l+(a-l)*sat,0,1); s=np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-6)**(1/2.4)-.055); s=s+(.045*np.sin((s-.5)*np.pi)*(s*(1-s))*4)*.9
    rng=np.random.default_rng(1); s=s+rng.normal(0,grain+1e-9,s.shape[:2])[...,None]; Image.fromarray((np.clip(s,0,1)*255).astype('uint8')).save(out,quality=95)
if __name__=='__main__': [grade(n+'.exr',n+'.jpg') for n in sys.argv[1:]]
