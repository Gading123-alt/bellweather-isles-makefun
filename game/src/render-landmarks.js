// The twelve landmarks, drawn large enough to steer by. Bell towers
// carry their valley's season colour in their banners, so from a hill
// you can read the weather of every valley you can see.
function drawLandmarkLabel(ctx, lm, yOffset) {
  ctx.save();
  ctx.font = '700 19px Georgia, serif';
  var w = ctx.measureText(lm.name).width + 26;
  ctx.fillStyle = 'rgba(20,32,43,0.72)';
  roundRect(ctx, lm.x - w / 2, lm.y + yOffset, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(lm.name, lm.x, lm.y + yOffset + 16);
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawBellTower(ctx, state, lm) {
  var season = BW.SEASONS[state.zoneSeasons[lm.zone]];
  var x = lm.x, y = lm.y;
  shadowEllipse(ctx, x + 34, y + 16, 104, 28, 0.24);
  // Plaza of season-coloured stone.
  ctx.fillStyle = 'rgba(243,229,200,0.9)';
  ctx.beginPath(); ctx.ellipse(x, y + 12, 118, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = season.deep; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x, y + 12, 104, 34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(138,90,59,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 12, 76, 24, 0, 0, Math.PI * 2); ctx.stroke();
  // Tapered stone tower with timber bands.
  var grad = ctx.createLinearGradient(x - 58, y, x + 58, y);
  grad.addColorStop(0, '#c9b18c');
  grad.addColorStop(0.55, '#e8d7b5');
  grad.addColorStop(1, '#a98f68');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 56, y + 8); ctx.lineTo(x - 40, y - 196);
  ctx.lineTo(x + 40, y - 196); ctx.lineTo(x + 56, y + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(110,69,42,0.6)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#6e452a';
  [-176, -128, -80].forEach(function (bandY) {
    var half = 56 - (8 - bandY) * 0.078;
    ctx.fillRect(x - half, y + bandY, half * 2, 9);
  });
  // Arched door and glowing windows.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x - 19, y + 8); ctx.lineTo(x - 19, y - 44);
  ctx.arc(x, y - 44, 19, Math.PI, 0);
  ctx.lineTo(x + 19, y + 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  [[-22, -108], [14, -150]].forEach(function (win) {
    ctx.beginPath();
    ctx.moveTo(x + win[0], y + win[1] + 24);
    ctx.lineTo(x + win[0], y + win[1]);
    ctx.arc(x + win[0] + 8, y + win[1], 8, Math.PI, 0);
    ctx.lineTo(x + win[0] + 16, y + win[1] + 24);
    ctx.closePath(); ctx.fill();
  });
  // Belfry: open arches, the great bell swinging, season banners.
  ctx.fillStyle = '#5f3d24';
  ctx.fillRect(x - 52, y - 212, 104, 18);
  ctx.fillStyle = '#3d2c1c';
  ctx.fillRect(x - 44, y - 268, 88, 58);
  var swing = Math.sin(state.time * (state.player.ringPose > 0 ? 7.5 : 1.15) + lm.zone * 2) *
    (state.player.ringPose > 0 ? 0.5 : 0.13);
  ctx.save();
  ctx.translate(x, y - 264);
  ctx.rotate(swing);
  var bellGrad = ctx.createLinearGradient(-30, 0, 30, 0);
  bellGrad.addColorStop(0, '#b8860b'); bellGrad.addColorStop(0.45, '#ffd166');
  bellGrad.addColorStop(1, '#9a6b08');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-30, 22, -34, 48);
  ctx.lineTo(34, 48);
  ctx.quadraticCurveTo(30, 22, 13, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5f06';
  ctx.fillRect(-38, 46, 76, 9);
  ctx.beginPath(); ctx.arc(0, 62, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#6e452a';
  ctx.fillRect(x - 52, y - 274, 10, 66);
  ctx.fillRect(x + 42, y - 274, 10, 66);
  // Pyramid roof in deep teal, golden finial, waving season banner.
  ctx.fillStyle = '#1f5f5b';
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 268); ctx.lineTo(x, y - 348); ctx.lineTo(x + 66, y - 268);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 268); ctx.lineTo(x, y - 348); ctx.lineTo(x - 8, y - 268);
  ctx.closePath(); ctx.fill();
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 310); ctx.lineTo(x, y - 348); ctx.lineTo(x + 30, y - 310);
    ctx.lineTo(x + 12, y - 302); ctx.lineTo(x, y - 316); ctx.lineTo(x - 14, y - 300);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 348); ctx.lineTo(x, y - 386); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y - 390, 8, 0, Math.PI * 2); ctx.fill();
  var wave = Math.sin(state.time * 3.4 + lm.zone) * 7;
  ctx.fillStyle = season.deep;
  ctx.beginPath();
  ctx.moveTo(x, y - 384);
  ctx.quadraticCurveTo(x + 34, y - 390 + wave, x + 66, y - 378 + wave);
  ctx.quadraticCurveTo(x + 34, y - 368 + wave * 0.5, x, y - 362);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x + 24, y - 376 + wave * 0.6, 6, 0, Math.PI * 2); ctx.fill();
  // Side banners naming the season by colour.
  [-58, 46].forEach(function (off) {
    ctx.fillStyle = season.ground;
    ctx.beginPath();
    ctx.moveTo(x + off, y - 196);
    ctx.lineTo(x + off + 12, y - 196);
    ctx.lineTo(x + off + 12, y - 128 + Math.sin(state.time * 2.6 + off) * 4);
    ctx.lineTo(x + off + 6, y - 140);
    ctx.lineTo(x + off, y - 128);
    ctx.closePath(); ctx.fill();
  });
  drawLandmarkLabel(ctx, lm, 34);
}
function drawWindmill(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  shadowEllipse(ctx, x + 30, y + 14, 92, 26, 0.22);
  ctx.fillStyle = '#e8d7b5';
  ctx.beginPath();
  ctx.moveTo(x - 48, y + 6); ctx.lineTo(x - 30, y - 168);
  ctx.lineTo(x + 30, y - 168); ctx.lineTo(x + 48, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(110,69,42,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#a63d40';
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 164); ctx.lineTo(x, y - 216); ctx.lineTo(x + 42, y - 164);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 14, y - 44, 28, 50);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 8, y - 118, 16, 20);
  // Nine sails, because Bram counted them twice.
  ctx.save();
  ctx.translate(x, y - 178);
  ctx.rotate(state.time * 0.42);
  for (var i = 0; i < 9; i++) {
    ctx.save();
    ctx.rotate(i / 9 * Math.PI * 2);
    ctx.strokeStyle = '#6e452a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#fff3d6' : '#ffd166';
    ctx.beginPath();
    ctx.moveTo(2, -100); ctx.lineTo(34, -88); ctx.lineTo(30, -46); ctx.lineTo(2, -52);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawLandmarkLabel(ctx, lm, 26);
}
function drawHarbour(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  // Dock reaching into the lake, crates, and paper boats setting sail.
  ctx.fillStyle = '#8a5a3b';
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.5);
  ctx.fillRect(-16, -10, 230, 34);
  ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 3;
  for (var p = 0; p < 230; p += 26) {
    ctx.beginPath(); ctx.moveTo(p - 16, -10); ctx.lineTo(p - 16, 24); ctx.stroke();
  }
  ctx.restore();
  [[-70, 30], [-34, 44], [-58, -6]].forEach(function (c, i) {
    ctx.fillStyle = ['#b8860b', '#8a5a3b', '#a63d40'][i];
    ctx.fillRect(x + c[0], y + c[1], 34, 30);
    ctx.strokeStyle = 'rgba(60,38,18,0.7)'; ctx.lineWidth = 2.4;
    ctx.strokeRect(x + c[0], y + c[1], 34, 30);
  });
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 96, y + 40); ctx.lineTo(x - 96, y - 130); ctx.stroke();
  ctx.fillStyle = '#2b8fc7';
  var wave = Math.sin(state.time * 3) * 5;
  ctx.beginPath();
  ctx.moveTo(x - 96, y - 130);
  ctx.quadraticCurveTo(x - 58, y - 136 + wave, x - 30, y - 122 + wave);
  ctx.quadraticCurveTo(x - 60, y - 112, x - 96, y - 104);
  ctx.closePath(); ctx.fill();
  for (var i = 0; i < 7; i++) {
    var bx = x + 90 + Math.sin(i * 2.3 + state.time * 0.24) * 130;
    var by = y + 66 + Math.cos(i * 1.7 + state.time * 0.19) * 62;
    var bob = Math.sin(state.time * 2 + i * 1.8) * 3;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(bx - 20, by + bob); ctx.lineTo(bx, by - 22 + bob); ctx.lineTo(bx + 20, by + bob);
    ctx.lineTo(bx + 8, by + 7 + bob); ctx.lineTo(bx - 8, by + 7 + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,120,150,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  drawLandmarkLabel(ctx, lm, -176);
}
function drawSpire(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  shadowEllipse(ctx, x + 26, y + 12, 70, 20, 0.22);
  ctx.fillStyle = '#d9c8a8';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 6); ctx.lineTo(x - 16, y - 300);
  ctx.lineTo(x + 16, y - 300); ctx.lineTo(x + 34, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(110,69,42,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  for (var i = 0; i < 5; i++) ctx.fillRect(x - 6, y - 70 - i * 48, 12, 17);
  var glow = ctx.createRadialGradient(x, y - 336, 4, x, y - 336, 120);
  glow.addColorStop(0, 'rgba(255,214,120,0.9)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 336, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(x, y - 336, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6e452a'; ctx.lineWidth = 4;
  ctx.strokeRect(x - 26, y - 362, 52, 52);
  ctx.fillStyle = '#1f5f5b';
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 360); ctx.lineTo(x, y - 412); ctx.lineTo(x + 40, y - 360);
  ctx.closePath(); ctx.fill();
  drawLandmarkLabel(ctx, lm, 24);
}
function drawMarket(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  shadowEllipse(ctx, x, y + 40, 190, 44, 0.18);
  var stalls = [[-150, 10, '#a63d40'], [-52, -16, '#2b8fc7'], [52, -10, '#d97706'], [148, 16, '#2e7d46'], [0, 52, '#7a2e4a']];
  stalls.forEach(function (st, idx) {
    var sx = x + st[0], sy = y + st[1];
    ctx.fillStyle = '#8a5a3b';
    ctx.fillRect(sx - 46, sy, 92, 12);
    ctx.fillRect(sx - 42, sy + 12, 8, 34);
    ctx.fillRect(sx + 34, sy + 12, 8, 34);
    for (var stripe = 0; stripe < 6; stripe++) {
      ctx.fillStyle = stripe % 2 ? '#fff3d6' : st[2];
      ctx.beginPath();
      ctx.moveTo(sx - 58 + stripe * 19, sy - 26);
      ctx.lineTo(sx - 48 + stripe * 19, sy - 58);
      ctx.lineTo(sx - 29 + stripe * 19, sy - 58);
      ctx.lineTo(sx - 39 + stripe * 19, sy - 26);
      ctx.closePath(); ctx.fill();
    }
    var goods = ['#e2543e', '#ffd166', '#7ec850', '#f2a7c3', '#63c7dd'];
    for (var g = 0; g < 6; g++) {
      ctx.fillStyle = goods[(g + idx) % goods.length];
      ctx.beginPath();
      ctx.arc(sx - 34 + g * 14, sy - 8 - (g % 2) * 7, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // String lights over the square.
  ctx.strokeStyle = 'rgba(74,50,32,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 210, y - 96);
  ctx.quadraticCurveTo(x, y - 40, x + 210, y - 96);
  ctx.stroke();
  for (var i = 0; i <= 12; i++) {
    var t = i / 12;
    var lx = lerp(x - 210, x + 210, t);
    var ly = lerp(y - 96, y - 96, t) + Math.sin(t * Math.PI) * 44;
    ctx.fillStyle = ['#ffd166', '#ff8fa3', '#63c7dd'][i % 3];
    ctx.beginPath(); ctx.arc(lx, ly + 9, 6, 0, Math.PI * 2); ctx.fill();
  }
  drawLandmarkLabel(ctx, lm, -150);
}
function drawObservatory(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  shadowEllipse(ctx, x + 26, y + 12, 96, 26, 0.22);
  ctx.fillStyle = '#e8d7b5';
  ctx.fillRect(x - 74, y - 92, 148, 98);
  ctx.strokeStyle = 'rgba(110,69,42,0.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(x - 74, y - 92, 148, 98);
  var dome = ctx.createLinearGradient(x - 80, y - 190, x + 80, y - 90);
  dome.addColorStop(0, '#3d7f96'); dome.addColorStop(1, '#1f4d5f');
  ctx.fillStyle = dome;
  ctx.beginPath(); ctx.arc(x, y - 92, 82, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  [-44, 0, 44].forEach(function (off) { ctx.fillRect(x + off - 9, y - 62, 18, 24); });
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 13, y - 40, 26, 46);
  // Telescope poking through the dome slit at the lying clouds.
  ctx.save();
  ctx.translate(x + 26, y - 150); ctx.rotate(-0.62);
  ctx.fillStyle = '#b8860b';
  ctx.fillRect(0, -11, 118, 22);
  ctx.fillStyle = '#8a5f06'; ctx.fillRect(104, -15, 20, 30);
  ctx.fillStyle = '#63c7dd'; ctx.beginPath(); ctx.arc(126, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawLandmarkLabel(ctx, lm, 26);
}
function drawWaterfall(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  ctx.fillStyle = '#7d828c';
  ctx.beginPath();
  ctx.moveTo(x - 130, y + 60); ctx.lineTo(x - 96, y - 210);
  ctx.lineTo(x + 96, y - 210); ctx.lineTo(x + 130, y + 60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5f646e';
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 210); ctx.lineTo(x + 96, y - 210);
  ctx.lineTo(x + 130, y + 60); ctx.lineTo(x + 52, y + 60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(x - 96, y - 210); ctx.lineTo(x + 96, y - 210);
  ctx.lineTo(x + 70, y - 184); ctx.lineTo(x - 70, y - 184);
  ctx.closePath(); ctx.fill();
  var fall = ctx.createLinearGradient(0, y - 205, 0, y + 56);
  fall.addColorStop(0, 'rgba(220,245,255,0.95)');
  fall.addColorStop(1, 'rgba(99,199,221,0.85)');
  ctx.fillStyle = fall;
  ctx.fillRect(x - 34, y - 205, 68, 262);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (var i = 0; i < 6; i++) {
    var fx = x - 26 + i * 11;
    var off = (state.time * 260 + i * 47) % 240;
    ctx.beginPath();
    ctx.moveTo(fx, y - 198 + off);
    ctx.lineTo(fx, y - 168 + off);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (i = 0; i < 9; i++) {
    var foamX = x + Math.sin(state.time * 2.2 + i * 2.4) * 56;
    ctx.beginPath();
    ctx.ellipse(foamX, y + 62 + (i % 3) * 9, 26 - (i % 3) * 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The stair itself, switchbacking up the cliff face.
  ctx.strokeStyle = '#e8d7b5'; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 118, y + 56);
  ctx.lineTo(x - 64, y - 6); ctx.lineTo(x - 112, y - 66);
  ctx.lineTo(x - 58, y - 128); ctx.lineTo(x - 96, y - 188);
  ctx.stroke();
  drawLandmarkLabel(ctx, lm, 92);
}
function drawRuin(ctx, state, lm) {
  var x = lm.x, y = lm.y;
  shadowEllipse(ctx, x, y + 26, 150, 34, 0.2);
  ctx.fillStyle = 'rgba(217,200,168,0.9)';
  ctx.beginPath(); ctx.ellipse(x, y + 22, 150, 42, 0, 0, Math.PI * 2); ctx.fill();
  [-104, 104].forEach(function (off, idx) {
    var h = idx === 0 ? 236 : 196;
    ctx.fillStyle = '#c9b18c';
    ctx.fillRect(x + off - 24, y - h, 48, h + 18);
    ctx.strokeStyle = 'rgba(110,69,42,0.5)'; ctx.lineWidth = 3;
    ctx.strokeRect(x + off - 24, y - h, 48, h + 18);
    ctx.beginPath();
    ctx.moveTo(x + off - 8, y - h + 30); ctx.lineTo(x + off - 8, y);
    ctx.moveTo(x + off + 9, y - h + 30); ctx.lineTo(x + off + 9, y);
    ctx.stroke();
    ctx.fillStyle = '#a98f68';
    ctx.fillRect(x + off - 32, y - h - 16, 64, 18);
  });
  ctx.strokeStyle = '#c9b18c'; ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(x, y - 196, 104, Math.PI * 1.02, Math.PI * 1.72);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110,69,42,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 196, 121, Math.PI * 1.02, Math.PI * 1.72); ctx.stroke();
  // Vines and one listening lantern.
  ctx.strokeStyle = '#3e7d4a'; ctx.lineWidth = 4;
  for (var i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 104 + Math.sin(i * 2.1) * 20, y - 220 + i * 8);
    ctx.quadraticCurveTo(x - 84, y - 160 + i * 22, x - 108, y - 90 + i * 26);
    ctx.stroke();
  }
  var sway = Math.sin(state.time * 1.6) * 8;
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 30, y - 268); ctx.lineTo(x - 30 + sway, y - 206); ctx.stroke();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(x - 30 + sway, y - 196, 13, 0, Math.PI * 2); ctx.fill();
  drawLandmarkLabel(ctx, lm, 58);
}
function drawLandmark(ctx, state, lm) {
  if (lm.kind === 'bell') drawBellTower(ctx, state, lm);
  else if (lm.kind === 'windmill') drawWindmill(ctx, state, lm);
  else if (lm.kind === 'harbour') drawHarbour(ctx, state, lm);
  else if (lm.kind === 'spire') drawSpire(ctx, state, lm);
  else if (lm.kind === 'market') drawMarket(ctx, state, lm);
  else if (lm.kind === 'observatory') drawObservatory(ctx, state, lm);
  else if (lm.kind === 'waterfall') drawWaterfall(ctx, state, lm);
  else drawRuin(ctx, state, lm);
}
