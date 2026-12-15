// One shared game state object every module reads and writes, plus the
// per-frame button registry the renderer fills and input consumes.

export const W = 1280;
export const H = 800;

export const G = {
  screen: 'map',          // 'map' | 'hunt'
  overlay: null,          // null | 'shop' | 'journal' | 'pause' | 'win' | 'lose'
  profile: null,          // loaded by save-profile.js
  hunt: null,             // active hunt, built by hunt-loop.js
  buttons: [],            // {x,y,w,h,action,label} rebuilt every frame
  mouse: { x: 640, y: 400, down: false },
  loupe: { x: 0.5, y: 0.5, panel: 0 },   // keyboard cursor, panel-normalised
  message: '',
  messageKind: '',
  messageUntil: 0,
  now: 0,
  shot: null,             // screenshot preset name when ?shot= is present
  muted: false,
};

export function addButton(x, y, w, h, action, label) {
  G.buttons.push({ x, y, w, h, action, label });
}

export function say(text, kind = '') {
  G.message = text;
  G.messageKind = kind;
  G.messageUntil = G.now + 2600;
}

// Small canvas helpers shared by every renderer.
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function panel(ctx, x, y, w, h, fill, stroke = 'rgba(255,214,140,0.55)') {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export const INK = '#241638';
export const CREAM = '#fff3d6';
export const GOLD = '#ffc94d';
export const GOLD_DARK = '#b97a1e';
