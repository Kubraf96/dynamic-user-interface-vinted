// What you hear during each scene of the story (see music.js):
//   section – main (the recorded main music), bossa (bossa pop, in the intro), package (surprise package) or
//             time (time machine)
//   level   – 0–3, for the sections made in code: how many layers play; raising it builds the music up
//   sfx     – sound effects that follow the scene's animation: [second, effect, options]
//             (the seconds are the keyframe times from Figma, so they line up with the motion)
//   exit    – sound effects for the card flying out when the viewer taps on
//
// Effects: draw, swish, land, pop, ding, reveal, tada, shimmer, rewind, drumroll, crackle, rustle, knock, cut,
// open, hum, flyby, warp, arrive. `pan` runs from -1 (left) to 1 (right); `from` and `to` move a swish across.

// The card drops out of the bottom of the screen
const cardExit = [[0, "swish", { length: 0.45, down: true, level: 0.06 }]];

export const soundtrack = {
  // Feel Good plays from the opening through "Lad os spole tiden tilbage"
  intro: {
    section: "feelGoodIntro",
    level: 0,
    sfx: [
      [0, "draw", { length: 2.1, pan: -0.3 }],
      [0.25, "swish", { length: 0.6, from: 0.7, to: 0, level: 0.03 }],
      [0.66, "swish", { length: 0.43, from: -0.7, to: 0, level: 0.03 }],
    ],
  },
  // The card swings in from the top right, overshoots and settles, while the loops draw around it
  velkommen: {
    section: "feelGoodIntro",
    level: 1,
    sfx: [
      [0, "swish", { length: 0.6, from: 0.8, to: 0 }],
      [0.6, "land", { level: 0.1 }],
      [0, "draw", { length: 2, pan: 0.2, level: 0.008 }],
    ],
    exit: cardExit,
  },
  klar: {
    section: "feelGoodIntro",
    level: 1,
    sfx: [
      [0, "swish", { length: 0.6, from: -0.8, to: 0 }],
      [0.6, "land", { level: 0.1 }],
      [0, "draw", { length: 2, pan: -0.2, level: 0.008 }],
    ],
    exit: cardExit,
  },

  // The Denimjakke reveal uses the recorded background music
  "foerste-koeb-intro": { section: "feelGoodIntro", sfx: [[0, "draw", { length: 4 }], [0.3, "ding", { note: 78 }]] },
  // The clock roll spins back up into place and settles
  "ur-tilbage": { section: "feelGoodIntro", sfx: [[0, "rewind", { length: 2.5 }], [2.49, "land", { level: 0.12 }]] },
  // The sticker is slapped down from larger than life
  "foerste-koeb": { section: "main", sfx: [[0.12, "pop"], [0.25, "reveal"], [0.3, "draw", { length: 5.7 }]] },
  "hoejdepunkt-intro": {
    section: "feelGoodIntro",
    sfx: [[0, "draw", { length: 3.5 }], [0.46, "ding", { note: 78 }], [1.75, "ding", { note: 83 }]],
  },
  "hurtigste-salg-intro": { section: "feelGoodIntro", sfx: [[0.08, "draw", { length: 3.8 }], [0.22, "ding", { note: 81 }]] },
  // The clothes shake while a drum roll builds; then they shrink away and the sold item grows out of a glow
  "hurtigste-salg-spinner": {
    section: "feelGoodIntro",
    sfx: [[0, "drumroll", { length: 5.3 }], [5.0, "swish", { length: 0.9, down: true, level: 0.035 }], [5.3, "tada"]],
  },
  "hurtigste-salg": { section: "feelGoodIntro", sfx: [[0.1, "shimmer"]] },
  "on-fire-intro": { section: "feelGoodIntro", sfx: [[0.08, "draw", { length: 3.8 }], [0.1, "ding", { note: 83 }]] },
  "on-fire": { section: "feelGoodIntro", sfx: [[0, "crackle", { length: 1.8 }], [0.2, "reveal"], [0, "draw", { length: 5.7 }]] },

  // Feel Good returns for the chapters before the surprise package
  "personlighed-intro": { section: "feelGoodIntro", level: 0, sfx: [[0, "draw", { length: 3.2 }]] },
  // Pakkemusik plays from the surprise intro through the window shopper reveal
  "lukket-pakke": {
    section: "package",
    level: 1,
    sfx: [[0, "swish", { length: 0.58, from: -0.8, to: 0 }], [0.58, "land"], [1.4, "knock"]],
  },
  "klippet-pakke": { section: "package", level: 2, sfx: [[0, "cut"]] },
  "aaben-pakke": { section: "package", level: 3, sfx: [[0, "rustle", { length: 0.6 }], [0.3, "open"]] },
  // The box drops away while the window pops out of it
  personlighed: {
    section: "package",
    level: 3,
    sfx: [[0.38, "swish", { length: 1.15, down: true }], [0.4, "pop"], [0.6, "reveal"]],
  },

  // Card stacking: each card is flicked off the pile to alternating sides
  "card-stacking-intro": { section: "main", sfx: [[0.52, "draw", { length: 4 }]] },
  "card-stacking-1": { section: "main", sfx: [[0, "land", { level: 0.1 }]] },
  "card-stacking-2": { section: "main", sfx: [[0.05, "swish", { length: 0.45, from: 0, to: -1 }]] },
  "card-stacking-3": { section: "main", sfx: [[0.05, "swish", { length: 0.45, from: 0, to: 1 }]] },
  "card-stacking-4": { section: "main", sfx: [[0.05, "swish", { length: 0.45, from: 0, to: -1 }]] },
  "card-stacking-ud": { section: "main", sfx: [[0, "swish", { length: 0.5, from: 0, to: 1 }]] },

  // Time machine music plays through the 2023 first listing
  tidsmaskine: { section: "time", level: 0, sfx: [[0.1, "hum", { length: 1.6 }]] },
  "gennem-tid-og-rum": {
    section: "time",
    level: 1,
    sfx: [
      [0, "warp", { length: 4 }],
      [0, "flyby", { length: 0.6, pan: 0.5 }],
      [0.05, "flyby", { length: 0.7, pan: -0.5 }],
      [0.19, "flyby", { pan: -0.7 }],
      [0.64, "flyby", { pan: 0.7 }],
      [1.07, "flyby", { pan: -0.7 }],
      [1.53, "flyby", { pan: 0.6 }],
      [2.06, "flyby", { pan: 0.5 }],
      [2.63, "flyby", { pan: 0.7 }],
      [3.16, "flyby", { pan: -0.6 }],
    ],
  },
  "tidsmaskine-2023": { section: "time", level: 2, sfx: [[0, "arrive"], [1.99, "shimmer", { length: 0.5 }]] },

  // The ending
  "sikke-et-aar": { section: "feelGoodEnding", sfx: [[0, "shimmer", { length: 0.5, count: 7 }], [0.3, "reveal"]] },
  // The things float in one after another, then the headline drops in
  "vi-ses": {
    section: "feelGoodEnding",
    sfx: [
      [0.5, "ding", { note: 74, level: 0.025, pan: -0.4 }],
      [0.64, "ding", { note: 78, level: 0.025, pan: 0.3 }],
      [0.81, "ding", { note: 81, level: 0.025, pan: -0.2 }],
      [1.0, "ding", { note: 85, level: 0.025, pan: 0.4 }],
      [1.23, "ding", { note: 86, level: 0.025, pan: 0 }],
      [1, "draw", { length: 2.4, level: 0.008 }],
      [2.02, "swish", { length: 1.6, down: true, level: 0.025 }],
    ],
  },
};

const silentEffectsScenes = new Set([
  "intro",
  "velkommen",
  "klar",
  "foerste-koeb-intro",
  "foerste-koeb",
  "hoejdepunkt-intro",
  "hurtigste-salg-intro",
  "hurtigste-salg-spinner",
  "hurtigste-salg",
  "on-fire-intro",
  "on-fire",
  "personlighed-intro",
]);

export const soundFor = (id) => {
  const sound = soundtrack[id] ?? { section: "main" };
  return silentEffectsScenes.has(id) ? { ...sound, sfx: [], exit: [] } : sound;
};
