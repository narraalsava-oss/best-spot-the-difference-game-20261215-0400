// Chapter 2 — Market Noon: six spice-market twin paintings under a bright
// midday sky. Stalls with striped awnings, jars, fruit piles, rugs and
// kites; decoys (odd but identical in both panels) start appearing here.

import { el, lanternString, skyline, crowd, propRow, clouds, birds } from './scene-kit.js';

const A = ['#d62828', '#f77f00', '#fcbf49', '#2a9d8f', '#9b2226', '#6a4c93', '#118ab2', '#e07a3f'];

export const MARKET_SCENES = [
  { id: 'm1', num: 7, name: 'Spice Arcade', chapter: 2, theme: 'market', diffs: 8, time: 180, seed: 2201, landmark: 'dome',
    palette: { sky: ['#8ecae6', '#caf0f8', '#fff3d6'], far: '#b08968', mid: '#8a5a33', ground: '#e6ccb2', ground2: '#d4a373', houses: ['#ffe5d9', '#f4e1c1', '#e8c39e', '#ffffff'], roofs: ['#9c6644', '#bc4749', '#2a9d8f'], accents: A, sun: '#ffea00' } },
  { id: 'm2', num: 8, name: 'Copper Bazaar', chapter: 2, theme: 'market', diffs: 8, time: 180, seed: 2202, landmark: 'clockTower',
    palette: { sky: ['#ffb703', '#ffd60a', '#fff8e1'], far: '#9c6644', mid: '#7f4f24', ground: '#e9d8a6', ground2: '#d9ae6a', houses: ['#faf0ca', '#f4d35e', '#ee964b', '#ffffff'], roofs: ['#9b2226', '#386641', '#6a4c93'], accents: A, sun: '#fff200' } },
  { id: 'm3', num: 9, name: 'Tea Garden Court', chapter: 2, theme: 'market', diffs: 9, time: 190, seed: 2203, landmark: 'dome',
    palette: { sky: ['#b7e4c7', '#d8f3dc', '#fff8e1'], far: '#74a57f', mid: '#52796f', ground: '#cad2c5', ground2: '#a3b18a', houses: ['#ffffff', '#d8f3dc', '#ffe5d9', '#f1fa8c'], roofs: ['#386641', '#bc4749', '#f77f00'], accents: A, sun: '#fff3b0' } },
  { id: 'm4', num: 10, name: 'Kite Square', chapter: 2, theme: 'market', diffs: 9, time: 190, seed: 2204, landmark: 'clockTower',
    palette: { sky: ['#90e0ef', '#ffffff', '#fff3d6'], far: '#7f8fc9', mid: '#5a6bb0', ground: '#f1fa8c', ground2: '#e9d8a6', houses: ['#ffffff', '#ffcfd2', '#a0c4ff', '#caffbf'], roofs: ['#d64570', '#457b9d', '#f77f00'], accents: A, sun: '#ffea00' } },
  { id: 'm5', num: 11, name: 'Dyehouse Lane', chapter: 2, theme: 'market', diffs: 10, time: 200, seed: 2205, landmark: 'dome',
    palette: { sky: ['#ffc8dd', '#ffdfba', '#fff3d6'], far: '#9d7bb8', mid: '#7a5a9e', ground: '#f4e1c1', ground2: '#e0b48c', houses: ['#ffcfd2', '#f1c0e8', '#cfbaf0', '#ffffff'], roofs: ['#9b5de5', '#d62828', '#118ab2'], accents: A, sun: '#ffd166' } },
  { id: 'm6', num: 12, name: 'Grand Souk Noon', chapter: 2, theme: 'market', diffs: 10, time: 200, seed: 2206, landmark: 'dome', festival: true,
    palette: { sky: ['#fb8500', '#ffb703', '#ffe8d6'], far: '#8a5a6b', mid: '#6b4257', ground: '#e6ccb2', ground2: '#cfa06f', houses: ['#ffd6a5', '#ffadad', '#fdffb6', '#caffbf'], roofs: ['#9b2226', '#6a4c93', '#2a9d8f'], accents: A, sun: '#ffe45e' } },
];

export function buildMarket(scene, rng) {
  const p = scene.palette;
  const out = [];
  out.push(el('sun', rng.range(0.1, 0.28), rng.range(0.12, 0.2), 0.16, p.sun, { layer: 0.2, diffable: true }));
  out.push(...clouds(rng, 'rgba(255,255,255,0.95)', 4));
  out.push(...birds(rng, '#3a2e4f', 4));
  out.push(el('ridge', 0.5, 0.46, 0.3, p.far, { layer: 1, seed: scene.seed }));
  out.push(...skyline(rng, p, 0.56, 9, 1.5));
  if (scene.landmark === 'clockTower') {
    out.push(el('clockTower', 0.5, 0.34, 0.5, '#f4e1c1', { layer: 2, c2: '#9b2226', diffable: true, seed: 9 }));
  } else {
    out.push(el('dome', rng.range(0.14, 0.86), 0.38, 0.44, '#f8f4ec', { layer: 2, c2: rng.pick(p.accents), diffable: true, seed: 4 }));
  }
  // kites overhead
  for (let i = 0; i < (scene.num === 10 ? 5 : 3); i++) {
    out.push(el('kite', rng.range(0.12, 0.88), rng.range(0.14, 0.34), rng.range(0.11, 0.15),
      rng.pick(p.accents), { layer: 2.5, diffable: true, flip: rng.chance(0.5), c2: rng.pick(p.accents) }));
  }
  // stall row
  const stalls = scene.festival ? 5 : 4;
  for (let i = 0; i < stalls; i++) {
    out.push(el('stall', 0.13 + i * (0.74 / Math.max(1, stalls - 1)), 0.68, rng.range(0.3, 0.36),
      rng.pick(p.accents), { layer: 3.5, diffable: true, flip: rng.chance(0.5), seed: rng.int(1, 999), c2: rng.pick(p.accents) }));
  }
  out.push(...lanternString(rng, p.accents, 0.12, 0.08, 9));
  out.push(...lanternString(rng, p.accents.slice().reverse(), 0.3, 0.06, 8, 'flag'));
  out.push(...crowd(rng, p.accents, 0.88, 5));
  out.push(...propRow(rng, ['jar', 'fruitPile', 'crate', 'rug', 'plant', 'barrel'], p.accents, 0.94, 8));
  out.push(el('cat', rng.range(0.15, 0.85), 0.95, 0.085, rng.pick(['#3a2e4f', '#e07a3f', '#8a5a33']),
    { layer: 6.5, diffable: true, flip: rng.chance(0.5) }));
  out.push(el('umbrella', rng.range(0.1, 0.9), 0.82, 0.17, rng.pick(p.accents),
    { layer: 5.5, diffable: true, flip: rng.chance(0.5) }));
  out.push(el('sign', rng.range(0.08, 0.92), 0.78, 0.14, '#7f4f24', { layer: 5.5, diffable: true, c2: rng.pick(p.accents) }));
  // decoys: odd-looking but identical in both panels, chapter 2+
  out.push(el('jar', rng.range(0.1, 0.9), 0.9, 0.1, '#00c2a8', { layer: 6, decoy: true, seed: 42 }));
  out.push(el('kite', rng.range(0.15, 0.85), 0.2, 0.12, '#111111', { layer: 2.6, decoy: true, c2: '#ffffff' }));
  return out;
}
