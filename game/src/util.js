// Small shared helpers with no dependencies of their own: the transient toast messages that give
// every action a line of feedback, and a couple of formatting helpers the HUD and panels reuse.

/** Push a feedback line that floats up and fades. kind tints it: 'good', 'bad', 'info', 'find'. */
export function toast(state, text, kind = 'info') {
  state.toasts.push({ text, kind, t: 0, life: 3.2 });
  if (state.toasts.length > 6) state.toasts.shift();
}

/** Advance and expire toasts by dt seconds. */
export function stepToasts(state, dt) {
  for (const m of state.toasts) m.t += dt;
  state.toasts = state.toasts.filter((m) => m.t < m.life);
}

/** A resource delta as a short signed string, e.g. +12 or -3. */
export function signed(n) {
  const r = Math.round(n);
  return (r >= 0 ? '+' : '') + r;
}

/** Round for display. */
export function r0(n) {
  return Math.round(n);
}

/** Clamp helper. */
export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/** Turn a deltas map into a readable "+12 fuel, -3 cargo" string (skips zero and hidden flags). */
export function deltaSummary(deltas) {
  const names = { fuel: 'fuel', o2: 'air', hull: 'hull', cargo: 'cargo', credits: '¢', morale: 'morale' };
  const parts = [];
  for (const k in deltas) {
    if (!(k in names) || !deltas[k]) continue;
    parts.push(signed(deltas[k]) + ' ' + names[k]);
  }
  return parts.join('  ');
}
