# the picture that shows when someone shares the link
import os; from PIL import Image
im=Image.open(os.path.dirname(os.path.abspath(__file__))+'/out/still-wide/000.png').convert('RGB'); w,h=im.size; k=int(w*630/1200); y=int((h-k)*.35)
im.crop((0,y,w,y+k)).resize((1200,630),Image.LANCZOS).save(os.path.dirname(os.path.abspath(__file__))+'/../public/share.jpg',quality=86,optimize=True,progressive=True); print('share.jpg',os.path.getsize(os.path.dirname(os.path.abspath(__file__))+'/../public/share.jpg')//1024,'KB')
