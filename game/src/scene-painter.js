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
// vertical wash from a light top to a shaded foot: flat fills become lit forms
function vgrad(ctx, y0, y1, color, hi = 1.18, lo = 0.78) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, shade(color, hi)); g.addColorStop(0.55, color); g.addColorStop(1, shade(color, lo));
  return g;
}
const SKIN = ['#f2c49b', '#e0a878', '#c68642', '#8d5524', '#ffdbac'];
const HAIR = ['#241638', '#6b4226', '#b08968', '#e9c46a', '#9b2226', '#5a4a72'];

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
    const rng = makeRng((e.seed || 1) * 17 + 3);
    const puffs = [[-0.34, 0.1, 0.24], [-0.12, -0.06, 0.32], [0.16, -0.12, 0.36], [0.4, 0.04, 0.26], [0.02, 0.14, 0.3]];
    for (const [x, y, r] of puffs) circ(ctx, x * s, (y + 0.07) * s, r * s, 'rgba(90,70,140,0.28)'); // shaded belly
    for (const [x, y, r] of puffs) circ(ctx, x * s, y * s, r * s, e.c);
    rect(ctx, -s * 0.56, s * 0.02, s * 1.12, s * 0.2, e.c);
    for (let i = 0; i < 3; i++) // lit crown flecks, seeded per cloud
      circ(ctx, rng.range(-0.35, 0.4) * s, rng.range(-0.34, -0.12) * s, s * 0.09, 'rgba(255,255,255,0.85)');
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
    const rng = makeRng((e.seed || 1) * 41 + 5);
    const roof = e.c2 || '#c1666b';
    rect(ctx, -w / 2, -s * 0.18, w, s * 0.68, vgrad(ctx, -s * 0.18, s * 0.5, e.c)); outline(ctx);
    // stone footing + wall speckle
    rect(ctx, -w / 2, s * 0.4, w, s * 0.1, 'rgba(90,70,60,0.35)');
    for (let i = 0; i < 7; i++) circ(ctx, rng.range(-0.34, 0.34) * s, rng.range(-0.1, 0.42) * s, s * 0.012, 'rgba(60,40,50,0.18)');
    // tiled roof: gradient, scalloped tile rows, ridge cap
    tri(ctx, -w * 0.64, -s * 0.18, w * 0.64, -s * 0.18, 0, -s * 0.54, vgrad(ctx, -s * 0.54, -s * 0.18, roof, 1.22, 0.8));
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-w * 0.64, -s * 0.18); ctx.lineTo(w * 0.64, -s * 0.18); ctx.lineTo(0, -s * 0.54); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(40,20,40,0.28)'; ctx.lineWidth = Math.max(1, s * 0.016);
    for (let r = 0; r < 4; r++) {
      const y = -s * 0.2 - r * s * 0.085;
      for (let x = -w * 0.62; x < w * 0.62; x += s * 0.11) {
        ctx.beginPath(); ctx.arc(x + (r % 2) * s * 0.055, y, s * 0.055, 0.15, Math.PI - 0.15); ctx.stroke();
      }
    }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-w * 0.64, -s * 0.18); ctx.lineTo(0, -s * 0.54); ctx.lineTo(w * 0.64, -s * 0.18);
    outline(ctx);
    circ(ctx, 0, -s * 0.54, s * 0.035, shade(roof, 1.3));
    rect(ctx, w * 0.18, -s * 0.52, s * 0.13, s * 0.26, shade(e.c, 0.72)); // chimney, asymmetric
    rect(ctx, w * 0.16, -s * 0.55, s * 0.17, s * 0.05, shade(roof, 0.85));
    circ(ctx, w * 0.27, -s * 0.62, s * 0.045, 'rgba(255,255,255,0.55)'); // chimney smoke
    circ(ctx, w * 0.33, -s * 0.7, s * 0.06, 'rgba(255,255,255,0.4)');
    // windows: lit state, cross frames, shutters and a flower box vary by seed
    const win = (wx, lit) => {
      rect(ctx, wx - s * 0.05, -s * 0.04, s * 0.045, s * 0.24, shade(roof, 0.9)); // shutters
      rect(ctx, wx + s * 0.175, -s * 0.04, s * 0.045, s * 0.24, shade(roof, 0.9));
      const g = ctx.createLinearGradient(0, -s * 0.02, 0, s * 0.18);
      g.addColorStop(0, lit ? '#ffe9a3' : '#7d8fc9'); g.addColorStop(1, lit ? '#ffb703' : '#3d4a7a');
      rect(ctx, wx, -s * 0.02, s * 0.17, s * 0.2, g); outline(ctx, 1.5);
      ctx.strokeStyle = 'rgba(36,22,56,0.55)'; ctx.lineWidth = Math.max(1, s * 0.014);
      ctx.beginPath();
      ctx.moveTo(wx + s * 0.085, -s * 0.02); ctx.lineTo(wx + s * 0.085, s * 0.18);
      ctx.moveTo(wx, s * 0.08); ctx.lineTo(wx + s * 0.17, s * 0.08); ctx.stroke();
      rect(ctx, wx - s * 0.02, s * 0.19, s * 0.21, s * 0.05, '#8a5a33'); // flower box
      for (let i = 0; i < 4; i++)
        circ(ctx, wx + i * s * 0.055, s * 0.185, s * 0.026, ['#ef476f', '#ffd166', '#06d6a0', '#f15bb5'][(i + (e.seed || 0)) % 4]);
    };
    win(-w * 0.34, !!e.detail);
    win(w * 0.12, rng.chance(0.75));
    // arched door with step and lantern glow
    ctx.beginPath();
    ctx.moveTo(-s * 0.09, s * 0.5); ctx.lineTo(-s * 0.09, s * 0.24);
    ctx.arc(0, s * 0.24, s * 0.09, Math.PI, 0); ctx.lineTo(s * 0.09, s * 0.5); ctx.closePath();
    ctx.fillStyle = vgrad(ctx, s * 0.15, s * 0.5, shade(roof, 0.82)); ctx.fill(); outline(ctx, 1.5);
    circ(ctx, s * 0.045, s * 0.36, s * 0.025, '#ffd166');
    rect(ctx, -s * 0.13, s * 0.48, s * 0.26, s * 0.045, 'rgba(90,70,60,0.5)');
    const lg = ctx.createRadialGradient(s * 0.16, s * 0.2, 1, s * 0.16, s * 0.2, s * 0.2);
    lg.addColorStop(0, 'rgba(255,220,140,0.75)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
    circ(ctx, s * 0.16, s * 0.2, s * 0.2, lg);
    circ(ctx, s * 0.16, s * 0.2, s * 0.032, '#ffe45e');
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
    const rng = makeRng((e.seed || 1) * 29 + 11);
    // water reflection shimmer under the hull
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = Math.max(1.2, s * 0.03); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const y = s * (0.52 + i * 0.09), len = s * (0.5 - i * 0.1);
      ctx.beginPath(); ctx.moveTo(-len / 2 + rng.range(-0.05, 0.05) * s, y); ctx.lineTo(len / 2, y); ctx.stroke();
    }
    // hull with planks and painted stripe
    ctx.beginPath();
    ctx.moveTo(-s * 0.52, s * 0.18); ctx.lineTo(s * 0.52, s * 0.18);
    ctx.lineTo(s * 0.36, s * 0.44); ctx.lineTo(-s * 0.36, s * 0.44); ctx.closePath();
    ctx.fillStyle = vgrad(ctx, s * 0.18, s * 0.44, shade(e.c, 0.85)); ctx.fill(); outline(ctx);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(36,22,56,0.3)'; ctx.lineWidth = Math.max(1, s * 0.018);
    for (const y of [0.26, 0.34]) { ctx.beginPath(); ctx.moveTo(-s * 0.52, s * y); ctx.lineTo(s * 0.52, s * y); ctx.stroke(); }
    rect(ctx, -s * 0.52, s * 0.18, s * 1.04, s * 0.055, e.c2 || '#ffd166');
    ctx.restore();
    rect(ctx, -s * 0.52, s * 0.1, s * 1.04, s * 0.09, vgrad(ctx, s * 0.1, s * 0.19, '#a9713f'));
    // cargo: jars and a crate stacked aft
    circ(ctx, -s * 0.36, s * 0.04, s * 0.07, e.c2 || '#2a9d8f');
    rect(ctx, -s * 0.26, -s * 0.02, s * 0.13, s * 0.13, '#b08968'); outline(ctx, 1.2);
    // mast + sails; the big sail carries seeded stripes or a sun disc
    rect(ctx, -s * 0.02, -s * 0.52, s * 0.045, s * 0.64, '#6b4226');
    tri(ctx, s * 0.03, -s * 0.5, s * 0.03, s * 0.08, s * 0.46, s * 0.08, vgrad(ctx, -s * 0.5, s * 0.08, e.c, 1.25, 0.85));
    ctx.save();
    ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.5); ctx.lineTo(s * 0.03, s * 0.08); ctx.lineTo(s * 0.46, s * 0.08); ctx.closePath(); ctx.clip();
    if ((e.seed || 0) % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 3; i++) rect(ctx, s * (0.1 + i * 0.13), -s * 0.52, s * 0.055, s * 0.62, 'rgba(255,255,255,0.5)');
    } else {
      circ(ctx, s * 0.16, -s * 0.14, s * 0.1, 'rgba(255,248,225,0.85)');
      circ(ctx, s * 0.16, -s * 0.14, s * 0.055, e.c2 || '#e4572e');
    }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.5); ctx.lineTo(s * 0.46, s * 0.08); outline(ctx);
    if (e.detail) {
      ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.24); ctx.lineTo(s * 0.27, s * 0.08);
      ctx.lineTo(s * 0.03, s * 0.08); ctx.closePath();
      ctx.fillStyle = e.c2 || '#ffffff'; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    }
    tri(ctx, -s * 0.03, -s * 0.42, -s * 0.03, s * 0.08, -s * 0.34, s * 0.08, vgrad(ctx, -s * 0.42, s * 0.08, '#fff8e1', 1.05, 0.82));
    tri(ctx, 0, -s * 0.52, 0, -s * 0.4, s * 0.2, -s * 0.46, e.c2 || '#e4572e'); // pennant
    for (const px of [-0.2, 0.05, 0.3]) {
      circ(ctx, px * s, s * 0.3, s * 0.05, '#ffd166'); outline(ctx, 1.2);
      circ(ctx, px * s, s * 0.3, s * 0.022, '#8a5a33');
    }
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
    const seed = e.seed || 1;
    const skin = SKIN[seed % SKIN.length];
    const hair = HAIR[Math.floor(seed / 3) % HAIR.length];
    const trim = e.c2 || shade(e.c, 1.35);
    // robe with gradient, hem trim and a seeded pattern (dots / stripes / sash)
    ctx.beginPath();
    ctx.moveTo(-s * 0.21, s * 0.5); ctx.quadraticCurveTo(-s * 0.25, -s * 0.05, -s * 0.1, -s * 0.18);
    ctx.lineTo(s * 0.1, -s * 0.18); ctx.quadraticCurveTo(s * 0.25, -s * 0.05, s * 0.21, s * 0.5);
    ctx.closePath(); ctx.fillStyle = vgrad(ctx, -s * 0.18, s * 0.5, e.c, 1.2, 0.72); ctx.fill(); outline(ctx);
    ctx.save(); ctx.clip();
    if (seed % 3 === 0) {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
        circ(ctx, (-0.12 + c * 0.12 + (r % 2) * 0.05) * s, (0.02 + r * 0.16) * s, s * 0.028, 'rgba(255,248,225,0.65)');
    } else if (seed % 3 === 1) {
      ctx.strokeStyle = 'rgba(255,248,225,0.5)'; ctx.lineWidth = s * 0.035;
      for (const y of [0.14, 0.3]) { ctx.beginPath(); ctx.moveTo(-s * 0.24, s * y); ctx.lineTo(s * 0.24, s * y); ctx.stroke(); }
    } else {
      tri(ctx, -s * 0.2, -s * 0.16, s * 0.2, s * 0.3, s * 0.2, s * 0.44, trim); // diagonal sash
    }
    rect(ctx, -s * 0.24, s * 0.42, s * 0.48, s * 0.08, shade(e.c, 0.62)); // hem
    ctx.restore();
    rect(ctx, -s * 0.17, s * 0.08, s * 0.34, s * 0.08, shade(e.c, 0.66)); // belt
    circ(ctx, 0, s * 0.12, s * 0.035, '#ffd166');
    // arms: pose varies by seed (wave / carry / point), sleeves in coat colour
    const pose = seed % 3;
    ctx.strokeStyle = shade(e.c, 0.82); ctx.lineWidth = s * 0.095; ctx.lineCap = 'round';
    const handR = pose === 0 ? [0.36, -0.36] : pose === 1 ? [0.3, 0.06] : [0.4, -0.12];
    const handL = pose === 1 ? [-0.3, 0.06] : [-0.27, 0.18];
    ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.1); ctx.lineTo(handR[0] * s, handR[1] * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.1); ctx.lineTo(handL[0] * s, handL[1] * s); ctx.stroke();
    circ(ctx, handR[0] * s, handR[1] * s, s * 0.055, skin);
    circ(ctx, handL[0] * s, handL[1] * s, s * 0.055, skin);
    if (pose === 1) { // carrying a basket between both hands
      tri(ctx, -s * 0.3, s * 0.08, s * 0.3, s * 0.08, s * 0.2, s * 0.3, '#b08968');
      tri(ctx, -s * 0.3, s * 0.08, -s * 0.2, s * 0.3, s * 0.2, s * 0.3, '#9c6644');
      for (let i = 0; i < 4; i++) circ(ctx, (-0.18 + i * 0.12) * s, s * 0.05, s * 0.055, ['#f77f00', '#d62828', '#fcbf49', '#2a9d8f'][(i + seed) % 4]);
    }
    if (pose === 2) circ(ctx, s * 0.44, -s * 0.16, s * 0.07, trim); // held lantern / orb
    // head, hair or hat by seed, scarf in trim colour
    circ(ctx, 0, -s * 0.3, s * 0.14, skin); outline(ctx, 1.5);
    const hat = Math.floor(seed / 7) % 4;
    if (e.detail && hat === 0) { // wide-brim hat
      ctx.beginPath(); ctx.ellipse(0, -s * 0.4, s * 0.25, s * 0.07, 0, 0, Math.PI * 2);
      ctx.fillStyle = shade(e.c, 0.72); ctx.fill(); outline(ctx, 1.5);
      ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.13, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = shade(e.c, 0.85); ctx.fill();
      rect(ctx, -s * 0.13, -s * 0.44, s * 0.26, s * 0.045, trim);
    } else if (e.detail && hat === 1) { // pointed cap
      tri(ctx, -s * 0.14, -s * 0.38, s * 0.14, -s * 0.38, s * 0.05, -s * 0.62, trim);
      circ(ctx, s * 0.05, -s * 0.62, s * 0.04, '#ffd166');
    } else if (e.detail && hat === 2) { // turban wrap
      ctx.beginPath(); ctx.ellipse(0, -s * 0.4, s * 0.16, s * 0.11, 0, 0, Math.PI * 2);
      ctx.fillStyle = trim; ctx.fill(); outline(ctx, 1.5);
      circ(ctx, s * 0.08, -s * 0.46, s * 0.04, '#ef476f');
    } else { // hair cap + bun
      ctx.beginPath(); ctx.arc(0, -s * 0.33, s * 0.145, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath();
      ctx.fillStyle = hair; ctx.fill();
      circ(ctx, -s * 0.13, -s * 0.42, s * 0.06, hair);
    }
    ctx.beginPath(); ctx.ellipse(0, -s * 0.16, s * 0.13, s * 0.05, 0, 0, Math.PI * 2);
    ctx.fillStyle = trim; ctx.fill(); // scarf
    circ(ctx, s * 0.05, -s * 0.3, s * 0.028, '#241638');
    circ(ctx, -s * 0.06, -s * 0.3, s * 0.028, '#241638');
    ctx.beginPath(); ctx.arc(0, -s * 0.26, s * 0.06, 0.3, Math.PI - 0.3);
    ctx.strokeStyle = 'rgba(90,40,30,0.8)'; ctx.lineWidth = s * 0.02; ctx.stroke();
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
      const gx = -s * 0.34 + i * s * 0.17;
      const gc = ['#f77f00', '#d62828', '#fcbf49', '#2a9d8f', '#9b5de5'][(i + (e.seed || 0)) % 5];
      circ(ctx, gx - s * 0.045, s * 0.045, s * 0.055, shade(gc, 0.85));
      circ(ctx, gx + s * 0.045, s * 0.045, s * 0.055, gc);
      circ(ctx, gx, -s * 0.015, s * 0.06, shade(gc, 1.15));
      circ(ctx, gx - s * 0.02, -s * 0.035, s * 0.018, 'rgba(255,255,255,0.75)');
    }
    // spice sacks at the stall foot
    for (const sx of [-0.38, 0.38]) {
      ctx.beginPath(); ctx.ellipse(sx * s, s * 0.42, s * 0.09, s * 0.08, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#c9a876'; ctx.fill(); outline(ctx, 1.2);
      ctx.beginPath(); ctx.ellipse(sx * s, s * 0.37, s * 0.065, s * 0.03, 0, 0, Math.PI * 2);
      ctx.fillStyle = sx < 0 ? '#d62828' : '#f77f00'; ctx.fill();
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
  const night = scene.theme === 'observatory';
  // five-stop sky: deep crown, lit horizon band, warm foot
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, shade(p.sky[0], night ? 1.15 : 0.92));
  g.addColorStop(0.34, p.sky[0]);
  g.addColorStop(0.58, p.sky[1]);
  g.addColorStop(0.8, p.sky[2]);
  g.addColorStop(1, shade(p.sky[2], 0.94));
  rect(ctx, 0, 0, w, h, g);
  const rng = makeRng(scene.seed * 7 + 3);
  if (night) {
    // aurora ribbons + milky-way wash so the night reads luminous, not flat
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, h * (0.1 + band * 0.09));
      ctx.bezierCurveTo(w * 0.3, h * (0.02 + band * 0.08), w * 0.62, h * (0.3 + band * 0.07), w * 1.1, h * (0.12 + band * 0.09));
      ctx.lineTo(w * 1.1, h * (0.2 + band * 0.09));
      ctx.bezierCurveTo(w * 0.62, h * (0.38 + band * 0.07), w * 0.3, h * (0.1 + band * 0.08), -w * 0.1, h * (0.18 + band * 0.09));
      ctx.closePath();
      ctx.fillStyle = ['rgba(6,214,160,0.16)', 'rgba(0,187,249,0.13)', 'rgba(155,93,229,0.16)'][band];
      ctx.fill();
    }
    const ng = ctx.createRadialGradient(w * 0.3, h * 0.24, 10, w * 0.3, h * 0.24, w * 0.55);
    ng.addColorStop(0, 'rgba(155,93,229,0.4)'); ng.addColorStop(1, 'rgba(155,93,229,0)');
    rect(ctx, 0, 0, w, h * 0.78, ng);
    const mg = ctx.createRadialGradient(w * 0.82, h * 0.16, 4, w * 0.82, h * 0.16, w * 0.34);
    mg.addColorStop(0, 'rgba(248,244,236,0.4)'); mg.addColorStop(1, 'rgba(248,244,236,0)');
    rect(ctx, 0, 0, w, h * 0.6, mg);
    const srng = makeRng(scene.seed * 13 + 5);
    for (let i = 0; i < 170; i++) {
      const x = srng.next() * w, y = srng.next() * h * 0.74, r = srng.range(0.8, 2.6);
      ctx.globalAlpha = srng.range(0.4, 1);
      circ(ctx, x, y, r, srng.chance(0.22) ? '#ffd166' : '#ffffff');
      if (r > 2.2) { // sparkle cross on the brightest stars
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - r * 2.6, y); ctx.lineTo(x + r * 2.6, y);
        ctx.moveTo(x, y - r * 2.6); ctx.lineTo(x, y + r * 2.6); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else {
    // sun glow + soft god rays fanning from the lit corner
    const sx = scene.theme === 'harbor' ? w * 0.78 : w * 0.2;
    const sg = ctx.createRadialGradient(sx, h * 0.16, 6, sx, h * 0.16, w * 0.62);
    sg.addColorStop(0, 'rgba(255,244,200,0.65)'); sg.addColorStop(0.5, 'rgba(255,220,150,0.22)');
    sg.addColorStop(1, 'rgba(255,220,150,0)');
    rect(ctx, 0, 0, w, h * 0.85, sg);
    ctx.fillStyle = 'rgba(255,246,210,0.10)';
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.34 + (scene.theme === 'harbor' ? 0.9 : 0);
      ctx.beginPath();
      ctx.moveTo(sx, h * 0.16);
      ctx.lineTo(sx + Math.cos(a) * w * 0.95, h * 0.16 + Math.sin(a) * h * 0.95);
      ctx.lineTo(sx + Math.cos(a + 0.13) * w * 0.95, h * 0.16 + Math.sin(a + 0.13) * h * 0.95);
      ctx.closePath(); ctx.fill();
    }
  }
  // far shore: hazy hill + tiny distant rooftops and trees (depth layer 1)
  const horizon = scene.theme === 'harbor' ? 0.62 : scene.theme === 'market' ? 0.56 : 0.6;
  const frng = makeRng(scene.seed * 19 + 2);
  ctx.beginPath();
  ctx.moveTo(0, h * horizon);
  for (let x = 0; x <= w; x += w / 9) ctx.lineTo(x, h * (horizon - 0.05 - frng.range(0, 0.09)));
  ctx.lineTo(w, h * horizon); ctx.closePath();
  ctx.fillStyle = p.far; ctx.globalAlpha = night ? 0.85 : 0.55; ctx.fill(); ctx.globalAlpha = 1;
  for (let i = 0; i < 16; i++) { // distant lit windows / rooftops in the haze
    const x = frng.next() * w, y = h * (horizon - frng.range(0.01, 0.1));
    if (night) circ(ctx, x, y, 1.8, 'rgba(255,209,102,0.9)');
    else {
      rect(ctx, x, y, w * 0.022, h * 0.03, 'rgba(255,248,225,0.5)');
      tri(ctx, x - 2, y, x + w * 0.022 + 2, y, x + w * 0.011, y - h * 0.02, 'rgba(90,60,90,0.45)');
    }
  }
  // ground / water band
  const groundY = scene.theme === 'harbor' ? 0.62 : scene.theme === 'market' ? 0.79 : 0.76;
  const gg = ctx.createLinearGradient(0, h * groundY, 0, h);
  gg.addColorStop(0, shade(p.ground, night ? 1.3 : 1.12));
  gg.addColorStop(0.45, p.ground); gg.addColorStop(1, p.ground2);
  rect(ctx, 0, h * groundY, w, h * (1 - groundY), gg);
  if (scene.theme === 'harbor') {
    // sun glitter path + layered ripples + house-light reflections
    const gx = w * 0.78;
    for (let i = 0; i < 34; i++) {
      const y = h * rng.range(0.64, 0.87);
      const spread = w * (0.03 + (y / h - 0.62) * 0.22);
      const x = gx + rng.range(-spread, spread);
      ctx.strokeStyle = `rgba(255,230,160,${rng.range(0.35, 0.85)})`;
      ctx.lineWidth = rng.range(1.6, 3.2); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rng.range(10, 34), y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
      const x = rng.next() * w, y = h * rng.range(0.65, 0.87), len = rng.range(14, 48);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
    for (let i = 0; i < 12; i++) { // vertical light streaks from shore windows
      const x = rng.next() * w;
      ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, h * 0.64); ctx.lineTo(x + rng.range(-4, 4), h * rng.range(0.7, 0.8)); ctx.stroke();
    }
    // dock planks with grain and posts
    rect(ctx, 0, h * 0.885, w, h * 0.115, vgrad(ctx, h * 0.885, h, '#9c6644'));
    ctx.strokeStyle = 'rgba(60,36,18,0.55)'; ctx.lineWidth = 2;
    for (let x = 0; x < w; x += w / 14) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.885); ctx.lineTo(x - 8, h); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,220,170,0.25)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 22; i++) {
      const x = rng.next() * w, y = h * rng.range(0.9, 0.985);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rng.range(18, 52), y); ctx.stroke();
    }
    rect(ctx, 0, h * 0.885, w, 5, '#c98d54');
    for (let i = 0; i < 5; i++) rect(ctx, w * (0.06 + i * 0.22), h * 0.86, 7, h * 0.045, '#6b4226');
  } else if (scene.theme === 'market') {
    // cobbled plaza: perspective rows, stone ellipses, woven runner rugs
    ctx.strokeStyle = 'rgba(122,84,50,0.4)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo(0, h * (0.81 + i * 0.024)); ctx.lineTo(w, h * (0.81 + i * 0.024)); ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const x = (i / 16) * w;
      ctx.beginPath(); ctx.moveTo(x, h * 0.79); ctx.lineTo(x - w * 0.04, h); ctx.stroke();
    }
    for (let i = 0; i < 46; i++) {
      ctx.beginPath();
      ctx.ellipse(rng.next() * w, h * rng.range(0.8, 0.99), rng.range(9, 22), rng.range(3, 6), 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,248,225,${rng.range(0.12, 0.3)})`; ctx.fill();
    }
    for (const [rx, rc] of [[0.16, '#9b2226'], [0.52, '#2a9d8f'], [0.84, '#6a4c93']]) {
      ctx.save(); ctx.translate(w * rx, h * 0.93); ctx.transform(1, 0, -0.32, 0.34, 0, 0);
      rect(ctx, -w * 0.09, -h * 0.09, w * 0.18, h * 0.18, rc);
      rect(ctx, -w * 0.07, -h * 0.07, w * 0.14, h * 0.14, 'rgba(255,248,225,0.85)');
      rect(ctx, -w * 0.045, -h * 0.045, w * 0.09, h * 0.09, rc);
      ctx.restore();
    }
  } else {
    // observatory terrace: lit path, lantern light pools, fireflies
    for (let i = 0; i < 6; i++) {
      const x = w * (0.08 + i * 0.17);
      const pool = ctx.createRadialGradient(x, h * 0.9, 2, x, h * 0.9, w * 0.09);
      pool.addColorStop(0, 'rgba(255,220,140,0.4)'); pool.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.beginPath(); ctx.ellipse(x, h * 0.9, w * 0.09, h * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = pool; ctx.fill();
    }
    for (let i = 0; i < 30; i++) circ(ctx, rng.next() * w, h * rng.range(0.78, 0.98), rng.range(1.5, 3.2), 'rgba(255,209,102,0.6)');
    ctx.strokeStyle = 'rgba(174,231,255,0.4)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w * 0.4, h); ctx.quadraticCurveTo(w * 0.5, h * 0.86, w * 0.5, h * 0.77); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = h * (0.8 + i * 0.045);
      ctx.beginPath(); ctx.moveTo(w * (0.47 - i * 0.012), y); ctx.lineTo(w * (0.53 + i * 0.012), y); ctx.stroke();
    }
    for (let i = 0; i < 18; i++) { // fireflies
      const x = rng.next() * w, y = h * rng.range(0.55, 0.92);
      const fg = ctx.createRadialGradient(x, y, 0, x, y, 9);
      fg.addColorStop(0, 'rgba(255,228,94,0.85)'); fg.addColorStop(1, 'rgba(255,228,94,0)');
      circ(ctx, x, y, 9, fg);
    }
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
  // foreground framing silhouettes in the bottom corners (depth layer 5)
  const fg = makeRng(scene.seed * 23 + 4);
  ctx.fillStyle = scene.theme === 'observatory' ? 'rgba(10,16,38,0.55)' : 'rgba(50,32,60,0.34)';
  for (const cornerX of [0, w]) {
    for (let i = 0; i < 6; i++) {
      const lx = cornerX + (cornerX === 0 ? 1 : -1) * fg.range(0, w * 0.07);
      ctx.beginPath();
      ctx.ellipse(lx, h - fg.range(0, h * 0.05), fg.range(9, 20), fg.range(20, 42),
        (cornerX === 0 ? -1 : 1) * fg.range(0.25, 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // warm top light + gentle vignette: the painting glows, edges settle
  const tl = ctx.createLinearGradient(0, 0, 0, h * 0.5);
  tl.addColorStop(0, 'rgba(255,246,220,0.13)'); tl.addColorStop(1, 'rgba(255,246,220,0)');
  rect(ctx, 0, 0, w, h * 0.5, tl);
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(36,22,56,0.16)');
  rect(ctx, 0, 0, w, h, vg);
  // paper grain: identical in both panels (seeded by scene), sells the print
  const gr = makeRng(scene.seed * 31 + 9);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = gr.chance(0.5) ? 'rgba(255,252,240,0.05)' : 'rgba(30,18,50,0.05)';
    ctx.fillRect(gr.next() * w, gr.next() * h, 1.6, 1.6);
  }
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
