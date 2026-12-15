// Hunt screen chrome: atelier backdrop, header HUD (big FOUND/LEFT counter,
// candle timer, hearts, hints), framed twin panels, difference-kind chips,
// footer stats/buttons/message, and the win/lose/pause overlays.

import { G, W, H, rr, text, panel, addButton, CREAM, GOLD, INK } from './game-state.js';
import { layoutFor, comboMult } from './hunt-loop.js';
import { renderPanelCanvas } from './scene-painter.js';
import { drawPanelOverlays } from './hint-and-lens.js';
import { drawShopStrip } from './tool-shop.js';
import { drawJournalStrip, drawJournalOverlay } from './journal-stamps.js';
import { KINDS } from './differences.js';
import { CHAPTERS } from './scenes-all.js';

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1a4a'); g.addColorStop(0.6, '#1d1238'); g.addColorStop(1, '#140b2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stained-glass arch pattern, kept faint so scenes carry the frame
  ctx.strokeStyle = 'rgba(255,201,77,0.07)'; ctx.lineWidth = 2;
  for (let x = -80; x < W + 80; x += 160) {
    ctx.beginPath(); ctx.arc(x + 80, 60, 78, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 80, H - 40, 78, Math.PI, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,228,94,0.16)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function drawHeader(ctx, hunt) {
  panel(ctx, 16, 10, W - 32, 84, 'rgba(29,18,51,0.92)');
  text(ctx, 'MIRRORLIGHT ATELIER', 36, 27, 17, GOLD);
  const modeLabel = hunt.mode === 'campaign'
    ? `Chapter ${hunt.scene.chapter} · ${CHAPTERS[hunt.scene.chapter - 1].name}`
    : hunt.mode === 'daily' ? 'Daily Twin · seeded today'
    : hunt.mode === 'endless' ? `Time Attack · round ${hunt.endlessRound}`
    : 'Zen Hunt · no candle';
  text(ctx, `${hunt.scene.num}. ${hunt.scene.name}`, 36, 52, 23, CREAM);
  text(ctx, modeLabel, 36, 76, 13.5, '#cbb8ff', 'left', 700);

  // the counter the whole game is about
  const left = hunt.diffs.length - hunt.found;
  rr(ctx, 442, 20, 396, 64, 16);
  ctx.fillStyle = left === 0 ? '#06d6a0' : GOLD; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff3d6'; ctx.stroke();
  text(ctx, `FOUND ${hunt.found}/${hunt.diffs.length}  ·  ${left} LEFT`, 640, 53, 32, INK, 'center');

  // candle timer
  const tx = 856, tw = 248;
  if (hunt.mode === 'zen') {
    text(ctx, `∞  ${fmtTime(hunt.elapsed)}`, tx + tw, 36, 30, '#aee7ff', 'right');
    text(ctx, 'ZEN — no timer', tx + tw, 68, 15, '#cbb8ff', 'right', 700);
  } else {
    const frac = Math.max(0, Math.min(1, hunt.timeLeft / hunt.timeTotal));
    const danger = hunt.timeLeft <= 30;
    text(ctx, '♨', tx, 36, 26, danger ? '#ff5964' : '#ffb703', 'left');
    rr(ctx, tx + 34, 24, tw - 120, 24, 12);
    ctx.fillStyle = 'rgba(255,243,214,0.16)'; ctx.fill();
    if (frac > 0) {
      rr(ctx, tx + 34, 24, Math.max(24, (tw - 120) * frac), 24, 12);
      ctx.fillStyle = danger ? '#e63946' : frac < 0.35 ? '#f77f00' : '#ffc94d'; ctx.fill();
    }
    text(ctx, fmtTime(hunt.timeLeft), tx + tw, 37, 32, danger ? '#ff8fa3' : CREAM, 'right');
    text(ctx, danger ? 'CANDLE DYING!' : 'candle time', tx + 34, 68, 14, danger ? '#ff8fa3' : '#cbb8ff', 'left', 700);
  }
  // hearts + hints, top right
  let hx = 1128;
  for (let i = 0; i < hunt.maxHearts; i++) {
    text(ctx, i < hunt.hearts ? '♥' : '♡', hx + i * 30, 36, 28, i < hunt.hearts ? '#ff5964' : 'rgba(255,243,214,0.35)', 'center');
  }
  text(ctx, `? hints x${hunt.hintsLeft}`, 1244, 70, 17, hunt.hintsLeft > 0 ? '#ffe45e' : 'rgba(255,243,214,0.4)', 'right');
}

function drawPanels(ctx, hunt, layout) {
  const key = `${layout.panels[0].w}x${layout.panels[0].h}`;
  if (!hunt.panelCanvases || hunt.canvasKey !== key) {
    hunt.panelCanvases = [0, 1].map((side) =>
      renderPanelCanvas(hunt.scene, hunt.elements, hunt.extra, hunt.diffs, side,
        layout.panels[0].w, layout.panels[0].h));
    hunt.canvasKey = key;
  }
  layout.panels.forEach((rect, side) => {
    // wooden frame with gold inner trim
    rr(ctx, rect.x - 7, rect.y - 7, rect.w + 14, rect.h + 14, 16);
    ctx.fillStyle = '#6b4226'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#c9a227'; ctx.stroke();
    ctx.save();
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.clip();
    ctx.drawImage(hunt.panelCanvases[side], rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
  });
  drawPanelOverlays(ctx, hunt, layout.panels);
  // panel label tabs last, so markers never cover them
  layout.panels.forEach((rect, side) => {
    const label = side === 0 ? 'ORIGINAL' : 'TWIN — spot the changes';
    rr(ctx, rect.x + 12, rect.y + 10, side === 0 ? 118 : 252, 30, 9);
    ctx.fillStyle = 'rgba(29,18,51,0.88)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,201,77,0.7)'; ctx.stroke();
    text(ctx, label, rect.x + 24, rect.y + 26, 16, side === 0 ? CREAM : GOLD);
  });
  if (G.overlay === 'pause') {
    layout.panels.forEach((rect) => {
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fillStyle = '#241638'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,201,77,0.25)'; ctx.lineWidth = 2;
      for (let x = rect.x - rect.h; x < rect.x + rect.w; x += 56) {
        ctx.beginPath(); ctx.moveTo(x, rect.y + rect.h); ctx.lineTo(x + rect.h, rect.y); ctx.stroke();
      }
      text(ctx, '❚❚ PAUSED', rect.x + rect.w / 2, rect.y + rect.h / 2 - 16, 40, GOLD, 'center');
      text(ctx, 'pictures hidden — no peeking', rect.x + rect.w / 2, rect.y + rect.h / 2 + 24, 18, CREAM, 'center', 700);
    });
  }
}

function drawKindChips(ctx, hunt, y) {
  const gap = 10;
  const chipW = (W - 48 - gap * 6) / 7;
  KINDS.forEach((k, i) => {
    const cx = 24 + i * (chipW + gap);
    const inScene = hunt.diffs.filter((d) => d.kind === k.id);
    const found = inScene.filter((d) => d.found).length;
    const done = inScene.length > 0 && found === inScene.length;
    rr(ctx, cx, y, chipW, 34, 10);
    ctx.fillStyle = done ? 'rgba(6,214,160,0.85)' : found > 0 ? 'rgba(255,201,77,0.28)' : 'rgba(255,243,214,0.09)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = done ? '#06d6a0' : 'rgba(255,201,77,0.45)';
    ctx.stroke();
    text(ctx, `${done ? '✓ ' : ''}${k.label}`, cx + 12, y + 18, 15.5, done ? INK : CREAM);
    text(ctx, inScene.length ? `${found}/${inScene.length}` : '—', cx + chipW - 12, y + 18, 15.5,
      done ? INK : GOLD, 'right');
  });
}

function button(ctx, x, y, w, h, label, action, accent = false) {
  rr(ctx, x, y, w, h, 11);
  ctx.fillStyle = accent ? GOLD : 'rgba(255,243,214,0.1)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent ? '#fff3d6' : 'rgba(255,201,77,0.55)';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 16.5, accent ? INK : CREAM, 'center');
  addButton(x, y, w, h, action, label);
}

function drawFooter(ctx, hunt) {
  panel(ctx, 16, 680, W - 32, 112, 'rgba(29,18,51,0.92)');
  // stats left
  const mult = comboMult(hunt);
  text(ctx, `COMBO x${mult}`, 36, 708, 26, mult > 1 ? '#ffe45e' : CREAM);
  text(ctx, `streak ${hunt.combo} · best ${hunt.bestStreak}`, 36, 736, 15, '#cbb8ff', 'left', 700);
  text(ctx, `SCORE ${hunt.score}`, 220, 708, 26, CREAM);
  text(ctx, `● ${G.profile.coins} coins · misses ${hunt.misses}`, 220, 736, 15, '#ffd166', 'left', 700);
  text(ctx, '161 differences · 18 paintings · 54 stars', 36, 768, 15.5, '#ffe45e', 'left', 800);
  text(ctx, 'Click either picture · arrows+Enter · H hint · Z lens · P pause', 640, 772, 13.5,
    'rgba(255,243,214,0.6)', 'center', 600);
  // message centre
  if (G.message && G.now < G.messageUntil) {
    rr(ctx, 430, 700, 420, 52, 14);
    ctx.fillStyle = 'rgba(255,201,77,0.16)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = GOLD; ctx.stroke();
    text(ctx, G.message, 640, 727, G.message.length > 38 ? 17 : 20, '#ffe45e', 'center');
  } else {
    text(ctx, `${hunt.diffs.length - hunt.found} differences still hiding…`, 640, 727, 18,
      'rgba(255,243,214,0.6)', 'center', 700);
  }
  // buttons right, two rows of four
  // four hero tools big; four quiet utilities small underneath
  const hero = [
    [`? Hint (${hunt.hintsLeft})`, 'hint', true], [hunt.lensOn ? '◎ Lens ON' : '◎ Lens (Z)', 'lens', hunt.lensOn],
    ['Shop (S)', 'shop', false], ['Journal (J)', 'journal', false],
  ];
  hero.forEach(([label, action, accent], i) => button(ctx, 872 + i * 98, 692, 92, 42, label, action, accent));
  const quiet = [['Map (M)', 'map'], ['❚❚ Pause', 'pause'], ['Give up', 'giveup'],
    [G.muted ? '♪ Muted' : '♪ Sound', 'mute']];
  quiet.forEach(([label, action], i) => {
    const bx = 872 + i * 98;
    rr(ctx, bx, 742, 92, 34, 9);
    ctx.fillStyle = 'rgba(255,243,214,0.05)'; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,201,77,0.3)'; ctx.stroke();
    text(ctx, label, bx + 46, 760, 14.5, 'rgba(255,243,214,0.78)', 'center', 700);
    addButton(bx, 742, 92, 34, action, label);
  });
}

function drawEndOverlay(ctx, hunt) {
  ctx.fillStyle = 'rgba(16,9,32,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 330, 150, 620, 500, '#241638');
  if (hunt.over === 'win') {
    text(ctx, 'TWIN RESTORED!', 640, 205, 42, GOLD, 'center');
    text(ctx, `${hunt.scene.name} — all ${hunt.diffs.length} differences found`, 640, 242, 19, CREAM, 'center', 700);
    for (let i = 0; i < 3; i++) {
      text(ctx, i < hunt.stars ? '★' : '☆', 640 + (i - 1) * 86, 308, 76,
        i < hunt.stars ? '#ffd166' : 'rgba(255,243,214,0.3)', 'center');
    }
    text(ctx, hunt.hintUsed ? 'hint used: -1 star' : 'no hints: star kept', 640, 356, 15, '#cbb8ff', 'center', 700);
    text(ctx, `Score ${hunt.score}    ·    +${hunt.coinsEarned} coins    ·    misses ${hunt.misses}`, 640, 392, 21, CREAM, 'center');
    text(ctx, `Best streak ${hunt.bestStreak} · time left ${fmtTime(hunt.timeLeft)}`, 640, 424, 17, '#cbb8ff', 'center', 700);
    hunt.newAchievements.slice(0, 2).forEach((a, i) => {
      text(ctx, `★ Achievement: ${a.name}`, 640, 456 + i * 26, 17, '#06d6a0', 'center');
    });
    if (hunt.mode === 'campaign' && hunt.scene.num < 18) button(ctx, 420, 540, 200, 52, 'Next scene ▸', 'next', true);
    else button(ctx, 420, 540, 200, 52, 'Campaign map', 'map', true);
    button(ctx, 640, 540, 200, 52, 'Replay', 'replay', false);
    button(ctx, 530, 606, 220, 44, 'Tool shop (S)', 'shop', false);
  } else {
    const title = hunt.withHelp ? 'SOLVED WITH HELP' : hunt.hearts <= 0 ? 'HEARTS CRACKED' : 'CANDLE OUT';
    text(ctx, title, 640, 215, 40, '#ff8fa3', 'center');
    text(ctx, hunt.withHelp
      ? 'Every difference is ringed in gold — study them, then retry.'
      : `You found ${hunt.found}/${hunt.diffs.length} in ${hunt.scene.name}.`,
      640, 258, 19, CREAM, 'center', 700);
    text(ctx, `Score ${hunt.score} · misses ${hunt.misses} · best streak ${hunt.bestStreak}`, 640, 300, 20, CREAM, 'center');
    if (hunt.mode === 'endless') {
      text(ctx, `Time Attack best: ${Math.max(G.profile.endlessBest, hunt.score)}`, 640, 336, 19, GOLD, 'center');
    }
    text(ctx, 'Hints reveal an area + the kind. The lens (Z) never counts as a miss.', 640, 386, 16, '#cbb8ff', 'center', 600);
    button(ctx, 420, 470, 200, 52, 'Retry scene', 'replay', true);
    button(ctx, 640, 470, 200, 52, 'Campaign map', 'map', false);
    button(ctx, 530, 540, 220, 44, 'Tool shop (S)', 'shop', false);
  }
}

export function drawHunt(ctx) {
  const hunt = G.hunt;
  const layout = layoutFor();
  drawHeader(ctx, hunt);
  drawPanels(ctx, hunt, layout);
  if (layout.strip === 'shop') {
    drawShopStrip(ctx, 16, 532, W - 32, 260);
  } else if (layout.strip === 'journal') {
    drawJournalStrip(ctx, 16, 532, W - 32, 260);
  } else {
    drawKindChips(ctx, hunt, 640);
    drawFooter(ctx, hunt);
  }
  if (G.overlay === 'win' || G.overlay === 'lose') drawEndOverlay(ctx, hunt);
  if (G.overlay === 'pause') {
    button(ctx, 490, 690, 140, 48, 'Resume (P)', 'pause', true);
    button(ctx, 650, 690, 140, 48, 'Map (M)', 'map', false);
  }
}

// Shop / journal overlays when opened from the campaign map.
export function drawMapOverlay(ctx) {
  if (G.overlay === 'shop') {
    ctx.fillStyle = 'rgba(16,9,32,0.78)';
    ctx.fillRect(0, 0, W, H);
    drawShopStrip(ctx, 40, 240, W - 80, 320);
    text(ctx, 'Click an upgrade to buy · S / Esc to close', 640, 592, 16,
      'rgba(255,243,214,0.7)', 'center', 600);
  } else if (G.overlay === 'journal') {
    drawJournalOverlay(ctx);
  }
}
