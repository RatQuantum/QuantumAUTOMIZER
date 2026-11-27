"""Write an OpenToonz scene (.tnz) from a shot list and render it with tcomposer (KB-19).
OpenToonz lives on D: (D:\\Tools\\opentoonz\\app). Each shot is a stack of PNG layers (sky -> far -> mid -> Krishna -> near), each on its own
pegbar so the camera push reads as multiplane parallax; layers can sway in the wind (expression keyframes) and get OpenToonz glow or blur FX.

  python tools/toonz/tnz_build.py shots.json OUT_DIR      (writes OUT_DIR/<name>.tnz and renders OUT_DIR/frames/<name>.####.png)

shots.json = {"name": "day101", "fps": 30, "frames": 90, "project": "D:/QuantumReels/opentoonz/day101",
  "layers": [{"png": "abs/path.png", "push": [1.0, 1.12], "x": [0, -0.3], "y": [0, 0], "sway": [amp_inch, period_frames],
              "glow": {"value": 12, "brightness": 140}, "blur": 6, "bob": [amp, period]}]}
Units: inches on a 9x16 inch camera at 120 dpi (1080x1920). Layers are drawn at 120 dpi, so a 1080x1920 PNG fills the frame;
make far layers bigger than the frame when they pan."""
import json, os, shutil, subprocess, sys
TC = r"D:\Tools\opentoonz\app\tcomposer.exe"; DPI = 120

def dparam(tag, vals, frames, kind="E", expr=None, default=None):
    """vals = [start, end] eased across the shot; expr = OpenToonz expression string (wins)."""
    if expr is not None:
        return f"<{tag}><default>{default or 0}</default><keyframes><Ex>0 \"{expr}\" default</Ex><Ex>{frames - 1} \"{expr}\" default</Ex></keyframes></{tag}>"
    a, b = vals
    if a == b: return f"<{tag}><default>{a}</default></{tag}>"
    return (f"<{tag}><default>{a}</default><keyframes><{kind}>0 {a} 0</{kind}>"
            f"<{kind}><prev>{b} 0</prev>{frames - 1} {b} 0</{kind}></keyframes></{tag}>")

def fxbody(name, num):
    return f"<numberId>{num}</numberId><name>{name}</name><fxId>\"\"</fxId><opened>0</opened>"

def build(spec, out):
    F = spec["frames"]; L = spec["layers"]; name = spec["name"]; nid = 300
    levels, cols, pegs, internal, terminal = [], [], [], [], []
    for i, ly in enumerate(L):
        lid = i + 1; cid = 50 + i; nid += 1   # ids share one space: levels 1.., columns 50.., column fx 150.., other fx 300..
        if ly.get("seq"):   # an animated level: numbered frames <stem>.0001.png.. given as "<stem>..png", one drawing per frame
            p = ly["seq"]; inc = 1
        else:   # OpenToonz renders nothing from an un-numbered single image: copy it to <stem>.0001.png and point at "<stem>..png"
            stem = os.path.splitext(ly["png"])[0]; shutil.copyfile(ly["png"], stem + ".0001.png"); p = stem + "..png"; inc = 0
        p = p.replace("/", "\\").replace("\\", "\\\\")
        levels.append(f"<level id='{lid}'>L{i} <info dpix=\"{DPI}\" dpiy=\"{DPI}\" premultiply=\"1\"/><path>\"{p}\"</path></level>")
        cols.append(f"<levelColumn id='{cid}'><status>0</status><cells><cell>0 {F} <level id='{lid}'/>0001 {inc}</cell></cells>"
                    f"<fx><Toonz_columnFx id='{cid + 100}'><params></params><ports></ports>{fxbody('L%d' % i, i)}</Toonz_columnFx></fx></levelColumn>")
        ch = ""
        push = ly.get("push", [1, 1]); ch += dparam("sc", push, F)
        if ly.get("sway"):
            amp, per = ly["sway"]; x0 = ly.get("x", [0, 0])
            ch += dparam("x", None, F, expr=f"{x0[0]}+({x0[1]}-{x0[0]})*frame/{F - 1}+{amp}*sin(frame*360/{per})")
            ch += dparam("rot", None, F, expr=f"{amp * 1.5}*sin(frame*360/{per}+40)")
        else:
            ch += dparam("x", ly.get("x", [0, 0]), F)
        if ly.get("bob"):
            amp, per = ly["bob"]; y0 = ly.get("y", [0, 0])
            ch += dparam("y", None, F, expr=f"{y0[0]}+({y0[1]}-{y0[0]})*frame/{F - 1}+{amp}*sin(frame*360/{per})")
        else:
            ch += dparam("y", ly.get("y", [0, 0]), F)
        pegs.append(f"<pegbar id=\"Col{i + 1}\"><parent handle=\"B\" id=\"Table\" parentHandle=\"B\"></parent><isOpened>0</isOpened>"
                    f"<center>0 0 0 0</center><status>0</status>{ch}<nodePos>1.234e+09 5.678e+09</nodePos></pegbar>")
        src = f"<Toonz_columnFx id='{cid + 100}'/>"
        if ly.get("blur"):
            nid += 1; internal.append(f"<fxnode><STD_blurFx id='{nid}'><params><value><default>{ly['blur']}</default></value></params>"
                                      f"<ports><Source>{src}</Source></ports>{fxbody('Blur%d' % i, nid)}</STD_blurFx></fxnode>"); src = f"<STD_blurFx id='{nid}'/>"
        if ly.get("glow"):
            g = ly["glow"]; nid += 1
            internal.append(f"<fxnode><STD_glowFx id='{nid}'><params><value><default>{g.get('value', 10)}</default></value>"
                            f"<brightness><default>{g.get('brightness', 100)}</default></brightness><fade><default>{g.get('fade', 0)}</default></fade></params>"
                            f"<ports><Light>{src}</Light><Source>{src}</Source></ports>{fxbody('Glow%d' % i, nid)}</STD_glowFx></fxnode>")
            src = f"<STD_glowFx id='{nid}'/>"
        terminal.append(f"<fxnode>{src}</fxnode>")
    cam = "<cameraSize>9 16</cameraSize><cameraRes>1080 1920</cameraRes><cameraXPrevalence>0</cameraXPrevalence><interestRect>0 0 -1 -1</interestRect>"
    tnz = f"""<tnz framecount="{F}" version="71.1"><generator>"OpenToonz 1.8"</generator><properties>
<cameras><camera>{cam}</camera></cameras>
<outputs><output name="main"><range>0 {F - 1}</range><step>1</step><shrink>1</shrink><applyShrinkToViewer>0</applyShrinkToViewer><fps>{spec.get('fps', 30)}</fps>
<path>"+outputs\\\\.png"</path><bpp>32</bpp><multimedia>0</multimedia><threadsIndex>2</threadsIndex><maxTileSizeIndex>0</maxTileSizeIndex><subcameraPrev>0</subcameraPrev>
<stereoscopic>0 0.05</stereoscopic><resquality>0</resquality><fieldprevalence>0</fieldprevalence><gamma>1</gamma><timestretch>25 25</timestretch></output></outputs>
<bgColor>11 7 16 255</bgColor></properties>
<levelSet><levels>{''.join(levels)}</levels><folder name="Cast" type="default"><levels>{''.join(f"<level id='{i + 1}'/>" for i in range(len(L)))}</levels></folder><folder name="Audio"></folder></levelSet>
<xsheet><columns>{''.join(cols)}</columns><pegbars>
<pegbar activeboth="yes" id="Camera1"><parent handle="B" id="None" parentHandle="B"></parent><isOpened>0</isOpened><center>0 0 0 0</center><status>0</status>
{spec.get('camera_ch', '')}<nodePos>1.234e+09 5.678e+09</nodePos><camera>{cam}</camera></pegbar>
<pegbar id="Table"><parent handle="B" id="None" parentHandle="B"></parent><isOpened>0</isOpened><center>0 0 0 0</center><status>0</status><nodePos>1.234e+09 5.678e+09</nodePos></pegbar>
{''.join(pegs)}</pegbars>
<fxnodes>{('<internal>' + ''.join(internal) + '</internal>') if internal else ''}<terminal>{''.join(terminal)}</terminal>
<xsheet><Toonz_xsheetFx id='90'><params></params><ports></ports>{fxbody('Xsheet', 0)}</Toonz_xsheetFx></xsheet>
<output><Toonz_outputFx id='91'><params></params><ports><source><Toonz_xsheetFx id='90'/></source></ports>{fxbody('Output', 0)}</Toonz_outputFx></output>
<grid_dimension>1</grid_dimension></fxnodes></xsheet></tnz>"""
    scenes = os.path.join(spec["project"], "scenes"); os.makedirs(scenes, exist_ok=True)
    tp = os.path.join(scenes, f"{name}.tnz"); open(tp, "w", encoding="utf-8").write(tnz)
    fr = os.path.join(out, "frames"); os.makedirs(fr, exist_ok=True)
    r = subprocess.run([TC, tp, "-o", os.path.join(fr, f"{name}..png"), "-range", "1", str(F)], capture_output=True, text=True)
    print(r.stdout[-400:], r.stderr[-400:]); return tp

if __name__ == "__main__":
    build(json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2])
