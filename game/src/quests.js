// Twelve deliveries chained across the five valleys. Pickup and delivery
// happen by arriving — the challenge is the road, and the road is the
// season you chose to leave each valley in.
function taskObjectiveText(state) {
  var task = currentTask(state);
  if (!task) return 'All twelve deliveries done. The isles remember you.';
  if (!state.player.carrying) {
    return 'Collect ' + task.parcel + ' at ' + BW.LANDMARKS[task.from].name;
  }
  return 'Carry ' + task.parcel + ' to ' + BW.LANDMARKS[task.to].name;
}
function updateQuests(state) {
  var task = currentTask(state);
  if (!task) return;
  var p = state.player;
  if (!p.carrying) {
    var from = BW.LANDMARKS[task.from];
    if (dist(p.x, p.y, from.x, from.y) < 150) {
      p.carrying = true;
      showToast(state, 'Parcel collected',
        task.parcel.charAt(0).toUpperCase() + task.parcel.slice(1) +
        ' — now to ' + BW.LANDMARKS[task.to].name + '. ' + task.hint, 5);
      spawnSparkle(state, p.x, p.y - 40, '#ffd166');
      playChime(state, 660);
      refreshRoute(state);
    }
  } else {
    var to = BW.LANDMARKS[task.to];
    if (dist(p.x, p.y, to.x, to.y) < 165) {
      p.carrying = false;
      state.tasksDone++;
      state.taskIndex++;
      var zone = zoneAt(to.x, to.y);
      recordDeed(state, 'delivery',
        'carried ' + task.parcel + ' into ' + BW.ZONES[zone].name, zone);
      spawnSparkle(state, to.x, to.y - 90, '#ffd166');
      spawnSparkle(state, p.x, p.y - 50, '#ffffff');
      playChime(state, 880);
      if (state.taskIndex >= BW.TASKS.length) {
        state.finished = true;
        showToast(state, 'THE ISLES REMEMBER YOU',
          'Twelve deliveries, ' + state.bellsRung + ' bells rung, ' +
          state.deeds.length + ' deeds the valleys will quote back. ' +
          'Keep wandering — ring a bell and change a road.', 9);
      } else {
        var next = currentTask(state);
        showToast(state, 'Delivered — ' + state.tasksDone + ' of 12',
          'Next: collect ' + next.parcel + ' at ' + BW.LANDMARKS[next.from].name + '.', 5);
      }
      refreshRoute(state);
    }
  }
}
// Distance along the gold route, not as the crow flies: the number the
// HUD promises is the road you will actually travel.
function routeDistanceLeft(state) {
  if (!state.route || !state.route.pts.length) return 0;
  var pts = state.route.pts;
  var p = state.player;
  var bestI = 0, bestD = Infinity;
  for (var i = 0; i < pts.length; i++) {
    var d = dist2(p.x, p.y, pts[i][0], pts[i][1]);
    if (d < bestD) { bestD = d; bestI = i; }
  }
  var total = Math.sqrt(bestD);
  for (i = bestI; i < pts.length - 1; i++) {
    total += dist(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }
  return total;
}
function contextPrompt(state) {
  var p = state.player;
  var bell = nearestBell(state, 185);
  if (bell && !p.mounted) {
    var zone = bell.landmark.zone;
    var now = BW.SEASONS[state.zoneSeasons[zone]].name;
    var next = BW.SEASONS[nextSeasonIndex(state.zoneSeasons[zone])].name;
    return 'E — Ring the ' + bell.landmark.name + ': ' +
      BW.ZONES[zone].name + ' turns ' + now + ' → ' + next;
  }
  var vd = dist(p.x, p.y, state.vehicle.x, state.vehicle.y);
  if (p.mounted) return 'E — Step off the trike      Q — Whistle it to you';
  if (vd < 130) return 'E — Ride the three-form trike (cart · sail · sled)';
  if (vd > 700) return 'Q — Whistle: your trike comes to you';
  return '';
}
function interact(state) {
  var p = state.player;
  var bell = nearestBell(state, 185);
  if (bell && !p.mounted) { ringBell(state, bell.index); return; }
  var vd = dist(p.x, p.y, state.vehicle.x, state.vehicle.y);
  if (p.mounted) {
    p.mounted = false;
    p.x = state.vehicle.x + Math.cos(state.vehicle.heading + Math.PI / 2) * 56;
    p.y = state.vehicle.y + Math.sin(state.vehicle.heading + Math.PI / 2) * 56;
    showToast(state, 'On foot', 'The trike waits where you left it. Q whistles it back.', 3);
  } else if (vd < 140) {
    p.mounted = true;
    showToast(state, 'Riding the trike',
      'Cart on land, sail on open water, sled on ice — it changes with the season under it.', 4);
    playChime(state, 520);
  }
}
function whistleVehicle(state) {
  var p = state.player, v = state.vehicle;
  if (p.mounted) return;
  v.x = p.x + Math.cos(p.heading + 2.4) * 84;
  v.y = p.y + Math.sin(p.heading + 2.4) * 84;
  v.vx = 0; v.vy = 0;
  spawnSparkle(state, v.x, v.y - 30, '#ffd166');
  playChime(state, 1180);
  showToast(state, 'The trike hears the whistle', 'It always finds you. Bells taught it how.', 3);
}
