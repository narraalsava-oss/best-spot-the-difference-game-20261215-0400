// Shared building blocks the three chapter scene files compose with:
// element factory, lantern strings, skylines, crowds and prop rows.
// Coordinates are panel-normalised (0..1); s is height in panel heights.

let nextId = 1;
export function el(t, x, y, s, c, opts = {}) {
  return {
    id: nextId++, t, x, y, s, c,
    c2: opts.c2 || null,
    flip: !!opts.flip,
    detail: opts.detail !== false,
    layer: opts.layer ?? 3,
    diffable: !!opts.diffable,
    decoy: !!opts.decoy,
    seed: opts.seed ?? 0,
  };
}
export function resetIds() { nextId = 1; }

// A sagging string of lanterns / bunting flags across the top of a scene.
// Each lantern is its own element so one can vanish or change colour.
export function lanternString(rng, accents, y0, sag, count, type = 'lantern', layer = 5) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = 0.04 + t * 0.92;
    const y = y0 + Math.sin(t * Math.PI) * sag;
    out.push(el(type, x, y, rng.range(0.055, 0.075), accents[i % accents.length], {
      layer, diffable: i % 2 === 0, flip: rng.chance(0.5), seed: rng.int(1, 999),
    }));
  }
  out.push(el('string', 0.5, y0, sag, 'rgba(40,24,60,0.65)', { layer: layer - 0.1, seed: count }));
  return out;
}

export function skyline(rng, palette, yBase, count, layer = 1) {
  const out = [];
  let x = -0.02;
  for (let i = 0; i < count; i++) {
    const w = rng.range(0.09, 0.16);
    const h = rng.range(0.14, 0.3);
    out.push(el('house', x + w / 2, yBase - h / 2, h, rng.pick(palette.houses), {
      layer, c2: rng.pick(palette.roofs), seed: rng.int(1, 999), flip: rng.chance(0.5),
      diffable: h > 0.2,
    }));
    x += w + rng.range(0.005, 0.03);
    if (x > 1.05) break;
  }
  return out;
}

export function crowd(rng, accents, y, count, layer = 6) {
  const out = [];
  let off = null;
  for (let i = 0; i < count; i++) {
    const x = 0.06 + (i / Math.max(1, count - 1)) * 0.88 + rng.range(-0.02, 0.02);
    // coats stride through the palette from one rolled offset so neighbours
    // never match (no clones); c2 is the hat/scarf colour.
    const rolled = rng.pick(accents);
    if (off === null) off = accents.indexOf(rolled);
    const coat = accents[(off + i * 3) % accents.length];
    const trim = accents[(off + i * 3 + 4) % accents.length];
    out.push(el('figure', x, y + rng.range(-0.012, 0.012), rng.range(0.145, 0.185),
      coat, { layer, diffable: true, flip: rng.chance(0.5), seed: rng.int(1, 999), c2: trim }));
  }
  return out;
}

export function propRow(rng, types, accents, y, count, layer = 6) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = 0.05 + (i / Math.max(1, count - 1)) * 0.9 + rng.range(-0.025, 0.025);
    out.push(el(rng.pick(types), x, y + rng.range(-0.015, 0.015), rng.range(0.07, 0.115),
      rng.pick(accents), { layer, diffable: true, flip: rng.chance(0.5), seed: rng.int(1, 999) }));
  }
  return out;
}

export function clouds(rng, color, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(el('cloud', rng.range(0.08, 0.92), rng.range(0.06, 0.3), rng.range(0.07, 0.13),
      color, { layer: 0.5, seed: rng.int(1, 999), flip: rng.chance(0.5) }));
  }
  return out;
}

export function birds(rng, color, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(el('bird', rng.range(0.1, 0.9), rng.range(0.08, 0.34), rng.range(0.035, 0.055),
      color, { layer: 2, diffable: true, flip: rng.chance(0.5), seed: rng.int(1, 999) }));
  }
  return out;
}

// Darken/lighten a #rrggbb colour by a factor, for shading in the painter.
export function shade(hex, f) {
  if (!hex || hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
