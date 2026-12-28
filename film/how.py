# pictures for the page "How we made this website": the day in eight strips, and our picture next to the photograph
import os; from PIL import Image, ImageDraw
D=os.path.dirname(os.path.abspath(__file__))+'/'; V=D+'../public/view/'
def put(im,n): im.save(V+n+'.avif',quality=62,speed=4); im.save(V+n+'.webp',quality=80,method=6); print(n,im.size,os.path.getsize(V+n+'.avif')//1024,'KB')
def cut(im,cx,summit,shore,share=.247,at=.60,size=(720,1080)):   # the mountain at the same place and size in both
    h=(shore-summit)/share; w=h*size[0]/size[1]; t=shore-at*h; return im.crop((round(cx-w/2),round(t),round(cx+w/2),round(t+h))).resize(size,Image.LANCZOS)
if os.path.exists(D+'photo.jpg'): put(cut(Image.open(D+'photo.jpg').convert('RGB'),1240,1745,2262),'how-photo')   # the original from Unsplash, 2400 wide
if os.path.exists(D+'out/still-tall/068.png'): put(cut(Image.open(D+'out/still-tall/068.png').convert('RGB'),540,982,1378),'how-ours')
if os.path.exists(D+'out/str-wide/7.png'):
    ims=[Image.open(D+f'out/str-wide/{i}.png').convert('RGB') for i in range(8)]; W,H=ims[0].size; day=Image.new('RGB',(W,H)); line=Image.new('RGBA',(W,H),(0,0,0,0)); p=ImageDraw.Draw(line)
    for i,im in enumerate(ims): a,b=round(W*i/8),round(W*(i+1)/8); day.paste(im.crop((a,0,b,H)),(a,0)); i and p.rectangle((a-1,0,a,H),fill=(255,255,255,150))
    put(Image.alpha_composite(day.convert('RGBA'),line).convert('RGB').resize((1920,1080),Image.LANCZOS),'how-day')
