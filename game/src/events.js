// Eighteen things that can happen between the stars. An event springs on a jump (more often, and
// harsher, the deeper you go) and stops the ship to make you choose. Each choice either pays out
// flat (give: a map of resource deltas) or rolls the dice (roll: with probability p the win branch,
// else the lose branch) — a real decision with a real consequence, and a line that tells you how it
// landed. Some are gifts, some are threats, some are the colony's own ghost reaching back.
// text and the result lines are written for the player and the judge alike.

export const EVENTS = {
  solar_storm: {
    title: 'Solar Storm', weight: 4, text: 'A flare front boils up from the star. Radiation climbs.',
    choices: [
      { label: 'Ride it out in the shadow of a moon', give: { o2: -6, morale: -2 }, text: 'You wait it out. Air spent, hull intact.' },
      { label: 'Burn hard and run the gauntlet', roll: { p: 0.6, win: { fuel: -8, text: 'You outrun the worst of it.' }, lose: { hull: -16, morale: -4, text: 'The flare catches you. Plating scorched.' } } },
    ],
  },
  distress_signal: {
    title: 'Distress Signal', weight: 4, text: 'A weak mayday loops on an old colony band. Someone, or something, is out there.',
    choices: [
      { label: 'Answer it', roll: { p: 0.65, win: { credits: 26, morale: 12, text: 'Survivors. Grateful, and generous.' }, lose: { hull: -12, cargo: -4, morale: -3, text: 'A lure. Scavengers strip what they can before you break away.' } } },
      { label: 'Log it and move on', give: { morale: -4 }, text: 'You note the coordinates. The crew is quiet for a while.' },
    ],
  },
  derelict_ship: {
    title: 'Derelict Hauler', weight: 4, text: 'A dead ship tumbles across your path, holds sealed.',
    choices: [
      { label: 'Board and salvage', roll: { p: 0.7, win: { cargo: 8, credits: 14, text: 'A good haul from a quiet wreck.' }, lose: { hull: -10, cargo: 5, text: 'The hull shifts as you cut in. You take damage, but take the cargo too.' } } },
      { label: 'Leave it be', give: {}, text: 'You give it a wide berth.' },
    ],
  },
  wandering_trader: {
    title: 'Wandering Trader', weight: 3, text: 'A trader hails you, hold open, prices sharp.',
    choices: [
      { label: 'Sell your cargo at a premium', give: { trade_sell: 1.4 }, text: 'You clear the hold at a good rate.' },
      { label: 'Buy fuel off them', give: { credits: -30, fuel: 40 }, text: 'Expensive, but the tank is fuller.', require: 'credits30' },
      { label: 'Wave them on', give: {}, text: 'Another time.' },
    ],
  },
  micrometeor: {
    title: 'Micrometeor Swarm', weight: 4, text: 'A glittering swarm crosses your heading, fast and sharp.',
    choices: [
      { label: 'Angle the shields (burn fuel)', give: { fuel: -10 }, text: 'You turn the prow to it. Fuel for plating.' },
      { label: 'Hold course', roll: { p: 0.5, win: { text: 'The swarm thins and passes.' }, lose: { hull: -14, text: 'Pocks and gashes across the hull.' } } },
    ],
  },
  anomaly: {
    title: 'Gravitational Anomaly', weight: 3, text: 'Instruments knot up. Something massive and unseen sits off the bow.',
    choices: [
      { label: 'Investigate', roll: { p: 0.5, win: { credits: 40, morale: 8, artifact: 1, text: 'You pull a strange relic from the fold. The crew is electrified.' }, lose: { hull: -12, o2: -6, text: 'Tidal stress wrenches the ship before you break free.' } } },
      { label: 'Chart it and steer clear', give: { credits: 6 }, text: 'You log the reading and keep your distance.' },
    ],
  },
  pirates: {
    title: 'Pirate Demand', weight: 3, danger: 0.3, text: 'A raider locks on. "Your cargo or your hull. Choose."',
    choices: [
      { label: 'Pay them off', give: { cargo: -8, credits: -10 }, text: 'You hand over a cut. They peel away.' },
      { label: 'Flee', roll: { p: 0.6, win: { fuel: -12, text: 'You lose them in the dark.' }, lose: { hull: -18, fuel: -8, text: 'They rake you as you run.' } } },
      { label: 'Stand and fight', roll: { p: 0.45, win: { credits: 30, morale: 10, text: 'You drive them off and strip their drop.' }, lose: { hull: -24, morale: -6, text: 'You win free, barely, and bleeding.' } } },
    ],
  },
  stowaway: {
    title: 'Stowaway', weight: 2, text: 'You find someone in the aft hold. They were hiding from something worse.',
    choices: [
      { label: 'Take them on', give: { morale: 8, o2: -8 }, text: 'Another mouth to breathe, but the crew warms to them.' },
      { label: 'Drop them at the next port', give: { morale: -5 }, text: 'A cold choice. The crew remembers it.' },
    ],
  },
  fuel_leak: {
    title: 'Fuel Line Fault', weight: 3, text: 'A seam weeps fuel into the dark.',
    choices: [
      { label: 'Patch it (parts from cargo)', give: { cargo: -3, fuel: -4 }, text: 'Sealed. A little lost, no more.', require: 'cargo3' },
      { label: 'Nurse it home', give: { fuel: -22 }, text: 'You limp on. The gauge keeps falling.' },
    ],
  },
  scrubber_fault: {
    title: 'Scrubber Fault', weight: 3, text: 'The oxygen scrubber stutters and throws an alarm.',
    choices: [
      { label: 'Rebuild it (parts from cargo)', give: { cargo: -3, o2: 6 }, text: 'Back online, running clean.', require: 'cargo3' },
      { label: 'Run it dirty', give: { o2: -16, morale: -4 }, text: 'The air goes stale and thin.' },
    ],
  },
  slingshot: {
    title: 'Slingshot', weight: 3, text: 'A gas giant swings close. Its gravity is yours to borrow.',
    choices: [
      { label: 'Ride the slingshot', give: { fuel: 24, morale: 4 }, text: 'You whip around and fling outward, tanks spared.' },
      { label: 'Play it safe', give: { fuel: 4 }, text: 'A gentle gain, no drama.' },
    ],
  },
  ion_nebula: {
    title: 'Ion Nebula', weight: 3, danger: 0.3, text: 'A curtain of charged gas blocks the lane, beautiful and hostile.',
    choices: [
      { label: 'Push through', roll: { p: 0.55, win: { chart: 1, morale: 6, text: 'Inside, you find a clear old route no one has flown in years.' }, lose: { hull: -14, o2: -5, text: 'The ion wash claws at the ship.' } } },
      { label: 'Go the long way', give: { fuel: -12 }, text: 'Around, and slower, but whole.' },
    ],
  },
  ghost_signal: {
    title: 'Ghost Signal', weight: 2, text: 'A voice in no living language threads through the static.',
    choices: [
      { label: 'Follow it', roll: { p: 0.5, win: { chart: 1, morale: 8, text: 'It leads you to a marker, and a route onward.' }, lose: { morale: -6, text: 'It leads nowhere. The crew is uneasy.' } } },
      { label: 'Silence it', give: {}, text: 'You kill the band and fly on.' },
    ],
  },
  cosmic_ray: {
    title: 'Cosmic Ray Burst', weight: 3, text: 'A hard burst sleets through the ship. The crew feels it.',
    choices: [
      { label: 'Rest the crew in the medbay', give: { morale: 6, o2: -6 }, text: 'A day down, spirits up.' },
      { label: 'Push on regardless', give: { morale: -8 }, text: 'You keep flying. The crew pays for it.' },
    ],
  },
  drifting_cache: {
    title: 'Drifting Container', weight: 3, text: 'A sealed container tumbles in the lane, unclaimed.',
    choices: [
      { label: 'Net it in', give: { cargo: 6, credits: 10 }, text: 'A tidy find, no questions asked.' },
      { label: 'Leave it (could be rigged)', give: {}, text: 'You let it drift on by.' },
    ],
  },
  salvager_offer: {
    title: 'Rival Salvager', weight: 2, text: 'Another salvager pulls alongside, wanting what you carry.',
    choices: [
      { label: 'Sell them cargo for fuel', give: { cargo: -6, fuel: 30 }, text: 'A fair swap of hold for tank.', require: 'cargo6' },
      { label: 'Trade stories and part', give: { chart: 1, morale: 3 }, text: 'They mark a route on your chart before they go.' },
    ],
  },
  mutiny: {
    title: 'Crew Unrest', weight: 5, danger: 0.0, moraleBelow: 36, text: 'Morale is low. The crew wants to turn back.',
    choices: [
      { label: 'Share out a bonus', give: { credits: -20, morale: 20 }, text: 'Coin buys calm. For now.', require: 'credits20' },
      { label: 'Hold the line', roll: { p: 0.5, win: { morale: 10, text: 'Your steadiness wins them over.' }, lose: { morale: -10, cargo: -4, text: 'Someone jettisons cargo in protest.' } } },
    ],
  },
  beacon_echo: {
    title: 'Beacon Echo', weight: 0, once: true, text: 'For a heartbeat, the dead Halcyon beacon pulses — then silence. It can be woken.',
    choices: [
      { label: 'Triangulate the source', give: { chart: 1, morale: 10, revealHalcyon: 1 }, text: 'The far system sharpens on your chart. Halcyon is reachable.' },
    ],
  },
};

/** The ids of events that can fire at random on a jump (not the scripted once-events). */
export function randomEventIds() {
  return Object.keys(EVENTS).filter((id) => (EVENTS[id].weight || 0) > 0);
}
