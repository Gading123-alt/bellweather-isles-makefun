// The ground itself is the scoreboard: each valley wears its season's
// colours, lakes freeze or melt, and roads stay readable through all of
// it. Terrain is painted once per season change onto an offscreen canvas.
var TERRAIN_SCALE = 0.4;
var terrainCanvas = null;
function paintTerrain(state) {
  if (!terrainCanvas) {
    terrainCanvas = document.createElement('canvas');
    terrainCanvas.width = BW.WORLD_W * TERRAIN_SCALE;
    terrainCanvas.height = BW.WORLD_H * TERRAIN_SCALE;
  }
  var ctx = terrainCanvas.getContext('2d');
  ctx.setTransform(TERRAIN_SCALE, 0, 0, TERRAIN_SCALE, 0, 0);
  var rng = makeRng(BW.SEED ^ 0x7e44);
  // Sea around the isles, then the landmass.
  var sea = ctx.createLinearGradient(0, 0, 0, BW.WORLD_H);
  sea.addColorStop(0, '#2e7fa8'); sea.addColorStop(1, '#1d5f86');
  ctx.fillStyle = sea;
  ctx.fillRect(-400, -400, BW.WORLD_W + 800, BW.WORLD_H + 800);
  ctx.fillStyle = '#e6d29a';
  blobPath(ctx, BW.WORLD_W / 2, BW.WORLD_H / 2, BW.WORLD_W * 0.52, BW.WORLD_H * 0.54, 7);
  ctx.fill();
  // Valley season washes, soft-edged so borders read as weather fronts.
  BW.ZONES.forEach(function (zone, i) {
    var season = BW.SEASONS[state.zoneSeasons[i]];
    var grad = ctx.createRadialGradient(zone.x, zone.y, zone.r * 0.12, zone.x, zone.y, zone.r * 1.28);
    grad.addColorStop(0, season.ground);
    grad.addColorStop(0.72, season.ground);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(zone.x, zone.y, zone.r * 1.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
  // Meadow patches, ploughed fields and speckle for a hand-painted grain.
  for (var i = 0; i < 900; i++) {
    var x = rngRange(rng, 0, BW.WORLD_W), y = rngRange(rng, 0, BW.WORLD_H);
    var season2 = BW.SEASONS[seasonAt(x, y, state)];
    ctx.globalAlpha = rngRange(rng, 0.08, 0.24);
    ctx.fillStyle = rng() < 0.5 ? season2.deep : season2.soft;
    ctx.beginPath();
    ctx.ellipse(x, y, rngRange(rng, 60, 260), rngRange(rng, 34, 130), rng() * 3.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (i = 0; i < 46; i++) {
    x = rngRange(rng, 200, BW.WORLD_W - 200); y = rngRange(rng, 200, BW.WORLD_H - 200);
    if (surfaceAt(x, y, state) !== 'land') continue;
    var s3 = BW.SEASONS[seasonAt(x, y, state)];
    if (s3.id === 'winter') continue;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rng() * 0.8 - 0.4);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = s3.id === 'autumn' ? '#c97b2d' : '#e9c84a';
    ctx.fillRect(-95, -52, 190, 104);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 3;
    for (var row = -44; row < 52; row += 13) {
      ctx.beginPath(); ctx.moveTo(-95, row); ctx.lineTo(95, row); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  paintWaterBodies(ctx, state, rng);
  paintRoads(ctx, state);
  // Mountain feet: scree aprons the peaks stand on.
  BW.MOUNTAINS.forEach(function (m) {
    var grad2 = ctx.createRadialGradient(m.x, m.y, m.r * 0.2, m.x, m.y, m.r);
    grad2.addColorStop(0, 'rgba(120,116,128,0.85)');
    grad2.addColorStop(1, 'rgba(120,116,128,0)');
    ctx.fillStyle = grad2;
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
  });
  // Grain.
  for (i = 0; i < 5200; i++) {
    x = rngRange(rng, 0, BW.WORLD_W); y = rngRange(rng, 0, BW.WORLD_H);
    ctx.globalAlpha = rngRange(rng, 0.04, 0.13);
    ctx.fillStyle = rng() < 0.5 ? '#ffffff' : '#1d3a24';
    ctx.fillRect(x, y, rngRange(rng, 3, 9), rngRange(rng, 2, 5));
  }
  ctx.globalAlpha = 1;
  state.terrainDirty = false;
}
function blobPath(ctx, cx, cy, rx, ry, wobbleSeed) {
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) {
    var ang = i / 40 * Math.PI * 2;
    var w = 1 + (fbm(Math.cos(ang) * 1.6 + wobbleSeed, Math.sin(ang) * 1.6) - 0.5) * 0.13;
    var x = cx + Math.cos(ang) * rx * w, y = cy + Math.sin(ang) * ry * w;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
function paintWaterBodies(ctx, state, rng) {
  // Rivers first, lakes over them; each wears its valley's season.
  BW.RIVERS.forEach(function (river) {
    for (var pass = 0; pass < 3; pass++) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 0; i < river.pts.length - 1; i++) {
        var a = river.pts[i], b = river.pts[i + 1];
        var midSeason = BW.SEASONS[seasonAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, state)];
        if (pass === 0) { ctx.strokeStyle = '#e6d29a'; ctx.lineWidth = river.w + 34; }
        else if (pass === 1) { ctx.strokeStyle = midSeason.water; ctx.lineWidth = river.w; }
        else {
          ctx.strokeStyle = midSeason.id === 'winter' ? 'rgba(255,255,255,0.85)' :
            (midSeason.id === 'autumn' ? 'rgba(232,161,58,0.55)' : 'rgba(255,255,255,0.28)');
          ctx.lineWidth = river.w * 0.42;
        }
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }
  });
  BW.LAKES.forEach(function (lake) {
    var season = BW.SEASONS[state.zoneSeasons[lake.zone]];
    ctx.fillStyle = '#e6d29a';
    blobPath(ctx, lake.x, lake.y, lake.rx + 30, lake.ry + 26, lake.x / 500);
    ctx.fill();
    var grad = ctx.createRadialGradient(lake.x - lake.rx * 0.3, lake.y - lake.ry * 0.4, 60, lake.x, lake.y, lake.rx);
    if (season.id === 'winter') {
      grad.addColorStop(0, '#f4fbff'); grad.addColorStop(0.7, '#cfe8f2'); grad.addColorStop(1, '#a8cfe0');
    } else if (season.id === 'autumn') {
      grad.addColorStop(0, '#6fb3c4'); grad.addColorStop(1, '#3d7f96');
    } else {
      grad.addColorStop(0, '#63c7dd'); grad.addColorStop(0.65, season.water); grad.addColorStop(1, '#1f6f96');
    }
    ctx.fillStyle = grad;
    blobPath(ctx, lake.x, lake.y, lake.rx, lake.ry, lake.x / 500);
    ctx.fill();
    if (season.id === 'winter') paintIceCracks(ctx, lake, rng);
    if (season.id === 'autumn') paintLeafMats(ctx, lake, rng);
  });
}
function paintIceCracks(ctx, lake, rng) {
  ctx.save();
  blobPath(ctx, lake.x, lake.y, lake.rx, lake.ry, lake.x / 500);
  ctx.clip();
  ctx.strokeStyle = 'rgba(120,170,200,0.42)';
  for (var i = 0; i < 26; i++) {
    var x = lake.x + (rng() - 0.5) * lake.rx * 1.7;
    var y = lake.y + (rng() - 0.5) * lake.ry * 1.7;
    ctx.lineWidth = rngRange(rng, 1.5, 4);
    ctx.beginPath(); ctx.moveTo(x, y);
    var ang = rng() * Math.PI * 2;
    for (var s = 0; s < 5; s++) {
      ang += (rng() - 0.5) * 1.1;
      x += Math.cos(ang) * rngRange(rng, 40, 130);
      y += Math.sin(ang) * rngRange(rng, 26, 80);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  for (i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.ellipse(lake.x + (rng() - 0.5) * lake.rx * 1.8, lake.y + (rng() - 0.5) * lake.ry * 1.8,
      rngRange(rng, 24, 84), rngRange(rng, 9, 28), rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function paintLeafMats(ctx, lake, rng) {
  ctx.save();
  blobPath(ctx, lake.x, lake.y, lake.rx, lake.ry, lake.x / 500);
  ctx.clip();
  var colors = ['#e8a13a', '#c2542a', '#edb25e', '#b85c2e'];
  for (var i = 0; i < 380; i++) {
    ctx.globalAlpha = rngRange(rng, 0.35, 0.9);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(lake.x + (rng() - 0.5) * lake.rx * 1.9, lake.y + (rng() - 0.5) * lake.ry * 1.9,
      rngRange(rng, 9, 30), rngRange(rng, 5, 15), rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
function paintRoads(ctx, state) {
  BW.ROAD_PATHS.forEach(function (path) {
    // Stone-edged dirt road, drawn segment by segment so it stops at
    // the shore: open water is crossed by sail or bridge, never by a
    // causeway that would make the season pointless. Ice keeps its road.
    [{ w: 40, c: 'rgba(90,64,40,0.55)' }, { w: 31, c: '#d9bd8a' }, { w: 20, c: '#e8d2a2' }]
      .forEach(function (layer) {
        ctx.strokeStyle = layer.c;
        ctx.lineWidth = layer.w;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (var i = 0; i < path.length - 1; i++) {
          var a = path[i], b = path[i + 1];
          var midSurf = surfaceAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, state);
          if (midSurf === 'water' || midSurf === 'leafwater') continue;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
      });
    // Where a road crosses water, the season decides the crossing:
    // planks in spring and summer, a leaf-mat in autumn, bare ice in winter.
    for (var i = 1; i < path.length; i++) {
      var pt = path[i];
      var surf = surfaceAt(pt[0], pt[1], state);
      if (surf !== 'water' && surf !== 'leafwater') continue;
      // Bridges span rivers and lake edges only. Deep open water gets
      // no planks: that crossing belongs to the sail, or to winter.
      var lakeHere = inLake(pt[0], pt[1]);
      if (lakeHere) {
        var ndx = (pt[0] - lakeHere.x) / lakeHere.rx;
        var ndy = (pt[1] - lakeHere.y) / lakeHere.ry;
        if (ndx * ndx + ndy * ndy < 0.72) continue;
      }
      var prev = path[i - 1];
      var ang = Math.atan2(pt[1] - prev[1], pt[0] - prev[0]);
      ctx.save();
      ctx.translate(pt[0], pt[1]); ctx.rotate(ang);
      if (surf === 'leafwater') {
        ctx.fillStyle = '#d98e3b';
        ctx.beginPath(); ctx.ellipse(0, 0, 46, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c2542a';
        ctx.beginPath(); ctx.ellipse(-12, 4, 30, 19, 0.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#8a5a3b';
        ctx.fillRect(-34, -24, 68, 48);
        ctx.strokeStyle = '#5f3d24'; ctx.lineWidth = 3;
        for (var plank = -24; plank <= 24; plank += 12) {
          ctx.beginPath(); ctx.moveTo(-34, plank); ctx.lineTo(34, plank); ctx.stroke();
        }
        ctx.fillStyle = '#6e452a';
        ctx.fillRect(-34, -29, 68, 6); ctx.fillRect(-34, 23, 68, 6);
      }
      ctx.restore();
    }
  });
}
function drawTerrain(ctx, state, view) {
  if (state.terrainDirty || !terrainCanvas) paintTerrain(state);
  ctx.drawImage(terrainCanvas,
    view.x * TERRAIN_SCALE, view.y * TERRAIN_SCALE, view.w * TERRAIN_SCALE, view.h * TERRAIN_SCALE,
    view.x, view.y, view.w, view.h);
  // Living water: drifting sparkle lines on melted lakes and rivers.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  BW.LAKES.forEach(function (lake) {
    var season = BW.SEASONS[state.zoneSeasons[lake.zone]];
    if (season.id === 'winter') return;
    if (lake.x + lake.rx < view.x || lake.x - lake.rx > view.x + view.w ||
        lake.y + lake.ry < view.y || lake.y - lake.ry > view.y + view.h) return;
    for (var i = 0; i < 26; i++) {
      var seed = i * 137.5 + lake.x;
      var x = lake.x + Math.sin(seed) * lake.rx * 0.78;
      var y = lake.y + Math.cos(seed * 1.7) * lake.ry * 0.74;
      var drift = Math.sin(state.time * 0.9 + seed) * 26;
      ctx.globalAlpha = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(state.time * 1.6 + seed * 2));
      ctx.beginPath();
      ctx.moveTo(x + drift - 26, y);
      ctx.quadraticCurveTo(x + drift, y - 7, x + drift + 26, y);
      ctx.stroke();
    }
  });
  ctx.restore();
  ctx.globalAlpha = 1;
}
// The gold route: dotted, animated, impossible to lose. It runs from your
// boots along real roads to the parcel or the doorstep it belongs to.
function drawGoldRoute(ctx, state) {
  if (!state.route || state.route.pts.length < 2) return;
  var pts = state.route.pts;
  var p = state.player;
  var bestI = 0, bestD = Infinity;
  for (var i = 0; i < pts.length; i++) {
    var d = dist2(p.x, p.y, pts[i][0], pts[i][1]);
    if (d < bestD) { bestD = d; bestI = i; }
  }
  ctx.save();
  ctx.lineCap = 'round';
  // Connector from player to the road, then the road itself.
  ctx.strokeStyle = 'rgba(255,190,40,0.95)';
  ctx.lineWidth = 7;
  ctx.setLineDash([1, 16]);
  ctx.lineDashOffset = -state.time * 46;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 6);
  ctx.lineTo(pts[bestI][0], pts[bestI][1]);
  for (i = bestI + 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
  ctx.setLineDash([]);
  // Destination beacon: a pulsing ring and a bouncing parcel marker.
  var target = BW.LANDMARKS[state.routeTarget];
  if (target) {
    var pulse = 1 + Math.sin(state.time * 3.2) * 0.14;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y + 14, 74 * pulse, 30 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    var bob = Math.sin(state.time * 3.2) * 12;
    ctx.translate(target.x, target.y - 168 + bob);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(0, 34); ctx.lineTo(-19, 2); ctx.lineTo(-8, 2); ctx.lineTo(-8, -26);
    ctx.lineTo(8, -26); ctx.lineTo(8, 2); ctx.lineTo(19, 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,10,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
