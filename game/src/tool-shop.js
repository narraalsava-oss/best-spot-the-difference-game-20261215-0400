// The atelier tool shop: 8 numeric upgrades bought with coins earned from
// finds and stars. Every upgrade changes a real number in the hunt.

import { G, rr, text, panel, addButton, say, CREAM, GOLD, INK } from './game-state.js';
import { saveProfile } from './save-profile.js';
import { sfx } from './audio-synth.js';

export const UPGRADES = [
  { id: 'lens', name: 'Lens+', icon: '◎', max: 5, base: 60, desc: 'Wider mark radius +12%/lv' },
  { id: 'hint', name: 'Hint+', icon: '?', max: 3, base: 80, desc: '+1 hint per scene/lv' },
  { id: 'candle', name: 'Candle+', icon: '♨', max: 4, base: 70, desc: '+30s candle time/lv' },
  { id: 'heart', name: 'Heart+', icon: '♥', max: 3, base: 100, desc: '+1 heart per scene/lv' },
  { id: 'guard', name: 'Combo Guard', icon: '⛨', max: 3, base: 90, desc: 'Miss keeps combo 1x/lv' },
  { id: 'decoy', name: 'Decoy Eye', icon: '◉', max: 2, base: 110, desc: 'Decoys sparkle faintly' },
  { id: 'polish', name: 'Star Polish', icon: '★', max: 5, base: 50, desc: '+5 coins per clear/lv' },
  { id: 'charm', name: 'Daily Charm', icon: '☀', max: 3, base: 75, desc: 'Daily: +1 hint, +15 coins/lv' },
];

export function upgradeLevel(profile, id) {
  return (profile && profile.upgrades[id]) || 0;
}
export function upgradeCost(up, level) {
  return Math.round(up.base * Math.pow(1.7, level) / 5) * 5;
}

export function buyUpgrade(id) {
  const p = G.profile;
  const up = UPGRADES.find((u) => u.id === id);
  const lv = upgradeLevel(p, id);
  if (!up || lv >= up.max) { say(`${up ? up.name : id} is maxed out.`); return false; }
  const cost = upgradeCost(up, lv);
  if (p.coins < cost) { say(`Need ${cost} coins for ${up.name} — clear scenes to earn.`); sfx.miss(); return false; }
  p.coins -= cost;
  p.upgrades[id] = lv + 1;
  if (!G.shot) saveProfile(p);
  say(`${up.name} upgraded to Lv ${lv + 1}!`);
  sfx.buy();
  return true;
}

// Eight upgrade cards in a row; used as the strip under the panels during
// a hunt and inside the map-screen shop overlay.
export function drawShopStrip(ctx, x, y, w, h) {
  const p = G.profile;
  panel(ctx, x, y, w, h, 'rgba(43,28,74,0.96)');
  text(ctx, 'TOOL SHOP — 8 upgrades · 28 levels (S closes)', x + 18, y + 24, 21, GOLD);
  text(ctx, `● ${p.coins} coins`, x + w - 18, y + 24, 21, '#ffd166', 'right');
  const gap = 10;
  const cardW = (w - 36 - gap * 7) / 8;
  const cardY = y + 46;
  const cardH = h - 62;
  UPGRADES.forEach((up, i) => {
    const cx = x + 18 + i * (cardW + gap);
    const lv = upgradeLevel(p, up.id);
    const maxed = lv >= up.max;
    const cost = maxed ? 0 : upgradeCost(up, lv);
    const afford = p.coins >= cost;
    rr(ctx, cx, cardY, cardW, cardH, 12);
    ctx.fillStyle = maxed ? 'rgba(6,214,160,0.16)' : 'rgba(255,243,214,0.08)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = maxed ? '#06d6a0' : 'rgba(255,201,77,0.5)';
    ctx.stroke();
    text(ctx, up.icon, cx + cardW / 2, cardY + 30, 34, GOLD, 'center');
    // name may wrap to two lines
    const words = up.name.split(' ');
    if (words.length > 1 && up.name.length > 9) {
      text(ctx, words[0], cx + cardW / 2, cardY + 62, 16, CREAM, 'center');
      text(ctx, words.slice(1).join(' '), cx + cardW / 2, cardY + 80, 16, CREAM, 'center');
    } else {
      text(ctx, up.name, cx + cardW / 2, cardY + 70, 16, CREAM, 'center');
    }
    // level pips
    for (let k = 0; k < up.max; k++) {
      ctx.beginPath();
      ctx.arc(cx + cardW / 2 + (k - (up.max - 1) / 2) * 15, cardY + 100, 5, 0, Math.PI * 2);
      ctx.fillStyle = k < lv ? '#06d6a0' : 'rgba(255,243,214,0.25)';
      ctx.fill();
    }
    text(ctx, `Lv ${lv}/${up.max}`, cx + cardW / 2, cardY + 120, 14, '#cbb8ff', 'center', 700);
    // description, wrapped by hand into short lines
    const lines = wrapDesc(up.desc, 15);
    lines.slice(0, 3).forEach((ln, li) => {
      text(ctx, ln, cx + cardW / 2, cardY + 134 + li * 16, 13.5, 'rgba(255,243,214,0.88)', 'center', 700);
    });
    const btnY = cardY + cardH - 40;
    rr(ctx, cx + 8, btnY, cardW - 16, 32, 9);
    ctx.fillStyle = maxed ? '#06d6a0' : afford ? GOLD : 'rgba(255,243,214,0.18)';
    ctx.fill();
    text(ctx, maxed ? 'MAX' : `● ${cost}`, cx + cardW / 2, btnY + 16, 16, maxed || afford ? INK : 'rgba(255,243,214,0.6)', 'center');
    if (!maxed) addButton(cx, cardY, cardW, cardH, 'buy:' + up.id, up.name);
  });
}

function wrapDesc(desc, maxChars) {
  const words = desc.split(' ');
  const lines = [];
  let cur = '';
  for (const wd of words) {
    if ((cur + ' ' + wd).trim().length > maxChars && cur) { lines.push(cur); cur = wd; }
    else cur = (cur + ' ' + wd).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}
