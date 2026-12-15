// The difference list is the single source of truth: it drives the right
// panel's mutations, the click zones, the FOUND/LEFT counter and hints.
// Seven kinds, spread apart, fair but not obvious; later chapters hide
// smaller, quieter changes.

import { makeRng } from './seeded-random.js';
import { el } from './scene-kit.js';

export const KINDS = [
  { id: 'vanished', label: 'Vanished', past: 'Something vanished!' },
  { id: 'appeared', label: 'Appeared', past: 'Something appeared!' },
  { id: 'recolored', label: 'Recolored', past: 'Recolored!' },
  { id: 'resized', label: 'Resized', past: 'Resized!' },
  { id: 'mirrored', label: 'Mirrored', past: 'Mirrored!' },
  { id: 'detail', label: 'Detail', past: 'A detail changed!' },
  { id: 'shifted', label: 'Shifted', past: 'It shifted!' },
];

// Types drawn asymmetric enough that mirroring reads clearly.
const MIRRORABLE = new Set(['boat', 'figure', 'cat', 'kite', 'umbrella', 'sign', 'telescope',
  'bird', 'fish', 'house', 'stall', 'flag', 'comet', 'planet', 'lighthouse', 'dome']);
// Types whose painter has a toggleable small detail.
const DETAILABLE = new Set(['house', 'boat', 'lantern', 'stall', 'jar', 'dome', 'tree', 'figure',
  'cat', 'umbrella', 'sign', 'telescope', 'clockTower', 'kite', 'plant', 'crate', 'barrel',
  'buoy', 'fish', 'lighthouse', 'astrolabe', 'moon', 'planet']);

const APPEAR_POOL = [
  { t: 'cat', s: 0.095 }, { t: 'jar', s: 0.105 }, { t: 'lantern', s: 0.075 },
  { t: 'kite', s: 0.14 }, { t: 'plant', s: 0.105 }, { t: 'bird', s: 0.06 },
  { t: 'crate', s: 0.105 }, { t: 'fruitPile', s: 0.105 }, { t: 'buoy', s: 0.1 },
];

// Where an appeared prop plausibly sits, as a y band per type. The rolled
// grid spot is remapped into the band, so a crate never floats in the sky
// and a buoy always rides the water.
const APPEAR_BAND = {
  cat: [0.8, 0.93], jar: [0.8, 0.93], plant: [0.8, 0.93], crate: [0.8, 0.93],
  fruitPile: [0.8, 0.93], buoy: [0.68, 0.84],
  lantern: [0.14, 0.34], kite: [0.14, 0.34], bird: [0.12, 0.3],
};
// Props that belong to another chapter get swapped for a local one.
const APPEAR_SWAP = {
  market: { buoy: 'fruitPile', bird: 'kite' },
  observatory: { buoy: 'jar', fruitPile: 'crate' },
  harbor: { fruitPile: 'crate' },
};

function dist(a, b) {
  const dx = a.x - b.x;
  const dy = (a.y - b.y) * 0.93;
  return Math.hypot(dx, dy);
}

/**
 * Choose `count` differences for a scene. Returns { diffs, extra } where
 * extra holds elements that only exist in the right panel ('appeared').
 * Each diff: { id, kind, x, y, r, elementId, mutation }.
 */
export function chooseDifferences(scene, elements, count, seed) {
  const rng = makeRng(seed);
  const subtle = scene.chapter; // 1 loud .. 3 quiet
  const candidates = rng.shuffle(elements.filter((e) => e.diffable && !e.decoy && e.s >= 0.045
    && e.x >= 0.055 && e.x <= 0.945 && e.y >= 0.06 && e.y <= 0.96));
  const kinds = [];
  while (kinds.length < count) kinds.push(...rng.shuffle(KINDS.map((k) => k.id)));
  kinds.length = count;

  const diffs = [];
  const extra = [];
  const used = new Set();
  let minDist = 0.17;

  const farEnough = (pt) => diffs.every((d) => dist(d, pt) >= minDist);

  for (const kind of kinds) {
    let placed = null;
    for (let relax = 0; relax < 4 && !placed; relax++) {
      minDist = 0.17 - relax * 0.02;
      if (kind === 'appeared') {
        // find a quiet spot on a coarse grid, away from other differences
        const spots = [];
        for (let gx = 0.1; gx <= 0.91; gx += 0.09) {
          for (let gy = 0.16; gy <= 0.93; gy += 0.11) spots.push({ x: gx, y: gy });
        }
        for (const spot of rng.shuffle(spots)) {
          if (!farEnough(spot)) continue;
          const proto = rng.pick(APPEAR_POOL);
          const t = (APPEAR_SWAP[scene.theme] || {})[proto.t] || proto.t;
          const band = APPEAR_BAND[t] || [0.6, 0.93];
          const y = band[0] + ((spot.y - 0.16) / 0.77) * (band[1] - band[0]);
          const e = el(t, spot.x, y, proto.s, rng.pick(scene.palette.accents),
            { layer: 6.2, diffable: true, flip: rng.chance(0.5), seed: rng.int(1, 999), c2: rng.pick(scene.palette.accents) });
          e.id = 9000 + extra.length;
          extra.push(e);
          placed = { kind, x: spot.x, y, r: 0.06, elementId: e.id, mutation: { onlyRight: true } };
          break;
        }
      } else {
        for (const e of candidates) {
          if (used.has(e.id) || !farEnough(e)) continue;
          if (kind === 'mirrored' && !MIRRORABLE.has(e.t)) continue;
          if (kind === 'detail' && !DETAILABLE.has(e.t)) continue;
          if (kind === 'vanished' && e.s > 0.34) continue; // never vanish the landmark
          used.add(e.id);
          const mutation = {};
          if (kind === 'vanished') mutation.hide = true;
          if (kind === 'recolored') {
            const pool = scene.palette.accents.filter((c) => c !== e.c);
            mutation.color = rng.pick(pool);
          }
          if (kind === 'resized') {
            const f = subtle === 1 ? 1.5 : subtle === 2 ? 1.42 : 1.34;
            mutation.scale = rng.chance(0.5) ? f : 1 / f;
          }
          if (kind === 'mirrored') mutation.flip = true;
          if (kind === 'detail') mutation.detail = !e.detail;
          if (kind === 'shifted') mutation.dx = (subtle === 1 ? 0.05 : subtle === 2 ? 0.042 : 0.034) * (rng.chance(0.5) ? 1 : -1);
          placed = {
            kind, x: e.x + (mutation.dx || 0) / 2, y: e.y,
            r: Math.max(0.05, e.s * 0.55), elementId: e.id, mutation,
          };
          break;
        }
      }
    }
    if (placed) diffs.push({ id: diffs.length, found: false, ...placed });
  }
  return { diffs, extra };
}

export function kindLabel(id) {
  return (KINDS.find((k) => k.id === id) || {}).label || id;
}
export function kindPast(id) {
  return (KINDS.find((k) => k.id === id) || {}).past || 'Found!';
}
