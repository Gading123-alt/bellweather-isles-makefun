// Bellweather Isles — an open world of five valleys, each keeping its
// own season until you ring its bell. Boot, the frame loop, and the
// painter's-order render that stacks terrain, route, cast and weather.
var canvas = document.getElementById('game');
var ctx = canvas.getContext('2d');
var state = newGameState();
var input = makeInput(canvas, state);

function fitCanvasToWindow() {
  var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(800 * scale) + 'px';
}
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

var params = new URLSearchParams(window.location.search);
if (params.get('shot')) {
  stageShot(state, params.get('shot'));
} else {
  showToast(state, 'Ring the Verdant Bell',
    'WASD to walk, E to ring: the whole valley turns from Spring to Summer, ' +
    'and its rivers become sailing water. Then collect Mira\u2019s seed parcel.',
    8);
  if (params.get('auto')) {
    state.autopilot = true;
    state.autoStage = 'bell';
  }
}

function update(dt) {
  state.time += dt;
  state.dayT = (state.dayT + dt / 480) % 1;
  var move;
  if (state.mapOpen) move = { x: 0, y: 0, sprint: false };
  else if (state.autopilot) move = autopilotInput(state, dt);
  else if (input.x !== 0 || input.y !== 0) move = input;
  else move = applyWalkTo(state, input);
  updateVehicle(state, move, dt);
  updatePlayer(state, move, dt);
  updateQuests(state);
  updateVillagers(state, dt);
  updateAnimals(state, dt);
  updateWeather(state, dt);
  updateCamera(state, dt);
  updateWind(state);
  if (state.autopilot && Math.floor(state.time * 2) !== update._reported) {
    update._reported = Math.floor(state.time * 2);
    reportAutopilot(state);
  }
}

function render() {
  var cam = state.camera;
  var view = {
    x: cam.x - 640 / cam.zoom, y: cam.y - 400 / cam.zoom,
    w: 1280 / cam.zoom, h: 800 / cam.zoom
  };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  var skySeason = BW.SEASONS[seasonAt(cam.x, cam.y, state)];
  ctx.fillStyle = skySeason.sky;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.translate(640, 400);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, state, view);
  drawCloudShadows(ctx, state, view);
  drawGoldRoute(ctx, state);
  drawPin(ctx, state);
  // Painter's order: everything standing in the world, sorted by the
  // ground it stands on, so towers loom and couriers pass behind trees.
  var drawables = [];
  function add(y, fn) { drawables.push({ y: y, fn: fn }); }
  state.props.flowers.forEach(function (f) {
    if (inView(f.x, f.y, view, 70)) add(f.y - 400, function () { drawFlowerPatch(ctx, state, f); });
  });
  state.props.reeds.forEach(function (r) {
    if (inView(r.x, r.y, view, 70)) add(r.y - 300, function () { drawReeds(ctx, state, r); });
  });
  BW.MOUNTAINS.forEach(function (m) {
    if (inView(m.x, m.y, view, m.r + 220)) add(m.y + m.r * 0.3, function () { drawMountain(ctx, state, m); });
  });
  state.props.trees.forEach(function (t) {
    if (inView(t.x, t.y, view, 130)) add(t.y, function () { drawTree(ctx, state, t); });
  });
  state.props.houses.forEach(function (h) {
    if (inView(h.x, h.y, view, 150)) add(h.y, function () { drawHouse(ctx, state, h); });
  });
  state.props.rocks.forEach(function (r) {
    if (inView(r.x, r.y, view, 80)) add(r.y, function () { drawRock(ctx, r); });
  });
  state.props.lamps.forEach(function (l) {
    if (inView(l.x, l.y, view, 80)) add(l.y, function () { drawLamp(ctx, state, l); });
  });
  BW.LANDMARKS.forEach(function (lm) {
    if (inView(lm.x, lm.y, view, 460)) add(lm.y + 6, function () { drawLandmark(ctx, state, lm); });
  });
  state.animals.forEach(function (a) {
    if (inView(a.x, a.y, view, 110)) add(a.y, function () { drawAnimal(ctx, state, a); });
  });
  state.villagers.forEach(function (v) {
    if (inView(v.x, v.y, view, 180)) add(v.y, function () { drawVillager(ctx, state, v); });
  });
  add(state.vehicle.y + 18, function () { drawVehicle(ctx, state); });
  if (!state.player.mounted) {
    add(state.player.y + 14, function () {
      drawCourier(ctx, state, state.player.x, state.player.y,
        state.player.heading, state.player.walkPhase,
        { carrying: state.player.carrying, speed: state.player.speedNow,
          surface: state.player.surface, ringPose: state.player.ringPose });
    });
  }
  drawables.sort(function (a, b) { return a.y - b.y; });
  drawables.forEach(function (d) { d.fn(); });
  drawParticles(ctx, state);
  drawBirds(ctx, state, view);
  ctx.restore();
  drawVignetteAndDaylight(ctx, state);
  if (state.mapOpen) {
    drawFullMap(ctx, state);
  } else {
    drawQuestCard(ctx, state);
    drawCompass(ctx, state);
    drawMinimap(ctx, state);
    drawSeasonWheel(ctx, state);
    drawControlsHint(ctx, state);
    drawPromptAndToast(ctx, state);
  }
}

var lastStamp = performance.now();
function frame(stamp) {
  var dt = clamp((stamp - lastStamp) / 1000, 0, 0.05);
  lastStamp = stamp;
  if (!state.shot) update(dt);
  // Screenshot poses are frozen mid-action: the exact moment staged in
  // shots.js is the moment rendered, however long the shutter waits.
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
