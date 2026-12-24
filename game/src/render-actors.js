// The living cast: you the courier (teal cloak, red scarf, parcel held
// high in deep water), nine villagers who remember you, animals that
// startle, birds over the valleys, and the three-form trike.
function drawCourier(ctx, state, x, y, heading, walkPhase, opts) {
  opts = opts || {};
  var bob = Math.abs(Math.sin(walkPhase)) * (opts.mounted ? 2 : 5);
  var swim = opts.surface === 'water' && !opts.mounted;
  shadowEllipse(ctx, x + 8, y + 16, 30, 10, 0.26);
  ctx.save();
  ctx.translate(x, y - bob);
  var flip = Math.cos(heading) < -0.25 ? -1 : 1;
  ctx.scale(flip, 1);
  var stride = Math.sin(walkPhase) * (opts.mounted ? 0.15 : 1);
  if (!swim && !opts.mounted) {
    // Boots mid-stride.
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -18); ctx.lineTo(-4 + stride * 17, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, -18); ctx.lineTo(7 - stride * 17, 12); ctx.stroke();
  }
  if (swim) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 10, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Teal cloak with gold trim, bellowing behind the run.
  var billow = clamp((opts.speed || 0) / 320, 0, 1) * 22 + Math.sin(walkPhase * 0.7) * 4;
  ctx.fillStyle = '#147d74';
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.quadraticCurveTo(-34 - billow, -34, -26 - billow, 8);
  ctx.quadraticCurveTo(-8, -2, 2, 6);
  ctx.lineTo(20, 4);
  ctx.quadraticCurveTo(26, -34, 14, -62);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-26 - billow, 8);
  ctx.quadraticCurveTo(-8, -2, 2, 6);
  ctx.lineTo(20, 4);
  ctx.stroke();
  ctx.fillStyle = '#0f655e';
  ctx.beginPath();
  ctx.moveTo(2, -62); ctx.lineTo(20, 4); ctx.lineTo(8, 6); ctx.lineTo(-2, -58);
  ctx.closePath(); ctx.fill();
  // Satchel and the parcel, held high when swimming.
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(-24, -34, 19, 22);
  ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 2.4;
  ctx.strokeRect(-24, -34, 19, 22);
  var armSwing = opts.ringPose > 0 ? -2.5 : stride * 0.8;
  ctx.strokeStyle = '#147d74'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -54);
  ctx.lineTo(10 + Math.sin(armSwing) * 24, -54 + Math.cos(armSwing) * 27);
  ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(10 + Math.sin(armSwing) * 25, -52 + Math.cos(armSwing) * 28, 6.5, 0, Math.PI * 2);
  ctx.fill();
  if (opts.carrying) {
    var px = swim ? 16 : 22, py = swim ? -104 : -44;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(-0.08);
    ctx.fillStyle = '#c98a3d';
    ctx.fillRect(-17, -14, 34, 28);
    ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 2.6;
    ctx.strokeRect(-17, -14, 34, 28);
    ctx.beginPath();
    ctx.moveTo(-17, 0); ctx.lineTo(17, 0);
    ctx.moveTo(0, -14); ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.fillStyle = '#a63d40';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Head, wide-brim hat with a tiny bell, red scarf streaming.
  var scarfWave = Math.sin(walkPhase * 1.3) * 6;
  ctx.fillStyle = '#c63b3b';
  ctx.beginPath();
  ctx.moveTo(-2, -66);
  ctx.quadraticCurveTo(-34 - billow, -72 + scarfWave, -52 - billow, -58 + scarfWave);
  ctx.quadraticCurveTo(-32 - billow * 0.6, -52, -4, -54);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(4, -76, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5b3a24';
  ctx.beginPath(); ctx.arc(-4, -72, 12, Math.PI * 0.6, Math.PI * 1.65); ctx.fill();
  ctx.fillStyle = '#243447';
  ctx.beginPath(); ctx.arc(13, -77, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b4713e'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(12, -69, 5, 0.25, 1.7); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(3, -90, 27, 8, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8860b';
  ctx.beginPath();
  ctx.moveTo(-13, -90);
  ctx.quadraticCurveTo(-8, -112, 4, -113);
  ctx.quadraticCurveTo(17, -112, 19, -90);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c63b3b';
  ctx.fillRect(-13, -96, 32, 7);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(24, -84 + Math.sin(walkPhase * 2) * 2.4, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawVillager(ctx, state, v) {
  var bob = v.moving ? Math.abs(Math.sin(state.time * 7 + v.t)) * 3.4 : Math.sin(state.time * 1.8 + v.t) * 1.2;
  shadowEllipse(ctx, v.x + 6, v.y + 13, 24, 8, 0.22);
  ctx.save();
  ctx.translate(v.x, v.y - bob);
  var flip = Math.cos(v.heading) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.fillStyle = v.def.cloak;
  ctx.beginPath();
  ctx.moveTo(-15, 8);
  ctx.quadraticCurveTo(-19, -38, -6, -56);
  ctx.lineTo(12, -56);
  ctx.quadraticCurveTo(21, -30, 17, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.moveTo(-6, -56); ctx.lineTo(3, -56); ctx.lineTo(1, 8); ctx.lineTo(-9, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = v.def.cloak; ctx.lineWidth = 8; ctx.lineCap = 'round';
  var swing = v.moving ? Math.sin(state.time * 7 + v.t) * 13 : 3;
  ctx.beginPath(); ctx.moveTo(9, -46); ctx.lineTo(13 + swing * 0.5, -20); ctx.stroke();
  ctx.fillStyle = '#eec39a';
  ctx.beginPath(); ctx.arc(3, -68, 14.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(v.def.cloak, -34);
  ctx.beginPath(); ctx.arc(0, -74, 15, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#243447';
  ctx.beginPath(); ctx.arc(10, -68, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  var pd = dist(state.player.x, state.player.y, v.x, v.y);
  if (pd < 560) {
    ctx.save();
    ctx.font = '700 15px Georgia, serif';
    var w = ctx.measureText(v.def.name).width + 18;
    ctx.fillStyle = 'rgba(20,32,43,0.62)';
    roundRect(ctx, v.x - w / 2, v.y - 122, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffeec2';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(v.def.name, v.x, v.y - 109);
    ctx.restore();
  }
  if (state.time < v.bubbleUntil && v.line && pd < 430) {
    drawSpeechBubble(ctx, v.x, v.y - 138, v.line);
  }
}
function drawSpeechBubble(ctx, x, y, text) {
  ctx.save();
  ctx.font = '600 16.5px Georgia, serif';
  var words = text.split(' ');
  var lines = [], line = '';
  words.forEach(function (word) {
    if (ctx.measureText(line + ' ' + word).width > 252 && line) {
      lines.push(line); line = word;
    } else line = line ? line + ' ' + word : word;
  });
  if (line) lines.push(line);
  var w = 0;
  lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
  w += 28;
  var h = lines.length * 21 + 18;
  ctx.fillStyle = 'rgba(255,250,236,0.96)';
  roundRect(ctx, x - w / 2, y - h, w, h, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,69,42,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,236,0.96)';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 2); ctx.lineTo(x + 9, y - 2); ctx.lineTo(x, y + 13);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33302a';
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  lines.forEach(function (l, i) { ctx.fillText(l, x, y - h + 10 + i * 21); });
  ctx.restore();
}
function drawAnimal(ctx, state, a) {
  var bob = Math.abs(Math.sin(state.time * 8 + a.t * 3)) * 3;
  shadowEllipse(ctx, a.x + 5, a.y + 9, 24, 7, 0.18);
  ctx.save();
  ctx.translate(a.x, a.y - bob);
  ctx.scale(Math.cos(a.heading) < 0 ? -1 : 1, 1);
  var body = a.kind === 'fox' ? '#d9702e' : a.kind === 'goat' ? '#e8e0d0' :
    a.kind === 'rabbit' ? '#b8a894' : '#a9744f';
  var s = a.kind === 'rabbit' ? 0.62 : a.kind === 'fox' ? 0.82 : 1;
  ctx.scale(s, s);
  ctx.strokeStyle = shade(body, -30); ctx.lineWidth = 5; ctx.lineCap = 'round';
  var stride = Math.sin(state.time * 9 + a.t * 4) * 11;
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-16 + stride, 17); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, 2); ctx.lineTo(16 - stride, 17); ctx.stroke();
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, -8, 27, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(27, -20, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(38, -15, 8, 5.4, 0.3, 0, Math.PI * 2); ctx.fill();
  if (a.kind === 'deer') {
    ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(24, -29); ctx.lineTo(16, -46); ctx.moveTo(20, -38); ctx.lineTo(9, -42);
    ctx.moveTo(31, -29); ctx.lineTo(28, -47); ctx.moveTo(29, -39); ctx.lineTo(38, -45);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    [[-12, -12], [2, -6], [-2, -16]].forEach(function (spot) {
      ctx.beginPath(); ctx.arc(spot[0], spot[1], 3.4, 0, Math.PI * 2); ctx.fill();
    });
  } else if (a.kind === 'fox') {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-24, -12);
    ctx.quadraticCurveTo(-52, -22, -56, -2);
    ctx.quadraticCurveTo(-40, 8, -24, 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-53, -4, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(20, -28); ctx.lineTo(23, -42); ctx.lineTo(29, -29);
    ctx.moveTo(29, -29); ctx.lineTo(35, -41); ctx.lineTo(37, -27);
    ctx.closePath(); ctx.fill();
  } else if (a.kind === 'goat') {
    ctx.strokeStyle = '#8a7a63'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(24, -30, 9, Math.PI * 0.7, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(-26, -16, 8, 6, -0.6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(22, -42, 5, 17, -0.24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(31, -42, 5, 17, 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-27, -12, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#243447';
  ctx.beginPath(); ctx.arc(31, -21, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawBirds(ctx, state, view) {
  ctx.save();
  ctx.strokeStyle = 'rgba(36,52,71,0.78)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  state.birds.forEach(function (b) {
    if (!inView(b.x, b.y, view, 60)) return;
    var flap = Math.sin(b.flap) * 8;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.cos(b.heading) < 0 ? Math.PI : 0);
    ctx.beginPath();
    ctx.moveTo(-16, flap * 0.4);
    ctx.quadraticCurveTo(-7, -6 - flap, 0, 0);
    ctx.quadraticCurveTo(7, -6 - flap, 16, flap * 0.4);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}
function drawCloudShadows(ctx, state, view) {
  ctx.save();
  state.clouds.forEach(function (c) {
    if (!inView(c.x, c.y, view, 460 * c.s)) return;
    ctx.fillStyle = 'rgba(30,55,70,0.13)';
    [[0, 0, 190, 56], [-130, 22, 130, 42], [140, 18, 150, 46], [30, -34, 140, 44]]
      .forEach(function (blob) {
        ctx.beginPath();
        ctx.ellipse(c.x + blob[0] * c.s, c.y + blob[1] * c.s,
          blob[2] * c.s, blob[3] * c.s, 0, 0, Math.PI * 2);
        ctx.fill();
      });
  });
  ctx.restore();
}
