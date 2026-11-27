"""KB-20: a real 3D camera move on one still with DepthFlow (D:\\Tools\\depthflow). Run with that venv:
  D:\\Tools\\depthflow\\.venv\\Scripts\\python.exe tools/toonz/depth_cam.py STILL.png OUT.mp4 MOVE SECONDS [--w 1080 --h 1920 --depth D.png]
MOVE: push | pull | orbitl | orbitr | crane | sink | drift | dollyzoom. Every move eases in and out once over the shot
(no loops), and stays inside the image (zoom slightly > 1) so no edge stretches show."""
import argparse, math
from attrs import define
from depthflow.scene import DepthScene

ap = argparse.ArgumentParser(); ap.add_argument("still"); ap.add_argument("out"); ap.add_argument("move"); ap.add_argument("secs", type=float)
ap.add_argument("--w", type=int, default=1080); ap.add_argument("--h", type=int, default=1920); ap.add_argument("--depth"); ap.add_argument("--amp", type=float, default=1.0)
a = ap.parse_args()
ease = lambda t: 0.5 - 0.5 * math.cos(math.pi * min(max(t, 0.0), 1.0))

@define
class Cam(DepthScene):
    move: str = "push"; amp: float = 1.0
    def update(self):
        t = ease(self.time / self.runtime); A = self.amp; s = self.state
        s.height = 0.22 * A; s.steady = 0.3; s.isometric = 0.55; s.zoom = 0.94
        if self.move == "push":    s.dolly = 0.0; s.zoom = 0.97 - 0.10 * t * A; s.offset = (0.0, 0.08 * t * A)
        elif self.move == "pull":  s.zoom = 0.87 + 0.10 * t * A; s.offset = (0.0, 0.08 * (1 - t) * A)
        elif self.move == "orbitl": s.offset = (0.45 * A * (1 - 2 * t), 0.05); s.focus = 0.35
        elif self.move == "orbitr": s.offset = (-0.45 * A * (1 - 2 * t), 0.05); s.focus = 0.35
        elif self.move == "crane": s.offset = (0.0, -0.45 * A * (1 - 2 * t)); s.zoom = 0.95 - 0.04 * t
        elif self.move == "sink":  s.offset = (0.0, 0.45 * A * (1 - 2 * t)); s.zoom = 0.95 - 0.04 * t
        elif self.move == "drift": s.offset = (0.30 * A * math.sin(math.pi * (t - 0.5)), 0.12 * A * math.sin(2 * math.pi * t)); s.zoom = 0.95 - 0.05 * t
        elif self.move == "dollyzoom": s.focus = 0.4; s.isometric = 0.25 + 0.6 * t * A; s.zoom = 0.96

scene = Cam(backend="headless"); scene.move = a.move; scene.amp = a.amp
scene.ffmpeg.h264(preset="slow", crf=14) if "crf" in scene.ffmpeg.h264.__code__.co_varnames else scene.ffmpeg.h264(preset="slow")
scene.input(image=a.still, depth=a.depth)
scene.main(output=a.out, time=a.secs, width=a.w, height=a.h, fps=30, ssaa=1.5)
