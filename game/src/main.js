// Boot, frame loop and input routing for MIRRORLIGHT ATELIER.
// Screens: campaign map and the twin-panel hunt; overlays: shop, journal,
// pause, win, lose. All drawing lives in the renderer modules.

import { G, W, H } from './game-state.js';
import { loadProfile, saveProfile } from './save-profile.js';
import {
  layoutFor, startCampaign, startDaily, startEndless, startZen,
  markAt, useHint, giveUp, updateHunt,
} from './hunt-loop.js';
import { buyUpgrade } from './tool-shop.js';
import { drawBackdrop, drawHunt, drawMapOverlay } from './hud-and-panels.js';
import { drawMap } from './campaign-map.js';
import { applyShot } from './shots.js';
import { sfx } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

G.profile = loadProfile();
G.muted = !!G.profile.muted;
G.screen = 'map';

const params = new URLSearchParams(location.search);
if (params.get('shot')) {
  G.shot = params.get('shot');
  applyShot(G.shot);
}

function goMap() {
  G.screen = 'map';
  G.overlay = null;
  sfx.click();
}

function toggleOverlay(name) {
  if (G.overlay === name) { G.overlay = null; return; }
  if (G.overlay === 'win' || G.overlay === 'lose') {
    if (name !== 'shop') return;
  }
  G.overlay = name;
  sfx.click();
}

function dispatch(action) {
  const hunt = G.hunt;
  if (action.startsWith('scene:')) { startCampaign(Number(action.slice(6))); sfx.click(); return; }
  if (action.startsWith('buy:')) { buyUpgrade(action.slice(4)); return; }
  if (action === 'mode:daily') { startDaily(); return; }
  if (action === 'mode:endless') { startEndless(); return; }
  if (action === 'mode:zen') { startZen(); return; }
  switch (action) {
    case 'hint': useHint(); break;
    case 'lens':
      if (hunt) { hunt.lensOn = !hunt.lensOn; hunt.lensPos = { x: G.loupe.x, y: G.loupe.y }; sfx.click(); }
      break;
    case 'pause':
      if (hunt && !hunt.over) G.overlay = G.overlay === 'pause' ? null : 'pause';
      break;
    case 'giveup': giveUp(); break;
    case 'map': goMap(); break;
    case 'shop': toggleOverlay('shop'); break;
    case 'journal': toggleOverlay('journal'); break;
    case 'mute':
      G.muted = !G.muted;
      G.profile.muted = G.muted;
      if (!G.shot) saveProfile(G.profile);
      break;
    case 'next': if (hunt) startCampaign(Math.min(18, hunt.scene.num + 1)); break;
    case 'replay':
      if (hunt) {
        if (hunt.mode === 'daily') startDaily();
        else if (hunt.mode === 'endless') startEndless();
        else if (hunt.mode === 'zen') startZen(hunt.scene.num);
        else startCampaign(hunt.scene.num);
      }
      break;
  }
}

function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toGameCoords(ev);
  G.mouse.x = x; G.mouse.y = y;
  if (G.screen === 'hunt' && G.hunt) {
    const { panels } = layoutFor();
    for (const rect of panels) {
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        const nx = (x - rect.x) / rect.w;
        const ny = (y - rect.y) / rect.h;
        G.hunt.lensPos = { x: nx, y: ny };
        G.loupe.x = nx; G.loupe.y = ny;
      }
    }
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toGameCoords(ev);
  // buttons first, topmost last-drawn wins
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      dispatch(b.action);
      return;
    }
  }
  if ((G.overlay === 'shop' || G.overlay === 'journal') && G.screen === 'map') {
    G.overlay = null;
    return;
  }
  if (G.screen === 'hunt' && G.hunt && !G.overlay) {
    const { panels } = layoutFor();
    for (const rect of panels) {
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        markAt((x - rect.x) / rect.w, (y - rect.y) / rect.h);
        return;
      }
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  const step = ev.shiftKey ? 0.012 : 0.035;
  if (k.startsWith('arrow')) {
    G.loupeVisible = true;
    if (k === 'arrowleft') G.loupe.x = Math.max(0.02, G.loupe.x - step);
    if (k === 'arrowright') G.loupe.x = Math.min(0.98, G.loupe.x + step);
    if (k === 'arrowup') G.loupe.y = Math.max(0.02, G.loupe.y - step);
    if (k === 'arrowdown') G.loupe.y = Math.min(0.98, G.loupe.y + step);
    if (G.hunt) G.hunt.lensPos = { x: G.loupe.x, y: G.loupe.y };
    return;
  }
  if (k === 'enter' || k === ' ') {
    if (G.screen === 'hunt') markAt(G.loupe.x, G.loupe.y);
    return;
  }
  if (k === 'escape') {
    if (G.overlay === 'shop' || G.overlay === 'journal' || G.overlay === 'pause') G.overlay = null;
    else if (G.screen === 'hunt') goMap();
    return;
  }
  if (k === '1') { goMap(); return; }
  if (k === '2') { startDaily(); return; }
  if (k === '3') { startEndless(); return; }
  if (k === '4') { startZen(); return; }
  if (k === 'm') { goMap(); return; }
  if (k === 's') { toggleOverlay('shop'); return; }
  if (k === 'j') { toggleOverlay('journal'); return; }
  if (G.screen !== 'hunt') return;
  if (k === 'h') useHint();
  else if (k === 'z') dispatch('lens');
  else if (k === 'p') dispatch('pause');
  else if (k === 'r' && G.hunt && G.hunt.over) dispatch('replay');
});

const statusEl = document.getElementById('status');
let lastStatus = '';
let last = performance.now();
let frames = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.now = now;
  updateHunt(dt);
  G.buttons = [];
  drawBackdrop(ctx);
  if (G.screen === 'hunt' && G.hunt) drawHunt(ctx);
  else { drawMap(ctx); drawMapOverlay(ctx); }
  const status = G.screen === 'hunt' && G.hunt
    ? `${G.hunt.scene.name}: found ${G.hunt.found} of ${G.hunt.diffs.length}, ${G.hunt.diffs.length - G.hunt.found} left. ${G.message}`
    : 'Campaign map: choose a scene or a mode.';
  if (status !== lastStatus) { statusEl.textContent = status; lastStatus = status; }
  frames++;
  if (G.shot && frames >= 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for automated playtests and curious auditors.
window.__game = {
  state: G, layoutFor, startCampaign, startDaily, startEndless, startZen,
  markAt, useHint, giveUp, dispatch,
};
