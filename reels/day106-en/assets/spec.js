// Day 106: Draupadi's one grain. KB-21/22 (~33 s, looping last shot = shot 0), 2D toon on night sets (KB-18).
// Odd detail (KB-7 #28): one glowing grain on the rim of the empty copper pot, visible before Krishna finds it.
export const SPEC = {
  "seed": 106,
  "sets": { "rv": "river", "fo": "forest" },
  "cast": {
    "d": ["brahmin", { "body": "#c0502a" }],
    "e1": ["brahmin", { "body": "#e8a020" }],
    "e2": ["brahmin", { "body": "#d8783a" }],
    "e3": ["brahmin", { "body": "#e8a020" }],
    "e4": ["brahmin", { "body": "#d8783a" }],
    "e5": ["brahmin", { "body": "#e8a020" }],
    "e6": ["brahmin", { "body": "#c0502a" }],
    "e7": ["brahmin", { "body": "#d8783a" }],
    "p": "draupadi",
    "a": "arjuna",
    "k": "krishna"
  },
  "props": ["grain@rv:0,3.4,-2.6:1.0", "patra@fo:1.1,0,0.9:1.0", "fire@fo:-2.2,0,-1.2:0.7", "fire@rv:-3.4,0,-1.8:0.9", "fire@rv:3.3,0,-1.6:0.9"],
  "only": { "grain": true, "patra": true },
  "scenes": [
    { "set": "rv", "actors": [["d", 0, 1.0, { "mood": "angry", "arm": "point" }], ["e1", -1.4, 0.4, { "mood": "angry", "arm": "up" }], ["e2", 1.3, 0.5, { "mood": "angry", "arm": "up" }], ["e3", 2.5, 1.3, { "mood": "wow" }],
        ["e4", -2.6, -0.6, { "mood": "angry", "arm": "up" }], ["e5", 0.6, -1.2, { "mood": "angry" }], ["e6", 2.2, -0.9, { "mood": "angry", "arm": "up" }], ["e7", -1.0, -1.5, { "mood": "wow" }]],
      "shots": ["land", "close:d", "two:e1,e2", "close:e3"], "show": ["grain"], "night": true },
    { "set": "fo", "actors": [["p", 0, 0.6, { "mood": "happy", "arm": "offer" }], ["a", -1.4, 0.2, { "mood": "happy", "sitting": true }]],
      "shots": ["two:a,p", "close:p"], "show": ["patra"], "night": true, "at": "forest" },
    { "set": "fo", "actors": [["d", 0.6, 0.7, { "mood": "smug", "arm": "point" }], ["e1", 1.7, 0.1, {}], ["e2", 2.6, -0.5, {}], ["p", -0.9, 0.6, { "mood": "wow" }]],
      "shots": ["close:d", "two:p,d"], "night": true, "at": "then" },
    { "set": "fo", "actors": [["p", -0.2, 0.6, { "mood": "sad", "arm": "fold" }]],
      "shots": ["near:1.1,0.6,0.9", "close:p"], "show": ["patra"], "night": true, "at": "pot" },
    { "set": "fo", "actors": [["k", 0.3, 0.4, { "mood": "happy", "arm": "offer" }], ["p", -0.8, 0.6, { "mood": "wow", "arm": "fold" }]],
      "shots": ["close:k", "two:p,k"], "fx": ["glow:k"], "night": true, "at": "wait" },
    { "set": "fo", "actors": [["k", 0.5, 0.45, { "mood": "happy", "arm": "offer" }]],
      "shots": ["near:1.1,0.6,0.9", "close:k"], "show": ["patra"], "fx": ["glow:k"], "night": true, "at": "found" },
    { "set": "rv", "actors": [["d", 0, 1.0, { "mood": "wow", "arm": "up" }], ["e1", -1.4, 0.4, { "mood": "wow" }], ["e2", 1.3, 0.5, { "mood": "wow" }], ["e3", 2.5, 1.3, { "mood": "wow" }]],
      "shots": ["wide", "close:d"], "night": true, "at": "river" },
    { "set": "rv", "actors": [["d", 0, 1.0, { "mood": "wow", "arm": "up", "to": [-2.2, 2.0] }], ["e1", -1.4, 0.4, { "mood": "wow", "to": [-3.4, 1.6] }], ["e2", 1.3, 0.5, { "mood": "wow", "to": [-0.8, 2.4] }], ["e3", 2.5, 1.3, { "mood": "wow", "to": [0.6, 2.8] }]],
      "shots": ["wide"], "night": true, "at": "full" },
    { "set": "fo", "actors": [["k", 0.4, 0.4, { "mood": "happy", "arm": "offer" }], ["p", -0.6, 0.6, { "mood": "happy", "arm": "fold" }]],
      "shots": ["two:p,k", "close:k"], "fx": ["petals", "glow:k"], "night": true, "at": "that's" },
    { "set": "rv", "actors": [["d", 0, 1.0, { "mood": "wow", "arm": "up" }], ["e1", -1.4, 0.4, { "mood": "happy" }], ["e2", 1.3, 0.5, { "mood": "happy" }]],
      "shots": ["crane:d"], "show": ["grain"], "night": true, "at": "because" }
  ],
  "wait": "wait", "but": "but", "thats": "that's", "comment": "comment",
  "loc": [], "shakes": ["thousand", "how", "durvasa", "wait", "full"], "key": ["annam", "grain"],
  // Day 106 re-cut (TikTok pace): one big word at a time, red emphasis, whip lines on the hook cuts
  "one": true, "red": ["thousand", "empty", "one"], "whip": 3
};
