// Everything drawn over the twin panels: gold found-markers on BOTH
// pictures, the hint area-ring, the synced magnifier lens, the keyboard
// loupe cursor, miss X marks, burst particles and floating score labels.

import { G, text } from './game-state.js';
import { upgradeLevel } from './tool-shop.js';

function ring(ctx, x, y, r, color, width, dash = []) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width; ctx.strokeStyle = color; ctx.setLineDash(dash); ctx.stroke();
  ctx.setLineDash([]);
}

export function drawPanelOverlays(ctx, hunt, panels) {
  const decoyEye = upgradeLevel(G.profile, 'decoy') > 0;
  panels.forEach((rect, side) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
    const px = (nx) => rect.x + nx * rect.w;
    const py = (ny) => rect.y + ny * rect.h;

    if (decoyEye) {
      for (const e of hunt.elements) {
        if (!e.decoy) continue;
        const tw = 0.5 + 0.5 * Math.sin(G.now / 300 + e.x * 20);
        ring(ctx, px(e.x), py(e.y), 16 + tw * 5, `rgba(0,194,168,${0.25 + tw * 0.3})`, 2, [4, 5]);
      }
    }

    // hint area ring (reveals the area, never the exact shape)
    if (hunt.hintRing) {
      const d = hunt.hintRing.diff;
      const pulse = 1 + 0.06 * Math.sin(G.now / 160);
      const hr = rect.w * 0.095 * pulse;
      const hx = Math.max(rect.x + hr + 3, Math.min(rect.x + rect.w - hr - 3, px(d.x)));
      const hy = Math.max(rect.y + hr + 3, Math.min(rect.y + rect.h - hr - 3, py(d.y)));
      ring(ctx, hx, hy, hr, 'rgba(255,201,77,0.95)', 3, [8, 6]);
    }

    // found markers on both panels
    for (const d of hunt.diffs) {
      if (!d.found) continue;
      const r = Math.min(38, Math.max(20, d.r * rect.w * 0.8));
      // clamp the whole ring inside the panel: never clipped by the frame
      const cx = Math.max(rect.x + r + 3, Math.min(rect.x + rect.w - r - 3, px(d.x)));
      const cy = Math.max(rect.y + r + 3, Math.min(rect.y + rect.h - r - 3, py(d.y)));
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,201,77,0.10)'; ctx.fill();
      ring(ctx, cx, cy, r, '#ffc94d', 3.5);
      ring(ctx, cx, cy, r + 3, 'rgba(36,22,56,0.45)', 1.5);
      // check badge, also clamped inside
      const bx = Math.max(rect.x + 12, Math.min(rect.x + rect.w - 12, cx + r * 0.72));
      const by = Math.max(rect.y + 12, Math.min(rect.y + rect.h - 12, cy - r * 0.72));
      ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#06d6a0'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4);
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke();
    }

    // miss X marks
    for (const m of hunt.missMarks) {
      const a = Math.min(1, m.life);
      ctx.strokeStyle = `rgba(230,57,70,${a})`;
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      const r = 17;
      ctx.beginPath();
      ctx.moveTo(px(m.x) - r, py(m.y) - r); ctx.lineTo(px(m.x) + r, py(m.y) + r);
      ctx.moveTo(px(m.x) + r, py(m.y) - r); ctx.lineTo(px(m.x) - r, py(m.y) + r);
      ctx.stroke();
      if (hunt.mode !== 'zen') text(ctx, '-5s', px(m.x), py(m.y) - 32, 19, `rgba(255,120,130,${a})`, 'center');
    }

    // burst particles (mirrored on both panels)
    for (const pt of hunt.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.max);
      ctx.beginPath(); ctx.arc(px(pt.x), py(pt.y), pt.r, 0, Math.PI * 2);
      ctx.fillStyle = pt.color; ctx.fill();
    }
    ctx.globalAlpha = 1;

    // floating score labels
    for (const f of hunt.floaters) {
      ctx.globalAlpha = Math.min(1, f.life);
      text(ctx, f.text, Math.max(rect.x + 44, Math.min(rect.x + rect.w - 44, px(f.x))), py(f.y), 26, '#ffe45e', 'center');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  });

  drawLens(ctx, hunt, panels);
  drawLoupe(ctx, panels);
}

// Synced magnifier: the same zoomed crop in both panels, so the pair can
// be compared up close without view drift. Toggling never costs a miss.
function drawLens(ctx, hunt, panels) {
  if (!hunt.lensOn || !hunt.panelCanvases) return;
  const R = 54 + upgradeLevel(G.profile, 'lens') * 5; // slim lens: zoom without hiding the scene
  const zoom = 2.1;
  panels.forEach((rect, side) => {
    const cx = rect.x + hunt.lensPos.x * rect.w;
    const cy = rect.y + hunt.lensPos.y * rect.h;
    const src = hunt.panelCanvases[side];
    const srcW = (R * 2 / zoom) * 2; // canvas is 2x supersampled
    const sx = hunt.lensPos.x * src.width - srcW / 2;
    const sy = hunt.lensPos.y * src.height - srcW / 2;
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(src, sx, sy, srcW, srcW, cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ring(ctx, cx, cy, R, '#ffc94d', 4);
    ring(ctx, cx, cy, R + 3, 'rgba(36,22,56,0.7)', 1.5);
    // handle
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
    ctx.lineTo(cx + R * 1.02, cy + R * 1.02);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + R - 15, 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(29,18,51,0.85)'; ctx.fill();
    text(ctx, '2.1x', cx, cy + R - 14, 11.5, '#ffe45e', 'center');
  });
}

// Keyboard loupe cursor (arrow keys + Enter), drawn on both panels.
function drawLoupe(ctx, panels) {
  if (G.overlay || !G.hunt || G.hunt.over) return;
  if (!G.loupeVisible) return;
  panels.forEach((rect) => {
    const cx = rect.x + G.loupe.x * rect.w;
    const cy = rect.y + G.loupe.y * rect.h;
    ring(ctx, cx, cy, 26, 'rgba(255,255,255,0.95)', 3);
    ring(ctx, cx, cy, 26, 'rgba(36,22,56,0.6)', 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 38, cy); ctx.lineTo(cx - 14, cy);
    ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 38, cy);
    ctx.moveTo(cx, cy - 38); ctx.lineTo(cx, cy - 14);
    ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + 38);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc94d'; ctx.fill();
  });
}
