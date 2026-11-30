"""Patch a day's world.ts to use atmos.ts (3D toon clouds in the sky shader + particle layers from atmoscfg.ts).
    python studio/scripts/add_atmos.py 107      (idempotent; copies atmos.ts + an atmoscfg.ts starter from studio/templates/atmos)"""
import os, shutil, sys
n = sys.argv[1]
D = os.path.join(os.path.dirname(__file__), "..", "src", "videos", f"day{n}")
if not os.path.exists(os.path.join(D, "atmos.ts")):
    shutil.copy(os.path.join(D, "..", "..", "..", "templates", "atmos", "atmos.ts"), os.path.join(D, "atmos.ts"))
    shutil.copy(os.path.join(D, "..", "..", "..", "templates", "atmos", "atmoscfg.ts"), os.path.join(D, "atmoscfg.ts"))
p = os.path.join(D, "world.ts"); s = open(p, encoding="utf-8").read()
if "atmos" in s: sys.exit(f"day{n}: already patched")
def sub(a, b):
    global s
    assert a in s, a[:90]; s = s.replace(a, b, 1)
sub('import { NOINK } from "./ink";', 'import { NOINK } from "./ink";\nimport { Atmos, cloudUniforms, cloudGLSL } from "./atmos";\nimport { LAYERS, atmosFor } from "./atmoscfg";')
sub("c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },",
    "c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() }, ...cloudUniforms() },")
sub("fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;", "fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;\n        ${cloudGLSL}")
sub("          gl_FragColor = vec4(c, 1.0); }`,", "          vec4 cl = clouds(normalize(vP)); c = mix(c, cl.rgb, cl.a);\n          gl_FragColor = vec4(c, 1.0); }`,")
sub("  private parts: Parts;", "  private parts: Parts;\n  private atmos!: Atmos;")
sub("    this.parts = buildHome(R, kit, sightLines());", "    this.parts = buildHome(R, kit, sightLines());\n    this.atmos = new Atmos(R, LAYERS);")
sub("""    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;""",
"""    // 3D toon clouds in the sky shader (atmos.ts) replace the flat cloud cards
    { const a = atmosFor(id, f); su.uTime.value = t; su.uSun.value.copy(sunDir); su.uCloud.value = a.cloud;
      untone(K.cloud.lit, su.uCLit.value); untone(K.cloud.mid, su.uCMid.value); untone(K.cloud.shade, su.uCShade.value);
      // particles: the wrap box sits ahead of the lens (its centre ~40 % of the span along the view), tinted by the light
      const fwdA = V(0, 0, 0); cam.getWorldDirection(fwdA);
      const tint = new THREE.Color(L.charTint[0], L.charTint[1], L.charTint[2]).multiplyScalar(night ? 0.9 : 1.0);
      this.atmos.update(a.on, t, cam.position.clone().addScaledVector(fwdA, a.ahead), sunDir, tint); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial; m.visible = false;""")
open(p, "w", encoding="utf-8").write(s)
print(f"day{n}: world.ts patched")
