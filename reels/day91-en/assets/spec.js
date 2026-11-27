// Day 91: Why we float a diya on the river (Damodara lila, Srimad Bhagavatam 10.9).
// KB-18: 2D toon on dark, saturated sets (palace red and gold, dusk village); no render3d, no depth of field.
// 0-5 s and the payoff ("So in Kartik...") to the end are the Blender river shot, laid over the canvas in index.html.
export const SPEC = {
  seed: 91,
  sets: { home: "palace", riv: "river" },
  cast: { k: "kidKrishna", y: "yashoda" },
  props: [
    "pot@home:-1.3,0.28,1.0:1.4",
    "mortar@home:1.1,0,0.3",
    "rope@home:0.2,0.45,0.6",
    "ropeFull@home:0.2,0.45,0.6",
    "potBroken@home:-1.3,0,1.0:1.4",
    "coil@home:-1.6,0,0.9",
    "stove@home:-1.3,0,1.0:1.2",
    "backdrop@home:0,0,-6.6",
    "apron@home:0,0,10.9",
  ],
  only: { rope: true, ropeFull: true, pot: true, potBroken: true, stove: true },
  scenes: [
    // under the Blender opening (0-5 s) and the ending loop under the Blender wide
    { set: "home", actors: [["k", 0.2, 0.6, { mood: "happy", arm: "up" }]], shots: ["dolly:k"] },
    // "Stay till the end. It began with a rope."
    { set: "home", actors: [["k", 0.2, 0.6, { mood: "smug", arm: "offer" }]], shots: ["dolly:k"], at: "stay" },
    // "As the story goes, one Kartik morning in Gokul, Yashoda left little Krishna to save the boiling milk."
    { set: "home", actors: [["y", -0.7, 0.5, { mood: "happy" }], ["k", 0.4, 0.7, { mood: "happy" }]], shots: ["two:y,k", "close:y", "close:k"], show: ["pot"], at: "as" },
    // "...to save the boiling milk." (KB-18 review: breaks the 5 s hold)
    { set: "home", actors: [["y", -0.5, 1.6, { mood: "wow", arm: "offer" }]], shots: ["at:-1.3,0.6,1.0"], show: ["stove"], at: "boiling" },
    // "But He got angry, and broke her butter pot."
    { set: "home", actors: [["k", -0.4, 0.8, { mood: "smug", arm: "up" }]], shots: ["at:-1.3,0.3,1.0", "close:k"], show: ["potBroken"], fx: ["flash"], flashAt: [-1.3, 0.45, 1.0], at: "broke" },
    // "Yashoda caught Him, and tried to tie Him to a wooden mortar."
    { set: "home", actors: [["y", -1.8, 0.4, { mood: "sad", to: [-0.6, 0.5] }], ["k", 0.4, 0.7, { mood: "wow", arm: "up" }]], shots: ["two:y,k", "at:1.1,0.55,0.3"], at: "yashoda" },
    // "But the rope was two fingers short..."
    { set: "home", actors: [["y", -0.7, 0.5, { mood: "wow", arm: "offer" }], ["k", 0.2, 0.6, { mood: "smug" }]], shots: ["two:y,k", "at:0.2,0.45,0.6"], show: ["rope"], at: "but" },
    // "Wait, a rope too short for a little boy? No one can tie God, unless He lets them."
    { set: "home", actors: [["k", 0.2, 0.6, { mood: "happy", arm: "up" }]], shots: ["close:k", "crane:k"], show: ["rope"], fx: ["glow:k"], at: "wait" },
    // "But seeing His mother tired, Krishna let her tie Him."
    { set: "home", actors: [["y", -0.7, 0.5, { mood: "closed", arm: "down" }], ["k", 0.2, 0.6, { mood: "happy" }]], shots: ["two:y,k", "close:k"], show: ["rope"], at: "seeing" },
    // "That's why we call Him Damodara, tied by love."
    { set: "home", actors: [["y", -0.7, 0.5, { mood: "happy", arm: "fold" }], ["k", 0.2, 0.6, { mood: "happy", arm: "fold" }]], shots: ["two:y,k", "close:k"], show: ["ropeFull"], fx: ["glow:k", "petals"], at: "that's" },
    // "But why a lamp? In Kartik, His month..." (covered by the Blender reverse shot in index.html)
    { set: "riv", actors: [["k", 0, 0.6, { mood: "happy" }]], shots: ["wide"], dusk: true, at: "but" },
  ],
  wait: "wait", but: ["but", 3], thats: "that's", comment: "comment",
  loc: [["one", "GOKUL · THE MONTH OF KARTIK", "yashoda"]],
  shakes: [],
  key: ["damodara", "diya", "rope"],
};
