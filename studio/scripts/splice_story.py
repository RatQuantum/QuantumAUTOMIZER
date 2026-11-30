"""Rebuild a day's story.ts from its template copy: keep the word helpers and camera helpers, swap in this day's
events/shots/marks block and camera block, and set the header lines. Used for Days 111+.

    python studio/scripts/splice_story.py 111 <mid.ts> <cams.ts> "<title>" "<layout imports>" CTA "kw1,kw2,..." "KICK1,KICK2" "zoomexpr" "QUOTED map or {}"
"""
import re, sys
n, mid_p, cams_p, title, imports, cta, keys, kicks, zoom, quoted = sys.argv[1:11]
p = f"src/videos/day{n}/story.ts"; s = open(p, encoding="utf-8").read()
head = s[:s.index("// ---------------- story events (frames) ----------------")]
helpers = s[s.index("// ---------------- camera ----------------"):]
helpers = helpers[:re.search(r"\nconst [A-Z]{1,3}(: V3 = \[| = AT\.)|\nconst CAMS: Record", helpers).start() + 1]
tail = s[s.index("const KICKS: number[]"):]
head = re.sub(r"^// Timeline of Day \d+ .*?\nimport type", f"// Timeline of Day {n} \"{title}\" (English). Shots are anchored to WORDS of the narration\n// (stories/day{n}/words.json). Formula: paradox hook as fact -> setting -> stakes -> \"Wait.\" turn -> the miracle ->\n// \"You see,\" the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.\nimport type", head, flags=re.S)
head = re.sub(r'import WORDS from "\.\./\.\./\.\./stories/day\d+/words\.json";', f'import WORDS from "../../../stories/day{n}/words.json";', head)
head = re.sub(r'import \{ V3, SetName, at, O[^}]*\} from "\./layout";', f'import {{ V3, SetName, at, O, {imports} }} from "./layout";', head)
head = re.sub(r'(/\*\*[^\n]*\*/\n)?export const QUOTED: Record<number, number> = \{.*?\};', lambda m: f"export const QUOTED: Record<number, number> = {quoted};", head, flags=re.S)
head = re.sub(r'export const CTA_WORD = "[^"]*";', f'export const CTA_WORD = "{cta}";', head)
head = re.sub(r'export const KEY_WORDS = \[.*?\];', "export const KEY_WORDS = [" + ", ".join(f'"{k}"' for k in keys.split(",")) + "];", head)
tail = re.sub(r'const KICKS: number\[\] = \[.*?\];', f"const KICKS: number[] = [{kicks}];", tail)
tail = re.sub(r'return Math\.max\(f < 14 \? 0\.07 \* \(1 - f / 14\) : 0, .*?\);', f"return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, {zoom});", tail)
tail = re.sub(r'\nvoid O;.*', "\nvoid O;", tail)
open(p, "w", encoding="utf-8").write(head + open(mid_p, encoding="utf-8").read() + helpers + open(cams_p, encoding="utf-8").read() + tail)
print("spliced", p)
