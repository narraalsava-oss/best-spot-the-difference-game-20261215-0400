// Paints one twin panel: layered procedural illustration (sky, far shore,
// skyline, midground, foreground figures and props) with soft ink outlines.
// The right panel applies each difference's mutation to its element; the
// left panel is always the untouched original.

import { makeRng } from './seeded-random.js';
import { shade } from './scene-kit.js';

const INK_LINE = 'rgba(36,22,56,0.35)';

function outline(ctx, w = 2) {
  ctx.lineWidth = w;
  ctx.strokeStyle = INK_LINE;
  ctx.stroke();
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }

// Each painter draws around the origin; s is the element height in px.
const PAINTERS = {
  sun(ctx, e, s) {
    const g = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 0.85);
    g.addColorStop(0, 'rgba(255,240,180,0.95)');
    g.addColorStop(0.45, 'rgba(255,214,110,0.55)');
    g.addColorStop(1, 'rgba(255,214,110,0)');
    circ(ctx, 0, 0, s * 0.85, g);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      tri(ctx, Math.cos(a) * s * 0.34, Math.sin(a) * s * 0.34,
        Math.cos(a + 0.16) * s * 0.52, Math.sin(a + 0.16) * s * 0.52,
        Math.cos(a - 0.16) * s * 0.52, Math.sin(a - 0.16) * s * 0.52, shade(e.c, 0.92));
    }
    circ(ctx, 0, 0, s * 0.34, e.c); outline(ctx);
    circ(ctx, -s * 0.1, -s * 0.08, s * 0.045, '#7a4a12');
    circ(ctx, s * 0.1, -s * 0.08, s * 0.045, '#7a4a12');
    ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.15, 0.25, Math.PI - 0.25);
    ctx.lineWidth = s * 0.035; ctx.strokeStyle = '#7a4a12'; ctx.stroke();
  },
  moon(ctx, e, s) {
    const g = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 0.8);
    g.addColorStop(0, 'rgba(248,244,236,0.5)'); g.addColorStop(1, 'rgba(248,244,236,0)');
    circ(ctx, 0, 0, s * 0.8, g);
    circ(ctx, 0, 0, s * 0.36, e.c); outline(ctx);
    circ(ctx, -s * 0.12, -s * 0.1, s * 0.07, '#ddd5c0');
    circ(ctx, s * 0.14, s * 0.12, s * 0.055, '#ddd5c0');
    if (e.detail) { circ(ctx, s * 0.05, -s * 0.2, s * 0.04, '#ddd5c0'); }
    circ(ctx, -s * 0.08, s * 0.02, s * 0.035, '#5a4a72');
    ctx.beginPath(); ctx.arc(s * 0.02, s * 0.08, s * 0.12, 0.3, Math.PI - 0.6);
    ctx.lineWidth = s * 0.03; ctx.strokeStyle = '#5a4a72'; ctx.stroke();
  },
  cloud(ctx, e, s) {
    ctx.fillStyle = e.c;
    for (const [x, y, r] of [[-0.32, 0.08, 0.26], [0, -0.08, 0.36], [0.34, 0.06, 0.28], [0.05, 0.14, 0.3]]) {
      circ(ctx, x * s, y * s, r * s, e.c);
    }
    rect(ctx, -s * 0.55, 0, s * 1.1, s * 0.22, e.c);
  },
  bird(ctx, e, s) {
    ctx.strokeStyle = e.c; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-s * 0.28, 0, s * 0.3, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.28, 0, s * 0.3, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
    circ(ctx, 0, s * 0.05, s * 0.1, e.c);
    if (e.detail) circ(ctx, s * 0.34, -s * 0.22, s * 0.07, '#e4572e');
  },
  ridge(ctx, e, s, scene, w) {
    const rng = makeRng(e.seed * 31 + 7);
    ctx.beginPath();
    ctx.moveTo(-w / 2, s * 0.5);
    let x = -w / 2;
    while (x < w / 2) {
      const peak = -s * rng.range(0.1, 0.5);
      ctx.lineTo(x + w * rng.range(0.06, 0.12), peak);
      x += w * rng.range(0.1, 0.18);
      ctx.lineTo(x, -s * rng.range(0, 0.18));
    }
    ctx.lineTo(w / 2, s * 0.5); ctx.closePath();
    ctx.fillStyle = e.c; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
  },
  house(ctx, e, s) {
    const w = s * 0.78;
    const seed = e.seed || 0;
    rect(ctx, -w / 2, -s * 0.18, w, s * 0.68, e.c); outline(ctx);
    // sunlit wall band + skirting, so facades are not flat colour blocks
    rect(ctx, -w / 2, -s * 0.18, w * 0.22, s * 0.68, 'rgba(255,255,255,0.20)');
    rect(ctx, -w / 2, s * 0.42, w, s * 0.08, 'rgba(36,22,56,0.16)');
    tri(ctx, -w * 0.62, -s * 0.18, w * 0.62, -s * 0.18, 0, -s * 0.52, e.c2 || '#c1666b');
    // roof tile rows + lit slope
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-w * 0.62, -s * 0.18); ctx.lineTo(w * 0.62, -s * 0.18); ctx.lineTo(0, -s * 0.52);
    ctx.closePath(); ctx.clip();
    tri(ctx, -w * 0.62, -s * 0.18, 0, -s * 0.52, 0, -s * 0.18, 'rgba(255,255,255,0.16)');
    ctx.strokeStyle = 'rgba(36,22,56,0.22)'; ctx.lineWidth = Math.max(1.2, s * 0.016);
    for (const f of [0.34, 0.58, 0.8]) {
      ctx.beginPath(); ctx.moveTo(-w * 0.62 * (1 - f), -s * (0.18 + 0.34 * f));
      ctx.lineTo(w * 0.62 * (1 - f), -s * (0.18 + 0.34 * f)); ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-w * 0.62, -s * 0.18); ctx.lineTo(0, -s * 0.52); ctx.lineTo(w * 0.62, -s * 0.18);
    outline(ctx);
    rect(ctx, w * 0.18, -s * 0.5, s * 0.13, s * 0.24, shade(e.c, 0.8)); // chimney, asymmetric
    rect(ctx, w * 0.16, -s * 0.53, s * 0.17, s * 0.05, shade(e.c2 || '#8a5a33', 0.8));
    if (seed % 2 === 0) { // round attic window on half the houses
      circ(ctx, 0, -s * 0.3, s * 0.065, '#fff3d6'); outline(ctx, 1.5);
      circ(ctx, 0, -s * 0.3, s * 0.04, '#ffd166');
    }
    const lit = e.detail ? '#ffd166' : '#5a6bb0';
    for (const [wx, fill] of [[-w * 0.32, lit], [w * 0.12, '#ffd166']]) {
      rect(ctx, wx, -s * 0.02, s * 0.17, s * 0.2, fill); outline(ctx, 1.5);
      // window cross frame
      ctx.strokeStyle = 'rgba(90,58,33,0.8)'; ctx.lineWidth = Math.max(1.2, s * 0.018);
      ctx.beginPath();
      ctx.moveTo(wx + s * 0.085, -s * 0.02); ctx.lineTo(wx + s * 0.085, s * 0.18);
      ctx.moveTo(wx, s * 0.08); ctx.lineTo(wx + s * 0.17, s * 0.08); ctx.stroke();
      if (seed % 3 !== 1) { // striped awning over the windows, most houses
        ctx.save();
        ctx.beginPath(); ctx.moveTo(wx - s * 0.03, -s * 0.045); ctx.lineTo(wx + s * 0.2, -s * 0.045);
        ctx.lineTo(wx + s * 0.17, s * 0.005); ctx.lineTo(wx, s * 0.005); ctx.closePath(); ctx.clip();
        rect(ctx, wx - s * 0.03, -s * 0.05, s * 0.26, s * 0.06, e.c2 || '#c1666b');
        ctx.fillStyle = 'rgba(255,248,225,0.9)';
        for (let i = 0; i < 3; i++) rect(ctx, wx + i * s * 0.085, -s * 0.05, s * 0.042, s * 0.06, 'rgba(255,248,225,0.9)');
        ctx.restore();
      }
    }
    // arched door
    ctx.beginPath();
    ctx.moveTo(-s * 0.09, s * 0.5); ctx.lineTo(-s * 0.09, s * 0.25);
    ctx.arc(0, s * 0.25, s * 0.09, Math.PI, 0);
    ctx.lineTo(s * 0.09, s * 0.5); ctx.closePath();
    ctx.fillStyle = shade(e.c2 || '#8a5a33', 0.85); ctx.fill(); outline(ctx, 1.5);
    circ(ctx, s * 0.045, s * 0.35, s * 0.025, '#ffd166');
  },
  lighthouse(ctx, e, s) {
    const w = s * 0.3;
    ctx.beginPath();
    ctx.moveTo(-w / 2, s * 0.5); ctx.lineTo(-w * 0.34, -s * 0.3);
    ctx.lineTo(w * 0.34, -s * 0.3); ctx.lineTo(w / 2, s * 0.5); ctx.closePath();
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    ctx.save(); ctx.clip();
    for (let i = 0; i < 3; i++) rect(ctx, -w, -s * 0.18 + i * s * 0.24, w * 2, s * 0.12, e.c2 || '#e4572e');
    ctx.restore();
    rect(ctx, -w * 0.42, -s * 0.44, w * 0.84, s * 0.16, '#33415c');
    circ(ctx, 0, -s * 0.36, s * 0.07, e.detail ? '#ffe45e' : '#8a93a8');
    tri(ctx, -w * 0.55, -s * 0.44, w * 0.55, -s * 0.44, 0, -s * 0.62, e.c2 || '#e4572e');
    rect(ctx, -s * 0.045, s * 0.28, s * 0.09, s * 0.22, '#33415c');
    // light beam to one side
    ctx.beginPath(); ctx.moveTo(0, -s * 0.36); ctx.lineTo(s * 0.85, -s * 0.55); ctx.lineTo(s * 0.85, -s * 0.18);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,228,94,0.28)'; ctx.fill();
  },
  clockTower(ctx, e, s) {
    const w = s * 0.34;
    rect(ctx, -w / 2, -s * 0.28, w, s * 0.78, e.c); outline(ctx);
    tri(ctx, -w * 0.68, -s * 0.28, w * 0.68, -s * 0.28, 0, -s * 0.58, e.c2 || '#9b2226');
    circ(ctx, 0, -s * 0.08, s * 0.13, '#fff8e1'); outline(ctx);
    ctx.strokeStyle = '#241638'; ctx.lineWidth = s * 0.025; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.08); ctx.lineTo(0, -s * 0.18); ctx.stroke();
    const ang = e.detail ? 2.2 : 4.4;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.08);
    ctx.lineTo(Math.sin(ang) * s * 0.09, -s * 0.08 - Math.cos(ang) * s * 0.09); ctx.stroke();
    rect(ctx, -s * 0.06, s * 0.08, s * 0.12, s * 0.16, '#ffd166'); outline(ctx, 1.5);
    rect(ctx, -s * 0.07, s * 0.3, s * 0.14, s * 0.2, shade(e.c2 || '#8a5a33', 0.8));
    circ(ctx, w * 0.72, -s * 0.44, s * 0.045, '#ffd166');
  },
  dome(ctx, e, s) {
    const w = s * 0.92;
    rect(ctx, -w / 2, s * 0.02, w, s * 0.48, e.c); outline(ctx);
    ctx.beginPath(); ctx.arc(0, s * 0.04, w * 0.42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.c2 || '#2a9d8f'; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.arc(0, s * 0.04, w * 0.42, Math.PI, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = s * 0.02;
    for (const f of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.moveTo(f * w * 0.42, s * 0.04);
      ctx.quadraticCurveTo(f * w * 0.3, -s * 0.3, 0, -s * 0.38); ctx.stroke();
    }
    rect(ctx, -s * 0.02, -s * 0.52, s * 0.04, s * 0.16, '#c9a227');
    circ(ctx, 0, -s * 0.55, s * 0.05, '#ffd166');
    // slit window in the dome, off-centre so mirroring shows
    rect(ctx, w * 0.1, -s * 0.34, s * 0.09, s * 0.3, '#241638');
    for (let i = -1; i <= 1; i++) {
      const lit = i === 0 ? (e.detail ? '#ffd166' : '#5a6bb0') : '#ffd166';
      ctx.beginPath(); ctx.arc(i * w * 0.3, s * 0.24, s * 0.07, Math.PI, 0);
      ctx.lineTo(i * w * 0.3 + s * 0.07, s * 0.4); ctx.lineTo(i * w * 0.3 - s * 0.07, s * 0.4);
      ctx.closePath(); ctx.fillStyle = lit; ctx.fill(); outline(ctx, 1.5);
    }
    rect(ctx, -s * 0.08, s * 0.3, s * 0.16, s * 0.2, shade(e.c, 0.75));
  },
  boat(ctx, e, s) {
    // hull
    ctx.beginPath();
    ctx.moveTo(-s * 0.52, s * 0.18); ctx.lineTo(s * 0.52, s * 0.18);
    ctx.lineTo(s * 0.36, s * 0.44); ctx.lineTo(-s * 0.36, s * 0.44); ctx.closePath();
    ctx.fillStyle = shade(e.c, 0.82); ctx.fill(); outline(ctx);
    rect(ctx, -s * 0.52, s * 0.1, s * 1.04, s * 0.09, e.c2 || '#8a5a33');
    // mast + big sail on one side, small sail on the other
    rect(ctx, -s * 0.02, -s * 0.52, s * 0.045, s * 0.64, '#6b4226');
    tri(ctx, s * 0.03, -s * 0.5, s * 0.03, s * 0.08, s * 0.46, s * 0.08, e.c);
    ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.5); ctx.lineTo(s * 0.46, s * 0.08); outline(ctx);
    if (e.detail) {
      ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.24); ctx.lineTo(s * 0.27, s * 0.08);
      ctx.lineTo(s * 0.03, s * 0.08); ctx.closePath();
      ctx.fillStyle = e.c2 || '#ffffff'; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    }
    tri(ctx, -s * 0.03, -s * 0.42, -s * 0.03, s * 0.08, -s * 0.34, s * 0.08, '#fff8e1');
    tri(ctx, 0, -s * 0.52, 0, -s * 0.4, s * 0.2, -s * 0.46, '#e4572e'); // pennant
    circ(ctx, -s * 0.2, s * 0.3, s * 0.05, '#ffd166');
    circ(ctx, s * 0.05, s * 0.3, s * 0.05, '#ffd166');
    circ(ctx, s * 0.3, s * 0.3, s * 0.05, '#ffd166');
  },
  wave(ctx, e, s) {
    ctx.strokeStyle = e.c; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-s * 0.3, 0, s * 0.3, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.3, 0, s * 0.3, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  },
  buoy(ctx, e, s) {
    tri(ctx, -s * 0.3, s * 0.34, s * 0.3, s * 0.34, 0, -s * 0.4, e.c);
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.34); ctx.lineTo(0, -s * 0.4); ctx.lineTo(s * 0.3, s * 0.34);
    outline(ctx);
    if (e.detail) rect(ctx, -s * 0.17, s * 0.02, s * 0.34, s * 0.13, e.c2 || '#ffffff');
    circ(ctx, 0, -s * 0.44, s * 0.09, '#ffd166'); outline(ctx, 1.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = s * 0.07;
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.42, s * 0.1, 0, 0, Math.PI * 2); ctx.stroke();
  },
  fish(ctx, e, s) {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.24, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    tri(ctx, -s * 0.34, s * 0.14, -s * 0.62, s * 0.42, -s * 0.18, s * 0.4, shade(e.c, 0.8));
    circ(ctx, s * 0.22, -s * 0.14, s * 0.055, '#241638');
    if (e.detail) {
      ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 0.02, s * 0.12, s * 0.2, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.ellipse(0, s * 0.34, s * 0.4, s * 0.1, 0, 0, Math.PI * 2); ctx.stroke();
  },
  lantern(ctx, e, s) {
    rect(ctx, -s * 0.02, -s * 0.62, s * 0.04, s * 0.22, 'rgba(40,24,60,0.7)');
    const g = ctx.createRadialGradient(0, 0, s * 0.05, 0, 0, s * 0.62);
    g.addColorStop(0, 'rgba(255,220,140,0.55)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    circ(ctx, 0, 0, s * 0.62, g);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx, 1.5);
    ctx.strokeStyle = 'rgba(36,22,56,0.3)'; ctx.lineWidth = s * 0.03;
    for (const f of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(f) * s * 0.3 + s * 0.02, s * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (e.detail) circ(ctx, 0, 0, s * 0.09, '#ffe45e');
    rect(ctx, -s * 0.14, -s * 0.46, s * 0.28, s * 0.09, '#8a5a33');
    rect(ctx, -s * 0.14, s * 0.37, s * 0.28, s * 0.09, '#8a5a33');
    ctx.strokeStyle = e.c; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, s * 0.46); ctx.lineTo(s * 0.06, s * 0.66); ctx.stroke();
  },
  flag(ctx, e, s) {
    tri(ctx, -s * 0.34, -s * 0.42, s * 0.34, -s * 0.42, 0, s * 0.42, e.c);
    ctx.beginPath(); ctx.moveTo(-s * 0.34, -s * 0.42); ctx.lineTo(s * 0.34, -s * 0.42); ctx.lineTo(0, s * 0.42);
    ctx.closePath(); outline(ctx, 1.5);
    if (e.detail) circ(ctx, 0, -s * 0.14, s * 0.1, 'rgba(255,255,255,0.9)');
  },
  string(ctx, e, s, scene, w) {
    ctx.strokeStyle = e.c; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.46, -s * 0.62);
    ctx.quadraticCurveTo(0, s * 0.62 + s * 1.4, w * 0.46, -s * 0.62);
    ctx.stroke();
  },
  figure(ctx, e, s) {
    // Varied townsfolk, never clones: seed picks skin tone, hat style and
    // arm pose; c2 is the hat/scarf trim. Still clearly asymmetric, and the
    // detail mutation toggles hat <-> hair bun.
    const seed = e.seed || 0;
    const skin = ['#f2c49b', '#c68642', '#8d5524', '#ffdbac'][seed % 4];
    const trim = e.c2 || shade(e.c, 0.7);
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.5); ctx.quadraticCurveTo(-s * 0.24, -s * 0.05, -s * 0.1, -s * 0.18);
    ctx.lineTo(s * 0.1, -s * 0.18); ctx.quadraticCurveTo(s * 0.24, -s * 0.05, s * 0.2, s * 0.5);
    ctx.closePath(); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    // robe front stripe + sash in the trim colour
    ctx.save(); ctx.clip();
    rect(ctx, -s * 0.035, -s * 0.18, s * 0.07, s * 0.68, 'rgba(255,248,225,0.55)');
    rect(ctx, -s * 0.24, s * 0.3, s * 0.48, s * 0.07, shade(e.c, 0.78));
    ctx.restore();
    rect(ctx, -s * 0.17, s * 0.08, s * 0.34, s * 0.08, trim);
    circ(ctx, 0, 0.12 * s, s * 0.035, '#ffd166'); // sash knot
    circ(ctx, 0, -s * 0.3, s * 0.14, skin); outline(ctx, 1.5);
    // scarf tails on one side
    tri(ctx, s * 0.08, -s * 0.2, s * 0.2, -s * 0.16, s * 0.14, s * 0.04, trim);
    if (e.detail) {
      const hat = seed % 3;
      if (hat === 0) { // wide brim
        ctx.beginPath(); ctx.ellipse(0, -s * 0.4, s * 0.25, s * 0.07, 0, 0, Math.PI * 2);
        ctx.fillStyle = trim; ctx.fill(); outline(ctx, 1.5);
        ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.13, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = shade(trim, 1.15); ctx.fill();
      } else if (hat === 1) { // pointed cap with pompom
        tri(ctx, -s * 0.15, -s * 0.38, s * 0.15, -s * 0.38, s * 0.05, -s * 0.66, trim);
        circ(ctx, s * 0.05, -s * 0.66, s * 0.05, '#fff3d6'); outline(ctx, 1.2);
        rect(ctx, -s * 0.16, -s * 0.42, s * 0.32, s * 0.07, shade(trim, 0.8));
      } else { // flat cap, peak to one side
        ctx.beginPath(); ctx.arc(0, -s * 0.38, s * 0.15, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = trim; ctx.fill(); outline(ctx, 1.5);
        ctx.beginPath(); ctx.ellipse(s * 0.17, -s * 0.38, s * 0.12, s * 0.04, 0, 0, Math.PI * 2);
        ctx.fillStyle = shade(trim, 0.8); ctx.fill();
      }
    } else { // hair bun instead of a hat
      ctx.beginPath(); ctx.arc(0, -s * 0.36, s * 0.145, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(s * 0.14, -s * 0.3); ctx.lineTo(-s * 0.14, -s * 0.3); ctx.closePath();
      ctx.fillStyle = '#4a3220'; ctx.fill();
      circ(ctx, -s * 0.1, -s * 0.5, s * 0.07, '#4a3220'); outline(ctx, 1.2);
    }
    ctx.strokeStyle = shade(e.c, 0.8); ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
    const pose = Math.floor(seed / 3) % 3;
    if (pose === 0) { // one arm raised, waving
      ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.1); ctx.lineTo(s * 0.34, -s * 0.34); ctx.stroke();
      circ(ctx, s * 0.36, -s * 0.38, s * 0.06, skin);
    } else if (pose === 1) { // holding a little lantern out
      ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.1); ctx.lineTo(s * 0.36, -s * 0.02); ctx.stroke();
      circ(ctx, s * 0.38, -s * 0.02, s * 0.05, skin);
      ctx.beginPath(); ctx.ellipse(s * 0.4, s * 0.14, s * 0.09, s * 0.12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd166'; ctx.fill(); outline(ctx, 1.5);
      circ(ctx, s * 0.4, s * 0.14, s * 0.04, '#fff3d6');
    } else { // carrying a basket
      ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.1); ctx.lineTo(s * 0.3, s * 0.14); ctx.stroke();
      tri(ctx, s * 0.16, s * 0.18, s * 0.46, s * 0.18, s * 0.4, s * 0.4, '#9c6644');
      tri(ctx, s * 0.16, s * 0.18, s * 0.22, s * 0.4, s * 0.4, s * 0.4, '#b08968');
      circ(ctx, s * 0.26, s * 0.15, s * 0.06, '#e4572e');
      circ(ctx, s * 0.37, s * 0.15, s * 0.06, '#f2a03d');
    }
    ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.1); ctx.lineTo(-s * 0.26, s * 0.16); ctx.stroke();
    circ(ctx, -s * 0.27, s * 0.19, s * 0.05, skin);
    circ(ctx, s * 0.05, -s * 0.3, s * 0.028, '#241638');
    ctx.beginPath(); ctx.arc(s * 0.03, -s * 0.24, s * 0.05, 0.2, Math.PI - 0.9);
    ctx.lineWidth = s * 0.022; ctx.strokeStyle = 'rgba(36,22,56,0.7)'; ctx.stroke();
  },
  cat(ctx, e, s) {
    ctx.beginPath(); ctx.ellipse(0, s * 0.16, s * 0.3, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    circ(ctx, s * 0.1, -s * 0.18, s * 0.22, e.c); outline(ctx);
    tri(ctx, -s * 0.06, -s * 0.34, s * 0.02, -s * 0.52, s * 0.12, -s * 0.36, e.c);
    tri(ctx, s * 0.16, -s * 0.36, s * 0.3, -s * 0.5, s * 0.32, -s * 0.3, e.c);
    ctx.strokeStyle = e.c; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.26, s * 0.34);
    ctx.quadraticCurveTo(-s * 0.55, s * 0.3, -s * 0.48, -s * 0.12); ctx.stroke();
    circ(ctx, s * 0.04, -s * 0.2, s * 0.035, '#ffd166');
    circ(ctx, s * 0.2, -s * 0.2, s * 0.035, '#ffd166');
    if (e.detail) {
      ctx.strokeStyle = '#e4572e'; ctx.lineWidth = s * 0.06;
      ctx.beginPath(); ctx.arc(s * 0.1, -s * 0.06, s * 0.17, 0.3, Math.PI - 0.3); ctx.stroke();
      circ(ctx, s * 0.1, s * 0.1, s * 0.045, '#ffd166');
    }
  },
  crate(ctx, e, s) {
    rect(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, '#b08968'); outline(ctx);
    ctx.strokeStyle = '#7f4f24'; ctx.lineWidth = s * 0.06;
    ctx.strokeRect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84);
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.42); ctx.lineTo(s * 0.42, s * 0.42);
    ctx.moveTo(s * 0.42, -s * 0.42); ctx.lineTo(-s * 0.42, s * 0.42); ctx.stroke();
    if (e.detail) circ(ctx, 0, 0, s * 0.13, e.c);
  },
  barrel(ctx, e, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.46); ctx.quadraticCurveTo(-s * 0.44, 0, -s * 0.3, s * 0.46);
    ctx.lineTo(s * 0.3, s * 0.46); ctx.quadraticCurveTo(s * 0.44, 0, s * 0.3, -s * 0.46);
    ctx.closePath(); ctx.fillStyle = '#9c6644'; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.46, s * 0.3, s * 0.09, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#b08968'; ctx.fill(); outline(ctx, 1.5);
    rect(ctx, -s * 0.4, -s * 0.24, s * 0.8, s * 0.09, '#5a4a72');
    if (e.detail) rect(ctx, -s * 0.42, s * 0.18, s * 0.84, s * 0.09, e.c);
  },
  jar(ctx, e, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.46); ctx.lineTo(s * 0.16, -s * 0.46);
    ctx.quadraticCurveTo(s * 0.44, -s * 0.1, s * 0.34, s * 0.3);
    ctx.quadraticCurveTo(s * 0.26, s * 0.48, 0, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.26, s * 0.48, -s * 0.34, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.44, -s * 0.1, -s * 0.16, -s * 0.46);
    ctx.closePath(); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    rect(ctx, -s * 0.19, -s * 0.52, s * 0.38, s * 0.1, shade(e.c, 0.75));
    if (e.detail) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = s * 0.07;
      ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.05);
      ctx.quadraticCurveTo(0, s * 0.22, s * 0.36, s * 0.05); ctx.stroke();
      circ(ctx, 0, -s * 0.12, s * 0.07, 'rgba(255,255,255,0.9)');
    }
  },
  plant(ctx, e, s) {
    tri(ctx, -s * 0.3, s * 0.12, s * 0.3, s * 0.12, s * 0.2, s * 0.48, '#bc4749');
    tri(ctx, -s * 0.3, s * 0.12, -s * 0.2, s * 0.48, s * 0.2, s * 0.48, '#a63d40');
    rect(ctx, -s * 0.34, s * 0.02, s * 0.68, s * 0.12, '#9c6644');
    const rng = makeRng(e.seed || 3);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.38;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.3, s * 0.02 + Math.sin(a) * s * 0.3, s * 0.1, s * 0.2, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#2a9d8f' : '#386641'; ctx.fill();
    }
    if (e.detail) for (let i = 0; i < 4; i++) circ(ctx, rng.range(-0.3, 0.3) * s, rng.range(-0.42, -0.05) * s, s * 0.06, e.c);
  },
  lanternPost(ctx, e, s) {
    rect(ctx, -s * 0.035, -s * 0.3, s * 0.07, s * 0.8, '#33415c');
    rect(ctx, -s * 0.16, s * 0.44, s * 0.32, s * 0.08, '#33415c');
    ctx.beginPath(); ctx.moveTo(0, -s * 0.3); ctx.quadraticCurveTo(s * 0.3, -s * 0.44, s * 0.34, -s * 0.26);
    ctx.strokeStyle = '#33415c'; ctx.lineWidth = s * 0.06; ctx.stroke();
    const g = ctx.createRadialGradient(s * 0.34, -s * 0.14, 2, s * 0.34, -s * 0.14, s * 0.4);
    g.addColorStop(0, 'rgba(255,220,140,0.7)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    circ(ctx, s * 0.34, -s * 0.14, s * 0.4, g);
    ctx.beginPath(); ctx.ellipse(s * 0.34, -s * 0.14, s * 0.13, s * 0.17, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx, 1.5);
    if (e.detail) circ(ctx, s * 0.34, -s * 0.14, s * 0.05, '#ffe45e');
  },
  umbrella(ctx, e, s) {
    ctx.save(); ctx.rotate(0.16);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.52, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    ctx.save(); ctx.clip();
    for (let i = -2; i <= 2; i += 2) {
      tri(ctx, 0, 0, i * s * 0.26, -s * 0.52, (i + 1) * s * 0.26, -s * 0.52, 'rgba(255,255,255,0.75)');
    }
    if (e.detail) for (const [x, y] of [[-0.3, -0.22], [0.05, -0.36], [0.32, -0.18]]) circ(ctx, x * s, y * s, s * 0.055, '#241638');
    ctx.restore();
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.52); ctx.lineTo(0, s * 0.44);
    ctx.quadraticCurveTo(0, s * 0.58, s * 0.14, s * 0.56); ctx.stroke();
    ctx.restore();
  },
  sign(ctx, e, s) {
    rect(ctx, -s * 0.04, -s * 0.1, s * 0.08, s * 0.6, '#6b4226');
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.44); ctx.lineTo(s * 0.3, -s * 0.44);
    ctx.lineTo(s * 0.52, -s * 0.26); ctx.lineTo(s * 0.3, -s * 0.08);
    ctx.lineTo(-s * 0.42, -s * 0.08); ctx.closePath();
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    if (e.detail) {
      circ(ctx, -s * 0.18, -s * 0.26, s * 0.09, e.c2 || '#ffd166');
      rect(ctx, -s * 0.02, -s * 0.3, s * 0.26, s * 0.07, 'rgba(255,248,225,0.9)');
    } else {
      rect(ctx, -s * 0.3, -s * 0.3, s * 0.5, s * 0.07, 'rgba(255,248,225,0.9)');
    }
  },
  stall(ctx, e, s) {
    // counter with goods, posts, striped awning
    rect(ctx, -s * 0.46, s * 0.08, s * 0.92, s * 0.4, '#8a5a33'); outline(ctx);
    rect(ctx, -s * 0.46, s * 0.08, s * 0.92, s * 0.1, shade(e.c, 0.8));
    const rng = makeRng(e.seed || 5);
    for (let i = 0; i < 5; i++) {
      circ(ctx, -s * 0.34 + i * s * 0.17, s * 0.02, s * 0.075, ['#f77f00', '#d62828', '#fcbf49', '#2a9d8f', '#9b5de5'][i % 5]);
    }
    rect(ctx, -s * 0.48, -s * 0.3, s * 0.06, s * 0.42, '#6b4226');
    rect(ctx, s * 0.42, -s * 0.3, s * 0.06, s * 0.42, '#6b4226');
    ctx.beginPath();
    ctx.moveTo(-s * 0.58, -s * 0.26); ctx.lineTo(0, -s * 0.52); ctx.lineTo(s * 0.58, -s * 0.26);
    ctx.lineTo(s * 0.5, -s * 0.16); ctx.lineTo(-s * 0.5, -s * 0.16); ctx.closePath();
    ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    ctx.save(); ctx.clip();
    if (e.detail) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = -3; i <= 3; i += 2) rect(ctx, i * s * 0.14, -s * 0.56, s * 0.14, s * 0.44, 'rgba(255,255,255,0.85)');
    }
    ctx.restore();
    for (let i = 0; i < 6; i++) circ(ctx, -s * 0.45 + i * s * 0.18, -s * 0.14, s * 0.045, e.c2 || '#ffd166');
    // hanging sign on one side
    rect(ctx, s * 0.3, -s * 0.12, s * 0.16, s * 0.2, e.c2 || '#ffd166'); outline(ctx, 1.5);
    circ(ctx, s * 0.38, -s * 0.02, s * 0.045, '#241638');
  },
  fruitPile(ctx, e, s) {
    tri(ctx, -s * 0.5, s * 0.42, s * 0.5, s * 0.42, s * 0.36, s * 0.1, '#9c6644');
    tri(ctx, -s * 0.5, s * 0.42, -s * 0.36, s * 0.1, s * 0.36, s * 0.1, '#b08968');
    const rows = [[-0.3, 0.08], [-0.1, 0.08], [0.1, 0.08], [0.3, 0.08], [-0.2, -0.1], [0, -0.1], [0.2, -0.1], [-0.1, -0.28], [0.1, -0.28], [0, -0.44]];
    for (const [x, y] of rows) {
      circ(ctx, x * s, y * s, s * 0.13, e.c); outline(ctx, 1.2);
      circ(ctx, x * s - s * 0.04, y * s - s * 0.04, s * 0.04, 'rgba(255,255,255,0.7)');
    }
    ctx.beginPath(); ctx.ellipse(s * 0.06, -s * 0.56, s * 0.09, s * 0.05, 0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#386641'; ctx.fill();
  },
  rug(ctx, e, s) {
    ctx.save(); ctx.transform(1, 0, -0.35, 0.42, 0, 0);
    rect(ctx, -s * 0.55, -s * 0.55, s * 1.1, s * 1.1, e.c); outline(ctx);
    rect(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, shade(e.c, 1.25));
    ctx.save(); ctx.translate(0, 0); ctx.rotate(Math.PI / 4);
    rect(ctx, -s * 0.26, -s * 0.26, s * 0.52, s * 0.52, 'rgba(255,248,225,0.9)');
    rect(ctx, -s * 0.15, -s * 0.15, s * 0.3, s * 0.3, e.c);
    ctx.restore();
    ctx.restore();
  },
  kite(ctx, e, s) {
    ctx.save(); ctx.rotate(0.18);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.34, -s * 0.05); ctx.lineTo(0, s * 0.42); ctx.lineTo(-s * 0.34, -s * 0.05);
    ctx.closePath(); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    tri(ctx, 0, -s * 0.5, s * 0.34, -s * 0.05, 0, -s * 0.05, e.c2 || '#ffffff');
    tri(ctx, 0, s * 0.42, -s * 0.34, -s * 0.05, 0, -s * 0.05, 'rgba(255,255,255,0.55)');
    ctx.restore();
    ctx.strokeStyle = 'rgba(36,22,56,0.6)'; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(s * 0.08, s * 0.4);
    ctx.quadraticCurveTo(s * 0.4, s * 0.7, s * 0.18, s * 1.0); ctx.stroke();
    if (e.detail) {
      for (const [x, y] of [[0.24, 0.58], [0.3, 0.78], [0.2, 0.96]]) {
        tri(ctx, x * s - s * 0.09, y * s, x * s + s * 0.09, y * s, x * s, y * s + s * 0.11, e.c2 || '#ffd166');
      }
    }
  },
  tree(ctx, e, s) {
    rect(ctx, -s * 0.045, s * 0.18, s * 0.09, s * 0.34, '#4a3220');
    for (let i = 0; i < 3; i++) {
      const wdt = s * (0.52 - i * 0.13);
      const yBase = s * (0.3 - i * 0.26);
      tri(ctx, -wdt / 2, yBase, wdt / 2, yBase, 0, yBase - s * 0.42, shade(e.c, 1 + i * 0.18));
    }
    if (e.detail) {
      const rng = makeRng(e.seed || 9);
      for (let i = 0; i < 6; i++) circ(ctx, rng.range(-0.2, 0.2) * s, rng.range(-0.35, 0.2) * s, s * 0.035, '#ffd166');
    }
  },
  planet(ctx, e, s) {
    circ(ctx, 0, 0, s * 0.32, e.c); outline(ctx);
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rect(ctx, -s * 0.32, -s * 0.14, s * 0.64, s * 0.1, 'rgba(255,255,255,0.35)');
    rect(ctx, -s * 0.32, s * 0.1, s * 0.64, s * 0.08, 'rgba(0,0,0,0.18)');
    if (e.detail) circ(ctx, s * 0.12, -s * 0.02, s * 0.09, 'rgba(255,255,255,0.75)');
    ctx.restore();
    ctx.strokeStyle = e.c2 || '#ffd166'; ctx.lineWidth = s * 0.07;
    ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.55, s * 0.16, -0.35, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.55, s * 0.16, -0.35, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.stroke();
  },
  comet(ctx, e, s) {
    const g = ctx.createLinearGradient(0, 0, -s * 1.1, s * 0.55);
    g.addColorStop(0, 'rgba(174,231,255,0.9)'); g.addColorStop(1, 'rgba(174,231,255,0)');
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.14); ctx.lineTo(-s * 1.15, s * 0.34); ctx.lineTo(-s * 1.0, s * 0.62); ctx.lineTo(0, s * 0.16);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    circ(ctx, 0, 0, s * 0.17, '#e8fbff'); outline(ctx, 1.5);
    circ(ctx, -s * 0.04, -s * 0.04, s * 0.06, '#aee7ff');
  },
  telescope(ctx, e, s) {
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = s * 0.055; ctx.lineCap = 'round';
    for (const dx of [-0.26, 0, 0.26]) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.02); ctx.lineTo(dx * s, s * 0.5); ctx.stroke();
    }
    ctx.save(); ctx.rotate(-0.62);
    rect(ctx, -s * 0.12, -s * 0.14, s * 0.72, s * 0.28, e.c); outline(ctx);
    rect(ctx, s * 0.44, -s * 0.17, s * 0.16, s * 0.34, shade(e.c, 0.75));
    circ(ctx, s * 0.62, 0, s * 0.11, '#aee7ff');
    rect(ctx, -s * 0.3, -s * 0.08, s * 0.18, s * 0.16, e.c2 || '#8a5a33');
    if (e.detail) circ(ctx, s * 0.1, 0, s * 0.06, '#ffe45e');
    ctx.restore();
    circ(ctx, 0, s * 0.02, s * 0.07, '#33415c');
  },
  astrolabe(ctx, e, s) {
    ctx.strokeStyle = e.c; ctx.lineWidth = s * 0.05;
    circ(ctx, 0, -s * 0.08, s * 0.4, null); ctx.stroke();
    ctx.save(); ctx.translate(0, -s * 0.08); ctx.rotate(0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(0, -s * 0.08); ctx.rotate(-0.9);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    circ(ctx, 0, -s * 0.08, s * 0.11, '#ffd166'); outline(ctx, 1.5);
    if (e.detail) circ(ctx, s * 0.3, -s * 0.34, s * 0.06, '#ef476f');
    rect(ctx, -s * 0.04, s * 0.3, s * 0.08, s * 0.2, '#6b4226');
    tri(ctx, -s * 0.3, s * 0.5, s * 0.3, s * 0.5, 0, s * 0.34, '#8a5a33');
  },
};

function drawBackground(ctx, scene, w, h) {
  const p = scene.palette;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, p.sky[0]); g.addColorStop(0.55, p.sky[1]); g.addColorStop(1, p.sky[2]);
  rect(ctx, 0, 0, w, h, g);
  if (scene.theme !== 'observatory') {
    // soft diagonal light bands — depth in the sky without extra objects
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, h * 0.66); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = -2; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * w * 0.24, 0); ctx.lineTo(i * w * 0.24 + w * 0.1, 0);
      ctx.lineTo(i * w * 0.24 - w * 0.12, h * 0.66); ctx.lineTo(i * w * 0.24 - w * 0.22, h * 0.66);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  if (scene.theme === 'observatory') {
    const rng = makeRng(scene.seed * 13 + 5);
    for (let i = 0; i < 130; i++) {
      const x = rng.next() * w, y = rng.next() * h * 0.72, r = rng.range(0.8, 2.4);
      ctx.globalAlpha = rng.range(0.35, 1);
      circ(ctx, x, y, r, rng.chance(0.2) ? '#ffd166' : '#ffffff');
    }
    ctx.globalAlpha = 1;
    // nebula wash
    const ng = ctx.createRadialGradient(w * 0.3, h * 0.24, 10, w * 0.3, h * 0.24, w * 0.5);
    ng.addColorStop(0, 'rgba(155,93,229,0.35)'); ng.addColorStop(1, 'rgba(155,93,229,0)');
    rect(ctx, 0, 0, w, h * 0.75, ng);
  }
  // ground / water band
  const groundY = scene.theme === 'harbor' ? 0.62 : scene.theme === 'market' ? 0.79 : 0.76;
  const gg = ctx.createLinearGradient(0, h * groundY, 0, h);
  gg.addColorStop(0, p.ground); gg.addColorStop(1, p.ground2);
  rect(ctx, 0, h * groundY, w, h * (1 - groundY), gg);
  const rng = makeRng(scene.seed * 7 + 3);
  if (scene.theme === 'harbor') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = rng.next() * w, y = h * rng.range(0.65, 0.87), len = rng.range(14, 44);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
    // sun glitter on the water: short gold dashes, denser near the top
    ctx.strokeStyle = 'rgba(255,228,94,0.55)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 30; i++) {
      const x = rng.next() * w, y = h * (0.64 + Math.pow(rng.next(), 1.6) * 0.22);
      const len = rng.range(8, 26);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
    // dock planks
    rect(ctx, 0, h * 0.885, w, h * 0.115, '#8a5a33');
    ctx.strokeStyle = 'rgba(60,36,18,0.55)'; ctx.lineWidth = 2;
    for (let x = 0; x < w; x += w / 14) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.885); ctx.lineTo(x - 8, h); ctx.stroke();
    }
    rect(ctx, 0, h * 0.885, w, 5, '#a9713f');
  } else if (scene.theme === 'market') {
    ctx.strokeStyle = 'rgba(122,84,50,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo(0, h * (0.81 + i * 0.024)); ctx.lineTo(w, h * (0.81 + i * 0.024)); ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const x = (i / 16) * w;
      ctx.beginPath(); ctx.moveTo(x, h * 0.79); ctx.lineTo(x - w * 0.04, h); ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(255,209,102,0.5)';
    for (let i = 0; i < 22; i++) circ(ctx, rng.next() * w, h * rng.range(0.78, 0.98), rng.range(1.5, 3), 'rgba(255,209,102,0.55)');
    ctx.strokeStyle = 'rgba(174,231,255,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w * 0.42, h); ctx.quadraticCurveTo(w * 0.5, h * 0.86, w * 0.5, h * 0.77); ctx.stroke();
  }
}

/**
 * Draw a panel into ctx at (x,y,w,h). side 0 = original, 1 = mutated copy.
 * diffs/extra come from differences.chooseDifferences.
 */
export function drawPanel(ctx, scene, elements, extra, diffs, side, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x, y);
  drawBackground(ctx, scene, w, h);
  const byId = new Map();
  if (side === 1) for (const d of diffs) byId.set(d.elementId, d.mutation);
  const all = side === 1 ? [...elements, ...extra].sort((a, b) => a.layer - b.layer) : elements;
  for (const e of all) {
    const m = side === 1 ? byId.get(e.id) : null;
    if (m && m.hide) continue;
    const draw = { ...e };
    if (m) {
      if (m.color) draw.c = m.color;
      if (m.flip) draw.flip = !e.flip;
      if (m.detail !== undefined) draw.detail = m.detail;
      if (m.dx) draw.x = e.x + m.dx;
      if (m.scale) draw.s = e.s * m.scale;
    }
    // soft shadow under foreground props
    if (draw.layer >= 5.5 && draw.t !== 'string') {
      ctx.beginPath();
      ctx.ellipse(draw.x * w, (draw.y + draw.s * 0.52) * h, draw.s * h * 0.42, draw.s * h * 0.09, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(36,22,56,0.18)'; ctx.fill();
    }
    ctx.save();
    ctx.translate(draw.x * w, draw.y * h);
    if (draw.flip) ctx.scale(-1, 1);
    const painter = PAINTERS[draw.t];
    if (painter) painter(ctx, draw, draw.s * h, scene, w);
    ctx.restore();
  }
  // stained-glass vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(36,22,56,0.16)');
  rect(ctx, 0, 0, w, h, vg);
  ctx.restore();
}

// Render a panel once to an offscreen canvas (2x supersampled) so the
// magnifier lens can crop-zoom it and frames stay cheap.
export function renderPanelCanvas(scene, elements, extra, diffs, side, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * 2);
  c.height = Math.round(h * 2);
  const ctx = c.getContext('2d');
  ctx.scale(2, 2);
  drawPanel(ctx, scene, elements, extra, diffs, side, 0, 0, w, h);
  return c;
}
