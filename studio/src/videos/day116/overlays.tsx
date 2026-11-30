// Day 106 on-screen type. KB-11 / KB-27 (our own data): ONE big word at a time, hard swaps on each word with a pop,
// heavy black outline, key words in red; centred low (~66 % of the height, clear of the Reels UI). The CTA card from
// "Follow" on (KB-30 serial): FOLLOW FOR / PART 2 in a gold pill, held to the last frame (the loop cuts back to the hook).
import React from "react";
import { AbsoluteFill } from "remotion";
import WORDS from "../../../stories/day116/words.json";
import { FPS, END_CARD, CTA_WORD, CTA_LABEL, KEY_WORDS } from "./story";

type Word = { w: string; s: number; e: number; beat: number };
const words = WORDS as Word[];
const RED = "#ff3b30", GOLD = "#ffd23a";
const KEY = KEY_WORDS;
const clean = (w: string) => w.replace(/["“”‘’]/g, "").replace(/[.,:;]$/, "");
const bare = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");
const isKey = (w: string) => KEY.includes(bare(w));

const CAPS = words.map((w, i) => ({ w: w.w, s: w.s, e: i + 1 < words.length ? Math.min(words[i + 1].s, w.e + 0.3) : w.e + 0.3 }));
const FONT = "'Arial Black', 'Segoe UI Black', Impact, sans-serif";

const Caption: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const c = CAPS.find((x) => t >= x.s - 0.03 && t < x.e);
  if (!c || f >= END_CARD) return null;
  const a = f - Math.round(c.s * FPS), pop = a < 5 ? 0.78 + 0.22 * Math.sin((a / 5) * (Math.PI / 2)) + 0.1 * Math.sin((a / 5) * Math.PI) : 1;
  const txt = clean(c.w).toUpperCase(), key = isKey(c.w);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 1180 }}>
      <div style={{ transform: `scale(${pop}) rotate(${key ? (a % 2 ? -2 : 2) * (a < 6 ? 1 : 0) : 0}deg)`, fontFamily: FONT, fontWeight: 900, fontSize: txt.length > 8 ? 128 : 156, lineHeight: 1.1,
        color: key ? RED : "#ffffff", WebkitTextStroke: "18px #0e0810", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.6)", letterSpacing: 2 }}>{txt}</div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  if (f < END_CARD) return null;
  const a = f - END_CARD, pop = a < 8 ? 0.6 + 0.4 * Math.sin((a / 8) * (Math.PI / 2)) + 0.12 * Math.sin((a / 8) * Math.PI) : 1 + 0.02 * Math.sin(a * 0.4);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 1080 }}>
      <div style={{ transform: `scale(${pop})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: FONT, fontSize: 96, color: "#ffffff", WebkitTextStroke: "14px #0e0810", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.6)" }}>{CTA_LABEL}</div>
        <div style={{ fontFamily: FONT, fontSize: 150, color: "#2a1200", background: GOLD, padding: "6px 56px", borderRadius: 40, border: "10px solid #0e0810", boxShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>{CTA_WORD}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Overlays: React.FC<{ f: number }> = ({ f }) => (<><Caption f={f} /><Cta f={f} /></>);
