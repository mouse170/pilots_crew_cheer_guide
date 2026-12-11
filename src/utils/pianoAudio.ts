import type { AudienceZoneId } from '../data/arena';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playPianoNote(
  freqHz: number,
  variant: 'rick_piano' | 'toy_piano' = 'toy_piano'
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.connect(ctx.destination);

  if (variant === 'rick_piano') {
    master.gain.setValueAtTime(0.001, now);
    master.gain.exponentialRampToValueAtTime(0.18, now + 0.012);
    master.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freqHz, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freqHz * 2, now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.25, now);

    osc1.connect(master);
    osc2.connect(g2);
    g2.connect(master);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.44);
    osc2.stop(now + 0.44);
    return;
  }

  // Toy piano chime: crisp bell-like tine overtone
  master.gain.setValueAtTime(0.001, now);
  master.gain.exponentialRampToValueAtTime(0.16, now + 0.006);
  master.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);

  const fundamental = ctx.createOscillator();
  fundamental.type = 'triangle';
  fundamental.frequency.setValueAtTime(freqHz, now);

  const tine = ctx.createOscillator();
  tine.type = 'sine';
  tine.frequency.setValueAtTime(freqHz * 2.756, now);

  const tineGain = ctx.createGain();
  tineGain.gain.setValueAtTime(0.18, now);
  tineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  fundamental.connect(master);
  tine.connect(tineGain);
  tineGain.connect(master);

  fundamental.start(now);
  tine.start(now);
  fundamental.stop(now + 0.32);
  tine.stop(now + 0.14);
}

// "Never Gonna Give You Up" chorus hook in C major (C4..A4)
const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const F4 = 349.23;
const G4 = 392.0;
const A4 = 440.0;

const NEVER_GONNA_MELODY_HZ = [
  C4, D4, F4, D4, A4, A4, G4,
  C4, D4, F4, D4, G4, G4, F4, E4, D4,
  C4, D4, F4, D4, F4, G4, E4, D4, C4, C4, G4, F4,
];

let rickStepIndex = 0;

export function playNextRickNote(): void {
  const freq = NEVER_GONNA_MELODY_HZ[rickStepIndex % NEVER_GONNA_MELODY_HZ.length];
  rickStepIndex = (rickStepIndex + 1) % NEVER_GONNA_MELODY_HZ.length;
  playPianoNote(freq, 'rick_piano');
}

// Toy piano scale frequencies mapped to the 13 zone buttons (without changing UI)
// Row 1 (R–L): C5 D5 E5 F5 G5 A5 B5
// Row 2 (K–D): C4 D4 E4 F4 G4 A4
export const ZONE_TOY_PIANO_HZ: Partial<Record<AudienceZoneId, number>> = {
  R: 523.25, // C5
  Q: 587.33, // D5
  P: 659.25, // E5
  O: 698.46, // F5
  N: 783.99, // G5
  M: 880.0,  // A5
  L: 987.77, // B5
  K: 261.63, // C4
  '1F_H': 293.66, // D4
  '1F_G': 329.63, // E4
  '1F_F': 349.23, // F4
  '1F_E': 392.0,  // G4
  '1F_D': 440.0,  // A4
};

// Physical keyboard mapping for toy piano Easter egg (1-octave + zone letters)
export const KEYBOARD_TOY_PIANO_HZ: Record<string, number> = {
  // Standard home-row piano keys (C5–C6)
  a: 523.25, // C5
  s: 587.33, // D5
  d: 659.25, // E5
  f: 698.46, // F5
  g: 783.99, // G5
  h: 880.0,  // A5
  j: 987.77, // B5
  k: 1046.5, // C6
  l: 1174.66, // D6

  // Number row 1–8 (C5–C6)
  '1': 523.25,
  '2': 587.33,
  '3': 659.25,
  '4': 698.46,
  '5': 783.99,
  '6': 880.0,
  '7': 987.77,
  '8': 1046.5,

  // Zone letters Row 1 (R Q P O N M)
  r: 523.25,
  q: 587.33,
  p: 659.25,
  o: 698.46,
  n: 783.99,
  m: 880.0,
  e: 659.25,
};

/**
 * Web Audio 80s synth arrangement of "Never Gonna Give You Up" full chorus hook
 * ("Never gonna give you up" -> "Never gonna let you down" -> "Never gonna run around and desert you")
 * Returns a cleanup function to stop playback immediately.
 */
export function startRickrollSong(onStep?: (step: number) => void): () => void {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  // 113 BPM -> 16th note ~ 135ms
  const stepMs = 135;
  let step = 0;
  let stopped = false;

  const F2 = 87.31;
  const G2 = 98.0;
  const A2 = 110.0;
  const E2 = 82.41;

  // 64-step (4-bar) full chorus:
  // Steps 0-15:  Never gonna give you up
  // Steps 16-31: Never gonna let you down
  // Steps 32-63: Never gonna run around and desert you
  const pattern: Array<[number | null, number | null, boolean]> = [
    // Bar 1: Never gonna give you up
    [C4, F2, true],   [D4, null, false], [F4, F2, false],  [D4, null, false],
    [A4, G2, true],   [null, null, false],[A4, G2, false], [null, null, false],
    [G4, A2, true],   [null, null, false],[null, A2, false],[null, null, false],
    [null, E2, true], [null, null, false],[null, E2, false],[null, null, false],

    // Bar 2: Never gonna let you down
    [C4, F2, true],   [D4, null, false], [F4, F2, false],  [D4, null, false],
    [G4, G2, true],   [null, null, false],[G4, G2, false], [null, null, false],
    [F4, A2, true],   [null, null, false],[E4, A2, false], [D4, null, false],
    [null, E2, true], [null, null, false],[null, E2, false],[null, null, false],

    // Bar 3: Never gonna run around
    [C4, F2, true],   [D4, null, false], [F4, F2, false],  [D4, null, false],
    [F4, G2, true],   [null, null, false],[G4, G2, false], [null, null, false],
    [E4, A2, true],   [null, null, false],[D4, A2, false], [C4, null, false],
    [null, E2, true], [null, null, false],[C4, E2, false], [null, null, false],

    // Bar 4: and desert you (resolving on G4 -> F4)
    [G4, F2, true],   [null, null, false],[null, F2, false],[null, null, false],
    [F4, G2, true],   [null, null, false],[null, G2, false],[null, null, false],
    [null, A2, true], [null, null, false],[null, A2, false],[null, null, false],
    [null, G2, true], [null, null, false],[null, G2, false],[null, null, false],
  ];

  const playDrum = (isKick: boolean, isSnare: boolean) => {
    const now = ctx.currentTime;
    if (isKick) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    if (isSnare) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.07);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  };

  const playBass = (freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  };

  const tick = () => {
    if (stopped) return;
    const idx = step % pattern.length;
    const [melody, bass, accent] = pattern[idx];
    if (melody) playPianoNote(melody, 'rick_piano');
    if (bass) playBass(bass);
    playDrum(accent, idx % 8 === 4);
    if (onStep) onStep(step);
    step += 1;
  };

  tick();
  const timerId = window.setInterval(tick, stepMs);

  return () => {
    stopped = true;
    window.clearInterval(timerId);
  };
}
