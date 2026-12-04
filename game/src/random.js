// Letterfall — a small seeded random generator, so a ?shot= or ?seed= URL
// always builds the same board. The game itself seeds from the clock.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  // mulberry32: tiny, fast, good enough for tile drops.
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one item from a string or array with the given random function.
export function pickOne(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

// Shuffle a copy of an array in place order, using the given random function.
export function shuffle(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
