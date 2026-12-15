// Chapter 1 — Harbor Dawn: six twin paintings of a lantern-lit harbour at
// sunrise. Each scene has its own palette, landmark and prop mix; the
// builder layers sky, far shore, skyline, water, boats and dock foreground.

import { el, lanternString, skyline, crowd, propRow, clouds, birds } from './scene-kit.js';

const A = ['#e4572e', '#f2a03d', '#2a9d8f', '#e9c46a', '#d64570', '#457b9d', '#7fb069', '#9b5de5'];

export const HARBOR_SCENES = [
  { id: 'h1', num: 1, name: 'Lantern Quay', chapter: 1, theme: 'harbor', diffs: 5, time: 150, seed: 1101, landmark: 'lighthouse',
    palette: { sky: ['#ffd9a0', '#ffb4a2', '#fff3d6'], far: '#8e7cc3', mid: '#5d6fa8', ground: '#2a9d8f', ground2: '#1d7a6f', houses: ['#f4e1c1', '#e8b4b8', '#a8dadc', '#f1fa8c'], roofs: ['#c1666b', '#457b9d', '#e4572e'], accents: A, sun: '#ffdf6b' } },
  { id: 'h2', num: 2, name: 'Gullwater Steps', chapter: 1, theme: 'harbor', diffs: 5, time: 150, seed: 1102, landmark: 'clockTower',
    palette: { sky: ['#aee7ff', '#d8f3dc', '#fff8e1'], far: '#74a9cf', mid: '#4a7c9b', ground: '#3aa6a0', ground2: '#2b7f7a', houses: ['#ffffff', '#ffe5d9', '#d8f3dc', '#caf0f8'], roofs: ['#e4572e', '#2a9d8f', '#f2a03d'], accents: A, sun: '#fff3b0' } },
  { id: 'h3', num: 3, name: "Sailmaker's Row", chapter: 1, theme: 'harbor', diffs: 6, time: 160, seed: 1103, landmark: 'lighthouse',
    palette: { sky: ['#ffc8dd', '#ffdfba', '#fff3d6'], far: '#9d7bb8', mid: '#6a5a9e', ground: '#457b9d', ground2: '#335e7a', houses: ['#ffcfd2', '#f1c0e8', '#cfbaf0', '#a3c4f3'], roofs: ['#9b5de5', '#d64570', '#457b9d'], accents: A, sun: '#ffd166' } },
  { id: 'h4', num: 4, name: 'Tidebell Pier', chapter: 1, theme: 'harbor', diffs: 7, time: 170, seed: 1104, landmark: 'dome',
    palette: { sky: ['#f9dc5c', '#f4a261', '#ffe8d6'], far: '#7f6a93', mid: '#5a4a72', ground: '#2a9d8f', ground2: '#1f7568', houses: ['#ffe8d6', '#f4d35e', '#ee964b', '#faf0ca'], roofs: ['#9c6644', '#bc4749', '#386641'], accents: A, sun: '#fff200' } },
  { id: 'h5', num: 5, name: 'Mistral Boats', chapter: 1, theme: 'harbor', diffs: 8, time: 180, seed: 1105, landmark: 'lighthouse',
    palette: { sky: ['#90e0ef', '#caf0f8', '#ffffff'], far: '#5e8fb8', mid: '#3d6e96', ground: '#0077b6', ground2: '#005f8f', houses: ['#ffffff', '#ade8f4', '#ffe5d9', '#d8f3dc'], roofs: ['#023e8a', '#e4572e', '#2a9d8f'], accents: A, sun: '#ffea00' } },
  { id: 'h6', num: 6, name: 'Festival Harbor', chapter: 1, theme: 'harbor', diffs: 10, time: 200, seed: 1106, landmark: 'lighthouse', festival: true,
    palette: { sky: ['#ffb703', '#fb8500', '#ffe8d6'], far: '#6a4c93', mid: '#4a3570', ground: '#118ab2', ground2: '#0b6e8f', houses: ['#ffd6a5', '#ffadad', '#caffbf', '#a0c4ff'], roofs: ['#d64570', '#6a4c93', '#e4572e'], accents: A, sun: '#ffe45e' } },
];

export function buildHarbor(scene, rng) {
  const p = scene.palette;
  const out = [];
  out.push(el('sun', rng.range(0.68, 0.86), rng.range(0.14, 0.22), 0.17, p.sun, { layer: 0.2, diffable: true }));
  out.push(...clouds(rng, 'rgba(255,255,255,0.92)', 5));
  out.push(...birds(rng, '#33415c', scene.festival ? 6 : 4));
  out.push(el('ridge', 0.5, 0.52, 0.34, p.far, { layer: 1, seed: scene.seed }));
  out.push(...skyline(rng, p, 0.62, 9, 1.5));
  // landmark
  if (scene.landmark === 'lighthouse') {
    out.push(el('lighthouse', scene.festival ? 0.88 : rng.range(0.1, 0.9), 0.42, 0.44, '#f8f4ec',
      { layer: 2, c2: rng.pick(p.accents), diffable: true, seed: 7 }));
  } else if (scene.landmark === 'clockTower') {
    out.push(el('clockTower', 0.82, 0.4, 0.46, '#f4e1c1', { layer: 2, c2: '#c1666b', diffable: true, seed: 3 }));
  } else {
    out.push(el('dome', 0.16, 0.44, 0.4, '#f4e1c1', { layer: 2, c2: '#2a9d8f', diffable: true, seed: 5 }));
  }
  // boats on the water
  const boats = scene.festival ? 5 : 4;
  for (let i = 0; i < boats; i++) {
    out.push(el('boat', 0.12 + i * (0.76 / Math.max(1, boats - 1)) + rng.range(-0.03, 0.03),
      rng.range(0.66, 0.78), rng.range(0.16, 0.24), rng.pick(p.accents),
      { layer: 3.5, diffable: true, flip: rng.chance(0.5), seed: rng.int(1, 999), c2: rng.pick(p.accents) }));
  }
  for (let i = 0; i < 7; i++) {
    out.push(el('wave', rng.range(0.05, 0.95), rng.range(0.66, 0.86), rng.range(0.05, 0.09),
      'rgba(255,255,255,0.75)', { layer: 3, seed: rng.int(1, 99) }));
  }
  out.push(el('buoy', rng.range(0.15, 0.85), 0.84, 0.09, '#e4572e', { layer: 4, diffable: true, c2: '#ffffff' }));
  out.push(el('fish', rng.range(0.2, 0.8), 0.7, 0.08, rng.pick(p.accents), { layer: 4, diffable: true, flip: rng.chance(0.5) }));
  // dock foreground
  out.push(...lanternString(rng, p.accents, 0.1, 0.07, scene.festival ? 9 : 7));
  if (scene.festival) out.push(...lanternString(rng, p.accents.slice().reverse(), 0.24, 0.06, 8, 'flag'));
  out.push(...crowd(rng, p.accents, 0.9, scene.festival ? 6 : 4));
  out.push(...propRow(rng, ['crate', 'barrel', 'jar', 'plant', 'lanternPost'], p.accents, 0.93, 7));
  out.push(el('cat', rng.range(0.2, 0.8), 0.94, 0.085, rng.pick(['#3a2e4f', '#e07a3f', '#5a4a72']),
    { layer: 6.5, diffable: true, flip: rng.chance(0.5) }));
  out.push(el('umbrella', rng.range(0.12, 0.88), 0.85, 0.16, rng.pick(p.accents),
    { layer: 5.5, diffable: true, flip: rng.chance(0.5) }));
  out.push(el('sign', rng.range(0.08, 0.92), 0.8, 0.13, '#8a5a33', { layer: 5.5, diffable: true, c2: rng.pick(p.accents) }));
  return out;
}
