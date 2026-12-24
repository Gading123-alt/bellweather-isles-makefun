// Staged moments for the game's own screenshots — real renders of the
// real game, posed mid-action: the bell just rung, the sail just
// unfolded, the sled mid-crossing, and the chart of five seasons.
function stageShot(state, name) {
  state.shot = name;
  state.dayT = 0.3;
  state.time = 12;
  if (name === 'cover') {
    // Verdant Vale the second after its bell turned spring to summer:
    // burst in the air, parcel on the courier's back, trike waiting,
    // gold route running to the harbour, Tam remembering it already.
    state.zoneSeasons = [1, 1, 3, 2, 1];
    state.bellsRung = 1;
    state.taskIndex = 1;
    state.tasksDone = 1;
    state.player.x = 1112; state.player.y = 2392;
    state.player.heading = -1.2;
    state.player.carrying = true;
    state.player.ringPose = 1.0;
    state.vehicle.x = 1342; state.vehicle.y = 2418;
    state.vehicle.heading = -0.15; state.vehicle.form = 'cart';
    state.camera.x = 1172; state.camera.y = 2248; state.camera.zoom = 0.82;
    recordDeed(state, 'bell', 'turned Verdant Vale from Spring to Summer', 0);
    recordDeed(state, 'delivery', 'carried a parcel of spring seeds into Verdant Vale', 0);
    var tam = state.villagers[1];
    tam.x = 1006; tam.y = 2432; tam.met = true;
    tam.line = 'You turned Verdant to Summer!';
    tam.bubbleUntil = state.time + 30;
    var mira = state.villagers[0];
    mira.x = 1564; mira.y = 2504; mira.met = true;
    mira.line = ''; mira.bubbleUntil = 0;
    state.rings.push({ x: 1150, y: 2100, r: 330, maxR: 980, hue: '#ffd166' });
    state.rings.push({ x: 1150, y: 2100, r: 190, maxR: 760, hue: '#ffffff' });
    spawnSeasonBurst(state, 1150, 2092, BW.SEASONS[1]);
    showToast(state, 'Verdant Vale turned to SUMMER',
      'Warm open water. Your trike unfolds its sail and the lake becomes the fastest road.', 30);
    refreshRoute(state);
  } else if (name === 'map') {
    state.zoneSeasons = [1, 1, 3, 2, 0];
    state.bellsRung = 3;
    state.taskIndex = 2;
    state.tasksDone = 2;
    state.player.x = 3380; state.player.y = 2920;
    state.player.carrying = true;
    state.vehicle.x = 3300; state.vehicle.y = 2840;
    state.mapOpen = true;
    recordDeed(state, 'bell', 'turned Verdant Vale from Spring to Summer', 0);
    refreshRoute(state);
  } else if (name === 'sail') {
    // Mid-lake under full sail, flour aboard, harbour ahead: the melted
    // valley is the fastest road in the isles.
    state.zoneSeasons = [1, 1, 3, 2, 1];
    state.bellsRung = 1;
    state.taskIndex = 1;
    state.tasksDone = 1;
    state.player.mounted = true;
    state.player.carrying = true;
    state.player.x = 2960; state.player.y = 2560;
    state.player.heading = 0.62;
    state.player.speedNow = 540;
    state.vehicle.x = 2960; state.vehicle.y = 2560;
    state.vehicle.heading = 0.62; state.vehicle.form = 'sail';
    state.camera.x = 3075; state.camera.y = 2625; state.camera.zoom = 0.94;
    for (var i = 0; i < 17; i++) {
      state.vehicle.wake.push({
        x: 2960 - Math.cos(0.62) * i * 27, y: 2560 - Math.sin(0.62) * i * 27,
        life: 0.92 - i * 0.045, form: 'sail'
      });
    }
    recordDeed(state, 'bell', 'turned Verdant Vale from Spring to Summer', 0);
    showToast(state, 'The trike unfolds its sail',
      'Brinehollow is melted: open water is the fastest road to the harbour.', 30);
    refreshRoute(state);
  } else if (name === 'winter') {
    // Crossing Frostmere's frozen lake on runners, plums aboard, the
    // bell tower ahead: winter is not an obstacle, it is a highway.
    state.zoneSeasons = [0, 1, 3, 2, 1];
    state.bellsRung = 2;
    state.taskIndex = 5;
    state.tasksDone = 5;
    state.player.mounted = true;
    state.player.carrying = true;
    state.player.x = 4330; state.player.y = 1290;
    state.player.heading = Math.PI + 0.42;
    state.player.speedNow = 610;
    state.vehicle.x = 4330; state.vehicle.y = 1290;
    state.vehicle.heading = Math.PI + 0.42; state.vehicle.form = 'sled';
    state.camera.x = 4105; state.camera.y = 1185; state.camera.zoom = 0.8;
    for (var j = 0; j < 17; j++) {
      state.vehicle.wake.push({
        x: 4330 - Math.cos(Math.PI + 0.42) * j * 27,
        y: 1290 - Math.sin(Math.PI + 0.42) * j * 27,
        life: 0.92 - j * 0.045, form: 'sled'
      });
    }
    recordDeed(state, 'delivery', 'carried a crate of summer plums into Frostmere', 2);
    showToast(state, 'The trike drops its runners',
      'Frostmere lake is frozen solid — the ice itself is the sled-road to the bell.', 30);
    refreshRoute(state);
  }
  state.terrainDirty = true;
  // Let weather, bursts and villagers settle into the posed moment.
  for (var step = 0; step < 46; step++) {
    updateWeather(state, 1 / 30);
    updateVillagers(state, 1 / 30);
    state.time += 1 / 30;
  }
}
