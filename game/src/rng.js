// Seeded randomness and small math helpers. One seed builds the whole
// archipelago, so every visitor crosses the same five valleys.
var BW = {};
BW.SEED = 20261224;
BW.WORLD_W = 5200;
BW.WORLD_H = 3600;

function makeRng(seed) {
  var s = seed >>> 0;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function rngRange(rng, lo, hi) { return lo + rng() * (hi - lo); }
function rngPick(rng, list) { return list[Math.floor(rng() * list.length) % list.length]; }
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function lerp(a, b, t) { return a + (b - a) * t; }
function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
function dist(ax, ay, bx, by) { return Math.sqrt(dist2(ax, ay, bx, by)); }
function angleLerp(a, b, t) {
  var d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
// Smooth value noise from a hashed lattice; used for terrain patches,
// cloud shadows and the wobble in every hand-drawn shoreline.
function latticeHash(ix, iy) {
  var n = (ix * 374761393 + iy * 668265263) ^ BW.SEED;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}
function valueNoise(x, y) {
  var ix = Math.floor(x), iy = Math.floor(y);
  var fx = x - ix, fy = y - iy;
  var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  var a = latticeHash(ix, iy), b = latticeHash(ix + 1, iy);
  var c = latticeHash(ix, iy + 1), d = latticeHash(ix + 1, iy + 1);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}
function fbm(x, y) {
  return valueNoise(x, y) * 0.55 + valueNoise(x * 2.1, y * 2.1) * 0.3 +
         valueNoise(x * 4.3, y * 4.3) * 0.15;
}
function formatMeters(worldUnits) {
  var m = Math.round(worldUnits / 4);
  return m >= 1000 ? (m / 1000).toFixed(1) + ' km' : m + ' m';
}
