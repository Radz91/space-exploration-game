// Eight surface biomes, each its own place at a glance: a sky gradient, terrain colours, a feature
// motif the surface renderer draws (craters, lava, fronds, dunes, waves, rime, ruins), and the
// hazard and resource it is known for. A world's biome is drawn from its hint and the run's seed,
// so the same world can be ice one voyage and ocean the next, but every biome looks like nowhere
// else. No real or trademarked world is referenced; the look is the game's own.

export const BIOMES = {
  rocky: {
    name: 'Rocky', motif: 'boulders',
    sky: ['#2a2740', '#4a3d55'], ground: '#5a5263', ground2: '#3c3747', accent: '#8e8296', haze: '#6a5a7a',
    hazard: { label: 'Rockfall', bias: 0.7 }, resource: { label: 'Ore' },
  },
  cratered: {
    name: 'Cratered', motif: 'craters',
    sky: ['#16181f', '#2c2f3a'], ground: '#43474f', ground2: '#2b2e35', accent: '#6a6f7a', haze: '#3a3d47',
    hazard: { label: 'Meteor flux', bias: 0.9 }, resource: { label: 'Metals' },
  },
  ice: {
    name: 'Ice', motif: 'rime',
    sky: ['#132033', '#24466b'], ground: '#9fc6e8', ground2: '#5f8fbf', accent: '#e8f6ff', haze: '#7fb0d8',
    hazard: { label: 'Cryo-storm', bias: 0.85 }, resource: { label: 'Volatiles' },
  },
  volcanic: {
    name: 'Volcanic', motif: 'lava',
    sky: ['#2a120e', '#5a1f12'], ground: '#3a211c', ground2: '#241312', accent: '#ff7a33', haze: '#ff5a2a',
    hazard: { label: 'Eruption', bias: 1.2 }, resource: { label: 'Rare earths' },
  },
  toxic: {
    name: 'Toxic jungle', motif: 'fronds',
    sky: ['#17301a', '#2f5a2c'], ground: '#243a22', ground2: '#162616', accent: '#9be06a', haze: '#6fbf52',
    hazard: { label: 'Acid fog', bias: 1.0 }, resource: { label: 'Biomass' },
  },
  desert: {
    name: 'Desert', motif: 'dunes',
    sky: ['#3a2a18', '#7a5230'], ground: '#b98a4e', ground2: '#8a6238', accent: '#ffd9a0', haze: '#d9a460',
    hazard: { label: 'Sandstorm', bias: 0.8 }, resource: { label: 'Silicates' },
  },
  ocean: {
    name: 'Ocean', motif: 'waves',
    sky: ['#0d2436', '#1c5066'], ground: '#1b6a7a', ground2: '#0e3a46', accent: '#79e0d0', haze: '#39b0c0',
    hazard: { label: 'Tidal surge', bias: 0.9 }, resource: { label: 'Hydrates' },
  },
  ruined: {
    name: 'Ruined', motif: 'ruins',
    sky: ['#1a1020', '#3a1e2e'], ground: '#352a3a', ground2: '#201826', accent: '#c98adf', haze: '#7a5a8a',
    hazard: { label: 'Fallout', bias: 1.1 }, resource: { label: 'Salvage' },
  },
};

/** The biome ids weighted toward a world's hint, so Pyrae tends volcanic but may surprise you. */
const WEIGHTS = {
  rocky: ['rocky', 'rocky', 'cratered', 'desert'],
  cratered: ['cratered', 'cratered', 'rocky', 'volcanic'],
  ice: ['ice', 'ice', 'ocean', 'rocky'],
  volcanic: ['volcanic', 'volcanic', 'cratered', 'rocky'],
  toxic: ['toxic', 'toxic', 'ocean', 'desert'],
  desert: ['desert', 'desert', 'rocky', 'toxic'],
  ocean: ['ocean', 'ocean', 'ice', 'toxic'],
  ruined: ['ruined'],
};

/** Choose a biome id from a world's hint using the run's generator (fixed worlds pass their biome). */
export function pickBiome(hint, rng) {
  const bag = WEIGHTS[hint] || [hint];
  return rng.pick(bag);
}

export function biome(id) {
  return BIOMES[id] || BIOMES.rocky;
}
