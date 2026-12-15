// The hunt itself: starting scenes in every mode, resolving a mark attempt
// against the difference list, timer/hearts/combo pressure, hints, and
// win/lose settlement (stars, coins, stamps, unlocks, achievements).

import { G, say } from './game-state.js';
import { SCENES, sceneByNum, buildSceneElements } from './scenes-all.js';
import { chooseDifferences, kindPast, kindLabel } from './differences.js';
import { hashSeed } from './seeded-random.js';
import { saveProfile } from './save-profile.js';
import { upgradeLevel } from './tool-shop.js';
import { checkAchievements } from './journal-stamps.js';
import { sfx } from './audio-synth.js';

// Panel geometry shared by renderer and input. Strip layout shrinks the
// panels so the shop / journal strip can sit beneath them.
export function layoutFor() {
  const strip = G.screen === 'hunt' && (G.overlay === 'shop' || G.overlay === 'journal');
  if (strip) {
    return {
      strip: G.overlay,
      panels: [{ x: 24, y: 100, w: 600, h: 424 }, { x: 656, y: 100, w: 600, h: 424 }],
      footerY: 532,
    };
  }
  return {
    strip: null,
    panels: [{ x: 24, y: 104, w: 600, h: 528 }, { x: 656, y: 104, w: 600, h: 528 }],
    footerY: 680,
  };
}

function persist() { if (!G.shot) saveProfile(G.profile); }

function startHunt({ mode, scene, diffCount, time, seed, score = 0, endlessRound = 0 }) {
  const elements = buildSceneElements(scene);
  const { diffs, extra } = chooseDifferences(scene, elements, diffCount, seed);
  const p = G.profile;
  const hints = 3 + upgradeLevel(p, 'hint') + (mode === 'daily' ? upgradeLevel(p, 'charm') : 0) + (mode === 'zen' ? 2 : 0);
  G.hunt = {
    mode, scene, elements, extra, diffs, seed, endlessRound,
    found: 0, misses: 0, score, combo: 0, bestStreak: 0,
    hearts: 3 + upgradeLevel(p, 'heart'),
    maxHearts: 3 + upgradeLevel(p, 'heart'),
    hintsLeft: hints, hintsTotal: hints, hintUsed: 0,
    timeLeft: time + upgradeLevel(p, 'candle') * 30,
    timeTotal: time + upgradeLevel(p, 'candle') * 30,
    elapsed: 0, over: null, withHelp: false, stars: 0, coinsEarned: 0,
    particles: [], floaters: [], missMarks: [],
    hintRing: null, lensOn: false, lensPos: { x: 0.5, y: 0.5 },
    comboGuardLeft: upgradeLevel(p, 'guard'),
    panelCanvases: null, canvasKey: '',
    newAchievements: [],
    lastTick: -1,
  };
  G.screen = 'hunt';
  G.overlay = null;
  G.loupe = { x: 0.5, y: 0.5, panel: 0 };
  say(mode === 'daily' ? 'Daily twin — 8 differences today!'
    : mode === 'endless' ? 'Time Attack! Each find +2s.'
    : mode === 'zen' ? 'Zen hunt — no candle, no rush.'
    : `${scene.name} — find ${diffs.length} differences!`);
  return G.hunt;
}

export function startCampaign(num) {
  const scene = sceneByNum(num);
  const attempts = G.profile.attempts[scene.id] || 0;
  if (!G.shot) { G.profile.attempts[scene.id] = attempts + 1; persist(); }
  return startHunt({
    mode: 'campaign', scene, diffCount: scene.diffs, time: scene.time,
    seed: scene.seed * 1000 + attempts * 7919,
  });
}

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function startDaily() {
  const key = todayKey();
  const scene = SCENES[hashSeed('daily-scene-' + key) % SCENES.length];
  return startHunt({
    mode: 'daily', scene, diffCount: 8, time: 180,
    seed: hashSeed('daily-diffs-' + key),
  });
}

export function startEndless() {
  const scene = SCENES[Math.floor(Math.random() * SCENES.length)];
  return startHunt({
    mode: 'endless', scene, diffCount: 6, time: 60,
    seed: (Date.now() % 100000000), endlessRound: 1,
  });
}

export function startZen(num) {
  const scene = sceneByNum(num || Math.min(G.profile.unlocked, 18));
  return startHunt({
    mode: 'zen', scene, diffCount: scene.diffs, time: 0,
    seed: scene.seed * 31337 + (Date.now() % 100000),
  });
}

export function comboMult(hunt) {
  return Math.min(3, 1 + Math.floor(hunt.combo / 3));
}

function burst(hunt, x, y) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 0.05 + Math.random() * 0.16;
    hunt.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05,
      life: 0.9, max: 0.9, r: 2 + Math.random() * 3.5,
      color: ['#ffc94d', '#ffe45e', '#06d6a0', '#ffffff'][i % 4],
    });
  }
}

// Resolve a mark at panel-normalised (nx, ny). Returns 'found'|'miss'|'ignored'.
export function markAt(nx, ny) {
  const hunt = G.hunt;
  if (!hunt || hunt.over || G.overlay) return 'ignored';
  const clickR = 0.012 * upgradeLevel(G.profile, 'lens');
  let best = null, bestD = Infinity;
  for (const d of hunt.diffs) {
    const dist = Math.hypot(d.x - nx, (d.y - ny) * 0.93);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  if (best && bestD <= Math.max(best.r, 0.052) + clickR) {
    if (best.found) return 'ignored';
    best.found = true;
    hunt.found++;
    hunt.combo++;
    hunt.bestStreak = Math.max(hunt.bestStreak, hunt.combo);
    const pts = 100 * comboMult(hunt);
    hunt.score += pts;
    if (hunt.mode === 'endless') hunt.timeLeft = Math.min(99, hunt.timeLeft + 2);
    burst(hunt, best.x, best.y);
    hunt.floaters.push({ x: best.x, y: best.y - 0.05, text: `+${pts}`, life: 1.2 });
    say(`${kindPast(best.kind)} +${pts}${comboMult(hunt) > 1 ? `  COMBO x${comboMult(hunt)}` : ''}`, best.kind);
    sfx.find(hunt.combo);
    const p = G.profile;
    p.kindsFound[best.kind] = (p.kindsFound[best.kind] || 0) + 1;
    p.totalFound++;
    p.bestCombo = Math.max(p.bestCombo, hunt.combo);
    if (hunt.found >= hunt.diffs.length) settleWin();
    persist();
    return 'found';
  }
  // a miss — but zooming never counts as a miss
  if (hunt.lensOn) { say('Lens on: clicks only mark, never miss.'); return 'ignored'; }
  hunt.misses++;
  G.profile.totalMisses++;
  hunt.missMarks.push({ x: nx, y: ny, life: 1.1 });
  if (hunt.comboGuardLeft > 0 && hunt.combo > 0) {
    hunt.comboGuardLeft--;
    say('Miss! Combo Guard saved your streak. -5s');
  } else {
    hunt.combo = 0;
    say(hunt.mode === 'zen' ? 'Miss — no penalty in Zen.' : 'Miss! -5s and a heart cracks.');
  }
  if (hunt.mode !== 'zen') {
    hunt.hearts--;
    hunt.timeLeft = Math.max(0, hunt.timeLeft - 5);
  }
  sfx.miss();
  if (hunt.mode !== 'zen' && (hunt.hearts <= 0 || hunt.timeLeft <= 0)) settleLose();
  persist();
  return 'miss';
}

export function useHint() {
  const hunt = G.hunt;
  if (!hunt || hunt.over || G.overlay) return false;
  const left = hunt.diffs.filter((d) => !d.found);
  if (!left.length) return false;
  if (hunt.hintsLeft <= 0) { say('No hints left — trust your eyes!'); return false; }
  const d = left[Math.floor(Math.random() * left.length)];
  hunt.hintsLeft--;
  hunt.hintUsed++;
  hunt.hintRing = { diff: d, until: G.now + 4200 };
  say(`Hint: something ${kindLabel(d.kind)} inside the gold ring.`);
  sfx.hint();
  return true;
}

export function giveUp() {
  const hunt = G.hunt;
  if (!hunt || hunt.over) return;
  hunt.withHelp = true;
  hunt.over = 'help';
  for (const d of hunt.diffs) d.found = true;
  hunt.found = hunt.diffs.length;
  G.overlay = 'lose';
  say('Solved with help — every difference ringed.');
  sfx.lose();
}

function settleWin() {
  const hunt = G.hunt;
  const p = G.profile;
  if (hunt.mode === 'endless') {
    hunt.score += 250;
    hunt.timeLeft = Math.min(99, hunt.timeLeft + 20);
    const round = hunt.endlessRound + 1;
    const scene = SCENES[Math.floor(Math.random() * SCENES.length)];
    const keep = { score: hunt.score, timeLeft: hunt.timeLeft, hearts: hunt.hearts, hintsLeft: hunt.hintsLeft };
    startHunt({
      mode: 'endless', scene, diffCount: Math.min(12, 5 + round), time: keep.timeLeft,
      seed: (Date.now() % 100000000) + round, score: keep.score, endlessRound: round,
    });
    G.hunt.hearts = keep.hearts;
    G.hunt.hintsLeft = Math.min(keep.hintsLeft + 1, G.hunt.hintsTotal);
    say(`Scene cleared! +250, +20s — round ${round}, ${G.hunt.diffs.length} differences.`);
    sfx.win();
    return;
  }
  let stars = 3;
  if (hunt.hintUsed > 0) stars--;
  if (hunt.misses >= 3) stars--;
  stars = Math.max(1, stars);
  hunt.stars = stars;
  const timeBonus = hunt.mode === 'zen' ? 0 : Math.round(hunt.timeLeft) * 2;
  hunt.score += timeBonus;
  let coins = 20 + hunt.diffs.length * 5 + stars * 10 + upgradeLevel(p, 'polish') * 5;
  if (hunt.mode === 'daily') coins += upgradeLevel(p, 'charm') * 15;
  hunt.coinsEarned = coins;
  hunt.over = 'win';
  if (!G.shot) {
    p.coins += coins;
    p.scenesCleared++;
    if (hunt.mode === 'campaign' || hunt.mode === 'zen') {
      const id = hunt.scene.id;
      p.stars[id] = Math.max(p.stars[id] || 0, stars);
      p.stamps[id] = true;
      if (hunt.mode === 'campaign') p.unlocked = Math.max(p.unlocked, Math.min(18, hunt.scene.num + 1));
    }
    if (hunt.mode === 'daily') {
      const key = todayKey();
      if (p.daily.lastDate !== key) {
        const yesterday = todayKey(new Date(Date.now() - 86400000));
        p.daily.streak = p.daily.lastDate === yesterday ? p.daily.streak + 1 : 1;
        p.daily.bestStreak = Math.max(p.daily.bestStreak, p.daily.streak);
        p.daily.lastDate = key;
        p.daily.cleared++;
      }
    }
    hunt.newAchievements = checkAchievements(p, hunt);
    persist();
  }
  G.overlay = 'win';
  sfx.win();
}

function settleLose() {
  const hunt = G.hunt;
  hunt.over = 'lose';
  if (hunt.mode === 'endless' && !G.shot) {
    G.profile.endlessBest = Math.max(G.profile.endlessBest, hunt.score);
    persist();
  }
  G.overlay = 'lose';
  sfx.lose();
}

export function updateHunt(dt) {
  const hunt = G.hunt;
  if (!hunt) return;
  for (const pt of hunt.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 0.22 * dt; pt.life -= dt;
  }
  hunt.particles = hunt.particles.filter((pt) => pt.life > 0);
  for (const f of hunt.floaters) { f.y -= 0.05 * dt; f.life -= dt; }
  hunt.floaters = hunt.floaters.filter((f) => f.life > 0);
  for (const m of hunt.missMarks) m.life -= dt;
  hunt.missMarks = hunt.missMarks.filter((m) => m.life > 0);
  if (hunt.hintRing && G.now > hunt.hintRing.until) hunt.hintRing = null;

  if (G.screen !== 'hunt' || hunt.over || G.overlay) return;
  hunt.elapsed += dt;
  if (hunt.mode === 'zen') return;
  hunt.timeLeft -= dt;
  const sec = Math.ceil(hunt.timeLeft);
  if (sec <= 10 && sec >= 1 && sec !== hunt.lastTick) { hunt.lastTick = sec; sfx.tick(); }
  if (hunt.timeLeft <= 0) { hunt.timeLeft = 0; settleLose(); }
}
