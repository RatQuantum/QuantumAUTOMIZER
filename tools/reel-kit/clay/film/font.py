# Mona Sans, wide and bold, as a plain font file for the captions. usage: font.py <Mona Sans variable .woff2> <this folder>/mona.ttf
import sys; from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
f = TTFont(sys.argv[1]); f = instancer.instantiateVariableFont(f, dict(wght=780, wdth=112, **({'slnt': 0} if 'slnt' in [a.axisTag for a in f['fvar'].axes] else {}))); f.flavor = None; f.save(sys.argv[2]); print('ok', f['maxp'].numGlyphs)
