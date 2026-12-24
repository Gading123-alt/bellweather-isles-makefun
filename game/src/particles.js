// Weather and celebration share one particle pool: blossom in spring,
// gold motes in summer, falling leaves in autumn, snow in winter — and
// a whole valley's worth of it bursting from a bell when its season turns.
function spawnParticle(state, p) {
  if (state.particles.length > 1400) state.particles.splice(0, 60);
  state.particles.push(p);
}
function spawnSeasonBurst(state, x, y, season) {
  for (var i = 0; i < 260; i++) {
    var ang = Math.random() * Math.PI * 2;
    var speed = 60 + Math.random() * 430;
    spawnParticle(state, {
      x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 130,
      life: 1.4 + Math.random() * 1.8, maxLife: 3.2,
      size: 3 + Math.random() * 7,
      color: [season.mote, season.soft, season.treeAlt, '#ffd166', '#ffffff'][i % 5],
      shape: season.id === 'autumn' ? 'leaf' : (season.id === 'winter' ? 'flake' : 'petal'),
      spin: Math.random() * 6.28, gravity: 130
    });
  }
}
function spawnSparkle(state, x, y, color) {
  for (var i = 0; i < 42; i++) {
    var ang = Math.random() * Math.PI * 2, speed = 30 + Math.random() * 190;
    spawnParticle(state, {
      x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 90,
      life: 0.7 + Math.random() * 0.8, maxLife: 1.5, size: 2 + Math.random() * 4,
      color: color, shape: 'spark', spin: Math.random() * 6.28, gravity: 60
    });
  }
}
function spawnPuff(state, x, y, color) {
  for (var i = 0; i < 12; i++) {
    spawnParticle(state, {
      x: x + (Math.random() - 0.5) * 36, y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 46, vy: -22 - Math.random() * 36,
      life: 0.55 + Math.random() * 0.5, maxLife: 1.05, size: 7 + Math.random() * 12,
      color: color, shape: 'puff', spin: 0, gravity: -18
    });
  }
}
function spawnSpray(state, x, y, color) {
  for (var i = 0; i < 7; i++) {
    spawnParticle(state, {
      x: x + (Math.random() - 0.5) * 30, y: y,
      vx: (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 110,
      life: 0.4 + Math.random() * 0.4, maxLife: 0.8, size: 2 + Math.random() * 4,
      color: color, shape: 'drop', spin: 0, gravity: 420
    });
  }
}
// Ambient weather follows the season of the valley the camera is in, so
// crossing a valley border is crossing into different air.
function updateWeather(state, dt) {
  var cam = state.camera;
  var season = BW.SEASONS[seasonAt(cam.x, cam.y, state)];
  var rate = season.id === 'winter' ? 90 : 42;
  if (Math.random() < rate * dt) {
    var halfW = 700 / cam.zoom, halfH = 460 / cam.zoom;
    spawnParticle(state, {
      x: cam.x + (Math.random() - 0.5) * halfW * 2,
      y: cam.y - halfH + Math.random() * 60,
      vx: season.id === 'winter' ? -36 + Math.random() * 30 : -58 + Math.random() * 44,
      vy: season.id === 'winter' ? 66 + Math.random() * 60 : 44 + Math.random() * 52,
      life: 6, maxLife: 6, size: season.id === 'winter' ? 2.4 + Math.random() * 3 : 3.4 + Math.random() * 4.4,
      color: season.mote,
      shape: season.id === 'autumn' ? 'leaf' : (season.id === 'winter' ? 'flake' : 'petal'),
      spin: Math.random() * 6.28, gravity: 0, ambient: true
    });
  }
  state.particles.forEach(function (p) {
    p.life -= dt;
    p.vy += (p.gravity || 0) * dt;
    if (p.ambient) p.vx += Math.sin(state.time * 1.7 + p.spin) * 26 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.spin += dt * 2.6;
  });
  state.particles = state.particles.filter(function (p) { return p.life > 0; });
  state.rings.forEach(function (r) { r.r += (r.maxR - r.r) * dt * 1.9; });
  state.rings = state.rings.filter(function (r) { return r.r < r.maxR - 12; });
}
function drawParticles(ctx, state) {
  state.rings.forEach(function (r) {
    var alpha = clamp(1 - r.r / r.maxR, 0, 1) * 0.75;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = r.hue;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 120, r.r, r.r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
  state.particles.forEach(function (p) {
    var alpha = clamp(p.life / Math.min(1, p.maxLife), 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha * (p.shape === 'puff' ? 0.4 : 0.95);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.fillStyle = p.color;
    if (p.shape === 'leaf' || p.shape === 'petal') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'spark') {
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 1.8); ctx.lineTo(p.size * 0.5, 0);
      ctx.lineTo(0, p.size * 1.8); ctx.lineTo(-p.size * 0.5, 0);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (p.shape === 'puff' ? 1.6 : 0.62), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}
