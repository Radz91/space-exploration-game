// Keyboard and pointer, kept dumb on purpose: it tracks which way-keys are held (for driving the
// rover), the pointer's position in frame coordinates (for button hover and clicks), and a queue of
// one-shot presses and clicks. It never decides what a press means — main.js reads the current
// screen and turns a press or a click on a registered hotspot into an action. So the same key can
// steer on a surface and confirm on a menu without this file knowing either.

const MOVE = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
const CAPTURE = new Set(['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

export function createInput(canvas, renderer) {
  const held = new Set();
  const keys = [];
  const clicks = [];
  const pointer = { x: -999, y: -999, down: false };

  window.addEventListener('keydown', (e) => {
    if (!e.repeat) { held.add(e.code); keys.push(e.code); }
    if (CAPTURE.has(e.code) || e.code in MOVE) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointermove', (e) => { const p = renderer.toLogical(e.clientX, e.clientY); pointer.x = p.x; pointer.y = p.y; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = renderer.toLogical(e.clientX, e.clientY);
    pointer.x = p.x; pointer.y = p.y; pointer.down = true;
    clicks.push({ x: p.x, y: p.y });
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  return {
    pointer,
    direction() {
      let x = 0, y = 0;
      for (const code of held) { const m = MOVE[code]; if (m) { x += m[0]; y += m[1]; } }
      return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    },
    drainKeys() { const k = keys.slice(); keys.length = 0; return k; },
    drainClicks() { const c = clicks.slice(); clicks.length = 0; return c; },
  };
}
