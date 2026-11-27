# Day 91: "Why do we float a diya on the river?" (Blender hero shot)

Story approved by the owner (Nov 23). Plan: 0-3 s Blender crane-down from a wide flotilla to one hero diya (moving from frame 1),
3-5 s hook over the close-up, 5-14 s story plus a "but/wait" twist in HyperFrames, payoff, then "Comment DIYA".

## Files (outside the repo, never commit renders)
- `D:\QuantumReels\blender\day91.blend`: current scene. `day91_v1_backup.blend` is the earlier blockout.
- `D:\QuantumReels\blender\still_f01.png`, `still_f72.png`: approved-look stills, 1080x1920, 64 samples.
- `D:\QuantumReels\blender\day91_seq\f_0001.png` to `f_0072.png`: the 3 s sequence (24 fps, EEVEE, 48 samples).

## Scene
- 85 diyas: lathed clay bowl with a pinched spout (`DiyaBowl` mesh), ghee disc, wick and a teardrop `FlameDrop` at the spout.
  Flame scale and light energy flicker through simple-expression drivers (`sin(frame...)`), so they work in `-b` renders.
- 26 marigold heads, a far bank with ghat steps, buildings, a ribbed shikhara with kalasha and flag, and lit windows.
- Water: dark Principled, IOR 1.33, 4D-noise bump animated by `frame`; EEVEE ray tracing at full resolution for reflections.
- World: horizon-band gradient plus sparse stars. Haze is a volume box (`Haze`) over the river, not a world volume.
- Compositor: node group `Day91Comp` (Render Layers to Glare "Bloom" to Group Output), set as `scene.compositing_node_group`.
- Camera `Cam` tracks empty `Target` (0.35, -0.25, 0.35), DOF f/2.8 on the target.

## Lessons from this build (Blender 5.3)
- A world volume in EEVEE absorbs the whole sky background: the sky rendered black. Use a mesh volume box for haze.
- The ghee disc sat on the bowl's inner wall and z-fought into orange speckle (same trap as KB-17). Keep coplanar surfaces apart.
- The compositor is `scene.compositing_node_group` (a `CompositorNodeTree` with a Group Output), not `scene.node_tree`;
  Glare settings are node inputs (`inputs['Type'] = 'Bloom'`).
- After changing lamp shapes, re-check spacing: the spout made 20 pairs of lamps intersect.

## In the reel (done Nov 23)
- `assets/video/hero.mp4` (0-3 s) + `assets/img/hold_f72.jpg` (held with a push to "Stay"), and `hero_rev.mp4` from
  "But why a lamp?" + `hold_f01.jpg` (held with a push to the end). Both are git-ignored; rebuild them from `day91_seq` with ffmpeg.
- The story scenes are 2D toon on the palace set (KB-18: the 3D chibi reels lost views).
- After any new voice take: `tools/finish.py` (retimes these clips from the word timings, rebuilds the bed, renders, scores).
