// The interface toolkit: the handful of primitives every screen is drawn from, so the whole game
// looks like one instrument panel. Text with a cached font, rounded panels with a thin lit border,
// resource bars, and buttons that register themselves as hotspots (so input.js can hit-test them)
// and light up under the pointer. Nothing here knows the rules; it only draws and records where a
// click would land. The fiction is a worn cockpit UI — cyan lines on deep blue, amber for a find.
import { COL, FONT } from './config.js';

const fontCache = new Map();
export function setFont(ctx, size, weight = 400, family = FONT) {
  const key = weight + ':' + size + ':' + family;
  if (!fontCache.has(key)) fontCache.set(key, weight + ' ' + size + 'px ' + family);
  ctx.font = fontCache.get(key);
}

/** Draw text. opts: {size, color, align, baseline, weight}. */
export function text(ctx, str, x, y, opts = {}) {
  setFont(ctx, opts.size || 18, opts.weight || 400, opts.font || FONT);
  ctx.fillStyle = opts.color || COL.ink;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  ctx.fillText(str, x, y);
}

/** Trace a rounded-rect path (caller fills/strokes). */
export function rrect(ctx, x, y, w, h, r = 10) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** A UI panel: filled, thin lit border, optional soft glow. */
export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  if (opts.glow) {
    ctx.shadowColor = opts.glow; ctx.shadowBlur = 24;
  }
  rrect(ctx, x, y, w, h, opts.r != null ? opts.r : 12);
  ctx.fillStyle = opts.fill || COL.panel;
  ctx.globalAlpha = opts.alpha != null ? opts.alpha : 1;
  ctx.fill();
  ctx.restore();
  rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, opts.r != null ? opts.r : 12);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = opts.stroke || COL.line;
  ctx.stroke();
}

export function pointerIn(state, x, y, w, h) {
  const p = state.pointer;
  return p && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}

/**
 * A button that draws itself and registers a hotspot. opts: {action, key, disabled, kind}.
 * kind: 'primary' | 'ghost' | 'danger'. The hotspot (with action) goes to state.hotspots.
 */
export function button(ctx, state, x, y, w, h, label, opts = {}) {
  const hot = !opts.disabled && pointerIn(state, x, y, w, h);
  const base = opts.kind === 'primary' ? COL.cyan : opts.kind === 'danger' ? COL.danger : COL.panelHi;
  rrect(ctx, x, y, w, h, 9);
  if (opts.kind === 'primary') { ctx.fillStyle = hot ? '#7ee6ff' : COL.cyan; }
  else { ctx.fillStyle = opts.disabled ? '#141a24' : hot ? COL.line : COL.panelHi; }
  ctx.fill();
  rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 9);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = opts.disabled ? '#1c2430' : opts.kind === 'primary' ? '#bdf2ff' : hot ? base : COL.line;
  ctx.stroke();
  const fg = opts.kind === 'primary' ? '#06202a' : opts.disabled ? '#49566a' : hot ? COL.ink : COL.dim;
  text(ctx, label, x + w / 2, y + h / 2, { size: opts.size || 17, color: fg, align: 'center', baseline: 'middle', weight: opts.kind === 'primary' ? 700 : 500 });
  if (opts.key) text(ctx, opts.key, x + 10, y + h / 2, { size: 12, color: fg, align: 'left', baseline: 'middle', weight: 700 });
  if (!opts.disabled && opts.action) state.hotspots.push({ x, y, w, h, action: opts.action });
}

/** A horizontal meter: filled fraction in color over a dark track. */
export function bar(ctx, x, y, w, h, frac, color, opts = {}) {
  rrect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = opts.track || '#0c1220';
  ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 3);
  if (fw > 1) {
    rrect(ctx, x + 1.5, y + 1.5, Math.max(h - 3, fw), h - 3, (h - 3) / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (opts.stroke !== false) {
    rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, h / 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#1c2838';
    ctx.stroke();
  }
}

/** A small keycap hint, e.g. [W]. */
export function keycap(ctx, label, x, y) {
  const w = 20 + label.length * 7;
  rrect(ctx, x, y, w, 22, 5);
  ctx.fillStyle = COL.panelHi; ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = COL.line; ctx.stroke();
  text(ctx, label, x + w / 2, y + 11, { size: 12, color: COL.dim, align: 'center', baseline: 'middle', weight: 700 });
  return w;
}
