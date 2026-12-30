# Paints two lines of the Gita as long golden strips that are later bent into rings. usage: verse.py <Tiro Devanagari Sanskrit .woff2> <this folder>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, features
from fontTools.ttLib import TTFont
F, out = sys.argv[1], sys.argv[2]; assert features.check('raqm')
f = TTFont(F); f.flavor = None; f.save(out+'/deva.ttf')
V = {'v11': 'अशोच्यानन्वशोचस्त्वं प्रज्ञावादांश्च भाषसे । गतासूनगतासूंश्च नानुशोचन्ति पण्डिताः ॥', 'v47': 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥'}
for k, t in V.items():
    H = 300; size = 190; ft = ImageFont.truetype(out+'/deva.ttf', size, layout_engine=ImageFont.Layout.RAQM); W = int(ImageDraw.Draw(Image.new('L', (8, 8))).textlength(t+'  ', font=ft, language='sa'))+40; im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    while True:
        ft = ImageFont.truetype(out+'/deva.ttf', size, layout_engine=ImageFont.Layout.RAQM); w = d.textlength(t+'   ', font=ft, language='sa')
        if w <= W: break
        size -= 2
    x = (W-w)/2; d.text((x+20, H*.70), t, font=ft, fill=255, anchor='ls', language='sa'); d.rectangle([0, 6, W, 12], fill=255); d.rectangle([0, H-13, W, H-7], fill=255)
    g = Image.new('RGBA', (W, H), (255, 190, 72, 0)); g.putalpha(im); g.save(out+f'/{k}.png'); print(k, 'letters', size, 'px, share of ring', round(w/W, 2)); im.crop((0, 0, W, H)).resize((2048, 75)).save(out+f'/{k}_view.png')
