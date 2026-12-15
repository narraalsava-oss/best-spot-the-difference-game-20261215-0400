// Chapter 3 — Observatory Night: six starlit twin paintings. Differences
// here are smaller and quieter; decoys multiply and the last scene, The
// Grand Observatory, hides twelve changes among telescopes and comets.

import { el, lanternString, crowd, propRow, birds } from './scene-kit.js';

const A = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5', '#fee440', '#00bbf9'];

export const OBSERVATORY_SCENES = [
  { id: 'o1', num: 13, name: 'Moonrise Dome', chapter: 3, theme: 'observatory', diffs: 10, time: 210, seed: 3301, landmark: 'dome',
    palette: { sky: ['#14213d', '#27406e', '#4a5a8a'], far: '#2b3a67', mid: '#1f2a4d', ground: '#24365e', ground2: '#182747', houses: ['#33415c'], roofs: ['#5a6bb0'], accents: A, sun: '#f8f4ec' } },
  { id: 'o2', num: 14, name: 'Comet Terrace', chapter: 3, theme: 'observatory', diffs: 10, time: 210, seed: 3302, landmark: 'telescope',
    palette: { sky: ['#0d1b3e', '#1d3557', '#457b9d'], far: '#26436e', mid: '#1a2f52', ground: '#1d3557', ground2: '#12233d', houses: ['#2b3a67'], roofs: ['#457b9d'], accents: A, sun: '#f8f4ec' } },
  { id: 'o3', num: 15, name: 'Astrolabe Hill', chapter: 3, theme: 'observatory', diffs: 11, time: 220, seed: 3303, landmark: 'astrolabe',
    palette: { sky: ['#1b1035', '#3a2a6e', '#6a4c93'], far: '#3a2a6e', mid: '#2a1e52', ground: '#2f2456', ground2: '#1f183e', houses: ['#3a2a6e'], roofs: ['#9b5de5'], accents: A, sun: '#f8f4ec' } },
  { id: 'o4', num: 16, name: 'Eclipse Garden', chapter: 3, theme: 'observatory', diffs: 11, time: 220, seed: 3304, landmark: 'dome',
    palette: { sky: ['#10002b', '#240046', '#5a189a'], far: '#3c096c', mid: '#2a0650', ground: '#2a1a4a', ground2: '#1b1035', houses: ['#3c096c'], roofs: ['#9d4edd'], accents: A, sun: '#ffe45e' } },
  { id: 'o5', num: 17, name: 'Nebula Balcony', chapter: 3, theme: 'observatory', diffs: 12, time: 230, seed: 3305, landmark: 'telescope',
    palette: { sky: ['#03045e', '#023e8a', '#0077b6'], far: '#023e8a', mid: '#012a5e', ground: '#013a63', ground2: '#012a47', houses: ['#023e8a'], roofs: ['#00b4d8'], accents: A, sun: '#f8f4ec' } },
  { id: 'o6', num: 18, name: 'The Grand Observatory', chapter: 3, theme: 'observatory', diffs: 12, time: 240, seed: 3306, landmark: 'dome', festival: true,
    palette: { sky: ['#16265c', '#2c4478', '#5a7bb0'], far: '#2c4478', mid: '#1f3260', ground: '#2c4470', ground2: '#1c2c50', houses: ['#33415c'], roofs: ['#5bc0be'], accents: A, sun: '#f8f4ec' } },
];

export function buildObservatory(scene, rng) {
  const p = scene.palette;
  const out = [];
  out.push(el('moon', rng.range(0.76, 0.88), rng.range(0.13, 0.2), 0.16, '#f8f4ec', { layer: 0.2, diffable: true }));
  for (let i = 0; i < 3; i++) {
    out.push(el('planet', rng.range(0.1, 0.9), rng.range(0.1, 0.36), rng.range(0.07, 0.12),
      rng.pick(p.accents), { layer: 0.6, diffable: true, flip: rng.chance(0.5), c2: rng.pick(p.accents) }));
  }
  out.push(el('comet', rng.range(0.2, 0.6), rng.range(0.12, 0.24), 0.16, '#aee7ff',
    { layer: 0.7, diffable: true, flip: rng.chance(0.5) }));
  out.push(...birds(rng, '#aee7ff', 3));
  out.push(el('ridge', 0.5, 0.56, 0.36, p.far, { layer: 1, seed: scene.seed }));
  // pine trees on the hill
  for (let i = 0; i < 7; i++) {
    out.push(el('tree', 0.05 + i * 0.15 + rng.range(-0.03, 0.03), rng.range(0.6, 0.72),
      rng.range(0.2, 0.3), rng.pick(['#14532d', '#166534', '#1b4332']),
      { layer: 2, diffable: i % 2 === 0, seed: rng.int(1, 999) }));
  }
  if (scene.landmark === 'dome') {
    out.push(el('dome', scene.festival ? 0.5 : rng.range(0.3, 0.7), 0.52, scene.festival ? 0.52 : 0.44,
      '#e8e3d5', { layer: 2.5, c2: rng.pick(p.accents), diffable: true, seed: 6 }));
  } else if (scene.landmark === 'astrolabe') {
    out.push(el('astrolabe', 0.5, 0.48, 0.46, '#c9a227', { layer: 2.5, diffable: true, seed: 8 }));
  }
  out.push(el('telescope', rng.range(0.14, 0.3), 0.72, 0.3, '#c9a227',
    { layer: 4, diffable: true, flip: false, c2: '#8a5a33' }));
  out.push(el('telescope', rng.range(0.7, 0.88), 0.74, 0.26, '#b08968',
    { layer: 4, diffable: true, flip: true, c2: '#5a4a72' }));
  out.push(...lanternString(rng, p.accents, 0.34, 0.07, 9));
  out.push(...crowd(rng, p.accents, 0.9, scene.festival ? 6 : 5));
  out.push(...propRow(rng, ['lanternPost', 'crate', 'jar', 'plant', 'barrel'], p.accents, 0.94, 7));
  out.push(el('cat', rng.range(0.2, 0.8), 0.95, 0.085, '#e8e3d5',
    { layer: 6.5, diffable: true, flip: rng.chance(0.5) }));
  out.push(el('sign', rng.range(0.08, 0.92), 0.82, 0.13, '#5a4a33', { layer: 5.5, diffable: true, c2: rng.pick(p.accents) }));
  out.push(el('umbrella', rng.range(0.12, 0.88), 0.84, 0.15, rng.pick(p.accents),
    { layer: 5.5, diffable: true, flip: rng.chance(0.5) }));
  // decoys: a teal planet and a black cat, identical in both panels
  out.push(el('planet', rng.range(0.15, 0.85), 0.26, 0.09, '#00c2a8', { layer: 0.65, decoy: true, c2: '#ffffff' }));
  out.push(el('cat', rng.range(0.1, 0.9), 0.96, 0.08, '#111111', { layer: 6.6, decoy: true }));
  return out;
}
