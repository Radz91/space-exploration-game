// Nine modules across three decks, bought at a station and bolted on for good. Engine modules buy
// range outright (a bigger tank, a thriftier burn, a longer jump); Life-support modules keep the
// crew alive and willing farther out; Cargo & Tools modules widen what each voyage brings home,
// which is range of a slower kind. Each is a one-time fit. `effect` is read by economy.js:
// addMax raises a cap (and fills that much), mult scales a multiplier, add increases a stat.

export const CATEGORIES = [
  { id: 'engine', name: 'Engine', blurb: 'Reach farther on one tank.' },
  { id: 'life', name: 'Life Support', blurb: 'Keep the crew alive and willing.' },
  { id: 'tools', name: 'Cargo & Tools', blurb: 'Bring more of the dark home.' },
];

export const UPGRADES = {
  // --- Engine: raw range ---
  fuel_tanks: { cat: 'engine', name: 'Auxiliary Fuel Tanks', cost: 70,
    desc: '+60 max fuel, topped off on fit.', effect: { addMax: { fuel: 60 } } },
  ion_thrusters: { cat: 'engine', name: 'Ion Thrusters', cost: 95,
    desc: 'Burn 25% less fuel per jump.', effect: { mult: { engineEff: 1.33 } } },
  jump_drive: { cat: 'engine', name: 'Long-Range Jump Drive', cost: 120,
    desc: 'Reach far-flung systems the stock drive cannot.', effect: { add: { jumpRange: 16 } } },

  // --- Life Support: survivability out in the deep ---
  o2_recycler: { cat: 'life', name: 'Oxygen Recycler', cost: 75,
    desc: '+40 max oxygen and 25% slower to breathe it.', effect: { addMax: { o2: 40 }, mult: { o2drain: 0.75 } } },
  medbay: { cat: 'life', name: 'Medbay', cost: 80,
    desc: 'The crew recovers morale as you fly.', effect: { add: { moraleRegen: 0.9 } } },
  rad_shielding: { cat: 'life', name: 'Radiation Shielding', cost: 95,
    desc: 'Cut hazard and event damage by 40%.', effect: { add: { hazardResist: 0.4 } } },

  // --- Cargo & Tools: what a voyage is worth ---
  cargo_hold: { cat: 'tools', name: 'Expanded Cargo Hold', cost: 60,
    desc: '+16 cargo capacity.', effect: { addMax: { cargo: 16 } } },
  deep_scanner: { cat: 'tools', name: 'Deep-Field Scanner', cost: 85,
    desc: 'Reveal more sites per scan, at half the oxygen.', effect: { add: { scanBonus: 2 }, mult: { scanO2: 0.5 } } },
  mining_drill: { cat: 'tools', name: 'Mining Drill', cost: 90,
    desc: 'Pull 50% more from every site.', effect: { mult: { yield: 1.5 } } },
};

export function upgrade(id) {
  return UPGRADES[id];
}

/** The upgrade ids in a category, in display order. */
export function upgradesIn(catId) {
  return Object.keys(UPGRADES).filter((id) => UPGRADES[id].cat === catId);
}
