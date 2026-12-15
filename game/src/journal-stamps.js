// Stamp book + journal: 18 scene stamps, 12 achievements and the lifetime
// tally of the seven difference kinds. Drawn as a strip under the panels
// during a hunt and as a full overlay from the campaign map.

import { G, rr, text, panel, CREAM, GOLD } from './game-state.js';
import { SCENES, CHAPTERS } from './scenes-all.js';
import { KINDS } from './differences.js';
import { stampCount } from './save-profile.js';

export const ACHIEVEMENTS = [
  { id: 'first-clear', name: 'First Twin', desc: 'Clear any scene', test: (p) => p.scenesCleared >= 1 },
  { id: 'find-25', name: 'Keen Eye', desc: 'Find 25 differences', test: (p) => p.totalFound >= 25 },
  { id: 'find-100', name: 'Eagle Auditor', desc: 'Find 100 differences', test: (p) => p.totalFound >= 100 },
  { id: 'combo-6', name: 'Streak Painter', desc: 'Reach a 6-find combo', test: (p, h) => p.bestCombo >= 6 },
  { id: 'no-hint', name: 'Unaided', desc: 'Clear with no hints', test: (p, h) => h && h.hintUsed === 0 },
  { id: 'flawless', name: 'Flawless Frame', desc: 'Clear with no misses', test: (p, h) => h && h.misses === 0 },
  { id: 'three-star', name: 'Gilded', desc: 'Earn a 3-star clear', test: (p, h) => h && h.stars === 3 },
  { id: 'harbor-done', name: 'Harbor Dawn Done', desc: 'Stamp all 6 harbor scenes', test: (p) => SCENES.filter((s) => s.chapter === 1).every((s) => p.stamps[s.id]) },
  { id: 'market-done', name: 'Market Noon Done', desc: 'Stamp all 6 market scenes', test: (p) => SCENES.filter((s) => s.chapter === 2).every((s) => p.stamps[s.id]) },
  { id: 'night-done', name: 'Observatory Done', desc: 'Stamp all 6 night scenes', test: (p) => SCENES.filter((s) => s.chapter === 3).every((s) => p.stamps[s.id]) },
  { id: 'daily-3', name: 'Daily Devotee', desc: '3-day daily streak', test: (p) => p.daily.bestStreak >= 3 },
  { id: 'all-kinds', name: 'Seven Kinds', desc: 'Find all 7 difference kinds', test: (p) => KINDS.every((k) => (p.kindsFound[k.id] || 0) > 0) },
];

export function checkAchievements(profile, hunt) {
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (!profile.achievements[a.id] && a.test(profile, hunt)) {
      profile.achievements[a.id] = true;
      fresh.push(a);
    }
  }
  return fresh;
}

export function achievementCount(profile) {
  return ACHIEVEMENTS.filter((a) => profile.achievements[a.id]).length;
}

const STAMP_ICONS = { harbor: '⚓', market: '✿', observatory: '★' };

// Strip under the boss panels: kinds checklist, stamp row, achievements.
export function drawJournalStrip(ctx, x, y, w, h) {
  const p = G.profile;
  panel(ctx, x, y, w, h, 'rgba(43,28,74,0.96)');
  text(ctx, 'JOURNAL — stamps, kinds & achievements', x + 18, y + 24, 21, GOLD);
  text(ctx, `${stampCount(p)}/18 stamps   ·   ${achievementCount(p)}/12 achievements   ·   ${p.totalFound} finds lifetime`,
    x + w - 18, y + 24, 18, '#cbb8ff', 'right', 700);

  // seven kinds checklist (left block)
  const hunt = G.hunt;
  text(ctx, '7 DIFFERENCE KINDS', x + 18, y + 58, 15, '#cbb8ff');
  KINDS.forEach((k, i) => {
    const cx = x + 18 + (i % 4) * 148;
    const cy = y + 92 + Math.floor(i / 4) * 54;
    const inScene = hunt ? hunt.diffs.filter((d) => d.kind === k.id) : [];
    const foundHere = inScene.filter((d) => d.found).length;
    rr(ctx, cx, cy - 22, 138, 46, 9);
    ctx.fillStyle = foundHere > 0 ? 'rgba(6,214,160,0.18)' : 'rgba(255,243,214,0.07)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = foundHere > 0 ? '#06d6a0' : 'rgba(255,201,77,0.4)';
    ctx.stroke();
    text(ctx, `${foundHere > 0 ? '✓' : '·'} ${k.label}`, cx + 10, cy - 7, 15.5, CREAM);
    text(ctx, inScene.length ? `${foundHere}/${inScene.length} here` : `${p.kindsFound[k.id] || 0} found`,
      cx + 10, cy + 13, 12.5, GOLD, 'left', 700);
    text(ctx, `${p.kindsFound[k.id] || 0}×`, cx + 128, cy - 7, 13, '#cbb8ff', 'right', 700);
  });
  const totalDiffs = SCENES.reduce((a, s) => a + s.diffs, 0);
  text(ctx, `${totalDiffs} campaign differences · 54 stars · best combo ${p.bestCombo} · ${p.scenesCleared} scenes cleared`,
    x + 18, y + h - 42, 14.5, '#ffe45e', 'left', 700);
  text(ctx, hunt ? 'kinds: found here / present · lifetime count at right' : 'lifetime finds per kind',
    x + 18, y + h - 18, 13, 'rgba(255,243,214,0.65)', 'left', 600);

  // stamp row (middle block): 18 stamps, chapter colours
  const sx = x + 640;
  text(ctx, 'STAMP BOOK', sx, y + 58, 15, '#cbb8ff');
  SCENES.forEach((s, i) => {
    const cx = sx + (i % 9) * 40;
    const cy = y + 98 + Math.floor(i / 9) * 58;
    const got = !!p.stamps[s.id];
    ctx.beginPath(); ctx.arc(cx + 16, cy, 18.5, 0, Math.PI * 2);
    ctx.fillStyle = got ? CHAPTERS[s.chapter - 1].color : 'rgba(255,243,214,0.1)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = got ? '#fff3d6' : 'rgba(255,243,214,0.3)';
    ctx.setLineDash(got ? [] : [4, 4]);
    ctx.stroke(); ctx.setLineDash([]);
    text(ctx, got ? STAMP_ICONS[s.theme] : String(s.num), cx + 16, cy + 1, got ? 17 : 13,
      got ? '#241638' : 'rgba(255,243,214,0.55)', 'center');
  });
  text(ctx, 'Harbor ⚓ 6 · Market ✿ 6 · Observatory ★ 6', sx, y + h - 42, 14.5, '#ffe45e', 'left', 700);
  text(ctx, 'one stamp per restored twin painting', sx, y + h - 18, 13, 'rgba(255,243,214,0.65)', 'left', 600);

  // achievements (right block)
  const ax = x + 1030;
  text(ctx, 'ACHIEVEMENTS', ax, y + 58, 15, '#cbb8ff');
  ACHIEVEMENTS.slice(0, 6).forEach((a, i) => {
    const got = !!p.achievements[a.id];
    const cy = y + 84 + i * 27;
    rr(ctx, ax - 6, cy - 12, 206, 24, 7);
    ctx.fillStyle = got ? 'rgba(255,201,77,0.14)' : 'rgba(255,243,214,0.05)'; ctx.fill();
    text(ctx, `${got ? '★' : '☆'} ${a.name}`, ax + 4, cy, 14.5,
      got ? '#ffd166' : 'rgba(255,243,214,0.5)', 'left', 700);
  });
  text(ctx, `+ ${Math.max(0, achievementCount(p) - ACHIEVEMENTS.slice(0, 6).filter((a) => p.achievements[a.id]).length)} more in journal (J)`,
    ax, y + h - 18, 13, 'rgba(255,243,214,0.6)', 'left', 600);
}

// Full journal overlay from the map: every stamp and achievement listed.
export function drawJournalOverlay(ctx) {
  const p = G.profile;
  ctx.fillStyle = 'rgba(16,9,32,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 90, 60, 1100, 680, '#241638');
  text(ctx, 'STAMP BOOK & JOURNAL', 128, 104, 30, GOLD);
  text(ctx, `${stampCount(p)}/18 stamps · ${achievementCount(p)}/12 achievements · ${p.totalFound} lifetime finds`,
    1152, 104, 19, '#cbb8ff', 'right', 700);
  SCENES.forEach((s, i) => {
    const cx = 128 + (i % 6) * 178;
    const cy = 150 + Math.floor(i / 6) * 92;
    const got = !!p.stamps[s.id];
    rr(ctx, cx, cy, 164, 80, 12);
    ctx.fillStyle = got ? 'rgba(255,201,77,0.16)' : 'rgba(255,243,214,0.05)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = got ? CHAPTERS[s.chapter - 1].color : 'rgba(255,243,214,0.25)';
    ctx.stroke();
    text(ctx, got ? STAMP_ICONS[s.theme] : '·', cx + 24, cy + 26, 26, got ? GOLD : 'rgba(255,243,214,0.4)', 'center');
    text(ctx, `${s.num}. ${s.name}`, cx + 44, cy + 26, 14.5, CREAM);
    const stars = p.stars[s.id] || 0;
    text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), cx + 44, cy + 54, 16, '#ffd166');
    text(ctx, `${s.diffs} diffs`, cx + 150, cy + 54, 13, '#cbb8ff', 'right', 700);
  });
  text(ctx, 'ACHIEVEMENTS', 128, 452, 19, GOLD);
  ACHIEVEMENTS.forEach((a, i) => {
    const cx = 128 + (i % 3) * 368;
    const cy = 486 + Math.floor(i / 3) * 56;
    const got = !!p.achievements[a.id];
    text(ctx, `${got ? '★' : '☆'} ${a.name}`, cx, cy, 17, got ? '#ffd166' : 'rgba(255,243,214,0.5)');
    text(ctx, a.desc, cx + 26, cy + 24, 13.5, 'rgba(255,243,214,0.65)', 'left', 600);
  });
  text(ctx, 'Click anywhere or press J / Esc to close', 640, 712, 15, 'rgba(255,243,214,0.6)', 'center', 600);
}
