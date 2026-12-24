// The full map is a chart a courier would pin inside a coat: parchment,
// season-coloured valleys with their current season named, every road,
// landmark and bell, the gold route, and a legend that teaches the game.
function drawFullMap(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,26,38,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  var mx = 90, my = 54, mw = 1100, mh = 692;
  ctx.fillStyle = '#f0dfba';
  roundRect(ctx, mx, my, mw, mh, 22);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,90,59,0.5)'; ctx.lineWidth = 1.8;
  roundRect(ctx, mx + 12, my + 12, mw - 24, mh - 24, 16);
  ctx.stroke();
  var plotX = mx + 44, plotY = my + 96, plotW = mw - 88, plotH = mh - 196;
  var sx = plotW / BW.WORLD_W, sy = plotH / BW.WORLD_H;
  function X(wx) { return plotX + wx * sx; }
  function Y(wy) { return plotY + wy * sy; }
  ctx.save();
  roundRect(ctx, plotX, plotY, plotW, plotH, 14);
  ctx.clip();
  ctx.fillStyle = '#7fb6c9';
  ctx.fillRect(plotX, plotY, plotW, plotH);
  BW.ZONES.forEach(function (zone, i) {
    var season = BW.SEASONS[state.zoneSeasons[i]];
    ctx.fillStyle = season.ground;
    ctx.globalAlpha = 0.94;
    ctx.beginPath();
    ctx.arc(X(zone.x), Y(zone.y), zone.r * sx * 1.06, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  BW.RIVERS.forEach(function (river) {
    ctx.strokeStyle = '#2b8fc7';
    ctx.lineWidth = Math.max(3, river.w * sx);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    river.pts.forEach(function (pt, i) {
      if (i === 0) ctx.moveTo(X(pt[0]), Y(pt[1])); else ctx.lineTo(X(pt[0]), Y(pt[1]));
    });
    ctx.stroke();
  });
  BW.LAKES.forEach(function (lake) {
    var season = BW.SEASONS[state.zoneSeasons[lake.zone]];
    ctx.fillStyle = season.id === 'winter' ? '#eaf6fc' : '#2b8fc7';
    ctx.beginPath();
    ctx.ellipse(X(lake.x), Y(lake.y), lake.rx * sx, lake.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,40,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = season.id === 'winter' ? '#5b7a99' : 'rgba(255,255,255,0.92)';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(season.id === 'winter' ? 'FROZEN — sled-road' :
      season.id === 'autumn' ? 'leaf-bridges' : 'open water — sail',
      X(lake.x), Y(lake.y));
  });
  BW.MOUNTAINS.forEach(function (m) {
    ctx.fillStyle = '#8d9299';
    ctx.beginPath();
    ctx.moveTo(X(m.x) - m.r * sx * 0.7, Y(m.y) + m.r * sy * 0.36);
    ctx.lineTo(X(m.x), Y(m.y) - m.r * sy * 0.82);
    ctx.lineTo(X(m.x) + m.r * sx * 0.7, Y(m.y) + m.r * sy * 0.36);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(X(m.x) - m.r * sx * 0.22, Y(m.y) - m.r * sy * 0.44);
    ctx.lineTo(X(m.x), Y(m.y) - m.r * sy * 0.82);
    ctx.lineTo(X(m.x) + m.r * sx * 0.22, Y(m.y) - m.r * sy * 0.44);
    ctx.closePath(); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(110,76,44,0.75)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  BW.ROAD_PATHS.forEach(function (path) {
    ctx.beginPath();
    path.forEach(function (pt, i) {
      if (i === 0) ctx.moveTo(X(pt[0]), Y(pt[1])); else ctx.lineTo(X(pt[0]), Y(pt[1]));
    });
    ctx.stroke();
  });
  if (state.route) {
    ctx.strokeStyle = '#e09f00';
    ctx.lineWidth = 5;
    ctx.setLineDash([9, 8]);
    ctx.lineDashOffset = -state.time * 30;
    ctx.beginPath();
    ctx.moveTo(X(state.player.x), Y(state.player.y));
    state.route.pts.forEach(function (pt) { ctx.lineTo(X(pt[0]), Y(pt[1])); });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Valley names with the season each valley is in right now.
  var labelOffsets = [[-30, 96], [-210, -118], [0, 0], [0, 0], [0, -6]];
  BW.ZONES.forEach(function (zone, i) {
    var season = BW.SEASONS[state.zoneSeasons[i]];
    var lx = X(zone.x) + labelOffsets[i][0];
    var ly = Y(zone.y) - zone.r * sy * 0.52 + labelOffsets[i][1];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 21px Georgia, serif';
    ctx.fillStyle = 'rgba(20,32,43,0.88)';
    ctx.fillText(zone.name, lx, ly);
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillStyle = season.id === 'winter' ? '#3d6b8a' : '#5f3d24';
    ctx.fillText('— ' + season.name + ' —', lx, ly + 24);
  });
  BW.LANDMARKS.forEach(function (lm, i) {
    var x = X(lm.x), y = Y(lm.y);
    if (lm.kind === 'bell') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 13);
      ctx.quadraticCurveTo(x - 13, y + 2, x - 15, y + 11);
      ctx.lineTo(x + 15, y + 11);
      ctx.quadraticCurveTo(x + 13, y + 2, x + 6, y - 13);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a5a08'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = '#7a5a08';
      ctx.beginPath(); ctx.arc(x, y + 16, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, 6.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#5f3d24';
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    if (i === state.routeTarget) {
      ctx.strokeStyle = '#c63b3b'; ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(x, y, 19 + Math.sin(state.time * 4) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.font = '700 14.5px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    var label = lm.name;
    var w = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(240,223,186,0.82)';
    ctx.fillRect(x - w / 2 - 4, y + 18, w + 8, 19);
    ctx.fillStyle = '#33302a';
    ctx.fillText(label, x, y + 20);
  });
  // Courier and trike.
  ctx.fillStyle = '#147d74';
  ctx.beginPath();
  ctx.arc(X(state.vehicle.x), Y(state.vehicle.y), 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.save();
  ctx.translate(X(state.player.x), Y(state.player.y));
  ctx.rotate(state.player.heading);
  ctx.fillStyle = '#c63b3b';
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(-11, -9); ctx.lineTo(-5, 0); ctx.lineTo(-11, 9);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#c63b3b';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('YOU', X(state.player.x) + 16, Y(state.player.y));
  ctx.restore();
  // Title and legend teach the whole game in two lines.
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#33302a';
  ctx.font = '700 31px Georgia, serif';
  ctx.fillText('MAP OF THE FIVE VALLEYS', 640, my + 24);
  ctx.font = '600 17.5px Georgia, serif';
  ctx.fillStyle = '#5f3d24';
  ctx.fillText('Every bell turns its valley\u2019s season: rivers freeze into sled-roads, lakes melt into sailing water.',
    640, my + 62);
  var legendY = my + mh - 74;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#33302a';
  var items = [
    ['#d9a441', 'bell — ring it (E)'],
    ['#e09f00', 'gold route to your task'],
    ['#c63b3b', 'you, the courier'],
    ['#147d74', 'three-form trike: cart · sail · sled']
  ];
  var lx = mx + 52;
  items.forEach(function (item) {
    ctx.fillStyle = item[0];
    ctx.beginPath(); ctx.arc(lx + 9, legendY, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,40,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#33302a';
    ctx.fillText(item[1], lx + 26, legendY);
    lx += ctx.measureText(item[1]).width + 74;
  });
  ctx.textAlign = 'center';
  ctx.font = '600 15.5px Georgia, serif';
  ctx.fillStyle = '#5f3d24';
  ctx.fillText(taskObjectiveText(state) + '   ·   M or Esc to close the map', 640, legendY + 36);
  ctx.restore();
}
