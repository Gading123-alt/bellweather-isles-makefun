// The one mechanic, kept honest: ringing a valley bell advances that
// valley's season by one step, permanently, visibly, and usefully.
// Rivers freeze into sled-roads. Lakes melt into sailing water. Autumn
// lays leaf-bridges over every stream. The road home is never the road
// you came by, because you changed it.
function nextSeasonIndex(i) { return (i + 1) % BW.SEASONS.length; }
function seasonRoadNote(seasonId) {
  if (seasonId === 'winter') return 'Rivers and lakes freeze solid — the ice itself is the sled-road now.';
  if (seasonId === 'autumn') return 'Leaf-bridges mat every stream. Cross on foot or by cart, dry-shod.';
  if (seasonId === 'spring') return 'Meltwater runs high and blossom lanes open. Streams are for splashing, lakes for sailing.';
  return 'Warm open water. Your trike unfolds its sail and the lake becomes the fastest road.';
}
function nearestBell(state, maxDist) {
  var best = null, bestD = maxDist || 170;
  for (var i = 0; i < 5; i++) {
    var lm = BW.LANDMARKS[i];
    var d = dist(state.player.x, state.player.y, lm.x, lm.y);
    if (d < bestD) { bestD = d; best = { index: i, landmark: lm, distance: d }; }
  }
  return best;
}
function ringBell(state, bellIndex) {
  var lm = BW.LANDMARKS[bellIndex];
  var zone = lm.zone;
  var before = BW.SEASONS[state.zoneSeasons[zone]];
  state.zoneSeasons[zone] = nextSeasonIndex(state.zoneSeasons[zone]);
  var after = BW.SEASONS[state.zoneSeasons[zone]];
  state.bellsRung++;
  state.terrainDirty = true;
  state.player.ringPose = 1.1;
  state.rings.push({ x: lm.x, y: lm.y - 120, r: 30, maxR: 900, hue: after.mote });
  state.rings.push({ x: lm.x, y: lm.y - 120, r: 8, maxR: 620, hue: '#ffffff' });
  spawnSeasonBurst(state, lm.x, lm.y - 130, after);
  recordDeed(state, 'bell',
    'turned ' + BW.ZONES[zone].name + ' from ' + before.name + ' to ' + after.name, zone);
  showToast(state,
    BW.ZONES[zone].name + ' turned to ' + after.name.toUpperCase(),
    seasonRoadNote(after.id), 5.5);
  playBell(state, zone);
  refreshRoute(state);
  return after;
}
// Villagers notice. A deed in their valley becomes their greeting; a
// season you turned becomes the weather they talk about.
function villagerLine(state, villager) {
  var zone = zoneAt(villager.x, villager.y);
  var local = deedsInZone(state, zone);
  var season = BW.SEASONS[state.zoneSeasons[zone]];
  if (!villager.met) return villager.def.hello;
  if (local.length) {
    var last = local[local.length - 1];
    return 'I heard: you ' + last.text + '. The whole valley felt it.';
  }
  if (state.tasksDone > 0) {
    return state.tasksDone + (state.tasksDone === 1 ? ' delivery' : ' deliveries') +
      ' done, courier. ' + BW.ZONES[zone].name + ' keeps count, even in ' + season.name + '.';
  }
  return 'Still ' + season.name + ' here. Ring our bell and watch the roads change.';
}
function updateVillagers(state, dt) {
  state.villagers.forEach(function (v, i) {
    v.t += dt;
    var wanderR = 90;
    var tx = v.homeX + Math.sin(v.t * 0.21 + i * 2.1) * wanderR;
    var ty = v.homeY + Math.cos(v.t * 0.17 + i * 1.4) * wanderR * 0.7;
    var dx = tx - v.x, dy = ty - v.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d > 6) {
      v.heading = angleLerp(v.heading, Math.atan2(dy, dx), dt * 2.4);
      v.x += Math.cos(v.heading) * Math.min(d, 34 * dt);
      v.y += Math.sin(v.heading) * Math.min(d, 34 * dt);
      v.moving = true;
    } else v.moving = false;
    var pd = dist(state.player.x, state.player.y, v.x, v.y);
    if (pd < 240 && state.time > v.bubbleUntil - 3.4) {
      if (state.time >= v.bubbleUntil) {
        v.line = villagerLine(state, v);
        v.bubbleUntil = state.time + 4.2;
        v.met = true;
      }
    }
  });
}
function updateAnimals(state, dt) {
  state.animals.forEach(function (a) {
    a.t += dt;
    if (Math.sin(a.t * 0.35) > 0.86) a.heading += dt * 0.9;
    var nx = a.x + Math.cos(a.heading) * a.speed * dt;
    var ny = a.y + Math.sin(a.heading) * a.speed * dt;
    var surf = surfaceAt(nx, ny, state);
    if (surf === 'water' || surf === 'mountain' ||
        nx < 80 || ny < 80 || nx > BW.WORLD_W - 80 || ny > BW.WORLD_H - 80) {
      a.heading += Math.PI * 0.75;
    } else { a.x = nx; a.y = ny; }
    var pd = dist(state.player.x, state.player.y, a.x, a.y);
    if (pd < 150) { // startle: the world notices you back
      a.heading = Math.atan2(a.y - state.player.y, a.x - state.player.x);
      a.x += Math.cos(a.heading) * 150 * dt;
      a.y += Math.sin(a.heading) * 150 * dt;
    }
  });
  state.birds.forEach(function (b) {
    b.t += dt; b.flap += dt * 9;
    b.heading += Math.sin(b.t * 0.4) * dt * 0.35;
    b.x += Math.cos(b.heading) * 95 * dt;
    b.y += Math.sin(b.heading) * 95 * dt;
    if (b.x < -80) b.x = BW.WORLD_W + 80;
    if (b.x > BW.WORLD_W + 80) b.x = -80;
    if (b.y < -80) b.y = BW.WORLD_H + 80;
    if (b.y > BW.WORLD_H + 80) b.y = -80;
  });
  state.clouds.forEach(function (c) {
    c.x += c.v * dt;
    if (c.x - 420 * c.s > BW.WORLD_W) c.x = -420 * c.s;
  });
}
