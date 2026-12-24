// The heads-up display answers four questions at a glance: what is my
// task, which way is it, what season is this valley in, and what happens
// if I press E right now. The minimap is a true map, coloured by season.
function hudPanel(ctx, x, y, w, h, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(18,30,42,0.78)';
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}
function drawQuestCard(ctx, state) {
  var task = currentTask(state);
  hudPanel(ctx, 18, 16, 472, 118, 16);
  ctx.save();
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('BELLWEATHER ISLES', 38, 28);
  ctx.fillStyle = 'rgba(255,247,224,0.75)';
  ctx.font = '600 14.5px Georgia, serif';
  ctx.fillText('ring a bell · turn a valley\u2019s season', 218, 29);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px Georgia, serif';
  var headline = task
    ? 'TASK ' + (state.taskIndex + 1) + ' / 12 — ' + (state.player.carrying ? 'DELIVER' : 'COLLECT')
    : 'ALL 12 DELIVERIES DONE';
  ctx.fillText(headline, 38, 54);
  ctx.font = '600 17.5px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  wrapText(ctx, taskObjectiveText(state), 38, 82, 432, 21, 2);
  ctx.restore();
  // Distance + deeds strip under the card.
  hudPanel(ctx, 18, 142, 472, 38, 12);
  ctx.save();
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#bfe8ff';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var distText = task ? 'Gold route: ' + formatMeters(routeDistanceLeft(state)) : 'Free wandering';
  ctx.fillText(distText, 38, 162);
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'right';
  ctx.fillText('Deeds remembered: ' + state.deeds.length + '   Bells rung: ' + state.bellsRung, 472, 162);
  ctx.restore();
}
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  var words = text.split(' ');
  var lines = [], line = '';
  words.forEach(function (word) {
    var trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line); line = word;
    } else line = trial;
  });
  if (line) lines.push(line);
  lines.slice(0, maxLines || 3).forEach(function (l, i) {
    ctx.fillText(l, x, y + i * lineHeight);
  });
  return Math.min(lines.length, maxLines || 3);
}
function drawCompass(ctx, state) {
  var cx = 646, y = 30, w = 298;
  hudPanel(ctx, cx - w / 2, 14, w, 40, 20);
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, cx - w / 2, 14, w, 40, 20);
  ctx.clip();
  var heading = state.player.heading;
  var dirs = [[-Math.PI / 2, 'N'], [0, 'E'], [Math.PI / 2, 'S'], [Math.PI, 'W'],
              [-Math.PI * 0.75, 'NE'], [-Math.PI * 0.25, 'SE'],
              [Math.PI * 0.25, 'SW'], [Math.PI * 0.75, 'NW']];
  // Compass bearing: heading -PI/2 is north on this map.
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  dirs.forEach(function (d) {
    var rel = ((d[0] - heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(rel) > 1.25) return;
    var x = cx + rel / 1.25 * (w / 2 - 18);
    ctx.fillStyle = d[1].length === 1 ? '#ffffff' : 'rgba(255,247,224,0.55)';
    ctx.fillText(d[1], x, y + 4);
  });
  // Target diamond rides the compass, so direction survives any zoom.
  if (state.routeTarget >= 0) {
    var target = BW.LANDMARKS[state.routeTarget];
    var bearing = Math.atan2(target.y - state.player.y, target.x - state.player.x);
    var rel2 = ((bearing - heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    var tx = cx + clamp(rel2 / 1.25, -1, 1) * (w / 2 - 22);
    ctx.fillStyle = '#ffd166';
    ctx.save();
    ctx.translate(tx, y + 4); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(cx, 14); ctx.lineTo(cx - 7, 26); ctx.lineTo(cx + 7, 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawMinimap(ctx, state) {
  var mw = 262, mh = 182, mx = 1280 - mw - 18, my = 16;
  hudPanel(ctx, mx - 6, my - 6, mw + 12, mh + 40, 16);
  ctx.save();
  roundRect(ctx, mx, my, mw, mh, 11);
  ctx.clip();
  ctx.fillStyle = '#2e7fa8';
  ctx.fillRect(mx, my, mw, mh);
  var sx = mw / BW.WORLD_W, sy = mh / BW.WORLD_H;
  BW.ZONES.forEach(function (zone, i) {
    var season = BW.SEASONS[state.zoneSeasons[i]];
    ctx.fillStyle = season.ground;
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.arc(mx + zone.x * sx, my + zone.y * sy, zone.r * sx * 1.05, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  BW.LAKES.forEach(function (lake) {
    var season = BW.SEASONS[state.zoneSeasons[lake.zone]];
    ctx.fillStyle = season.id === 'winter' ? '#eaf6fc' : '#2b8fc7';
    ctx.beginPath();
    ctx.ellipse(mx + lake.x * sx, my + lake.y * sy, lake.rx * sx, lake.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(90,64,40,0.55)';
  ctx.lineWidth = 1.6;
  BW.ROAD_PATHS.forEach(function (path) {
    ctx.beginPath();
    path.forEach(function (pt, i) {
      var x = mx + pt[0] * sx, y = my + pt[1] * sy;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });
  if (state.route) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -state.time * 22;
    ctx.beginPath();
    ctx.moveTo(mx + state.player.x * sx, my + state.player.y * sy);
    state.route.pts.forEach(function (pt) { ctx.lineTo(mx + pt[0] * sx, my + pt[1] * sy); });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  BW.LANDMARKS.forEach(function (lm, i) {
    var x = mx + lm.x * sx, y = my + lm.y * sy;
    if (lm.kind === 'bell') {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x, y, 5.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a5a08'; ctx.lineWidth = 1.6; ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    if (i === state.routeTarget) {
      ctx.strokeStyle = '#ff5c5c'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, y, 10 + Math.sin(state.time * 4) * 2.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  // Vehicle dot and the courier arrow.
  ctx.fillStyle = '#147d74';
  ctx.beginPath();
  ctx.arc(mx + state.vehicle.x * sx, my + state.vehicle.y * sy, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();
  var px = mx + state.player.x * sx, py = my + state.player.y * sy;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.player.heading);
  ctx.fillStyle = '#ff5c5c';
  ctx.beginPath();
  ctx.moveTo(11, 0); ctx.lineTo(-8, -7); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.save();
  ctx.font = '700 14.5px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var zoneIdx = zoneAt(state.player.x, state.player.y);
  ctx.fillText(BW.ZONES[zoneIdx].name + ' — ' + BW.SEASONS[state.zoneSeasons[zoneIdx]].name,
    mx + 4, my + mh + 19);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,247,224,0.8)';
  ctx.fillText('M: full map', mx + mw - 2, my + mh + 19);
  ctx.restore();
}
function drawSeasonWheel(ctx, state) {
  var cx = 1280 - 92, cy = 800 - 108, r = 62;
  var zoneIdx = zoneAt(state.player.x, state.player.y);
  var current = state.zoneSeasons[zoneIdx];
  hudPanel(ctx, cx - r - 14, cy - r - 34, (r + 14) * 2, (r + 14) * 2 + 32, 18);
  ctx.save();
  ctx.font = '700 14.5px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(BW.ZONES[zoneIdx].name.toUpperCase(), cx, cy - r - 18);
  BW.SEASONS.forEach(function (season, i) {
    var a0 = -Math.PI / 2 + i * Math.PI / 2 + 0.045;
    var a1 = -Math.PI / 2 + (i + 1) * Math.PI / 2 - 0.045;
    ctx.fillStyle = season.ground;
    ctx.globalAlpha = i === current ? 1 : 0.42;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath(); ctx.fill();
    if (i === current) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4; ctx.stroke();
    }
    var mid = (a0 + a1) / 2;
    ctx.globalAlpha = 1;
    ctx.fillStyle = i === current ? '#14202b' : 'rgba(255,247,224,0.85)';
    ctx.font = '700 13.5px Georgia, serif';
    ctx.fillText(season.name, cx + Math.cos(mid) * r * 0.64, cy + Math.sin(mid) * r * 0.64);
  });
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(cx, cy - 3, 7, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx - 8, cy - 3, 16, 5);
  ctx.beginPath(); ctx.arc(cx, cy + 7, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,247,224,0.85)';
  ctx.fillText('bell turns it →', cx, cy + r + 13);
  ctx.restore();
}
function drawPromptAndToast(ctx, state) {
  var prompt = contextPrompt(state);
  if (state.shot && state.shot !== 'cover') prompt = '';
  if (prompt && !state.mapOpen) {
    ctx.save();
    ctx.font = '700 19px Georgia, serif';
    var w = ctx.measureText(prompt).width + 44;
    hudPanel(ctx, 640 - w / 2, 800 - 76, w, 46, 23);
    ctx.fillStyle = '#fff7e0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(prompt, 640, 800 - 52);
    ctx.restore();
  }
  if (state.toast && state.time < state.toast.until) {
    var remain = state.toast.until - state.time;
    var alpha = clamp(Math.min(remain, 0.6) / 0.6, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    hudPanel(ctx, 340, 596, 600, 92, 18);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 23px Georgia, serif';
    ctx.fillText(state.toast.title, 640, 610);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '600 16.5px Georgia, serif';
    wrapTextCentered(ctx, state.toast.body, 640, 644, 552, 20, 2);
    ctx.restore();
  }
}
function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight, maxLines) {
  var words = text.split(' ');
  var lines = [], line = '';
  words.forEach(function (word) {
    var trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line); line = word;
    } else line = trial;
  });
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach(function (l, i) {
    ctx.fillText(l, cx, y + i * lineHeight);
  });
}
function drawControlsHint(ctx, state) {
  if (state.shot) return;
  hudPanel(ctx, 18, 800 - 118, 330, 100, 14);
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  var lines = [
    'WASD / arrows — walk & steer    Shift — hurry',
    'E — ring bell · ride trike      Q — whistle trike',
    'M — map     Mouse — click a waypoint, wheel zoom',
    'P — autopilot courier (watch it work)'
  ];
  lines.forEach(function (l, i) { ctx.fillText(l, 36, 800 - 104 + i * 23); });
  ctx.restore();
}
function drawVignetteAndDaylight(ctx, state) {
  // Golden-hour wash and a soft vignette; night never fully falls,
  // because a courier's map must stay readable.
  var warm = 0.5 + 0.5 * Math.sin(state.dayT * Math.PI * 2 - Math.PI / 2);
  ctx.save();
  ctx.fillStyle = 'rgba(255,166,66,' + (0.05 + warm * 0.05) + ')';
  ctx.fillRect(0, 0, 1280, 800);
  var grad = ctx.createRadialGradient(640, 400, 380, 640, 400, 860);
  grad.addColorStop(0, 'rgba(10,20,30,0)');
  grad.addColorStop(1, 'rgba(10,20,30,0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.restore();
}
