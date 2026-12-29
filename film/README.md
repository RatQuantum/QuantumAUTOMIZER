# The film workshop

Everything that draws the lake. You need this only to change the glass words, the gate or the light. The website itself does not use this folder.

You need Python with `bpy` (Blender), `numpy` and `Pillow` (with AVIF). A normal computer needs about two hours for everything.

```
python film.py wide=0 pc=100 spp=14 th=.05                                                    # phone film, 268 pictures
python film.py wide=1 pc=100 spp=14 th=.05                                                    # computer film, 222 pictures
python film.py wide=0 pc=150 spp=72 th=.02 bp=28 only=0,68,100,130,160,211,262 mask=1 to=still-    # sharp pictures for phones
python film.py wide=1 pc=150 spp=72 th=.02 bp=28 only=0,66,110,168,217 mask=1 to=still-            # sharp pictures for computers
python film.py wide=0 pc=150 spp=72 th=.02 bp=28 only=100 bare=1 to=bare-                      # the evening without panels
python film.py wide=1 pc=150 spp=72 th=.02 bp=28 only=110 bare=1 to=bare-
python film.py wide=0 pc=150 spp=72 th=.02 bp=28 only=262 mask=1 quiet=1 to=quiet-             # the last stop, no fireflies behind small words
python film.py wide=1 pc=150 spp=72 th=.02 bp=28 only=217 mask=1 quiet=1 to=quiet-
python film.py wide=1 pc=150 spp=48 th=.025 bp=28 strips=1 to=str-                              # one day in eight strips
python pack.py tall && python pack.py wide && python stills.py tall && python stills.py wide && python how.py   # puts it all into the website
```

- The glass words: search `film.py` for `MADE CLEAR` and `DAY AND NIGHT`.
- Try one picture first: `python film.py wide=0 pc=50 spp=20 only=0 to=try-` writes `out/try-tall/000.png`.
- Finished pictures are kept in `out`, so a drawing that was stopped goes on where it was.
- The evening without panels is copied by hand: `out/bare-tall/100.png` becomes `out/still-tall/evening.png`, and `out/bare-wide/110.png` becomes `out/still-wide/evening.png`.
- `words.json` holds where the small words of the last stop stand on the page. `quiet=1` keeps the fireflies away from them.
- `how.py` also needs the original photograph as `photo.jpg` to make the comparison on the page "How we made this website".

The scripts here use Blender's Python tools and are shared under the GNU General Public License, version 3 or later. The pictures they draw belong to you. `title.ttf` is cut from Unbounded (Open Font License). The mountain and the blossoms are cut out of two photographs from Unsplash.
