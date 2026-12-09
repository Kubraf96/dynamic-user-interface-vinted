// Background music and sound effects for "Året der gik", played with the Web Audio API.
//
// Most of the story uses the supplied funk track. The surprise package and time machine keep their own live
// soundtracks. Section changes cut directly between tracks.
//
// Sound effects follow the animations: soundtrack.js lists, for every scene, which effect plays at which second.

const LOOKAHEAD = 0.12; // seconds of notes scheduled ahead of time
const VOLUME = 0.34;
const MUSIC_LEVEL = 0.78; // leave a little more room for sound effects
const DUCKED_MUSIC_LEVEL = 0.28;
const CROSSFADE = 0; // cut the outgoing music immediately when a new section starts

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// The signature: B – F# – E – C#, as [sixteenth, note]
const MOTIF = [[0, 71], [3, 78], [6, 76], [10, 73]];
// Bright notes for cascades and sparkles
const CASCADE = [62, 66, 69, 73, 76, 78, 81, 85];

// ─── Sections ────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * 1. Bossa pop, for the intro: the bossa nova guitar, bass and clave, sped up into an upbeat pop song with a catchy vibraphone
 * hook, hand claps, tambourine and a kick that ends up four on the floor. Each step is a sixteenth note (about
 * 116 BPM), so a pattern of 16 steps is one bar, and each chord lasts one bar.
 */
const BOSSA_CHORDS = [
  { guitar: [54, 57, 61, 64], root: 38, fifth: 45 }, // Dmaj9
  { guitar: [50, 54, 57, 61], root: 47, fifth: 42 }, // Bm9
  { guitar: [55, 59, 62, 66], root: 40, fifth: 47 }, // Em9
  { guitar: [55, 59, 61, 66], root: 45, fifth: 40 }, // A13
  { guitar: [57, 59, 62, 66], root: 43, fifth: 38 }, // Gmaj9
  { guitar: [52, 57, 61, 64], root: 42, fifth: 49 }, // F#m7
  { guitar: [55, 59, 62, 66], root: 40, fifth: 47 }, // Em9
  { guitar: [55, 59, 62, 64], root: 45, fifth: 40 }, // A7sus
];

// The hook: a bouncy phrase that comes back (bars 1 and 5), is answered, and climbs to a pick-up at the end.
// One line of [sixteenth, note] per bar.
const BOSSA_MELODY = [
  [[0, 78], [3, 78], [6, 76], [8, 78], [10, 81], [14, 78]],
  [[2, 76], [4, 74], [6, 73], [8, 74], [11, 76]],
  [[0, 79], [3, 79], [6, 78], [8, 79], [10, 83], [14, 79]],
  [[2, 78], [4, 76], [6, 73], [8, 71], [12, 73]],
  [[0, 78], [3, 78], [6, 76], [8, 78], [10, 81], [14, 83]],
  [[2, 81], [4, 78], [6, 76], [8, 73], [11, 76]],
  [[0, 74], [3, 76], [6, 78], [8, 79], [10, 81], [12, 83]],
  [[0, 81], [3, 83], [6, 81], [8, 79], [10, 76], [14, 73]],
];

const GUITAR = [0, 3, 6, 8, 10, 13]; // the syncopated bossa comping
const CLAVE = [0, 3, 6, 10, 13]; // the rim clicks
// The bass: root and fifth in the dotted bossa rhythm, [sixteenth, "root" or "fifth" or "next", length]
const THUMB = [[0, "root", 3], [3, "fifth", 1], [4, "fifth", 3], [7, "root", 1], [8, "root", 3], [11, "fifth", 1], [12, "fifth", 3], [15, "next", 1]];

const bossa = {
  bpm: [110, 114, 116, 118],
  bars: 8,
  swing: 0.08,
  fadeIn: 1,
  play({ k, out, bar, beat, t, level, dur }) {
    const chord = BOSSA_CHORDS[bar];
    const next = BOSSA_CHORDS[(bar + 1) % 8];

    if (GUITAR.includes(beat)) k.guitar(out, t, chord.guitar, beat === 0 ? 0.024 : 0.019);

    for (const [at, note] of BOSSA_MELODY[bar]) {
      if (at === beat) {
        k.vibes(out, t, note, level === 0 ? 0.04 : 0.05, 1.1, { echo: 0.12 });
        // At the top, the hook is doubled an octave up, like a chorus
        if (level >= 3) k.vibes(out, t, note + 12, 0.018, 0.8, { pan: -0.3 });
      }
    }

    k.shaker(out, t, beat % 2 ? 0.016 : 0.008);

    if (level >= 1) {
      for (const [at, which, length] of THUMB) {
        if (at === beat) k.upright(out, t, which === "next" ? next.root : chord[which], 0.22, dur * length);
      }
      if (beat === 0 || beat === 8 || (level >= 3 && beat % 4 === 0)) k.kick(out, t, level >= 3 ? 0.42 : 0.34);
      if (beat === 4 || beat === 12) k.clap(out, t, level >= 2 ? 0.08 : 0.05);
    }

    if (level >= 2) {
      if (CLAVE.includes(beat)) k.rim(out, t, 0.04);
      // A pop push into the next bar
      if (beat === 14 && bar % 2) k.kick(out, t, 0.22);
      // Tambourine on the off-beats
      if (beat % 4 === 2) k.noiseHit(out, t, "highpass", 7000, 0.035, 0.09, { pan: 0.45 });
    }

    // Strings that swell in under the chorus
    if (level >= 3 && beat === 0) {
      k.pad(out, t, chord.guitar.map((note) => note + 12), 0.012, dur * 16, { cutoff: 1800, attack: 0.5, release: 0.6 });
    }
  },
};

/** 2. Surprise package: tactile ticks, glass bells and rising tones over a hovering lydian chord, then the reveal. */
const PACKAGE_PAD = [50, 57, 61, 64, 68]; // Dmaj9#11
const PACKAGE_BELLS = [74, 76, 78, 80, 81, 85, 86];
const PACKAGE_OPEN = [
  { pad: [54, 57, 61, 64, 69], bass: 38 }, // Dmaj9
  { pad: [56, 59, 64, 68, 71], bass: 38 }, // E/D
];

const packageSection = {
  bpm: [92, 92, 92, 92],
  bars: 2,
  fadeIn: 2.5,
  play({ k, out, bar, beat, t, level, dur, bells = true }) {
    const barLength = dur * 16;

    if (level < 3) {
      if (bar === 0 && beat === 0) {
        k.pad(out, t, PACKAGE_PAD, 0.03, barLength * 2 + 0.4, { cutoff: [500, 700, 950][level], attack: 1.2, release: 1.2 });
      }
      if (Math.random() < [0.2, 0.3, 0.5][level]) k.tick(out, t + Math.random() * dur * 0.5, 1500 + Math.random() * 5000, 0.04);
      if (bells && beat % 4 === 2 && Math.random() < 0.3) {
        k.bell(out, t, pick(PACKAGE_BELLS), 0.03, 2.2, { ratio: 3.5, index: 0.8, reverb: 0.7, echo: 0.3 });
      }
    }

    if (level === 1 || level === 2) {
      // A muffled double knock, like something inside the box
      if (beat === 0) k.thud(out, t, 0.2);
      if (beat === 3) k.thud(out, t, 0.12);
      if (bar === 0 && beat === 0) k.glide(out, t, barLength * 2, 57, level === 2 ? 69 : 64, 0.012);
    }

    if (level === 2) {
      k.pluck(out, t, beat % 2 ? 69 : 74, 0.016, { cutoff: 600 + beat * 140, decay: 0.1, echo: 0.2 });
      if (bar === 0 && beat === 0) k.swell(out, t, barLength * 2, 500, 5000, 0.03, "rise");
    }

    // Open: the hovering chord resolves into a warm, gently moving one
    if (level === 3) {
      const chord = PACKAGE_OPEN[bar % 2];
      if (beat === 0) {
        k.pad(out, t, chord.pad, 0.035, barLength + 0.3, { cutoff: 2600, attack: 0.3, release: 0.8 });
        k.sub(out, t, chord.bass, 0.2, barLength * 0.9);
      }
      if (beat === 0 || beat === 8) k.kick(out, t, 0.28);
      if (beat % 4 === 2) k.hat(out, t, 0.025, 0.05);
      if (bells) for (const [at, note] of MOTIF) if (at === beat) k.bell(out, t, note, 0.045, 1.6, { echo: 0.3 });
      if (bells && beat % 4 === 2 && Math.random() < 0.15) {
        k.bell(out, t, pick(PACKAGE_BELLS), 0.025, 2, { ratio: 3.5, index: 0.8, reverb: 0.7 });
      }
    }
  },
};

/** 3. Time machine: a driving arpeggio, rolling bass and a tempo that pushes forward while travelling. */
const TIME_CHORDS = [
  { notes: [57, 62, 64, 66], bass: 38 }, // D(add9)
  { notes: [54, 59, 61, 62], bass: 47 }, // Bm9
  { notes: [55, 59, 61, 66], bass: 43 }, // Gmaj7#11
  { notes: [57, 61, 64, 66], bass: 45 }, // A6
];

const time = {
  bpm: [124, 132, 126],
  bars: 8,
  fadeIn: 1,
  play({ k, out, bar, beat, t, level, dur }) {
    const chord = TIME_CHORDS[Math.floor(bar / 2) % 4];
    const arp = [...chord.notes, ...chord.notes.map((note) => note + 12)];
    // The filter on the arpeggio opens over every two bars
    const sweep = ((bar % 2) * 16 + beat) / 32;

    if (beat % 4 === 0) k.kick(out, t, 0.42);
    else k.bass(out, t, chord.bass, 0.13, dur * 0.8, 520);
    if (beat % 4 === 2) k.hat(out, t, 0.032, 0.05);
    if (level === 0 && beat === 12) k.rim(out, t, 0.05);

    k.pluck(out, t, arp[beat % arp.length] + 12, 0.022, { cutoff: 700 + sweep * 2600, decay: 0.12, echo: 0.25 });

    if (beat === 0 && bar % 2 === 0) {
      k.pad(out, t, chord.notes, 0.024, dur * 32, { cutoff: [900, 1400, 2200][level], attack: 0.4, release: 0.8 });
    }

    if (level >= 1) {
      if (beat % 2) k.hat(out, t, 0.014, 0.02);
      if (beat === 4 || beat === 12) k.clap(out, t, 0.07);
    }

    // Travelling: the arpeggio doubles up
    if (level === 1) {
      k.pluck(out, t + dur / 2, arp[(beat + 3) % arp.length] + 12, 0.016, { cutoff: 900 + sweep * 2600, decay: 0.1 });
    }

    if (level >= 2 && bar % 2 === 0) {
      for (const [at, note] of MOTIF) if (at === beat) k.lead(out, t, note, 0.028, dur * 3);
    }
  },
};

/**
 * Shared recorded funk track for the feel-good and main sections, looped under the story.
 */
const main = { src: "/audio/sub_clair-funk-548337.mp3", volume: 0.6, fadeIn: 0 };

export const SECTIONS = { bossa, package: packageSection, time, main };

// ─── Sound effects ───────────────────────────────────────────────────────────────────────────────────────────────
// Each takes the time it starts and the options given in soundtrack.js. `pan` runs from -1 (left) to 1 (right).

const EFFECTS = {
  /** A marker drawing a line */
  draw: (k, out, t, { length = 2, pan = 0, level = 0.012 }) => k.scribble(out, t, length, level, pan),

  /** Something moving past: `from` and `to` pan it across, `down` sweeps the pitch downwards */
  swish: (k, out, t, { length = 0.4, from = 0, to = 0, level = 0.05, down = false }) =>
    k.whoosh(out, t, length, level, from, to, down),

  /** A card or box landing softly */
  land: (k, out, t, { level = 0.14, pan = 0 }) => {
    k.thud(out, t, level, pan);
    k.noiseHit(out, t, "highpass", 2500, level * 0.25, 0.03, { pan });
  },

  /** A sticker or window popping into place */
  pop: (k, out, t, { level = 0.08, pan = 0 }) => k.pop(out, t, level, pan),

  /** A soft vibraphone note, like a gentle elevator ding */
  ding: (k, out, t, { note = 81, level = 0.04, pan = 0 }) => k.vibes(out, t, note, level, 1.8, { echo: 0.25, pan }),

  /** A short vibraphone run for a highlight */
  reveal: (k, out, t) => {
    [69, 73, 76, 81].forEach((note, i) => k.vibes(out, t + i * 0.08, note + 12, 0.035, 1.6, { echo: 0.3 }));
  },

  /** Ta-da: a rolled vibraphone chord with a cymbal swell */
  tada: (k, out, t) => {
    [62, 66, 69, 73, 76, 81].forEach((note, i) => k.vibes(out, t + i * 0.045, note + 12, 0.04, 2, { echo: 0.3 }));
    k.noiseHit(out, t, "highpass", 6000, 0.025, 1.4, { reverb: 0.5 });
    k.thud(out, t, 0.15);
  },

  /** Glints of light: high notes scattered across the stereo field */
  shimmer: (k, out, t, { length = 0.6, count = 6, level = 0.022 }) => {
    for (let i = 0; i < count; i += 1) {
      k.bell(out, t + (i / count) * length, pick(CASCADE) + 12, level, 1.2, { pan: Math.random() - 0.5, echo: 0.2 });
    }
  },

  /** The clock roll winding back: a ratchet that speeds up and slows down again */
  rewind: (k, out, t, { length = 2.5 }) => {
    let at = 0;
    let tick = 0;
    while (at < length) {
      const progress = at / length;
      k.noiseHit(out, t + at, "bandpass", 2600 + progress * 1400, 0.085, 0.022, { q: 6 });
      if (tick % 4 === 0) k.tick(out, t + at, 2200 + progress * 2400, 0.06);
      at += 0.09 - Math.sin(progress * Math.PI) * 0.065;
      tick += 1;
    }
    k.whoosh(out, t, length, 0.05, 0, 0, false);
  },

  /** A brushed drum roll that grows towards the reveal */
  drumroll: (k, out, t, { length = 5 }) => {
    for (let at = 0; at < length; at += 0.05) {
      const level = 0.008 + (at / length) ** 2 * 0.05;
      k.noiseHit(out, t + at + Math.random() * 0.01, "bandpass", 3500, level, 0.05, { q: 0.7 });
    }
  },

  /** Soft fire crackle */
  crackle: (k, out, t, { length = 1.5 }) => {
    for (let i = 0; i < length * 30; i += 1) {
      const pan = Math.random() * 0.6 - 0.3;
      k.noiseHit(out, t + Math.random() * length, "bandpass", 800 + Math.random() * 2500, 0.01 + Math.random() * 0.03, 0.012, { q: 4, pan });
    }
  },

  /** Paper unfolding */
  rustle: (k, out, t, { length = 0.5, level = 0.035 }) => k.crinkle(out, t, length, level),

  knock: (k, out, t) => {
    k.thud(out, t, 0.3);
    k.thud(out, t + 0.14, 0.2);
  },

  /** Scissors, then tape tearing */
  cut: (k, out, t) => {
    k.snip(out, t);
    k.snip(out, t + 0.16);
    k.rip(out, t + 0.32, 0.45);
  },

  /** The satisfying moment the box opens */
  open: (k, out, t) => {
    k.whoosh(out, t, 1.5, 0.04, 0, 0, true);
    k.sub(out, t, 38, 0.25, 1.5);
  },

  /** The time machine powering up */
  hum: (k, out, t, { length = 1.5 }) => {
    k.glide(out, t, length, 38, 50, 0.05);
    k.whoosh(out, t, length, 0.03, 0, 0, false);
  },

  /** Something flying past the viewer: it approaches in the middle and leaves towards `pan` */
  flyby: (k, out, t, { length = 1.1, pan = 0.6, level = 0.045 }) => {
    k.whoosh(out, t, length, level, pan * 0.2, pan, false, 0.85);
  },

  warp: (k, out, t, { length = 3.6 }) => {
    k.whoosh(out, t, length, 0.04, 0, 0, false);
    k.glide(out, t, length, 50, 74, 0.018);
  },

  arrive: (k, out, t) => {
    k.whoosh(out, t, 1.2, 0.04, 0, 0, true);
    k.thud(out, t, 0.25);
    k.bell(out, t, 74, 0.05, 2.2, { echo: 0.4 });
    k.bell(out, t + 0.02, 81, 0.035, 2.2);
  },
};

// ─── Engine ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** A dry signal and sends to the reverb and echo, faded together */
class Bus {
  constructor(music, at, fadeIn, level = 1, effects = false) {
    const { ctx } = music;
    this.dry = ctx.createGain();
    this.reverb = ctx.createGain();
    this.echo = ctx.createGain();
    this.dry.connect(effects ? music.master : music.musicGain);
    this.reverb.connect(music.reverb);
    this.echo.connect(music.echo);
    for (const node of this.nodes()) {
      if (fadeIn <= 0) node.gain.setValueAtTime(level, at);
      else {
        node.gain.setValueAtTime(0, at);
        node.gain.linearRampToValueAtTime(level, at + fadeIn);
      }
    }
  }

  nodes() {
    return [this.dry, this.reverb, this.echo];
  }

  fadeOut(at, seconds) {
    for (const node of this.nodes()) {
      node.gain.cancelScheduledValues(at);
      node.gain.setValueAtTime(node.gain.value, at);
      node.gain.linearRampToValueAtTime(0, at + seconds);
    }
  }

  disconnect() {
    for (const node of this.nodes()) node.disconnect();
  }
}

/** One section playing on its own bus, so it can be cut independently from the next. */
class Player {
  constructor(music, name, level, at, bells = true) {
    this.music = music;
    this.name = name;
    this.section = SECTIONS[name];
    this.level = level;
    this.bells = bells;
    this.bpm = this.section.bpm[level];
    this.step = 0;
    this.nextTime = at;
    this.endAt = null;
    this.bus = new Bus(music, at, 0, MUSIC_LEVEL);
  }

  fadeOut(at) {
    this.bus.fadeOut(at, CROSSFADE);
    this.endAt = at + CROSSFADE + 0.1;
  }

  get stepLength() {
    return 60 / this.bpm / 4;
  }

  /** When the next beat (four steps) starts */
  nextBeat() {
    return this.nextTime + ((4 - (this.step % 4)) % 4) * this.stepLength;
  }

  tick() {
    // Glide towards the tempo of the level, so a change in pace feels like acceleration rather than a jump
    this.bpm += (this.section.bpm[this.level] - this.bpm) * 0.04;
    const dur = this.stepLength;
    const swing = this.step % 2 ? dur * (this.section.swing ?? 0) : 0;
    this.section.play({
      k: this.music,
      out: this.bus,
      bar: Math.floor(this.step / 16),
      beat: this.step % 16,
      t: this.nextTime + swing,
      level: this.level,
      dur,
      bells: this.bells,
    });
    this.nextTime += dur;
    this.step = (this.step + 1) % (16 * this.section.bars);
  }
}

/** A recorded piece of music, looped. It picks up where it left off when the story comes back to it. */
class TrackPlayer {
  constructor(music, name, at) {
    this.music = music;
    this.name = name;
    this.section = SECTIONS[name];
    this.level = 0;
    this.nextTime = Infinity; // nothing to schedule step by step
    this.endAt = null;
    this.source = null;
    this.bus = new Bus(music, at, 0, MUSIC_LEVEL);
    music
      .recording(this.section.src)
      .then((buffer) => this.begin(buffer, at))
      .catch(() => {});
  }

  begin(buffer, at) {
    const { ctx, positions } = this.music;
    if (this.endAt !== null || ctx.state === "closed") return;
    const { volume, loopEnd = buffer.duration } = this.section;
    const start = Math.max(at, ctx.currentTime + 0.05);
    const offset = (positions[this.name] ?? 0) % loopEnd;
    const level = ctx.createGain();
    level.gain.setValueAtTime(volume, start);
    // Still loading when it was asked for: fade in by itself once it is ready
    if (start > at + 0.1) {
      level.gain.setValueAtTime(0, start);
      level.gain.linearRampToValueAtTime(volume, start + 1);
    }
    this.source = ctx.createBufferSource();
    this.source.buffer = buffer;
    this.source.loop = true;
    this.source.loopEnd = loopEnd;
    this.source.connect(level).connect(this.bus.dry);
    this.source.start(start, offset);
    this.started = { time: start, offset, loopEnd };
  }

  fadeOut(at) {
    this.bus.fadeOut(at, CROSSFADE);
    this.endAt = at + CROSSFADE + 0.1;
    if (!this.source) return;
    const { time, offset, loopEnd } = this.started;
    this.music.positions[this.name] = (offset + Math.max(0, at - time)) % loopEnd;
    this.source.stop(this.endAt);
  }

  nextBeat() {
    return this.music.ctx.currentTime + 0.05;
  }

  tick() {}
}

export default class StoryMusic {
  constructor() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.players = [];
    this.current = null;
    this.effects = null;
    this.timer = null;
    this.recordings = new Map();
    this.positions = {};

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 1;
    this.musicGain.connect(this.master);
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.value = 110;
    lowShelf.gain.value = -3;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 3;
    this.master.connect(lowShelf).connect(compressor).connect(ctx.destination);

    // A soft, wide room
    this.reverb = ctx.createGain();
    const room = ctx.createConvolver();
    room.buffer = this.impulse(2.6);
    const roomLevel = ctx.createGain();
    roomLevel.gain.value = 0.3;
    this.reverb.connect(room).connect(roomLevel).connect(this.musicGain);

    // A warm echo
    this.echo = ctx.createGain();
    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = 0.45;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2200;
    const echoLevel = ctx.createGain();
    echoLevel.gain.value = 0.25;
    this.echo.connect(delay).connect(tone).connect(feedback).connect(delay);
    tone.connect(echoLevel).connect(this.musicGain);
    tone.connect(this.reverb);

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

    // Start loading the main music right away, so it is ready by the time the story gets to it
    this.recording(main.src).catch(() => {});
  }

  /** Downloads and decodes a recording once */
  recording(src) {
    if (!this.recordings.has(src)) {
      const decoded = fetch(src)
        .then((response) => {
          if (!response.ok) throw new Error(`Could not load ${src}`);
          return response.arrayBuffer();
        })
        // The callback form also works in older Safari
        .then((data) => new Promise((resolve, reject) => this.ctx.decodeAudioData(data, resolve, reject)));
      this.recordings.set(src, decoded);
    }
    return this.recordings.get(src);
  }

  impulse(seconds) {
    const { sampleRate } = this.ctx;
    const buffer = this.ctx.createBuffer(2, sampleRate * seconds, sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.5;
    }
    return buffer;
  }

  // ─── Playback ──────────────────────────────────────────────────────────────────────────────────────────────────

  get playing() {
    return this.timer !== null;
  }

  /** Whether the browser lets the music be heard yet */
  get running() {
    return this.ctx.state === "running";
  }

  /**
   * Asks the browser to let the music play. This only works during a tap or key press, so it is called from those.
   * On iPhone, sound from a web page is silenced by the ring/silent switch unless the page asks for "playback", and
   * the audio only really starts once something has been played during the tap.
   */
  unlock() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch {
      // Not supported: the switch decides
    }
    if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    const silence = this.ctx.createBufferSource();
    silence.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
    silence.connect(this.ctx.destination);
    silence.start(0);
  }

  start() {
    this.unlock();
    if (this.timer) return;
    const soon = this.ctx.currentTime + 0.05;
    for (const player of this.players) player.nextTime = Math.max(player.nextTime, soon);
    this.fade(VOLUME, 1.5);
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  stop() {
    this.fade(0, 0.4);
    window.clearInterval(this.timer);
    this.timer = null;
  }

  dispose() {
    this.stop();
    window.setTimeout(() => this.ctx.close(), 500);
  }

  fade(to, seconds) {
    const gain = this.master.gain;
    const now = this.ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(to, now + seconds);
  }

  /** Plays a section at a level. Another section takes over immediately. */
  setScene(name, level, bells = true) {
    const current = this.current;
    if (current?.name === name) {
      if (level !== undefined) current.level = level;
      if (current instanceof Player) current.bells = bells;
      return;
    }
    const at = this.ctx.currentTime + 0.02;
    current?.fadeOut(at);
    this.current = SECTIONS[name].src
      ? new TrackPlayer(this, name, at)
      : new Player(this, name, level ?? 1, at, bells);
    this.players.push(this.current);
  }

  /**
   * Plays a scene's sound effects, as [seconds after now, effect, options]. Effects still sounding from the scene
   * before are cut short, so tapping quickly through the story never leaves sounds behind.
   */
  playEffects(list = [], { holdMusic = false } = {}) {
    if (!this.timer || !this.running) return;
    const now = this.ctx.currentTime + 0.01;
    const previous = this.effects;
    if (previous) {
      previous.fadeOut(now, 0.12);
      window.setTimeout(() => previous.disconnect(), 400);
    }
    this.duckMusicForEffects(list, now, holdMusic);
    this.effects = new Bus(this, now, 0.005, 1, true);
    for (const [at, name, options = {}] of list) EFFECTS[name]?.(this, this.effects, now + Math.max(0, at), options);
  }

  duckMusicForEffects(list, now, holdMusic = false) {
    const gain = this.musicGain.gain;
    gain.cancelScheduledValues(now);
    if (holdMusic) {
      gain.setValueAtTime(DUCKED_MUSIC_LEVEL, now);
      return;
    }
    gain.setValueAtTime(1, now);
    if (!list.length) {
      gain.linearRampToValueAtTime(1, now + 0.04);
      return;
    }

    const defaultDurations = {
      draw: 2,
      swish: 0.4,
      land: 0.25,
      pop: 0.12,
      ding: 1.8,
      reveal: 1.6,
      tada: 1.4,
      shimmer: 1.2,
      rewind: 2.5,
      drumroll: 5,
      crackle: 1.5,
      rustle: 0.5,
      knock: 0.4,
      cut: 0.8,
      open: 1.8,
      hum: 1.5,
      flyby: 1.1,
      warp: 3.6,
      arrive: 2.2,
    };
    const intervals = list
      .map(([at, name, options = {}]) => {
        const start = now + Math.max(0, at);
        const duration = Math.max(0.15, options.length ?? defaultDurations[name] ?? 0.5);
        return { start, end: start + duration };
      })
      .sort((a, b) => a.start - b.start)
      .reduce((merged, interval) => {
        const previous = merged.at(-1);
        if (previous && interval.start <= previous.end + 0.35) previous.end = Math.max(previous.end, interval.end);
        else merged.push({ ...interval });
        return merged;
      }, []);

    for (const { start, end } of intervals) {
      gain.setValueAtTime(1, start);
      gain.linearRampToValueAtTime(DUCKED_MUSIC_LEVEL, start + 0.05);
      gain.setValueAtTime(DUCKED_MUSIC_LEVEL, end);
      gain.linearRampToValueAtTime(1, end + 0.3);
    }
  }

  schedule() {
    const horizon = this.ctx.currentTime + LOOKAHEAD;
    for (const player of this.players) {
      while (player.nextTime < horizon && (player.endAt === null || player.nextTime < player.endAt)) player.tick();
    }
    this.players = this.players.filter((player) => {
      if (player.endAt === null || player.endAt > this.ctx.currentTime) return true;
      player.bus.disconnect();
      return false;
    });
  }

  // ─── Building blocks ───────────────────────────────────────────────────────────────────────────────────────────

  gain(value = 0) {
    const node = this.ctx.createGain();
    node.gain.value = value;
    return node;
  }

  filter(type, frequency, q = 0.7) {
    const node = this.ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    return node;
  }

  /** Places a sound in the stereo field, optionally moving it from one side towards the other */
  panner(t, from, to = from, length = 0) {
    if (!this.ctx.createStereoPanner) return this.gain(1);
    const node = this.ctx.createStereoPanner();
    node.pan.setValueAtTime(from, t);
    if (to !== from) node.pan.linearRampToValueAtTime(to, t + length);
    return node;
  }

  osc(type, frequency, t, length) {
    const node = this.ctx.createOscillator();
    node.type = type;
    node.frequency.setValueAtTime(frequency, t);
    node.start(t);
    node.stop(t + length);
    return node;
  }

  noiseSource(t, length) {
    const node = this.ctx.createBufferSource();
    node.buffer = this.noise;
    node.start(t, Math.random());
    node.stop(t + length);
    return node;
  }

  /** A quick attack and an exponential fade */
  envelope(node, t, peak, attack, decay) {
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(peak, t + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return node;
  }

  /** Sends a sound to the dry mix, and some of it to the reverb and echo */
  route(out, node, { reverb = 0, echo = 0, pan = 0 } = {}) {
    const source = pan ? node.connect(this.panner(this.ctx.currentTime, pan)) : node;
    source.connect(out.dry);
    if (reverb) source.connect(this.gain(reverb)).connect(out.reverb);
    if (echo) source.connect(this.gain(echo)).connect(out.echo);
  }

  // ─── Instruments ───────────────────────────────────────────────────────────────────────────────────────────────

  /** Nylon-string guitar: a gently strummed chord, string by string */
  guitar(out, t, notes, level) {
    notes.forEach((note, i) => {
      const at = t + i * 0.012;
      const filter = this.filter("lowpass", 2200, 1);
      filter.frequency.setValueAtTime(2200, at);
      filter.frequency.exponentialRampToValueAtTime(700, at + 0.25);
      const amp = this.envelope(this.gain(), at, level, 0.004, 0.45);
      this.osc("triangle", hz(note), at, 0.55).connect(filter);
      const edge = this.gain(0.25);
      this.osc("sawtooth", hz(note), at, 0.55).connect(edge).connect(filter);
      filter.connect(amp);
      this.route(out, amp, { reverb: 0.25, pan: (i - 1.5) * 0.12 - 0.15 });
    });
  }

  /** A round, plucked upright bass */
  upright(out, t, note, level, length) {
    const filter = this.filter("lowpass", 700, 1.5);
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(350, t + 0.2);
    const amp = this.envelope(this.gain(), t, level, 0.008, Math.max(0.25, length * 1.2));
    this.osc("sine", hz(note), t, length * 1.2 + 0.2).connect(amp);
    this.osc("triangle", hz(note), t, length * 1.2 + 0.2).connect(filter).connect(amp);
    this.route(out, amp);
  }

  /** Vibraphone: a mellow bar with a slow tremolo */
  vibes(out, t, note, level, decay, { echo = 0, pan = 0.2 } = {}) {
    const body = this.envelope(this.gain(), t, level, 0.004, decay);
    this.osc("sine", hz(note), t, decay + 0.1).connect(body);
    const ring = this.envelope(this.gain(), t, level * 0.2, 0.002, 0.25);
    this.osc("sine", hz(note) * 4, t, 0.3).connect(ring).connect(body);
    const tremolo = this.gain(0.8);
    const lfo = this.osc("sine", 5.2, t, decay + 0.1);
    lfo.connect(this.gain(0.2)).connect(tremolo.gain);
    body.connect(tremolo);
    this.route(out, tremolo, { reverb: 0.45, echo, pan });
  }

  /** A glassy FM bell */
  bell(out, t, note, level, decay, { ratio = 2, index = 1, reverb = 0.5, echo = 0, pan = 0 } = {}) {
    const frequency = hz(note);
    const carrier = this.osc("sine", frequency, t, decay + 0.1);
    const modulator = this.osc("sine", frequency * ratio, t, decay + 0.1);
    const depth = this.gain();
    depth.gain.setValueAtTime(frequency * index, t);
    depth.gain.exponentialRampToValueAtTime(frequency * index * 0.02, t + decay * 0.5);
    modulator.connect(depth).connect(carrier.frequency);
    const amp = this.envelope(this.gain(), t, level, 0.003, decay);
    carrier.connect(amp);
    this.route(out, amp, { reverb, echo, pan });
  }

  /** Warm detuned saws through a gentle low-pass filter */
  pad(out, t, notes, level, length, { cutoff = 1200, attack = 0.5, release = 0.6 } = {}) {
    const filter = this.filter("lowpass", cutoff);
    const amp = this.gain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + attack);
    amp.gain.setValueAtTime(level, t + Math.max(attack, length - release));
    amp.gain.linearRampToValueAtTime(0, t + length + release);
    filter.connect(amp);
    for (const note of notes) {
      for (const detune of [-8, 8]) {
        const voice = this.osc("sawtooth", hz(note), t, length + release + 0.05);
        voice.detune.value = detune;
        voice.connect(filter);
      }
    }
    this.route(out, amp, { reverb: 0.5 });
  }

  pluck(out, t, note, level, { cutoff = 2500, decay = 0.18, echo = 0 } = {}) {
    const filter = this.filter("lowpass", cutoff, 2);
    filter.frequency.setValueAtTime(cutoff, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(200, cutoff * 0.2), t + decay);
    const amp = this.envelope(this.gain(), t, level, 0.003, decay);
    this.osc("sawtooth", hz(note), t, decay + 0.1).connect(filter).connect(amp);
    this.route(out, amp, { reverb: 0.2, echo });
  }

  /** Two detuned saws: a smooth, singing lead */
  lead(out, t, note, level, length) {
    const filter = this.filter("lowpass", 2400, 1);
    const amp = this.gain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length + 0.3);
    filter.connect(amp);
    for (const detune of [-10, 10]) {
      const voice = this.osc("sawtooth", hz(note), t, length + 0.4);
      voice.detune.value = detune;
      voice.connect(filter);
    }
    this.route(out, amp, { reverb: 0.3, echo: 0.3 });
  }

  /** A round, clean sub bass */
  sub(out, t, note, level, length) {
    const amp = this.gain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + 0.01);
    amp.gain.setValueAtTime(level, t + Math.max(0.01, length - 0.08));
    amp.gain.linearRampToValueAtTime(0, t + length);
    this.osc("sine", hz(note), t, length + 0.05).connect(amp);
    this.route(out, amp);
  }

  /** A plucked, resonant bass */
  bass(out, t, note, level, length, cutoff) {
    const filter = this.filter("lowpass", cutoff, 6);
    filter.frequency.setValueAtTime(cutoff * 1.8, t);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.6, t + 0.12);
    const amp = this.envelope(this.gain(), t, level, 0.004, length);
    this.osc("sawtooth", hz(note), t, length + 0.1).connect(filter).connect(amp);
    this.osc("sine", hz(note), t, length + 0.1).connect(amp);
    this.route(out, amp);
  }

  // ─── Percussion ────────────────────────────────────────────────────────────────────────────────────────────────

  kick(out, t, level) {
    const body = this.osc("sine", 150, t, 0.35);
    body.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    body.connect(this.envelope(this.gain(), t, level, 0.002, 0.26)).connect(out.dry);
  }

  noiseHit(out, t, type, frequency, level, decay, { q = 1, reverb = 0, pan = 0 } = {}) {
    const amp = this.envelope(this.gain(), t, level, 0.001, decay);
    this.noiseSource(t, decay + 0.05).connect(this.filter(type, frequency, q)).connect(amp);
    this.route(out, amp, { reverb, pan });
  }

  hat(out, t, level, decay) {
    this.noiseHit(out, t, "highpass", 8000, level, decay);
  }

  shaker(out, t, level) {
    this.noiseHit(out, t, "bandpass", 6000, level, 0.05, { q: 1.2, pan: 0.35 });
  }

  /** A cross-stick click on the snare rim */
  rim(out, t, level) {
    this.noiseHit(out, t, "bandpass", 1800, level, 0.03, { q: 8, reverb: 0.3, pan: -0.2 });
    const tone = this.envelope(this.gain(), t, level * 0.6, 0.001, 0.04);
    this.osc("sine", 820, t, 0.06).connect(tone);
    this.route(out, tone, { pan: -0.2 });
  }

  /** A brush sweeping over the snare */
  brush(out, t, level, length) {
    const amp = this.gain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(level, t + length * 0.4);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    this.noiseSource(t, length + 0.05).connect(this.filter("bandpass", 3000, 0.5)).connect(amp);
    this.route(out, amp, { reverb: 0.2 });
  }

  clap(out, t, level) {
    this.noiseHit(out, t, "bandpass", 1500, level * 0.7, 0.025, { q: 1.4 });
    this.noiseHit(out, t + 0.011, "bandpass", 1500, level, 0.13, { q: 1.4, reverb: 0.5 });
  }

  /** A tiny, tactile click */
  tick(out, t, frequency, level) {
    this.noiseHit(out, t, "bandpass", frequency, level, 0.015, { q: 12, reverb: 0.5 });
  }

  // ─── Foley ─────────────────────────────────────────────────────────────────────────────────────────────────────

  /** A muffled knock or landing */
  thud(out, t, level, pan = 0) {
    const body = this.osc("sine", 110, t, 0.2);
    body.frequency.exponentialRampToValueAtTime(50, t + 0.1);
    const amp = this.envelope(this.gain(), t, level, 0.002, 0.14);
    body.connect(amp);
    this.route(out, amp, { pan });
    this.noiseHit(out, t, "lowpass", 500, level * 0.5, 0.06, { reverb: 0.3, pan });
  }

  pop(out, t, level, pan = 0) {
    const tone = this.osc("sine", 320, t, 0.15);
    tone.frequency.exponentialRampToValueAtTime(950, t + 0.06);
    const amp = this.envelope(this.gain(), t, level, 0.002, 0.09);
    tone.connect(amp);
    this.route(out, amp, { reverb: 0.3, pan });
  }

  snip(out, t) {
    this.noiseHit(out, t, "highpass", 4500, 0.06, 0.012, { q: 3 });
    this.noiseHit(out, t + 0.03, "bandpass", 3200, 0.05, 0.02, { q: 4, reverb: 0.3 });
  }

  /** Noise whose loudness jumps around: the basis of scribbles, crinkles and tearing */
  jitter(out, t, length, filter, low, high, every, { pan = 0, reverb = 0.2 } = {}) {
    const amp = this.gain();
    amp.gain.setValueAtTime(0, t);
    for (let at = 0; at < length; at += every) amp.gain.linearRampToValueAtTime(low + Math.random() * (high - low), t + at);
    amp.gain.linearRampToValueAtTime(0, t + length);
    this.noiseSource(t, length + 0.05).connect(filter).connect(amp);
    this.route(out, amp, { reverb, pan });
    return filter;
  }

  /** Tape tearing */
  rip(out, t, length) {
    const filter = this.filter("bandpass", 1200, 1.5);
    filter.frequency.setValueAtTime(1200, t);
    filter.frequency.exponentialRampToValueAtTime(3500, t + length);
    this.jitter(out, t, length, filter, 0.015, 0.065, 0.012, { reverb: 0.3 });
  }

  /** A marker on paper: soft strokes that come and go */
  scribble(out, t, length, level, pan) {
    this.jitter(out, t, length, this.filter("bandpass", 2800, 0.9), level * 0.2, level, 0.07, { pan, reverb: 0.1 });
  }

  crinkle(out, t, length, level) {
    this.jitter(out, t, length, this.filter("highpass", 2500, 0.7), 0, level, 0.01);
  }

  /** Filtered noise sweeping up, or down with `down`, while moving across the stereo field */
  whoosh(out, t, length, level, from, to, down, peak = 0.6) {
    const [low, high] = [700, 5000];
    const filter = this.filter("bandpass", down ? high : low, 1.2);
    filter.frequency.setValueAtTime(down ? high : low, t);
    filter.frequency.exponentialRampToValueAtTime(down ? low : high, t + length);
    const amp = this.gain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(level, t + length * peak);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    const panner = this.panner(t, from, to, length);
    this.noiseSource(t, length + 0.05).connect(filter).connect(amp).connect(panner);
    this.route(out, panner, { reverb: 0.3 });
  }

  /** Filtered noise for risers in the music */
  swell(out, t, length, from, to, level, shape) {
    const filter = this.filter("bandpass", from, 2);
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    const amp = this.gain();
    amp.gain.setValueAtTime(0.0001, t);
    if (shape === "rise") {
      amp.gain.exponentialRampToValueAtTime(level, t + length * 0.9);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    } else {
      amp.gain.exponentialRampToValueAtTime(level, t + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    }
    this.noiseSource(t, length + 0.05).connect(filter).connect(amp);
    this.route(out, amp, { reverb: 0.6 });
  }

  /** A soft tone that slowly bends in pitch */
  glide(out, t, length, from, to, level) {
    const amp = this.gain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + length * 0.6);
    amp.gain.linearRampToValueAtTime(0, t + length);
    for (const detune of [-6, 6]) {
      const voice = this.osc("sine", hz(from), t, length + 0.05);
      voice.detune.value = detune;
      voice.frequency.exponentialRampToValueAtTime(hz(to), t + length);
      voice.connect(amp);
    }
    this.route(out, amp, { reverb: 0.6, echo: 0.2 });
  }
}
