// The full campaign: 18 scenes in 3 chapters, and the builder dispatch
// that turns a scene definition into its layered element list.

import { makeRng } from './seeded-random.js';
import { resetIds } from './scene-kit.js';
import { HARBOR_SCENES, buildHarbor } from './scenes-harbor.js';
import { MARKET_SCENES, buildMarket } from './scenes-market.js';
import { OBSERVATORY_SCENES, buildObservatory } from './scenes-observatory.js';

export const CHAPTERS = [
  { num: 1, name: 'Harbor Dawn', color: '#f2a03d' },
  { num: 2, name: 'Market Noon', color: '#e4572e' },
  { num: 3, name: 'Observatory Night', color: '#9b5de5' },
];

export const SCENES = [...HARBOR_SCENES, ...MARKET_SCENES, ...OBSERVATORY_SCENES];

const BUILDERS = { harbor: buildHarbor, market: buildMarket, observatory: buildObservatory };

export function buildSceneElements(scene) {
  resetIds();
  return BUILDERS[scene.theme](scene, makeRng(scene.seed)).sort((a, b) => a.layer - b.layer);
}

export function sceneByNum(num) {
  return SCENES.find((s) => s.num === num) || SCENES[0];
}
