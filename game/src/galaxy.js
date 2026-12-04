// The hand-authored skeleton of the map: five star systems strung from the home port out into the
// deep, and the fourteen worlds that orbit them. Positions are in a 0..100 map space the star map
// scales to the screen; danger rises as you go right, and so do the rewards. state.js grows each
// world from this skeleton and the run's seed (its biome, hazards, resources and sites), so two
// seeds give two galaxies, but the shape of the voyage — home on the left, Halcyon in the far
// dark on the right, the three beacon fragments between — is always the same.

export const HOME_SYSTEM = 'kepler';
export const HALCYON_SYSTEM = 'halcyon';

/**
 * Each system: map position, star colour and kind, a danger rating 0..1 (fuel, hazards and event
 * severity scale with it), and its worlds. A `hub` system has a working station to trade and
 * refit at. Each world carries a biome hint (state.js may vary it by seed unless it is fixed) and,
 * where set, the beacon fragment it hides or the role it plays in the ending.
 */
export const SYSTEMS = [
  {
    id: 'kepler', name: 'Kepler Reach', x: 10, y: 50, danger: 0.05, hub: 'Tethys Station',
    star: { color: '#ffe08a', kind: 'G-type' },
    blurb: 'The home port. A tired yellow sun, a station that still answers the radio.',
    bodies: [
      { id: 'keran', name: 'Keran', hint: 'rocky', blurb: 'A pitted inner world, mapped long ago.' },
      { id: 'vell', name: 'Vell', hint: 'desert', blurb: 'A dust moon of ochre dunes and old survey stakes.' },
    ],
  },
  {
    id: 'cinder', name: 'Cinder Verge', x: 30, y: 34, danger: 0.28, hub: null,
    star: { color: '#ff9a52', kind: 'K-type' },
    blurb: 'A sullen orange star ringed with slag. The first real dark.',
    bodies: [
      { id: 'pyrae', name: 'Pyrae', hint: 'volcanic', blurb: 'Fissured rock that glows from within.' },
      { id: 'ashfall', name: 'Ashfall', hint: 'cratered', blurb: 'A grey world under a permanent fall of ash.' },
      { id: 'dros', name: 'Dros', hint: 'ocean', blurb: 'A warm brine moon beneath thin cloud.' },
    ],
  },
  {
    id: 'glacius', name: 'Glacius Belt', x: 46, y: 66, danger: 0.5, hub: null,
    star: { color: '#bcd4ff', kind: 'A-type' },
    blurb: 'A blue-white sun and a belt of frozen worlds. A fragment reads here.',
    bodies: [
      { id: 'sable', name: 'Sable', hint: 'ice', fragment: 1, blurb: 'Black ice shot through with a signal that will not fade.' },
      { id: 'mirren', name: 'Mirren', hint: 'ocean', blurb: 'An ice-capped ocean, cracked and shifting.' },
      { id: 'fenn', name: 'Fenn', hint: 'rocky', blurb: 'A bare captured asteroid, rich in metal.' },
    ],
  },
  {
    id: 'thornwilds', name: 'The Thornwilds', x: 68, y: 40, danger: 0.72, hub: null,
    star: { color: '#8ad6a0', kind: 'peculiar', },
    blurb: 'A green-lit tangle of worlds gone wild. A second fragment waits in the growth.',
    bodies: [
      { id: 'verdant', name: 'Verdant', hint: 'toxic', blurb: 'A jungle world breathing acid fog.' },
      { id: 'solace', name: 'Solace', hint: 'desert', blurb: 'A red waste, strangely calm.' },
      { id: 'greel', name: 'Greel', hint: 'cratered', fragment: 2, blurb: 'A scarred moon humming with buried power.' },
    ],
  },
  {
    id: 'halcyon', name: 'Halcyon Deep', x: 90, y: 58, danger: 0.95, hub: 'Halcyon Station',
    star: { color: '#d06a7a', kind: 'dim red' },
    blurb: 'The far dark, where the colony fell silent. Restore the beacon and bring it home.',
    bodies: [
      { id: 'halcyon_world', name: 'Halcyon', hint: 'ruined', isHalcyon: true, blurb: 'The lost colony, cold under a dying sun. The beacon is here.' },
      { id: 'dim', name: 'Dim', hint: 'ice', blurb: 'A sunless moon, dark as its name.' },
      { id: 'umbra', name: 'Umbra', hint: 'volcanic', fragment: 3, blurb: 'A world of black glass and slow fire.' },
    ],
  },
];

/** Look a system up by id. */
export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id) || null;
}

/** The map distance between two systems, in the same units as their x,y (used for fuel and time). */
export function systemDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Every landable world, flattened, each tagged with the system it belongs to. */
export function allBodies() {
  const out = [];
  for (const sys of SYSTEMS) for (const b of sys.bodies) out.push({ ...b, system: sys.id });
  return out;
}
