// Scanning a world from orbit: spend a little oxygen and time, and the world answers — its biome,
// what hazard rules it, how rich it is, and how many sites are down there. A plain scanner counts
// them; the Deep-Field Scanner upgrade previews what some of them are and costs half the air. A
// scan that answers is half of deciding whether a world is worth the descent.
import { O2_PER_SCAN } from './config.js';
import { applyDelta } from './resources.js';
import { biome } from './biomes.js';
import { toast } from './util.js';

export function scanBody(state, body) {
  const cost = Math.max(1, Math.round(O2_PER_SCAN * state.mods.scanO2));
  applyDelta(state, 'o2', -cost);
  state.clock += 0.25;
  state.stats.scans += 1;
  body.scanned = true;
  body.revealed = Math.min(body.sites.length, 1 + state.mods.scanBonus);
  toast(state, 'Scanned ' + body.name + ': ' + biome(body.biome).name + ', ' + body.sites.length + ' sites (-' + cost + ' air)', 'info');
  return body;
}

/** A short, human reading of a scanned world, for the orbit panel. */
export function scanReadout(state, body) {
  const b = biome(body.biome);
  const haz = body.hazard < 0.4 ? 'Low' : body.hazard < 0.8 ? 'Moderate' : 'Severe';
  const rich = body.richness < 0.4 ? 'Sparse' : body.richness < 0.7 ? 'Fair' : 'Rich';
  const preview = body.sites.slice(0, body.revealed || 0).map((s) => s.id);
  return { biome: b.name, hazardLabel: b.hazard.label, hazardLevel: haz, richness: rich, sites: body.sites.length, preview };
}
