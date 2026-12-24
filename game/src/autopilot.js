// The autopilot courier proves the game cold-plays end to end with no
// human click: it rings the Verdant bell, collects the first parcel,
// rides the trike along the gold route, delivers, and keeps going.
// Press P to watch it work; ?auto=1 starts it for automated checks.
function toggleAutopilot(state) {
  state.autopilot = !state.autopilot;
  state.autoStage = state.bellsRung === 0 ? 'bell' : 'task';
  showToast(state, state.autopilot ? 'Autopilot courier on' : 'Autopilot off',
    state.autopilot
      ? 'Watch it ring bells, collect parcels and ride the gold route. P hands control back.'
      : 'The road is yours again.', 4);
}
function steerToward(state, tx, ty, sprintBeyond) {
  var p = state.player;
  var d = dist(p.x, p.y, tx, ty);
  var ang = Math.atan2(ty - p.y, tx - p.x);
  return { input: { x: Math.cos(ang), y: Math.sin(ang), sprint: d > (sprintBeyond || 500) },
           distance: d };
}
function autopilotInput(state, dt) {
  var p = state.player;
  // Stage one: walk to the Verdant bell and ring it, turning spring to
  // summer in front of the whole valley.
  if (state.autoStage === 'bell') {
    var bell = BW.LANDMARKS[0];
    var bd = dist(p.x, p.y, bell.x, bell.y);
    if (bd < 150) {
      ringBell(state, 0);
      state.autoStage = 'mount';
      return { x: 0, y: 0, sprint: false };
    }
    return steerToward(state, bell.x, bell.y + 120).input;
  }
  // Stage two: get on the trike for the long roads.
  if (state.autoStage === 'mount') {
    var vd = dist(p.x, p.y, state.vehicle.x, state.vehicle.y);
    if (vd < 120) {
      if (!p.mounted) interact(state);
      state.autoStage = 'task';
      return { x: 0, y: 0, sprint: false };
    }
    return steerToward(state, state.vehicle.x, state.vehicle.y).input;
  }
  // Stage three: follow the gold route waypoint by waypoint to the
  // current task target, dismounting for the last steps to the door.
  var targetIdx = taskTargetIndex(state);
  if (targetIdx < 0) {
    state.autopilot = false;
    return { x: 0, y: 0, sprint: false };
  }
  var target = BW.LANDMARKS[targetIdx];
  var targetDist = dist(p.x, p.y, target.x, target.y);
  if (p.mounted && targetDist < 210) {
    interact(state); // step off
    return steerToward(state, target.x, target.y).input;
  }
  if (!p.mounted && targetDist > 900 &&
      dist(p.x, p.y, state.vehicle.x, state.vehicle.y) < 150) {
    interact(state); // ride again for the long haul
  }
  var pts = state.route ? state.route.pts : [[target.x, target.y]];
  var bestI = 0, bestD = Infinity;
  for (var i = 0; i < pts.length; i++) {
    var d = dist2(p.x, p.y, pts[i][0], pts[i][1]);
    if (d < bestD) { bestD = d; bestI = i; }
  }
  var look = pts[Math.min(bestI + 3, pts.length - 1)];
  if (targetDist < 340) look = [target.x, target.y];
  return steerToward(state, look[0], look[1], 420).input;
}
function reportAutopilot(state) {
  var el = document.getElementById('result');
  if (!el) return;
  el.textContent = 'AUTOPILOT bells=' + state.bellsRung +
    ' tasksDone=' + state.tasksDone +
    ' taskIndex=' + state.taskIndex +
    ' carrying=' + state.player.carrying +
    ' deeds=' + state.deeds.length +
    ' form=' + state.vehicle.form +
    ' zoneSeasons=' + state.zoneSeasons.join(',');
  document.title = el.textContent;
}
