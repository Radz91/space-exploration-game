// A small seeded generator (mulberry32) and the pickers built on it. One seed gives one galaxy
// and one run, which is what lets ?seed=N reproduce a screenshot scene exactly. Everything random
// in the game — a planet's biome, which sites it hides, which event a jump springs — is drawn here.

export function createRandom(seed) {
  let a = seed | 0;
  const rng = function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** A float in [lo, hi). */
  rng.range = (lo, hi) => lo + rng() * (hi - lo);
  /** A whole number in [lo, hi] inclusive. */
  rng.int = (lo, hi) => Math.floor(lo + rng() * (hi - lo + 1));
  /** True with probability p. */
  rng.chance = (p) => rng() < p;
  /** One element of a non-empty array. */
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  /** A fresh array of n distinct elements drawn from arr (or all of arr when n is larger). */
  rng.sample = (arr, n) => {
    const pool = arr.slice();
    const out = [];
    while (out.length < n && pool.length > 0) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    return out;
  };
  /** A fresh shuffled copy of arr. */
  rng.shuffle = (arr) => rng.sample(arr, arr.length);
  return rng;
}

/** A separate deterministic generator keyed by a string, for art that must look the same every frame. */
export function hashRandom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return createRandom(h >>> 0);
}
