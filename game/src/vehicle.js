// One vehicle, three forms. The trike reads the surface the season made
// and becomes the thing that crosses it: wheels on land, a sail on open
// water, runners on ice. Autumn leaf-bridges carry its wheels dry.
function vehicleFormForSurface(surface) {
  if (surface === 'water') return 'sail';
  if (surface === 'ice') return 'sled';
  return 'cart';
}
function vehicleTopSpeed(form, surface) {
  if (form === 'sail') return 585;
  if (form === 'sled') return 655;
  if (surface === 'leafwater') return 330;
  return 465;
}
function formAnnouncement(form) {
  if (form === 'sail') return ['The trike unfolds its sail', 'Open water is the fastest road in a melted valley.'];
  if (form === 'sled') return ['The trike drops its runners', 'Frozen rivers are sled-roads. Steer early; ice keeps promises.'];
  return ['The trike folds back to wheels', 'Cart form: steady on roads, leaf-bridges and meadow alike.'];
}
function updateVehicle(state, input, dt) {
  var v = state.vehicle, p = state.player;
  var surface = surfaceAt(v.x, v.y, state);
  var wanted = vehicleFormForSurface(surface);
  if (wanted !== v.form) {
    v.form = wanted;
    v.formFlash = 1;
    spawnPuff(state, v.x, v.y - 24, '#ffffff');
    if (p.mounted) {
      var note = formAnnouncement(wanted);
      showToast(state, note[0], note[1], 3.6);
      playChime(state, wanted === 'sail' ? 740 : 440);
    }
  }
  v.formFlash = Math.max(0, v.formFlash - dt * 1.6);
  if (!p.mounted) {
    v.vx *= Math.pow(0.02, dt); v.vy *= Math.pow(0.02, dt);
    v.x += v.vx * dt; v.y += v.vy * dt;
    return;
  }
  var accel = v.form === 'sail' ? 330 : 520;
  var top = vehicleTopSpeed(v.form, surface);
  if (input.sprint) top *= 1.22;
  var ix = input.x, iy = input.y;
  if (ix !== 0 || iy !== 0) {
    var wantHeading = Math.atan2(iy, ix);
    var turnRate = v.form === 'sled' ? 2.1 : 3.4;
    v.heading = angleLerp(v.heading, wantHeading, clamp(dt * turnRate, 0, 1));
    v.vx += Math.cos(v.heading) * accel * dt;
    v.vy += Math.sin(v.heading) * accel * dt;
  }
  var grip = surface === 'ice' ? 0.55 : (surface === 'water' ? 0.8 : 1.9);
  var damp = Math.pow(0.5, dt * grip);
  v.vx *= damp; v.vy *= damp;
  var speed = Math.sqrt(v.vx * v.vx + v.vy * v.vy);
  if (speed > top) { v.vx *= top / speed; v.vy *= top / speed; speed = top; }
  var nx = clamp(v.x + v.vx * dt, 50, BW.WORLD_W - 50);
  var ny = clamp(v.y + v.vy * dt, 50, BW.WORLD_H - 50);
  if (surfaceAt(nx, ny, state) === 'mountain') {
    v.vx *= 0.3; v.vy *= 0.3;
  } else { v.x = nx; v.y = ny; }
  p.x = v.x; p.y = v.y;
  p.heading = v.heading;
  p.speedNow = speed;
  p.surface = surface;
  if (speed > 90) {
    v.wake.push({ x: v.x - Math.cos(v.heading) * 44, y: v.y - Math.sin(v.heading) * 20,
                  life: 0.9, form: v.form });
    if (v.wake.length > 90) v.wake.shift();
    if (v.form === 'sled' && Math.random() < 0.5) {
      spawnSpray(state, v.x, v.y + 8, '#ffffff');
    }
    if (v.form === 'cart' && surface === 'leafwater') {
      spawnSpray(state, v.x, v.y + 10, '#e8a13a');
    }
  }
  v.wake.forEach(function (w) { w.life -= dt; });
  v.wake = v.wake.filter(function (w) { return w.life > 0; });
}
