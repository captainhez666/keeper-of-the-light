// A tiny seeded random number generator (mulberry32) so the rain, the sea and the
// keeper's idle sway can be replayed exactly from a seed. The screenshots use seed 1.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one item from a list with a seeded random, without mutating the list.
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}
