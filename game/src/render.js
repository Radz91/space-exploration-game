// The one place pixels come from. It fits the fixed 1280x720 frame into whatever canvas it is given
// (the window when playing, a fixed 1280x720 when taking a screenshot), letterboxing the rest, then
// paints the backdrop and hands off to the screen the run is on — title, star map, orbit, surface,
// station, the event and log overlays, or an ending — and lays the HUD and toasts over the top. It
// also converts a pointer position back into frame coordinates so input.js can hit-test buttons.
import { FIELD, COL } from './config.js';
import { drawSpace } from './art.js';
import { drawHud, drawToasts } from './draw_hud.js';
import { drawStarmap } from './draw_starmap.js';
import { drawOrbit } from './draw_orbit.js';
import { drawSurface } from './draw_surface.js';
import { drawTitle, drawEvent, drawHub, drawLog, drawWin, drawLose } from './draw_panels.js';
import { currentSystem } from './state.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const w = canvas.width, h = canvas.height;
    view.scale = Math.min(w / FIELD.w, h / FIELD.h);
    view.x = (w - FIELD.w * view.scale) / 2;
    view.y = (h - FIELD.h * view.scale) / 2;
  }

  function scene(state, screen, t) {
    if (screen === 'title') { drawTitle(ctx, state, t); return; }
    if (screen === 'win') { drawWin(ctx, state); return; }
    if (screen === 'lose') { drawLose(ctx, state); return; }
    if (screen === 'starmap') drawStarmap(ctx, state, t);
    else if (screen === 'orbit') drawOrbit(ctx, state, t);
    else if (screen === 'surface') drawSurface(ctx, state);
    else if (screen === 'hub') drawHub(ctx, state);
    else if (screen === 'event') scene(state, state.prevScreen === 'event' ? 'orbit' : state.prevScreen, t);
    else if (screen === 'log') scene(state, state.prevScreen === 'log' ? 'orbit' : state.prevScreen, t);
    drawHud(ctx, state);
    if (screen === 'event') drawEvent(ctx, state);
    if (screen === 'log') drawLog(ctx, state);
    drawToasts(ctx, state);
  }

  function draw(state, t) {
    state.hotspots = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COL.space0;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const tint = state.screen === 'title' || state.screen === 'win' ? null
      : state.ship ? warmth(currentSystem(state).danger) : null;
    drawSpace(ctx, t, (t * 5) % FIELD.w, tint);
    scene(state, state.screen, t);
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  return { draw, resize, toLogical, view };
}

function warmth(danger) {
  return danger > 0.5 ? '#ff5a57' : null;
}
