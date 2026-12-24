// The three-form trike, drawn in whichever shape the season demands:
// a wooden cart with a striped canopy, a little sailing boat with a
// bell on its sail, or a red sled on steel runners.
function drawVehicle(ctx, state) {
  var v = state.vehicle;
  // Wake and track marks first, under the hull.
  v.wake.forEach(function (w) {
    ctx.save();
    ctx.globalAlpha = clamp(w.life * 0.62, 0, 0.5);
    if (w.form === 'sail') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(w.x, w.y + 14, 24 * (1.45 - w.life), 8 * (1.45 - w.life), 0, 0, Math.PI * 2); ctx.stroke();
    } else if (w.form === 'sled') {
      ctx.fillStyle = 'rgba(150,190,215,0.55)';
      ctx.beginPath(); ctx.ellipse(w.x, w.y + 16, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(120,92,58,0.4)';
      ctx.beginPath(); ctx.ellipse(w.x, w.y + 18, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  shadowEllipse(ctx, v.x + 12, v.y + 24, 64, 17, 0.26);
  ctx.save();
  ctx.translate(v.x, v.y);
  var flip = Math.cos(v.heading) < -0.2 ? -1 : 1;
  ctx.scale(flip, 1);
  var rock = Math.sin(state.time * 2.4) * (v.form === 'sail' ? 0.045 : 0.012);
  ctx.rotate(rock);
  var flash = v.formFlash > 0 ? 1 + Math.sin(v.formFlash * Math.PI) * 0.07 : 1;
  ctx.scale(flash, flash);
  if (v.form === 'cart') drawCartForm(ctx, state);
  else if (v.form === 'sail') drawSailForm(ctx, state);
  else drawSledForm(ctx, state);
  ctx.restore();
  // The courier rides seated at the reins, parcel and all — aft on the
  // sailboat so the bell-emblem sail stays visible, low on the sled.
  if (state.player.mounted) {
    var seatBack = v.form === 'sail' ? 34 : v.form === 'sled' ? 22 : 8;
    var seatUp = v.form === 'sail' ? 10 : v.form === 'sled' ? 16 : 22;
    drawCourier(ctx, state,
      v.x - Math.cos(v.heading) * seatBack, v.y - seatUp,
      v.heading, state.player.walkPhase,
      { mounted: true, carrying: state.player.carrying, speed: state.player.speedNow });
  }
}
function drawWheel(ctx, x, y, r, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 3.6;
  for (var i = 0; i < 6; i++) {
    var ang = spin + i / 6 * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawCartForm(ctx, state) {
  var spin = state.time * clamp(state.player.speedNow, 0, 600) / 34;
  // Bed, side rails, striped canopy on bent poles.
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath();
  ctx.moveTo(-62, 2); ctx.lineTo(58, 2); ctx.lineTo(46, 26); ctx.lineTo(-50, 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#6e452a'; ctx.lineWidth = 4;
  [-44, -18, 8, 34].forEach(function (off) {
    ctx.beginPath(); ctx.moveTo(off, 2); ctx.lineTo(off - 4, -26); ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(-50, -26); ctx.lineTo(40, -26); ctx.stroke();
  for (var stripe = 0; stripe < 7; stripe++) {
    ctx.fillStyle = stripe % 2 ? '#fff3d6' : '#147d74';
    ctx.beginPath();
    var x0 = -58 + stripe * 17;
    ctx.moveTo(x0, -24);
    ctx.quadraticCurveTo(x0 + 8, -58, x0 + 17, -56 + (stripe % 2) * 3);
    ctx.lineTo(x0 + 17, -24);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#0f655e'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, -24);
  ctx.quadraticCurveTo(-6, -66, 61, -24);
  ctx.stroke();
  // Crates and a lantern at the prow.
  ctx.fillStyle = '#b8860b'; ctx.fillRect(-54, -22, 30, 24);
  ctx.strokeStyle = '#7a5a08'; ctx.lineWidth = 2.4; ctx.strokeRect(-54, -22, 30, 24);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(52, -6); ctx.lineTo(74, -34); ctx.stroke();
  var glow = ctx.createRadialGradient(76, -38, 2, 76, -38, 40);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(76, -38, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(76, -38, 8, 0, Math.PI * 2); ctx.fill();
  drawWheel(ctx, -38, 30, 21, spin);
  drawWheel(ctx, 38, 30, 21, spin);
  drawWheel(ctx, 66, 36, 13, spin * 1.6);
}
function drawSailForm(ctx, state) {
  // Hull with a painted wave stripe, mast, and the bell-emblem sail.
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(-72, -2);
  ctx.quadraticCurveTo(-58, 34, -18, 40);
  ctx.lineTo(44, 40);
  ctx.quadraticCurveTo(76, 30, 84, -8);
  ctx.lineTo(58, -2);
  ctx.quadraticCurveTo(0, 12, -72, -2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = '#63c7dd'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-62, 16);
  ctx.quadraticCurveTo(-30, 6, 0, 16);
  ctx.quadraticCurveTo(32, 26, 66, 10);
  ctx.stroke();
  ctx.fillStyle = '#b8860b'; ctx.fillRect(-58, -20, 28, 20);
  ctx.strokeStyle = '#7a5a08'; ctx.lineWidth = 2.4; ctx.strokeRect(-58, -20, 28, 20);
  ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 8); ctx.lineTo(6, -148); ctx.stroke();
  var billow = Math.sin(state.time * 1.9) * 9 + clamp(state.player.speedNow, 0, 600) / 26;
  var sailGrad = ctx.createLinearGradient(6, -148, 96, -10);
  sailGrad.addColorStop(0, '#fff8e6'); sailGrad.addColorStop(1, '#f0dcb2');
  ctx.fillStyle = sailGrad;
  ctx.beginPath();
  ctx.moveTo(10, -146);
  ctx.quadraticCurveTo(58 + billow, -104, 88 + billow * 0.6, -16);
  ctx.lineTo(10, -16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(150,116,70,0.7)'; ctx.lineWidth = 2.6; ctx.stroke();
  // The bell emblem, so the lake knows whose boat this is.
  ctx.save();
  ctx.translate(40 + billow * 0.4, -84);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-7, -16);
  ctx.quadraticCurveTo(-19, 2, -22, 18);
  ctx.lineTo(22, 18);
  ctx.quadraticCurveTo(19, 2, 7, -16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-25, 17, 50, 6);
  ctx.beginPath(); ctx.arc(0, 29, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#147d74';
  ctx.beginPath();
  ctx.moveTo(10, -16);
  ctx.quadraticCurveTo(-34 - billow * 0.5, -44, -52, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c63b3b';
  var wave = Math.sin(state.time * 5) * 4;
  ctx.beginPath();
  ctx.moveTo(6, -148);
  ctx.quadraticCurveTo(30, -154 + wave, 48, -144 + wave);
  ctx.quadraticCurveTo(28, -136, 6, -136);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(82, -20, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.6;
  ctx.strokeRect(74, -30, 16, 20);
}
function drawSledForm(ctx, state) {
  // Steel runners curving up at the prow, red bench, fur blanket.
  ctx.strokeStyle = '#9db8c8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  [-16, 20].forEach(function (offY) {
    ctx.beginPath();
    ctx.moveTo(-72, 34 + offY * 0.24);
    ctx.lineTo(56, 34 + offY * 0.24);
    ctx.quadraticCurveTo(88, 30 + offY * 0.24, 92, 2 + offY * 0.24);
    ctx.stroke();
  });
  ctx.strokeStyle = '#6e452a'; ctx.lineWidth = 5;
  [-48, -8, 34].forEach(function (offX) {
    ctx.beginPath(); ctx.moveTo(offX, 34); ctx.lineTo(offX, 8); ctx.stroke();
  });
  ctx.fillStyle = '#a63d40';
  ctx.beginPath();
  ctx.moveTo(-64, 10); ctx.lineTo(58, 10); ctx.lineTo(48, -16); ctx.lineTo(-54, -16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e2430'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f3e5c8';
  ctx.beginPath();
  ctx.moveTo(-54, -16); ctx.lineTo(48, -16); ctx.lineTo(42, -30); ctx.lineTo(-46, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(-64, -52, 14, 44);
  ctx.fillStyle = '#b8860b'; ctx.fillRect(-58, -44, 26, 22);
  ctx.strokeStyle = '#7a5a08'; ctx.lineWidth = 2.4; ctx.strokeRect(-58, -44, 26, 22);
  var glow = ctx.createRadialGradient(84, -30, 2, 84, -30, 42);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(84, -30, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(84, -30, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.6;
  ctx.strokeRect(76, -40, 16, 20);
  // Spray of ice crystals at speed.
  if (state.player.speedNow > 180) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (var i = 0; i < 8; i++) {
      var sx = -70 - Math.random() * 44;
      var sy = 26 - Math.random() * 26;
      ctx.beginPath(); ctx.arc(sx, sy, 2.6 + Math.random() * 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}
