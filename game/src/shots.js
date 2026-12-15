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

// Pre-find n differences for a screenshot: kinds that read at contact-sheet
// size first (big recolour, appeared, vanished, resized), spread across the
// panel, away from the frame edges so the gold rings sit cleanly.
const READABLE = { recolored: 5, appeared: 4.5, vanished: 4, resized: 4.4, mirrored: 1.4, detail: 1.5, shifted: 1 };
function preFind(hunt, n) {
  const picked = [];
  const kindsUsed = new Set();
  while (picked.length < n) {
    let best = null;
    let bestScore = -Infinity;
    for (const d of hunt.diffs) {
      if (picked.includes(d)) continue;
      const spread = picked.length
        ? Math.min(...picked.map((p) => Math.hypot(d.x - p.x, (d.y - p.y) * 0.93)))
        : 0.5;
      const edge = Math.min(d.x, 1 - d.x, d.y, 1 - d.y);
      const score = (READABLE[d.kind] || 1) + spread * 7 + Math.min(edge, 0.18) * 4
        + Math.min(d.r, 0.12) * 6 - (kindsUsed.has(d.kind) ? 3.4 : 0);
      if (score > bestScore) { bestScore = score; best = d; }
    }
    picked.push(best);
    kindsUsed.add(best.kind);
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
    const last = found.find((d) => d.kind === 'appeared') || found[found.length - 1];
    hunt.floaters.push({ x: last.x, y: last.y - 0.1, text: '+240', life: 999 });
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
    hunt.lensOn = true;
    // park the lens on a recognisable chunk of scene, clear of every found
    // ring and of the hint ring, so nothing it should showcase is hidden
    const avoid = [...hunt.diffs.filter((d) => d.found), hinted];
    const spots = [[0.55, 0.4, 0.09], [0.18, 0.5, 0.04], [0.3, 0.42, 0.02], [0.22, 0.36, 0], [0.5, 0.58, 0], [0.24, 0.74, 0]];
    hunt.lensPos = spots
      .map(([x, y, bonus]) => ({ x, y, d: bonus + Math.min(...avoid.map((a) => Math.hypot(x - a.x, (y - a.y) * 0.93))) }))
      .sort((a, b) => b.d - a.d)[0];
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
    const last = found.find((d) => d.y > 0.55 && d.x > 0.3 && d.x < 0.75) || found[found.length - 1];
    hunt.floaters.push({ x: last.x, y: last.y - 0.1, text: '+300', life: 999 });
    G.overlay = 'journal';
    freezeMessage(`${kindPast(last.kind)} +300  COMBO x3`);
    return;
  }
  G.screen = 'map';
}
