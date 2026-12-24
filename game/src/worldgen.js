// World generation: which valley a point belongs to, what surface is
// under your boots, where the roads bend, and where every tree, house,
// lamp and fence post stands. All from the one seed.
function zoneAt(x, y) {
  var best = 0, bestD = Infinity;
  for (var i = 0; i < BW.ZONES.length; i++) {
    var z = BW.ZONES[i];
    var d = dist2(x, y, z.x, z.y) / (z.r * z.r);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
function seasonAt(x, y, state) {
  return state.zoneSeasons[zoneAt(x, y)];
}
function inLake(x, y) {
  for (var i = 0; i < BW.LAKES.length; i++) {
    var L = BW.LAKES[i];
    var dx = (x - L.x) / L.rx, dy = (y - L.y) / L.ry;
    var wobble = 1 + (fbm(x / 420, y / 420) - 0.5) * 0.22;
    if (dx * dx + dy * dy < wobble) return L;
  }
  return null;
}
function riverDistance(x, y) {
  var best = Infinity;
  for (var r = 0; r < BW.RIVERS.length; r++) {
    var pts = BW.RIVERS[r].pts;
    for (var i = 0; i < pts.length - 1; i++) {
      var ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
      var abx = bx - ax, aby = by - ay;
      var t = clamp(((x - ax) * abx + (y - ay) * aby) / (abx * abx + aby * aby), 0, 1);
      var d = dist(x, y, ax + abx * t, ay + aby * t) - BW.RIVERS[r].w / 2;
      if (d < best) best = d;
    }
  }
  return best;
}
// The heart of the game in one function: the same lake is sailing water
// in summer, a sled-road in winter and a leaf-mat crossing in autumn,
// because the valley around it changed season when its bell rang.
function surfaceAt(x, y, state) {
  var lake = inLake(x, y);
  var wet = lake !== null || riverDistance(x, y) < 0;
  if (!wet) {
    for (var i = 0; i < BW.MOUNTAINS.length; i++) {
      var m = BW.MOUNTAINS[i];
      if (dist2(x, y, m.x, m.y) < m.r * m.r * 0.42) return 'mountain';
    }
    return 'land';
  }
  var season = BW.SEASONS[seasonAt(x, y, state)].id;
  if (season === 'winter') return 'ice';
  if (season === 'autumn') return 'leafwater';
  return 'water';
}
function roadCurve(a, b) {
  var A = BW.LANDMARKS[a], B = BW.LANDMARKS[b];
  var mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  var dx = B.x - A.x, dy = B.y - A.y;
  var len = Math.sqrt(dx * dx + dy * dy) || 1;
  var bend = (latticeHash(a * 31 + b, b * 17 + a) - 0.5) * len * 0.34;
  var cx = mx - dy / len * bend, cy = my + dx / len * bend;
  var pts = [];
  for (var i = 0; i <= 24; i++) {
    var t = i / 24, u = 1 - t;
    pts.push([u * u * A.x + 2 * u * t * cx + t * t * B.x,
              u * u * A.y + 2 * u * t * cy + t * t * B.y]);
  }
  return pts;
}
BW.ROAD_PATHS = BW.ROADS.map(function (e) { return roadCurve(e[0], e[1]); });
// Dijkstra over the landmark graph: the gold route the player follows,
// the autopilot drives, and the map draws are all this one path.
function routeBetween(fromIdx, toIdx) {
  var n = BW.LANDMARKS.length;
  var cost = [], prev = [], done = [];
  for (var i = 0; i < n; i++) { cost.push(Infinity); prev.push(-1); done.push(false); }
  cost[fromIdx] = 0;
  for (var step = 0; step < n; step++) {
    var u = -1, best = Infinity;
    for (i = 0; i < n; i++) if (!done[i] && cost[i] < best) { best = cost[i]; u = i; }
    if (u < 0) break;
    done[u] = true;
    if (u === toIdx) break;
    for (var e = 0; e < BW.ROADS.length; e++) {
      var a = BW.ROADS[e][0], b = BW.ROADS[e][1];
      var v = a === u ? b : (b === u ? a : -1);
      if (v < 0) continue;
      var w = dist(BW.LANDMARKS[a].x, BW.LANDMARKS[a].y, BW.LANDMARKS[b].x, BW.LANDMARKS[b].y);
      if (cost[u] + w < cost[v]) { cost[v] = cost[u] + w; prev[v] = u; }
    }
  }
  var chain = [], cur = toIdx;
  while (cur !== -1) { chain.unshift(cur); if (cur === fromIdx) break; cur = prev[cur]; }
  var pts = [];
  for (i = 0; i < chain.length - 1; i++) {
    var edge = -1;
    for (e = 0; e < BW.ROADS.length; e++) {
      if ((BW.ROADS[e][0] === chain[i] && BW.ROADS[e][1] === chain[i + 1]) ||
          (BW.ROADS[e][1] === chain[i] && BW.ROADS[e][0] === chain[i + 1])) edge = e;
    }
    var path = BW.ROAD_PATHS[edge].slice();
    if (BW.ROADS[edge][0] !== chain[i]) path.reverse();
    for (var p = (i === 0 ? 0 : 1); p < path.length; p++) pts.push(path[p]);
  }
  return { chain: chain, pts: pts };
}
function nearestLandmark(x, y) {
  var best = 0, bestD = Infinity;
  for (var i = 0; i < BW.LANDMARKS.length; i++) {
    var d = dist2(x, y, BW.LANDMARKS[i].x, BW.LANDMARKS[i].y);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
// Scatter the living world: forests that thin near roads, houses that
// cluster near landmarks, lamps that make a road readable at dusk.
function generateProps(state) {
  var rng = makeRng(BW.SEED ^ 0x9e37);
  var props = { trees: [], houses: [], rocks: [], lamps: [], flowers: [], fences: [], reeds: [] };
  var tries = 0;
  while (props.trees.length < 1150 && tries < 9000) {
    tries++;
    var x = rngRange(rng, 60, BW.WORLD_W - 60), y = rngRange(rng, 60, BW.WORLD_H - 60);
    if (surfaceAt(x, y, state) !== 'land') continue;
    if (fbm(x / 900, y / 900) < 0.34 && rng() < 0.75) continue;
    var nearLm = false;
    for (var i = 0; i < BW.LANDMARKS.length; i++) {
      // Landmark plazas stay clear of canopy: a bell tower you cannot
      // see for trees is a landmark that cannot pull you forward.
      if (dist2(x, y, BW.LANDMARKS[i].x, BW.LANDMARKS[i].y) < 305 * 305) nearLm = true;
    }
    if (nearLm) continue;
    props.trees.push({ x: x, y: y, s: rngRange(rng, 0.75, 1.5), v: rng(), pine: rng() < 0.34 });
  }
  for (i = 0; i < BW.LANDMARKS.length; i++) {
    var lm = BW.LANDMARKS[i];
    var count = lm.kind === 'bell' ? 7 : 4;
    for (var h = 0; h < count; h++) {
      var ang = rng() * Math.PI * 2, rad = rngRange(rng, 225, 380);
      var hx = lm.x + Math.cos(ang) * rad, hy = lm.y + Math.sin(ang) * rad * 0.8;
      if (surfaceAt(hx, hy, state) !== 'land') continue;
      props.houses.push({ x: hx, y: hy, s: rngRange(rng, 0.8, 1.25), hue: rngPick(rng, ['#b85c2e', '#8a5a3b', '#a63d40', '#5b7a99', '#c98a3d']), flip: rng() < 0.5 });
    }
  }
  tries = 0;
  while (props.rocks.length < 240 && tries < 3000) {
    tries++;
    x = rngRange(rng, 40, BW.WORLD_W - 40); y = rngRange(rng, 40, BW.WORLD_H - 40);
    if (surfaceAt(x, y, state) !== 'land') continue;
    props.rocks.push({ x: x, y: y, s: rngRange(rng, 0.5, 1.6), v: rng() });
  }
  BW.ROAD_PATHS.forEach(function (path) {
    for (var p = 2; p < path.length - 2; p += 3) {
      var pt = path[p], nx = path[p + 1];
      var dx = nx[0] - pt[0], dy = nx[1] - pt[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var lampX = pt[0] - dy / len * 34, lampY = pt[1] + dx / len * 34;
      var lampSurf = surfaceAt(lampX, lampY, state);
      if (lampSurf === 'land' || lampSurf === 'ice') {
        props.lamps.push({ x: lampX, y: lampY, v: rng() });
      }
    }
  });
  tries = 0;
  while (props.flowers.length < 420 && tries < 4000) {
    tries++;
    x = rngRange(rng, 60, BW.WORLD_W - 60); y = rngRange(rng, 60, BW.WORLD_H - 60);
    if (surfaceAt(x, y, state) !== 'land') continue;
    props.flowers.push({ x: x, y: y, v: rng(), n: 5 + Math.floor(rng() * 7) });
  }
  for (i = 0; i < 900 && props.reeds.length < 340; i++) {
    x = rngRange(rng, 60, BW.WORLD_W - 60); y = rngRange(rng, 60, BW.WORLD_H - 60);
    var rd = riverDistance(x, y);
    var lake = inLake(x, y);
    var lakeEdge = false;
    if (lake) {
      var ndx = (x - lake.x) / lake.rx, ndy = (y - lake.y) / lake.ry;
      var nd = ndx * ndx + ndy * ndy;
      lakeEdge = nd > 0.68 && nd < 1.12;
    }
    if ((rd > -6 && rd < 46) || lakeEdge) {
      props.reeds.push({ x: x, y: y, v: rng() });
    }
  }
  return props;
}
function generateAnimals(state) {
  var rng = makeRng(BW.SEED ^ 0x51f7);
  var animals = [];
  var kinds = ['deer', 'deer', 'fox', 'goat', 'goat', 'rabbit'];
  var guard = 0;
  while (animals.length < 26 && guard < 4000) {
    guard++;
    var x = rngRange(rng, 300, BW.WORLD_W - 300);
    var y = rngRange(rng, 300, BW.WORLD_H - 300);
    if (state && surfaceAt(x, y, state) !== 'land') continue;
    animals.push({
      kind: kinds[animals.length % kinds.length],
      x: x, y: y,
      heading: rng() * Math.PI * 2, t: rng() * 10, speed: rngRange(rng, 26, 52)
    });
  }
  return animals;
}
