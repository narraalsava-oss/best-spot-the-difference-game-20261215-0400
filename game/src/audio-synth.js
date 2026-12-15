// All sound is synthesized with WebAudio: find chimes that climb with the
// combo, a soft thud for a miss, a harp arpeggio on a clear. No audio files.

import { G } from './game-state.js';

let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (G.muted) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  find(combo = 1) {
    const base = 660 * Math.pow(1.122, Math.min(combo, 8));
    tone(base, 0.22, 'sine', 0.14);
    tone(base * 1.5, 0.3, 'sine', 0.1, 0.06);
    tone(base * 2, 0.36, 'triangle', 0.07, 0.12);
  },
  miss() { tone(180, 0.22, 'triangle', 0.13, 0, 110); },
  hint() { tone(880, 0.18, 'sine', 0.08); tone(1174, 0.26, 'sine', 0.08, 0.1); },
  click() { tone(520, 0.07, 'triangle', 0.06); },
  buy() { tone(784, 0.14, 'triangle', 0.1); tone(1046, 0.2, 'triangle', 0.1, 0.08); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.42, 'sine', 0.11, i * 0.11)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, i * 0.16)); },
  tick() { tone(990, 0.05, 'square', 0.03); },
};
