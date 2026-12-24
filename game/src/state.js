// One state object the whole game reads. Deeds are the memory of the
// world: every bell turned and parcel delivered is written here, and
// villagers quote it back to you.
function newGameState() {
  var state = {
    time: 0,
    dayT: 0.34,               // 0 dawn, 0.5 noon, 1 dusk
    zoneSeasons: BW.ZONES.map(function (z) { return z.season; }),
    player: {
      x: 980, y: 2460, vx: 0, vy: 0, heading: -0.6, speedNow: 0,
      walkPhase: 0, mounted: false, carrying: false, surface: 'land',
      ringPose: 0, splashT: 0
    },
    vehicle: {
      x: 1090, y: 2560, vx: 0, vy: 0, heading: -0.9, form: 'cart',
      formFlash: 0, wake: []
    },
    camera: { x: 1080, y: 2380, zoom: 1.0, peekX: 0, peekY: 0 },
    taskIndex: 0,
    tasksDone: 0,
    deeds: [],                // {kind, text, zone, at}
    bellsRung: 0,
    route: null,              // {chain, pts} gold route to current target
    routeTarget: -1,
    pin: null,                // mouse-set waypoint {x, y}
    toast: null,              // {title, body, until}
    prompt: '',
    mapOpen: false,
    autopilot: false,
    autoStage: 'bell',
    finished: false,
    particles: [],
    rings: [],                // expanding bell shockwaves
    clouds: [],
    birds: [],
    villagers: BW.VILLAGERS.map(function (v, i) {
      return { def: v, x: v.x, y: v.y, homeX: v.x, homeY: v.y,
               heading: i * 1.3, t: i * 2.7, met: false, bubbleUntil: 0, line: '' };
    }),
    animals: [],
    terrainDirty: true,
    shot: null,
    muted: false,
    started: false
  };
  var rng = makeRng(BW.SEED ^ 0xc10d);
  for (var i = 0; i < 34; i++) {
    state.clouds.push({ x: rngRange(rng, 0, BW.WORLD_W), y: rngRange(rng, 0, BW.WORLD_H),
                        s: rngRange(rng, 0.7, 1.9), v: rngRange(rng, 7, 16) });
  }
  for (i = 0; i < 22; i++) {
    state.birds.push({ x: rngRange(rng, 0, BW.WORLD_W), y: rngRange(rng, 0, BW.WORLD_H),
                       heading: rng() * Math.PI * 2, t: rng() * 20, flap: rng() * 6 });
  }
  state.props = generateProps(state);
  state.animals = generateAnimals(state);
  refreshRoute(state);
  return state;
}
function currentTask(state) {
  return state.taskIndex < BW.TASKS.length ? BW.TASKS[state.taskIndex] : null;
}
function taskTargetIndex(state) {
  var task = currentTask(state);
  if (!task) return -1;
  return state.player.carrying ? task.to : task.from;
}
function refreshRoute(state) {
  var target = taskTargetIndex(state);
  state.routeTarget = target;
  if (target < 0) { state.route = null; return; }
  var from = nearestLandmark(state.player.x, state.player.y);
  if (from === target) {
    // Already in the target's valley: the route is the last stretch
    // from your boots to its door, across ice or water if need be.
    var lm = BW.LANDMARKS[target];
    state.route = { chain: [target], pts: [[state.player.x, state.player.y], [lm.x, lm.y]] };
    return;
  }
  state.route = routeBetween(from, target);
}
function recordDeed(state, kind, text, zone) {
  state.deeds.push({ kind: kind, text: text, zone: zone, at: state.time });
}
function showToast(state, title, body, seconds) {
  state.toast = { title: title, body: body, until: state.time + (seconds || 4.5) };
}
function deedsInZone(state, zone) {
  return state.deeds.filter(function (d) { return d.zone === zone; });
}
