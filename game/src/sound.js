// sound.js — synthesized darkroom sounds, no audio files.
// Shutter on every mark, a soft chime on a find, a hiss of burning film on
// a wrong click: the spent resource you can hear leaving.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = audio(); if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, freq) {
  const ac = audio(); if (!ac || muted) return;
  const n = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  shutter() { noiseBurst(0.05, 0.25, 3200); tone(180, 0.05, 'square', 0.05); },
  found(streak) { tone(660 + streak * 60, 0.16, 'sine', 0.14); tone(990 + streak * 60, 0.22, 'sine', 0.1, 0.07); },
  burnFilm() { noiseBurst(0.35, 0.2, 900); tone(220, 0.3, 'sawtooth', 0.05, 0, 90); },
  hint() { tone(440, 0.12, 'triangle', 0.1); tone(587, 0.18, 'triangle', 0.1, 0.1); },
  sceneCleared() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.12, i * 0.11)); },
  dawnCatchesYou() { tone(392, 0.5, 'sine', 0.12, 0, 196); noiseBurst(0.6, 0.12, 600); },
  uiClick() { tone(520, 0.06, 'triangle', 0.07); },
};
