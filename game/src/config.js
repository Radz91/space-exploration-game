// Every tuning number, colour and label in one place, so balance lives apart from code.
// The game draws in a fixed 1280x720 logical frame; the renderer scales it to the window,
// so nothing below depends on screen size. Change a number here to retune the whole game.

export const FIELD = { w: 1280, h: 720 };

/** Fixed simulation step: 60 updates a second whatever the display refresh is. */
export const STEP = 1 / 60;

/** Where the best run is remembered between visits (this browser only). */
export const SAVE_KEY = 'stellar-drift.best';

// ---- The six resources: starting value and cap. All six are spent, earned or lost in play. ----
export const START = { fuel: 120, o2: 100, hull: 100, cargo: 0, credits: 60, morale: 78 };
export const CAP0 = { fuel: 120, o2: 100, hull: 100, cargo: 18, morale: 100 };

// ---- Travel: a jump burns fuel by distance and time, and the far dark is more dangerous. ----
export const JUMP_RANGE0 = 27;       // stock jump-drive reach in map-units; the jump drive extends it
export const FUEL_PER_UNIT = 1.35;   // base fuel per map-unit of a jump, before engine efficiency
export const DAYS_PER_UNIT = 0.08;   // in-flight time per map-unit (drains oxygen, ages the run)
export const O2_PER_DAY = 1.6;       // oxygen the crew breathes per day of travel or orbit
export const O2_PER_SCAN = 3;        // oxygen a scan costs
export const O2_PER_SURF_SEC = 1.1;  // oxygen per second walked on a surface (suit life support)
export const HAZARD_HULL = 22;       // most hull a hazardous arrival can strip, scaled by danger
export const MORALE_DRIFT = -0.5;    // morale slips a little each day in the deep; discoveries lift it

// ---- Hub (Tethys Station, home) prices: credits per unit of each service. ----
export const PRICE = { fuel: 0.6, o2: 0.5, hull: 1.1, sell: 1.0 };

// ---- Surface exploration ----
export const ROVER = { speed: 150, radius: 15, reach: 34 };  // reach: distance to trigger a site

// ---- Scoring weights (see score.js). ----
export const SCORE = { perFind: 40, perArtifact: 140, perSystem: 90, perFragment: 400, win: 2500, creditDiv: 5 };

// ---- One original, cohesive palette. Deep-space blues, a cyan interface, warm discovery amber. ----
export const COL = {
  space0: '#05070f',      // far backdrop
  space1: '#0a0f1f',      // near space
  panel: '#101827',       // UI panels
  panelHi: '#182438',     // raised panel
  line: '#24364f',        // panel borders / grid
  ink: '#eaf2ff',         // bright text
  dim: '#8aa0c0',         // muted text
  cyan: '#54d7f0',        // interface accent
  teal: '#39c0b0',
  amber: '#ffb545',       // discovery / highlight
  gold: '#ffd76a',
  danger: '#ff5a57',      // warnings / low resources
  good: '#6ee7a0',        // success
  violet: '#9a7dff',      // anomalies / signals
  hull: '#7fd0ff',
  fuel: '#ffb545',
  o2: '#64e0ff',
  cargo: '#c3a6ff',
  credit: '#ffd76a',
  morale: '#6ee7a0',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
export const MONO = '"SFMono-Regular", "Consolas", "Roboto Mono", ui-monospace, monospace';

/** The resource bars in the HUD, left to right, with the colour and short label each shows. */
export const RES_ORDER = ['fuel', 'o2', 'hull', 'cargo', 'credits', 'morale'];
