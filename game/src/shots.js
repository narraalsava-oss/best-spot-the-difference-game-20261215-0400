// Screenshot presets (?shot=cover|map|shop|boss): deterministic real game
// states that showcase a different system per frame — core hunt, campaign
// map, hint+lens+shop, boss scene+journal. Nothing here is faked art; the
// presets only set profile/hunt state the real game could reach.

import { G, say } from './game-state.js';
import { startCampaign } from './hunt-loop.js';
import { kindPast, kindLabel } from './differences.js';
import { SCENES } from './scenes-all.js';

function presetProfile() {
  const p = G.profile;
  p.coins = 860;
  p.unlocked = 12;
  const stars = [3, 3, 2, 3, 2, 3, 3, 3, 3, 3, 3]; // 31 of 54
  stars.forEach((s, i) => {
    p.stars[SCENES[i].id] = s;
    p.stamps[SCENES[i].id] = true;
  });
  ['first-clear', 'find-25', 'find-100', 'combo-6', 'no-hint', 'three-star', 'harbor-done']
    .forEach((id) => { p.achievements[id] = true; });
  p.upgrades = { lens: 2, hint: 1, candle: 2, heart: 1, guard: 1, decoy: 1, polish: 3, charm: 1 };
  p.kindsFound = { vanished: 24, appeared: 19, recolored: 27, resized: 21, mirrored: 16, detail: 22, shifted: 18 };
  p.totalFound = 147;
  p.totalMisses = 31;
  p.scenesCleared = 23;
  p.bestCombo = 9;
  p.daily = { lastDate: '', streak: 5, bestStreak: 9, cleared: 23 };
  p.endlessBest = 2840;
}

// Pre-find n differences, spread across the panel with varied kinds.
function preFind(hunt, n) {
  const pool = hunt.diffs.filter((d) => d.y > 0.17 && d.x > 0.07 && d.x < 0.93);
  const sorted = (pool.length >= n ? pool : hunt.diffs).slice()
    .sort((a, b) => (a.x + a.y * 0.6) - (b.x + b.y * 0.6));
  const picked = [];
  const kindsUsed = new Set();
  for (let i = 0; i < n; i++) {
    const idx = Math.floor((i + 0.5) * sorted.length / n);
    let cand = sorted[idx];
    if (kindsUsed.has(cand.kind)) {
      const alt = sorted.find((d) => !picked.includes(d) && !kindsUsed.has(d.kind));
      if (alt) cand = alt;
    }
    picked.push(cand);
    kindsUsed.add(cand.kind);
  }
  for (const d of picked) d.found = true;
  hunt.found = picked.length;
  return picked;
}

function freezeMessage(text) {
  say(text);
  G.messageUntil = Number.MAX_SAFE_INTEGER;
}

export function applyShot(name) {
  presetProfile();
  if (name === 'map') {
    G.screen = 'map';
    G.overlay = null;
    G.message = '';
    return;
  }
  if (name === 'cover') {
    const hunt = startCampaign(6); // Festival Harbor, 10 differences
    const found = preFind(hunt, 4);
    hunt.combo = 4; hunt.bestStreak = 4;
    hunt.score = 1240;
    hunt.timeLeft = 107; hunt.timeTotal = 180;
    hunt.hearts = 3; hunt.maxHearts = 3;
    hunt.hintsLeft = 2;
    const last = found[found.length - 1];
    hunt.floaters.push({ x: last.x, y: last.y - 0.06, text: '+240', life: 999 });
    freezeMessage(`${kindPast(last.kind)} +240  COMBO x2`);
    return;
  }
  if (name === 'shop') {
    const hunt = startCampaign(11); // Dyehouse Lane, 10 differences
    preFind(hunt, 3);
    hunt.combo = 3; hunt.bestStreak = 3;
    hunt.score = 860;
    hunt.timeLeft = 132; hunt.timeTotal = 200;
    hunt.hearts = 3; hunt.maxHearts = 4;
    hunt.hintsLeft = 2; hunt.hintUsed = 1;
    const unfound = hunt.diffs.filter((d) => !d.found);
    const hinted = unfound.find((d) => d.x > 0.58 && d.x < 0.84 && d.y > 0.42 && d.y < 0.72) || unfound[0];
    hunt.hintRing = { diff: hinted, until: Number.MAX_SAFE_INTEGER };
    const lensTarget = unfound.find((d) => d.x > 0.26 && d.x < 0.5 && d.y > 0.34 && d.y < 0.6
      && Math.hypot(d.x - hinted.x, d.y - hinted.y) > 0.34)
      || unfound.find((d) => d.y > 0.25 && d.y < 0.75) || unfound[1];
    hunt.lensOn = true;
    // park the lens over the busy stall row so the zoom shows goods, not sky
    hunt.lensPos = { x: Math.min(0.44, Math.max(0.3, lensTarget.x)), y: 0.67 };
    G.overlay = 'shop';
    freezeMessage(`Hint: something ${kindLabel(hinted.kind)} inside the gold ring.`);
    return;
  }
  if (name === 'boss') {
    const hunt = startCampaign(18); // The Grand Observatory, 12 differences
    const found = preFind(hunt, 7);
    hunt.combo = 6; hunt.bestStreak = 6;
    hunt.score = 2140;
    hunt.timeLeft = 154; hunt.timeTotal = 240;
    hunt.hearts = 3; hunt.maxHearts = 4;
    hunt.hintsLeft = 1; hunt.hintUsed = 1;
    const last = found[found.length - 1];
    hunt.floaters.push({ x: last.x, y: last.y - 0.06, text: '+300', life: 999 });
    G.overlay = 'journal';
    freezeMessage(`${kindPast(last.kind)} +300  COMBO x3`);
    return;
  }
  G.screen = 'map';
}
