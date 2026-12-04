// The twenty-six things worth finding: resource sites, salvage, rare artifacts, the three beacon
// core fragments and the Halcyon beacon itself. Each has a name and a one-line log blurb (what the
// Discovery Log shows), a kind, what it gives when reached, and — for the common sites — which
// biomes it haunts and how rare it is, so state.js can scatter them across the worlds. Reaching a
// fixed site (a fragment, the beacon) is a beat of the main quest; reaching the rest fills the log,
// the cargo hold and the ship's accounts. Giving is a map of resource deltas plus optional flags:
// artifact (counts toward the artifact score), fragment (a beacon core), chart (reveals a system),
// beacon (the ending), reveal (adds sites to the current world).

export const SITES = {
  // --- common resource sites: scattered by biome ---
  mineral_vein: { name: 'Mineral Vein', kind: 'site', blurb: 'A seam of raw ore, close to the surface.',
    give: { cargo: 6 }, biomes: ['rocky', 'cratered', 'desert'], weight: 5 },
  meteorite: { name: 'Meteorite Field', kind: 'site', blurb: 'Nickel-iron shards from an old impact.',
    give: { cargo: 5, credits: 8 }, biomes: ['cratered', 'rocky', 'ice'], weight: 4 },
  crystal_formation: { name: 'Crystal Formation', kind: 'site', blurb: 'Lattices that sing when the scanner sweeps them.',
    give: { cargo: 4, credits: 22, morale: 3 }, biomes: ['rocky', 'volcanic', 'ice'], weight: 3 },
  geothermal_vent: { name: 'Geothermal Vent', kind: 'site', blurb: 'A heat tap worth tying into for a charge.',
    give: { credits: 26, fuel: 10 }, biomes: ['volcanic', 'ocean'], weight: 3 },
  ice_core: { name: 'Ice Core', kind: 'site', blurb: 'Deep ice, meltable to breathable air.',
    give: { o2: 20, cargo: 3 }, biomes: ['ice'], weight: 4 },
  comet_fragment: { name: 'Comet Fragment', kind: 'site', blurb: 'Dirty ice and trapped gas, grounded here.',
    give: { o2: 14, cargo: 4 }, biomes: ['ice', 'cratered'], weight: 3 },
  hydro_vent: { name: 'Hydrothermal Vent', kind: 'site', blurb: 'Black smokers venting usable hydrates.',
    give: { o2: 12, cargo: 5 }, biomes: ['ocean'], weight: 3 },
  fossil_bed: { name: 'Fossil Bed', kind: 'site', blurb: 'Impressions of things that lived here once.',
    give: { credits: 30, morale: 6 }, biomes: ['desert', 'toxic', 'ocean'], weight: 3 },
  biomass_bloom: { name: 'Biomass Bloom', kind: 'site', blurb: 'A thriving mat of alien growth, oxygen-rich.',
    give: { o2: 16, morale: 4 }, biomes: ['toxic', 'ocean'], weight: 3 },

  // --- salvage: left by those who came before ---
  derelict_freighter: { name: 'Derelict Freighter', kind: 'site', blurb: 'A gutted hauler, holds half full.',
    give: { cargo: 8, credits: 18 }, biomes: ['rocky', 'cratered', 'ice', 'desert', 'ruined'], weight: 3 },
  crashed_probe: { name: 'Crashed Probe', kind: 'site', blurb: 'Someone else was surveying here. Their data survives.',
    give: { credits: 24 }, biomes: ['rocky', 'ice', 'desert', 'volcanic', 'toxic'], weight: 3 },
  buried_cache: { name: 'Buried Cache', kind: 'site', blurb: 'A survey team’s supply drop, never collected.',
    give: { cargo: 4, credits: 14, o2: 8 }, biomes: ['desert', 'rocky', 'ruined'], weight: 3 },
  abandoned_outpost: { name: 'Abandoned Outpost', kind: 'site', blurb: 'Lights off, air gone, lockers worth opening.',
    give: { credits: 28, cargo: 3, morale: 2 }, biomes: ['ice', 'desert', 'ruined', 'cratered'], weight: 2 },
  supply_drop: { name: 'Colony Supply Drop', kind: 'site', blurb: 'Halcyon markings. They were shipping outward.',
    give: { o2: 18, credits: 16, cargo: 3 }, biomes: ['ruined', 'ice', 'toxic', 'volcanic'], weight: 2 },

  // --- utility finds: fuel and new routes ---
  fuel_depot: { name: 'Fuel Depot Wreck', kind: 'depot', blurb: 'A ruptured tanker, still part full. Siphon it.',
    give: { fuel: 55 }, biomes: ['cratered', 'rocky', 'ice', 'ruined'], weight: 2 },
  radio_array: { name: 'Derelict Radio Array', kind: 'site', blurb: 'Still listening. It paints the sites nearby.',
    give: { credits: 12, reveal: 2 }, biomes: ['rocky', 'desert', 'ice', 'ruined'], weight: 2 },
  star_chart: { name: 'Lost Star Chart', kind: 'chart', blurb: 'An old pilot’s route into the deeper dark.',
    give: { credits: 10, chart: true, morale: 3 }, biomes: ['desert', 'ruined', 'rocky', 'ice'], weight: 2 },

  // --- rare artifacts: high value, mood-lifting, memorable ---
  ancient_monolith: { name: 'Ancient Monolith', kind: 'artifact', blurb: 'A black slab older than the colony. It hums.',
    give: { credits: 60, morale: 10, artifact: true }, biomes: ['desert', 'rocky', 'volcanic', 'ruined'], weight: 1 },
  stasis_pod: { name: 'Intact Stasis Pod', kind: 'artifact', blurb: 'A survivor, cold but breathing. The crew cheers.',
    give: { credits: 40, morale: 18, artifact: true }, biomes: ['ice', 'ruined', 'ocean'], weight: 1 },
  ai_shard: { name: 'AI Core Shard', kind: 'artifact', blurb: 'A shard of a lost ship-mind, still thinking.',
    give: { credits: 80, morale: 4, artifact: true }, biomes: ['ruined', 'volcanic', 'cratered'], weight: 1 },
  alien_garden: { name: 'Alien Garden', kind: 'artifact', blurb: 'A sealed dome, still green, still exhaling air.',
    give: { o2: 30, morale: 12, artifact: true }, biomes: ['toxic', 'ocean', 'ice'], weight: 1 },
  obelisk: { name: 'Wayfarer Obelisk', kind: 'artifact', blurb: 'Carved with a map no one living drew.',
    give: { credits: 45, morale: 8, chart: true, artifact: true }, biomes: ['desert', 'rocky', 'ruined'], weight: 1 },

  // --- the quest: three fragments and the beacon (placed at fixed worlds by galaxy.js) ---
  beacon_fragment_1: { name: 'Beacon Core — Fragment I', kind: 'fragment', fixed: true,
    blurb: 'The first core shard, humming in black ice. One of three.',
    give: { fragment: 1, credits: 30, morale: 15, artifact: true } },
  beacon_fragment_2: { name: 'Beacon Core — Fragment II', kind: 'fragment', fixed: true,
    blurb: 'The second shard, buried in a scarred moon. Two of three.',
    give: { fragment: 2, credits: 30, morale: 15, artifact: true } },
  beacon_fragment_3: { name: 'Beacon Core — Fragment III', kind: 'fragment', fixed: true,
    blurb: 'The last shard, locked in black glass. The core can be whole.',
    give: { fragment: 3, credits: 30, morale: 20, artifact: true } },
  halcyon_beacon: { name: 'The Halcyon Beacon', kind: 'beacon', fixed: true,
    blurb: 'The colony’s dark lighthouse. With the core restored, it can shine again.',
    give: { beacon: true } },
};

/** Every site id that can be scattered procedurally (not the fixed quest sites). */
export function scatterable() {
  return Object.keys(SITES).filter((id) => !SITES[id].fixed);
}

/** The scatterable site ids that suit a biome, each repeated by its weight for a weighted draw. */
export function sitesForBiome(biomeId) {
  const bag = [];
  for (const id of scatterable()) {
    const def = SITES[id];
    if (def.biomes && def.biomes.includes(biomeId)) for (let i = 0; i < (def.weight || 1); i += 1) bag.push(id);
  }
  return bag;
}

export function site(id) {
  return SITES[id];
}

/** How many distinct site kinds exist to be found — the Discovery Log's denominator. */
export const TOTAL_SITE_KINDS = Object.keys(SITES).length;
