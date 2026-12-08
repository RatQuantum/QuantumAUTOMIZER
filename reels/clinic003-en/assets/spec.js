// clinic003: "6 signs your vitamin B12 is low" (KB-39 signs engine; family-safe topic list in KB-39)
import { man, ROOM, bed, sofa, sofaArm, tag, P, C } from './signs.js';
const g = (i, s) => `<g data-i="${i}">${s}</g>`;
const stairs = (x, y) => [0, 1, 2, 3].map((i) => `<rect x="${x + i * 110}" y="${y - i * 90}" width="${440 - i * 110}" height="90" fill="#6a4a5e"/>`).join('');
const cloud = (x, y) => `<g data-fx="bob"><circle cx="${x - 70}" cy="${y}" r="70" fill="#5a5a6e"/><circle cx="${x + 10}" cy="${y - 40}" r="90" fill="#5a5a6e"/><circle cx="${x + 90}" cy="${y}" r="70" fill="#5a5a6e"/><rect x="${x - 140}" y="${y}" width="300" height="70" rx="35" fill="#5a5a6e"/></g>`;
const pill = (x, y) => `<g transform="rotate(-30 ${x} ${y})"><rect x="${x - 110}" y="${y - 45}" width="220" height="90" rx="45" fill="#f4ecdc"/><rect x="${x}" y="${y - 45}" width="110" height="90" rx="45" fill="${C.gold}"/></g>`;
const syringe = (x, y) => `<g transform="rotate(30 ${x} ${y})"><rect x="${x - 150}" y="${y - 40}" width="260" height="80" rx="14" fill="#f4ecdc"/><rect x="${x + 110}" y="${y - 10}" width="110" height="20" fill="#c9c2b4"/><rect x="${x - 200}" y="${y - 55}" width="50" height="110" rx="10" fill="${C.gold}"/></g>`;
const tongue = (x, y) => `<g><ellipse cx="${x}" cy="${y}" rx="230" ry="150" fill="#3a1424"/><path d="M${x - 150} ${y - 40}q150 -60 300 0v90q-150 120 -300 0z" fill="#e0505e"/>`
  + `<path d="M${x} ${y - 50}v120" stroke="#b83446" stroke-width="8" stroke-linecap="round"/></g>`;
const ulcer = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#fbf7f0" stroke="#ff8a8a" stroke-width="6"/>`;
const keys = (x, y) => `<g data-fx="bob"><circle cx="${x}" cy="${y}" r="44" fill="none" stroke="${C.gold}" stroke-width="16"/><rect x="${x + 36}" y="${y - 10}" width="150" height="20" fill="${C.gold}"/><rect x="${x + 150}" y="${y + 6}" width="18" height="36" fill="${C.gold}"/></g>`;
const heart = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g data-fx="bob"><path d="M0 60C-160 -40 -110 -170 0 -100C110 -170 160 -40 0 60z" fill="${C.red}"/></g></g>`;
const food = (x, y, t, fill) => `<g><circle cx="${x}" cy="${y}" r="80" fill="${fill}"/><text x="${x}" y="${y + 130}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="34" fill="#fff">${t}</text></g>`;
export const SPEC = {
  signs: 6,
  key: ['tingling', 'tired', 'forgetting', 'low', 'nerves', 'blood', 'six', 'tiredness', 'oxygen', 'pins', 'needles', 'pale', 'yellow', 'tongue', 'ulcers', 'fog', 'names', 'keys', 'breathlessness', 'racing', 'vegetarians', 'fifty', 'three', 'test', 'doctor'],
  beats: [
    { at: 0, items: [{ at: 'tired' }, { at: 'forgetting' }, { at: 'low' }],
      svg: ROOM.bedroom + bed(600) + man({ x: 380, mood: 'worried', pose: 'tired' }) + g(0, P.feet(760, 1560)) + g(1, keys(760, 560))
        + g(2, tag('B12 LOW?', 540, 700, { fs: 58, bg: C.red })) },
    { at: 'keeps', items: [{ at: 'nerves' }, { at: 'blood' }, { at: 'six' }], track: true, label: '',
      svg: ROOM.alert + P.siren(200, 760) + P.siren(880, 760) + g(0, P.nerve(340, 1000)) + g(1, P.cell(740, 620))
        + man({ y: 1300, mood: 'shock' }) + g(2, tag('6 WARNING SIGNS', 540, 1180, { fs: 50 })) },
    { at: 'first', sign: 1, label: 'TIREDNESS', items: [{ at: 'oxygen' }],
      svg: ROOM.bedroom + bed(600) + man({ x: 400, pose: 'tired', mood: 'worried' }) + g(0, P.battery(760, 560, 'LOW O₂')) },
    { at: 'second', sign: 2, label: 'PINS & NEEDLES', items: [{ at: 'hands' }, { at: 'nerves' }],
      svg: ROOM.close('#5e3352', '#2a1824') + P.feet(540, 1300) + P.spark(420, 1180) + P.spark(680, 1230)
        + g(0, P.hand(500, 620) + P.spark(640, 560)) + g(1, tag('NERVES', 540, 880, { fs: 44 })) },
    { at: 'third', sign: 3, label: 'PALE SKIN', items: [{ at: 'yellow' }],
      svg: ROOM.hall + man({ x: 540, mood: 'worried', pose: 'rub' }) + g(0, tag('PALE', 250, 640, { fs: 56, bg: '#e8d27a', fg: '#2b1e27' }) + tag('A LITTLE YELLOW', 250, 760, { fs: 38, bg: '#e8d27a', fg: '#2b1e27' })) },
    { at: 'fourth', sign: 4, label: 'SORE TONGUE', items: [{ at: 'ulcers' }],
      svg: ROOM.close('#7a2030', '#2a0a12') + tongue(540, 820) + g(0, ulcer(380, 700) + ulcer(700, 720) + ulcer(560, 1000) + tag('KEEP COMING BACK', 540, 1180, { fs: 40 })) },
    { at: 'fifth', sign: 5, label: 'BRAIN FOG', items: [{ at: 'names' }, { at: 'keys' }],
      svg: ROOM.living + sofa(540, 640) + man({ pose: 'sit', mood: 'worried', y: 1280 }) + sofaArm(540, 640) + cloud(540, 440)
        + g(0, tag('NAME?', 280, 700, { fs: 44 })) + g(1, keys(760, 720)) },
    { at: 'sixth', sign: 6, label: 'BREATHLESS', items: [{ at: 'racing' }],
      svg: ROOM.hall + stairs(560, 1210) + man({ x: 380, pose: 'tired', mood: 'worried' }) + g(0, heart(780, 640, 1.1) + tag('RACING', 780, 800, { fs: 40, bg: C.red })) },
    { at: 'comes', track: false, items: [{ at: 'milk' }, { at: 'eggs' }, { at: 'vegetarians' }, { at: 'fifty' }, { at: 'tablets' }],
      svg: ROOM.kitchen + g(0, food(260, 520, 'MILK · CURD', '#f4ecdc')) + g(1, food(540, 520, 'EGGS', '#f0c878') + food(820, 520, 'FISH · MEAT', '#d77a6a'))
        + g(2, tag('STRICT VEGETARIANS', 540, 900, { fs: 42 })) + g(3, tag('OVER 50', 540, 1040, { fs: 42 }))
        + g(4, tag('DIABETES / ACIDITY TABLETS', 540, 1180, { fs: 38, bg: C.red })) },
    { at: 'But', items: [{ at: 'three' }, { at: 'these' }, { at: 'together' }],
      svg: ROOM.living + sofa(380, 480) + man({ x: 380, pose: 'sit', mood: 'worried', y: 1280 }) + sofaArm(380, 480) + P.card(790, 800, [{ t: 'TIRED', i: 0 }, { t: 'TINGLING', i: 1 }, { t: 'BRAIN FOG', i: 2 }]) },
    { at: 'simple', items: [{ at: 'test' }],
      svg: ROOM.clinic + man({ x: 300, mood: 'calm' }) + P.card(740, 820, [{ t: 'VITAMIN B12', i: 0 }], 'BLOOD TEST') },
    { at: "Don't", items: [{ at: 'injections' }, { at: 'doctor' }],
      svg: ROOM.close('#7a2030', '#2a0a12') + g(0, syringe(400, 800) + pill(720, 820) + P.cross(560, 810, 170)) + tag('NO SELF-TREATMENT', 540, 520, { fs: 46 })
        + g(1, tag('ASK YOUR DOCTOR FIRST', 540, 1240, { fs: 52, bg: C.red, fg: '#fff' })) },
    { at: 'Send', items: [{ at: 'someone' }],
      svg: ROOM.close('#5e3352', '#2a1824') + P.share(540, 820) + g(0, tag('@clinickrishnaa', 540, 1150, { fs: 52 })) },
  ],
};
