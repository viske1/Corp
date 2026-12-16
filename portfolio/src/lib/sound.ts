// Interface sound effects (files in public/sound/), played through the Web
// Audio API: each file is fetched and decoded once, then every play is a
// cheap new source, so rapid hovers overlap instead of cutting each other.
// Browsers keep audio locked until the visitor's first click or key press;
// sounds asked for before that are skipped rather than queued.

export type SoundName =
  | "dropdown_hover_2"
  | "tap_project_dropdown"
  | "tap_project_dropdown_2"
  | "card_cv"
  | "swap_card_cv"
  | "hover_card_project"
  | "cv_entrance"
  | "project_entrance";

type SoundOptions = {
  // Gain, 1 = file level.
  volume?: number;
  // Playback speed; also shifts the pitch (1.1 = faster and higher).
  rate?: number;
  // Random pitch spread on each play (0.04 = ±4 %), so repeated sounds
  // don't feel mechanical.
  variation?: number;
  // Minimum time between two plays of this sound, in ms.
  throttle?: number;
};

// Overall level of every effect.
const MASTER_VOLUME = 0.4;

// Each sound's file in public/sound/ and its default settings.
const SOUNDS: Record<SoundName, SoundOptions & { file: string }> = {
  // Played when the "Projet" dropdown opens.
  dropdown_hover_2: {
    file: "dropdown_hover_2.mp3",
    volume: 0.6,
    throttle: 120,
  },
  tap_project_dropdown: {
    file: "tap_project_dropdown.mp3",
    volume: 0.4,
    variation: 0.04,
    throttle: 60,
  },
  // Played when a project in the dropdown is hovered.
  tap_project_dropdown_2: {
    file: "tap_project_dropdown_2.wav",
    volume: 0.2,
    variation: 0.04,
    throttle: 60,
  },
  hover_card_project: {
    file: "hover_card_project.mp3",
    volume: 0.4,
    variation: 0.03,
    throttle: 120,
  },
  // Played when an experience of the CV is opened.
  card_cv: { file: "card_cv.mp3", volume: 0.5, throttle: 120 },
  // Played when switching CV card with the arrows (buttons or keyboard).
  swap_card_cv: { file: "swap_card_cv.mp3", volume: 0.5, throttle: 80 },
  cv_entrance: { file: "cv_entrance.mp3", volume: 0.5, throttle: 600 },
  project_entrance: { file: "project_entrance.mp3", volume: 0.5, throttle: 600 },
};

// A play asked for while the context is still unlocking (the very click that
// unlocks it) still goes out if the unlock lands within this delay.
const UNLOCK_WINDOW = 300;

// One audio context for the whole page, kept on window so a hot reload of
// this module reuses it instead of piling up new (locked) ones.
type Engine = { ctx: AudioContext; master: GainNode };
const scope = globalThis as typeof globalThis & { __uiSound?: Engine };
let ctx: AudioContext | null = scope.__uiSound?.ctx ?? null;
let master: GainNode | null = scope.__uiSound?.master ?? null;
if (master) master.gain.value = MASTER_VOLUME;
const buffers = new Map<SoundName, Promise<AudioBuffer | null>>();
const lastPlayed = new Map<SoundName, number>();

function context(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(ctx.destination);
    scope.__uiSound = { ctx, master };
  }
  return ctx;
}

function load(name: SoundName): Promise<AudioBuffer | null> {
  let pending = buffers.get(name);
  if (!pending) {
    const c = context();
    pending = c
      ? fetch(`/sound/${SOUNDS[name].file}`)
          .then((r) => r.arrayBuffer())
          .then((data) => c.decodeAudioData(data))
          .catch(() => null)
      : Promise.resolve(null);
    buffers.set(name, pending);
  }
  return pending;
}

function preloadSounds() {
  (Object.keys(SOUNDS) as SoundName[]).forEach(load);
}

export function playSound(name: SoundName, overrides: SoundOptions = {}) {
  const c = context();
  if (!c || !master) return;
  const { volume = 1, rate = 1, variation = 0, throttle = 0 } = {
    ...SOUNDS[name],
    ...overrides,
  };

  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -Infinity) < throttle) return;
  lastPlayed.set(name, now);

  const start = (buffer: AudioBuffer | null) => {
    if (!buffer || !master || c.state !== "running") return;
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * variation);
    const gain = c.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    source.start();
  };

  if (c.state === "running") {
    load(name).then(start);
    return;
  }
  // Still locked: try to unlock, and play only if that's quick (it is when
  // this call comes from a click).
  Promise.all([c.resume(), load(name)])
    .then(([, buffer]) => {
      if (performance.now() - now < UNLOCK_WINDOW) start(buffer);
    })
    .catch(() => {});
}

// Unlock audio on gestures (every one, as the browser can suspend the
// context again, e.g. when the audio output changes), and fetch the files as
// soon as the pointer moves so the first hover doesn't wait for a download.
if (typeof window !== "undefined") {
  const unlock = () => {
    const c = context();
    if (c && c.state !== "running") c.resume().catch(() => {});
    preloadSounds();
  };
  for (const type of ["pointerdown", "keydown", "touchstart"]) {
    window.addEventListener(type, unlock, { capture: true });
  }
  window.addEventListener("pointermove", preloadSounds, { once: true });
}
