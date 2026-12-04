// The station deck: everything credits buy. Sell the cargo hold for coin, refuel, top up oxygen,
// patch the hull, and bolt on the nine upgrades that make the far dark reachable. A service fills
// as far as credits allow, so a thin wallet buys a partial tank. Upgrades are permanent: addMax
// raises a cap (and fills it that far), mult scales an engine/scanner multiplier, add increases a
// stat. This is the pivot of the loop — haul, sell, refit, reach farther.
import { PRICE } from './config.js';
import { applyDelta } from './resources.js';
import { UPGRADES } from './upgrades.js';
import { toast } from './util.js';

/** Credits to fill a capped resource to full at the given per-unit price. */
export function costToFull(state, key, price) {
  return Math.ceil((state.max[key] - state.res[key]) * price);
}

/** Buy as much of a service as credits allow, up to full. Returns units bought. */
export function buyService(state, key, price) {
  const need = state.max[key] - state.res[key];
  if (need <= 0) { toast(state, state.max[key] === state.res[key] ? key + ' already full' : 'nothing to buy', 'info'); return 0; }
  const affordable = Math.floor(state.res.credits / price);
  const buy = Math.min(need, affordable);
  if (buy <= 0) { toast(state, 'Not enough credits', 'bad'); return 0; }
  const cost = Math.ceil(buy * price);
  applyDelta(state, 'credits', -cost);
  applyDelta(state, key, buy);
  toast(state, 'Bought ' + Math.round(buy) + ' ' + key + ' (-' + cost + '¢)', 'good');
  return buy;
}

export function refuel(state) { return buyService(state, 'fuel', PRICE.fuel); }
export function buyAir(state) { return buyService(state, 'o2', PRICE.o2); }
export function repairHull(state) { return buyService(state, 'hull', PRICE.hull); }

/** Sell the whole cargo hold; mult > 1 for a trader's premium. */
export function sellCargo(state, mult = 1) {
  if (state.res.cargo <= 0) { toast(state, 'Hold is empty', 'info'); return 0; }
  const gain = Math.round(state.res.cargo * PRICE.sell * mult);
  const sold = state.res.cargo;
  applyDelta(state, 'cargo', -state.res.cargo);
  applyDelta(state, 'credits', gain);
  toast(state, 'Sold ' + Math.round(sold) + ' cargo (+' + gain + '¢)', 'good');
  return gain;
}

export function owns(state, id) {
  return !!state.upgradesOwned[id];
}

export function canBuyUpgrade(state, id) {
  const u = UPGRADES[id];
  return u && !owns(state, id) && state.res.credits >= u.cost;
}

/** Apply an upgrade's permanent effect to the ship. */
export function applyUpgradeEffect(state, effect) {
  if (effect.addMax) for (const k in effect.addMax) { state.max[k] += effect.addMax[k]; applyDelta(state, k, effect.addMax[k]); }
  if (effect.mult) for (const k in effect.mult) state.mods[k] *= effect.mult[k];
  if (effect.add) for (const k in effect.add) state.mods[k] += effect.add[k];
}

export function buyUpgrade(state, id) {
  const u = UPGRADES[id];
  if (!u) return false;
  if (owns(state, id)) { toast(state, 'Already fitted', 'info'); return false; }
  if (state.res.credits < u.cost) { toast(state, 'Not enough credits', 'bad'); return false; }
  applyDelta(state, 'credits', -u.cost);
  state.upgradesOwned[id] = true;
  applyUpgradeEffect(state, u.effect);
  toast(state, 'Fitted: ' + u.name, 'good');
  return true;
}
