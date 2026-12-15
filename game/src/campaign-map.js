// Campaign map: 18 scene nodes across 3 chapters with stars and locks, an
// inset preview of the next twin painting, and the four mode cards
// (Campaign / Daily / Time Attack / Zen).

import { G, W, rr, text, panel, addButton, CREAM, GOLD, INK } from './game-state.js';
import { SCENES, CHAPTERS, buildSceneElements, sceneByNum } from './scenes-all.js';
import { chooseDifferences } from './differences.js';
import { drawPanel } from './scene-painter.js';
import { totalStars, stampCount } from './save-profile.js';
import { achievementCount } from './journal-stamps.js';

const TOTAL_DIFFS = SCENES.reduce((a, s) => a + s.diffs, 0); // 161 across 18 paintings
let preview = null;
const thumbs = new Map();
function getThumb(scene) {
  if (thumbs.has(scene.num)) return thumbs.get(scene.num);
  const c = document.createElement('canvas');
  c.width = 152; c.height = 152;
  const tctx = c.getContext('2d');
  tctx.scale(2, 2);
  const elements = buildSceneElements(scene);
  const { diffs, extra } = chooseDifferences(scene, elements, scene.diffs, scene.seed * 1000);
  drawPanel(tctx, scene, elements, extra, diffs, 0, 0, 0, 76, 76);
  thumbs.set(scene.num, c);
  return c;
}
function getPreview(scene) {
  if (preview && preview.num === scene.num) return preview;
  const elements = buildSceneElements(scene);
  const { diffs, extra } = chooseDifferences(scene, elements, scene.diffs, scene.seed * 1000);
  diffs.slice(0, 2).forEach((d) => { d.found = true; });
  preview = { num: scene.num, scene, elements, extra, diffs };
  return preview;
}

function drawLock(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(255,243,214,0.8)'; ctx.lineWidth = s * 0.12;
  ctx.beginPath(); ctx.arc(x, y - s * 0.08, s * 0.3, Math.PI, 0); ctx.stroke();
  rr(ctx, x - s * 0.42, y - s * 0.08, s * 0.84, s * 0.62, s * 0.12);
  ctx.fillStyle = 'rgba(255,243,214,0.85)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y + s * 0.2, s * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = '#241638'; ctx.fill();
}

export function drawMap(ctx) {
  const p = G.profile;
  // header
  panel(ctx, 16, 10, W - 32, 84, 'rgba(29,18,51,0.92)');
  text(ctx, 'MIRRORLIGHT ATELIER', 36, 36, 30, GOLD);
  text(ctx, `${TOTAL_DIFFS} differences in 18 twin paintings — before the candle dies`, 36, 68, 16.5, CREAM, 'left', 700);
  text(ctx, `★ ${totalStars(p)}/54`, 760, 38, 28, '#ffd166', 'center');
  text(ctx, `● ${p.coins} coins`, 760, 70, 17, '#ffd166', 'center', 700);
  text(ctx, `${stampCount(p)}/18 stamps`, 920, 38, 22, CREAM, 'center');
  text(ctx, `${achievementCount(p)}/12 achievements`, 920, 70, 15, '#cbb8ff', 'center', 700);
  const hdrBtns = [['Shop (S)', 'shop'], ['Journal (J)', 'journal'], [G.muted ? '♪ Muted' : '♪ Sound', 'mute']];
  hdrBtns.forEach(([label, action], i) => {
    const bx = 1036 + i * 76;
    rr(ctx, bx, 26, 70, 52, 11);
    ctx.fillStyle = 'rgba(255,243,214,0.1)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,201,77,0.55)'; ctx.stroke();
    const words = label.split(' ');
    text(ctx, words[0], bx + 35, 44, 15, CREAM, 'center');
    if (words[1]) text(ctx, words[1], bx + 35, 64, 13, '#cbb8ff', 'center', 700);
    addButton(bx, 26, 70, 52, action, label);
  });

  // chapter rows (left 880px)
  CHAPTERS.forEach((ch, ci) => {
    const y = 112 + ci * 152;
    panel(ctx, 16, y, 864, 142, 'rgba(29,18,51,0.78)');
    const scenes = SCENES.filter((s) => s.chapter === ch.num);
    const chStars = scenes.reduce((a, s) => a + (p.stars[s.id] || 0), 0);
    rr(ctx, 16, y, 10, 142, 5); ctx.fillStyle = ch.color; ctx.fill();
    text(ctx, `CHAPTER ${ch.num}`, 42, y + 34, 15, ch.color);
    const nameWords = ch.name.split(' ');
    text(ctx, nameWords[0], 42, y + 62, 24, CREAM);
    if (nameWords[1]) text(ctx, nameWords.slice(1).join(' '), 42, y + 90, 24, CREAM);
    text(ctx, `★ ${chStars}/18`, 42, y + 120, 17, '#ffd166');
    // path
    ctx.strokeStyle = 'rgba(255,201,77,0.4)'; ctx.lineWidth = 3; ctx.setLineDash([2, 9]);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(234, y + 56); ctx.lineTo(234 + 5 * 118, y + 56); ctx.stroke();
    ctx.setLineDash([]);
    scenes.forEach((s, i) => {
      const cx = 234 + i * 118;
      const cy = y + 56;
      const unlocked = s.num <= p.unlocked;
      const stars = p.stars[s.id] || 0;
      const isNext = s.num === p.unlocked && stars === 0;
      if (isNext) {
        ctx.beginPath(); ctx.arc(cx, cy, 44 + 3 * Math.sin(G.now / 280), 0, Math.PI * 2);
        ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke();
      }
      // every node shows its real painting; locked ones stay colourful
      // under a light veil + lock, so the road ahead reads as treasure
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(getThumb(s), cx - 38, cy - 38, 76, 76);
      if (!unlocked) { ctx.fillStyle = 'rgba(24,16,48,0.34)'; ctx.fillRect(cx - 38, cy - 38, 76, 76); }
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = unlocked ? ch.color : 'rgba(255,201,77,0.65)'; ctx.stroke();
      // number badge + diff-count pill, both inside the node
      ctx.beginPath(); ctx.arc(cx - 27, cy - 27, 13, 0, Math.PI * 2);
      ctx.fillStyle = unlocked ? ch.color : 'rgba(29,18,51,0.92)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff3d6'; ctx.stroke();
      text(ctx, String(s.num), cx - 27, cy - 26, 14, unlocked ? INK : GOLD, 'center');
      rr(ctx, cx - 27, cy + 17, 54, 17, 8);
      ctx.fillStyle = 'rgba(29,18,51,0.88)'; ctx.fill();
      text(ctx, `${s.diffs} diffs`, cx, cy + 26, 11.5, '#ffe45e', 'center', 700);
      if (unlocked) {
        addButton(cx - 44, cy - 44, 88, 124, 'scene:' + s.num, s.name);
      } else {
        drawLock(ctx, cx + 24, cy - 22, 17);
      }
      text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), cx, cy + 47, 15,
        stars ? '#ffd166' : 'rgba(255,243,214,0.4)', 'center');
      // full name on up to two short lines — never truncated, never clipped
      const words = s.name.replace('The ', '').split(' ');
      const lines = words.length > 2 ? [words.slice(0, -1).join(' '), words[words.length - 1]]
        : words.length === 2 && s.name.length > 13 ? words : [s.name.replace('The ', '')];
      lines.forEach((ln, li) =>
        text(ctx, ln, cx, cy + 63 + li * 14, 12, unlocked ? CREAM : 'rgba(255,243,214,0.72)', 'center', 700));
    });
  });

  // right column: inset twin preview of the next scene
  const next = sceneByNum(Math.min(p.unlocked, 18));
  panel(ctx, 896, 112, 368, 446, 'rgba(29,18,51,0.85)');
  text(ctx, 'NEXT TWIN PAINTING', 916, 140, 16, GOLD);
  text(ctx, `${next.num}. ${next.name}`, 916, 168, 23, CREAM);
  const pv = getPreview(next);
  [0, 1].forEach((side) => {
    const x = 916 + side * 172, y = 192, w = 160, h = 196;
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 10);
    ctx.fillStyle = '#6b4226'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#c9a227'; ctx.stroke();
    ctx.save();
    rr(ctx, x, y, w, h, 7); ctx.clip();
    drawPanel(ctx, pv.scene, pv.elements, pv.extra, pv.diffs, side, x, y, w, h);
    ctx.restore();
    ctx.save();
    rr(ctx, x, y, w, h, 7); ctx.clip();
    for (const d of pv.diffs) {
      if (!d.found) continue;
      ctx.beginPath(); ctx.arc(x + d.x * w, y + d.y * h, 10, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffc94d'; ctx.stroke();
    }
    ctx.restore();
    text(ctx, side === 0 ? 'ORIGINAL' : 'TWIN', x + w / 2, y + h + 18, 13.5,
      side === 0 ? CREAM : GOLD, 'center', 700);
  });
  text(ctx, `${next.diffs} differences · ${Math.floor(next.time / 60)}:${String(next.time % 60).padStart(2, '0')} candle · 3 hearts · 3 hints`,
    1080, 436, 15.5, CREAM, 'center', 700);
  text(ctx, next.chapter === 1 ? 'Kinds: all 7, changes are bold'
    : next.chapter === 2 ? 'Decoys appear: odd, but identical!'
    : 'Changes shrink and hide in busy corners',
    1080, 462, 15, '#cbb8ff', 'center', 600);
  rr(ctx, 956, 484, 248, 54, 14);
  ctx.fillStyle = GOLD; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff3d6'; ctx.stroke();
  text(ctx, `▶  Hunt scene ${next.num}`, 1080, 512, 22, INK, 'center');
  addButton(956, 484, 248, 54, 'scene:' + next.num, 'Hunt next scene');

  // mode cards bottom
  const cards = [
    { key: 'campaign', title: '1 · CAMPAIGN', big: `${totalStars(p)}/54 ★`, desc: `18 scenes · ${TOTAL_DIFFS} differences · 3 chapters`, action: 'scene:' + next.num, color: '#f2a03d' },
    { key: 'daily', title: '2 · DAILY TWIN', big: `streak ${p.daily.streak} ☀`, desc: '8 differences, same puzzle for everyone today', action: 'mode:daily', color: '#06d6a0' },
    { key: 'endless', title: '3 · TIME ATTACK', big: `best ${p.endlessBest}`, desc: '60s clock, +2s per find, scenes get harder', action: 'mode:endless', color: '#ef476f' },
    { key: 'zen', title: '4 · ZEN HUNT', big: 'no candle ∞', desc: 'No timer, no heart loss, extra hints', action: 'mode:zen', color: '#4cc9f0' },
  ];
  cards.forEach((c, i) => {
    const x = 16 + i * 312, y = 576, w = 300, h = 150;
    panel(ctx, x, y, w, h, 'rgba(29,18,51,0.9)', c.color);
    rr(ctx, x, y, w, 10, 5); ctx.fillStyle = c.color; ctx.fill();
    text(ctx, c.title, x + 20, y + 42, 20, c.color);
    text(ctx, c.big, x + 20, y + 80, 30, CREAM);
    // wrap desc to two lines
    const words = c.desc.split(' ');
    let l1 = '', l2 = '';
    for (const wd of words) {
      if ((l1 + ' ' + wd).trim().length <= 34 && !l2) l1 = (l1 + ' ' + wd).trim();
      else l2 = (l2 + ' ' + wd).trim();
    }
    text(ctx, l1, x + 20, y + 112, 15, 'rgba(255,243,214,0.8)', 'left', 600);
    if (l2) text(ctx, l2, x + 20, y + 132, 15, 'rgba(255,243,214,0.8)', 'left', 600);
    addButton(x, y, w, h, c.action, c.title);
  });
  text(ctx, 'Click a node or card · keys 1-4 modes · S shop · J journal · M map',
    640, 756, 15, 'rgba(255,243,214,0.6)', 'center', 600);
  if (G.message && G.now < G.messageUntil) {
    rr(ctx, 430, 736, 420, 40, 12);
    ctx.fillStyle = 'rgba(255,201,77,0.16)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = GOLD; ctx.stroke();
    text(ctx, G.message, 640, 757, 16, '#ffe45e', 'center');
  }
}
