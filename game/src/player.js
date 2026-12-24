// On foot the world is slower and closer: blossom lanes, splashing
// streams, sliding ice. Sprinting is free; the parcel never slows you.
function footTopSpeed(surface, sprint) {
  var base = 252;
  if (surface === 'water') base = 118;       // swimming, parcel held high
  else if (surface === 'leafwater') base = 205;
  else if (surface === 'ice') base = 292;    // joyful, slippery
  else if (surface === 'mountain') base = 150;
  return sprint ? base * 1.45 : base;
}
function updatePlayer(state, input, dt) {
  var p = state.player;
  p.ringPose = Math.max(0, p.ringPose - dt);
  if (p.mounted) { p.walkPhase += dt * 2; return; }
  var surface = surfaceAt(p.x, p.y, state);
  p.surface = surface;
  var ix = input.x, iy = input.y;
  var moving = ix !== 0 || iy !== 0;
  if (moving) {
    var want = Math.atan2(iy, ix);
    p.heading = angleLerp(p.heading, want, clamp(dt * 11, 0, 1));
    var top = footTopSpeed(surface, input.sprint);
    var accel = surface === 'ice' ? 620 : 1500;
    p.vx += Math.cos(want) * accel * dt;
    p.vy += Math.sin(want) * accel * dt;
    var speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    if (speed > top) { p.vx *= top / speed; p.vy *= top / speed; }
  }
  var grip = surface === 'ice' ? 0.7 : 7.5;
  var damp = Math.pow(0.5, dt * grip);
  if (!moving) { p.vx *= damp; p.vy *= damp; }
  var nx = clamp(p.x + p.vx * dt, 40, BW.WORLD_W - 40);
  var ny = clamp(p.y + p.vy * dt, 40, BW.WORLD_H - 40);
  // Bell towers and landmark hearts are solid; slide around them.
  for (var i = 0; i < BW.LANDMARKS.length; i++) {
    var lm = BW.LANDMARKS[i];
    var d = dist(nx, ny, lm.x, lm.y);
    var solid = lm.kind === 'bell' ? 54 : 44;
    if (d < solid && d > 0.01) {
      nx = lm.x + (nx - lm.x) / d * solid;
      ny = lm.y + (ny - lm.y) / d * solid;
    }
  }
  p.x = nx; p.y = ny;
  p.speedNow = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
  p.walkPhase += dt * (2 + p.speedNow / 26);
  p.splashT -= dt;
  if (p.speedNow > 60 && p.splashT <= 0) {
    p.splashT = 0.22;
    if (surface === 'water') spawnSpray(state, p.x, p.y + 12, '#bfe8ff');
    else if (surface === 'ice') spawnSpray(state, p.x, p.y + 14, '#ffffff');
    else if (surface === 'leafwater') spawnSpray(state, p.x, p.y + 12, '#e8a13a');
    else if (input.sprint) spawnPuff(state, p.x, p.y + 16, 'rgba(255,255,255,0.5)');
  }
}
function updateCamera(state, dt) {
  var cam = state.camera, p = state.player;
  var lookAhead = p.mounted ? 150 : 70;
  var tx = p.x + Math.cos(p.heading) * lookAhead * clamp(p.speedNow / 400, 0, 1) + cam.peekX;
  var ty = p.y + Math.sin(p.heading) * lookAhead * clamp(p.speedNow / 400, 0, 1) + cam.peekY - 30;
  var k = clamp(dt * 3.2, 0, 1);
  cam.x = lerp(cam.x, tx, k);
  cam.y = lerp(cam.y, ty, k);
  var halfW = 640 / cam.zoom, halfH = 400 / cam.zoom;
  cam.x = clamp(cam.x, halfW - 160, BW.WORLD_W - halfW + 160);
  cam.y = clamp(cam.y, halfH - 160, BW.WORLD_H - halfH + 160);
}
