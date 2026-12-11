import { Howl, Howler } from 'howler';

/**
 * Generates an offline-first PCM WAV data URI so Howler.js plays crisp tactile
 * game sound effects without external audio downloads or network latency.
 */
function buildWavDataUri(
  durationSec: number,
  sampleGenerator: (t: number, progress: number) => number
): string {
  const sampleRate = 22050;
  const numSamples = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const progress = i / numSamples;
    const raw = Math.max(-1, Math.min(1, sampleGenerator(t, progress)));
    view.setInt16(44 + i * 2, Math.floor(raw * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

type SfxName =
  | 'click'
  | 'docHover'
  | 'pageFlip'
  | 'highlight'
  | 'puzzleSolved'
  | 'levelEnter'
  | 'error'
  | 'stamp';

let soundBank: Record<SfxName, Howl> | null = null;
let lastHoverTimestamp = 0;

function getSoundBank(): Record<SfxName, Howl> | null {
  if (typeof window === 'undefined' || typeof btoa === 'undefined') {
    return null;
  }
  if (soundBank) return soundBank;

  const clickUri = buildWavDataUri(0.055, (t, p) => {
    const env = Math.pow(1 - p, 2.2);
    const freq = 520 - 260 * p;
    return Math.sin(2 * Math.PI * freq * t) * 0.35 * env;
  });

  const docHoverUri = buildWavDataUri(0.05, (t, p) => {
    const env = Math.sin(Math.PI * p) * 0.18;
    const brush = Math.sin(2 * Math.PI * 1150 * t) * 0.45 + (Math.random() * 2 - 1) * 0.35;
    return brush * env;
  });

  const pageFlipUri = buildWavDataUri(0.11, (t, p) => {
    const env = Math.sin(Math.PI * p) * (1 - p * 0.35);
    const paper = (Math.random() * 2 - 1) * 0.32 + Math.sin(2 * Math.PI * 760 * t) * 0.14;
    return paper * env * 0.46;
  });

  const highlightUri = buildWavDataUri(0.08, (t, p) => {
    const env = (1 - p) * Math.min(1, p * 8);
    const freq = 620 + 280 * p;
    return Math.sin(2 * Math.PI * freq * t) * 0.28 * env;
  });

  const puzzleSolvedUri = buildWavDataUri(0.36, (t, p) => {
    const env = Math.pow(1 - p, 1.35);
    const note =
      p < 0.33 ? 523.25 : p < 0.66 ? 659.25 : 783.99;
    const harmonic =
      Math.sin(2 * Math.PI * note * t) * 0.6 +
      Math.sin(2 * Math.PI * note * 2 * t) * 0.18;
    return harmonic * env * 0.42;
  });

  const levelEnterUri = buildWavDataUri(0.24, (t, p) => {
    const env = Math.pow(1 - p, 1.4);
    const freq = p < 0.45 ? 392 : 587.33;
    const chime = Math.sin(2 * Math.PI * freq * t) * 0.48;
    const whoosh = (Math.random() * 2 - 1) * 0.14 * Math.sin(Math.PI * p);
    return (chime + whoosh) * env;
  });

  const errorUri = buildWavDataUri(0.14, (t, p) => {
    const env = Math.pow(1 - p, 1.8);
    const freq = 220 - 55 * p;
    return Math.sin(2 * Math.PI * freq * t) * 0.32 * env;
  });

  const stampUri = buildWavDataUri(0.16, (t, p) => {
    const env = Math.pow(1 - p, 2.4);
    const thud = Math.sin(2 * Math.PI * (170 - 105 * p) * t) * 0.65;
    return thud * env;
  });

  soundBank = {
    click: new Howl({ src: [clickUri], format: ['wav'], volume: 0.45 }),
    docHover: new Howl({ src: [docHoverUri], format: ['wav'], volume: 0.3 }),
    pageFlip: new Howl({ src: [pageFlipUri], format: ['wav'], volume: 0.42 }),
    highlight: new Howl({ src: [highlightUri], format: ['wav'], volume: 0.38 }),
    puzzleSolved: new Howl({ src: [puzzleSolvedUri], format: ['wav'], volume: 0.55 }),
    levelEnter: new Howl({ src: [levelEnterUri], format: ['wav'], volume: 0.5 }),
    error: new Howl({ src: [errorUri], format: ['wav'], volume: 0.42 }),
    stamp: new Howl({ src: [stampUri], format: ['wav'], volume: 0.55 }),
  };

  return soundBank;
}

function playSfx(name: SfxName, muted: boolean): void {
  if (muted) return;
  try {
    Howler.mute(false);
    const bank = getSoundBank();
    bank?.[name].play();
  } catch {
    // Audio playback blocked before user gesture or unavailable in headless env
  }
}

export function syncHowlerMute(muted: boolean): void {
  try {
    Howler.mute(muted);
  } catch {
    // Ignore in non-browser environments
  }
}

export function playClick(muted: boolean): void {
  playSfx('click', muted);
}

export function playDocHover(muted: boolean): void {
  if (muted) return;
  const now = Date.now();
  if (now - lastHoverTimestamp < 140) return;
  lastHoverTimestamp = now;
  playSfx('docHover', muted);
}

export function playPageFlip(muted: boolean): void {
  playSfx('pageFlip', muted);
}

export function playHighlight(muted: boolean): void {
  playSfx('highlight', muted);
}

/** Phone haptics (Android Chrome; iOS ignores it). Respects the mute toggle. */
function buzz(muted: boolean, pattern: number | number[]): void {
  if (muted) return;
  try { navigator.vibrate?.(pattern); } catch { /* not supported */ }
}

export function playPuzzleSolved(muted: boolean): void {
  playSfx('puzzleSolved', muted);
  buzz(muted, [14, 60, 22]);
}

export function playLevelEnter(muted: boolean): void {
  playSfx('levelEnter', muted);
}

export function playSuccess(muted: boolean): void {
  playSfx('puzzleSolved', muted);
}

export function playError(muted: boolean): void {
  playSfx('error', muted);
  buzz(muted, 45);
}

export function playStamp(muted: boolean): void {
  playSfx('stamp', muted);
  buzz(muted, [30, 40, 60]);
}
