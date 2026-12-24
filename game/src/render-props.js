// Everything that stands in the world: forests that change colour with
// their valley, villages around the landmarks, and the twelve landmarks
// themselves — bell towers tall enough to navigate by.
function inView(x, y, view, pad) {
  return x > view.x - pad && x < view.x + view.w + pad &&
         y > view.y - pad && y < view.y + view.h + pad;
}
function shadowEllipse(ctx, x, y, rx, ry, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha || 0.22;
  ctx.fillStyle = '#17301f';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawTree(ctx, state, tree) {
  var season = BW.SEASONS[seasonAt(tree.x, tree.y, state)];
  var s = tree.s;
  shadowEllipse(ctx, tree.x + 14 * s, tree.y + 6, 34 * s, 12 * s, 0.2);
  ctx.fillStyle = '#6e452a';
  ctx.fillRect(tree.x - 4 * s, tree.y - 26 * s, 8 * s, 28 * s);
  if (tree.pine || season.id === 'winter') {
    var pine = season.id === 'winter' ? '#2c5f5d' : '#2e6b4f';
    for (var tier = 0; tier < 3; tier++) {
      var w = (46 - tier * 11) * s, ty = tree.y - (30 + tier * 30) * s;
      ctx.fillStyle = tier % 2 ? pine : shade(pine, 18);
      ctx.beginPath();
      ctx.moveTo(tree.x - w / 2, ty);
      ctx.lineTo(tree.x, ty - 52 * s);
      ctx.lineTo(tree.x + w / 2, ty);
      ctx.closePath(); ctx.fill();
      if (season.id === 'winter') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.moveTo(tree.x - w * 0.28, ty - 26 * s);
        ctx.lineTo(tree.x, ty - 52 * s);
        ctx.lineTo(tree.x + w * 0.28, ty - 26 * s);
        ctx.closePath(); ctx.fill();
      }
    }
  } else {
    var main = tree.v < 0.15 ? season.treeAlt : season.tree;
    var blobs = [[0, -64, 40], [-30, -44, 29], [30, -46, 30], [-8, -88, 28], [16, -76, 26]];
    blobs.forEach(function (b, i) {
      ctx.fillStyle = i % 2 ? shade(main, 16) : main;
      ctx.beginPath();
      ctx.arc(tree.x + b[0] * s, tree.y + b[1] * s, b[2] * s, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(tree.x - 14 * s, tree.y - 82 * s, 20 * s, 0, Math.PI * 2);
    ctx.fill();
    if (season.id === 'spring' && tree.v < 0.3) {
      ctx.fillStyle = 'rgba(255,214,236,0.9)';
      for (var f = 0; f < 7; f++) {
        ctx.beginPath();
        ctx.arc(tree.x + Math.sin(f * 2.4 + tree.v * 9) * 34 * s,
                tree.y - (52 + (f % 3) * 18) * s, 4.4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
function shade(hex, amt) {
  var n = parseInt(hex.slice(1), 16);
  var r = clamp((n >> 16) + amt, 0, 255);
  var g = clamp(((n >> 8) & 255) + amt, 0, 255);
  var b = clamp((n & 255) + amt, 0, 255);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function drawHouse(ctx, state, house) {
  var s = house.s;
  var season = BW.SEASONS[seasonAt(house.x, house.y, state)];
  shadowEllipse(ctx, house.x + 16 * s, house.y + 8, 52 * s, 16 * s, 0.2);
  ctx.save();
  ctx.translate(house.x, house.y);
  if (house.flip) ctx.scale(-1, 1);
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(-42 * s, -52 * s, 84 * s, 54 * s);
  ctx.strokeStyle = 'rgba(110,69,42,0.55)'; ctx.lineWidth = 3 * s;
  ctx.strokeRect(-42 * s, -52 * s, 84 * s, 54 * s);
  ctx.fillStyle = house.hue;
  ctx.beginPath();
  ctx.moveTo(-54 * s, -50 * s); ctx.lineTo(0, -96 * s); ctx.lineTo(54 * s, -50 * s);
  ctx.closePath(); ctx.fill();
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(-54 * s, -50 * s); ctx.lineTo(0, -96 * s); ctx.lineTo(54 * s, -50 * s);
    ctx.lineTo(38 * s, -50 * s); ctx.lineTo(0, -82 * s); ctx.lineTo(-38 * s, -50 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#6e452a';
  ctx.fillRect(-10 * s, -34 * s, 20 * s, 36 * s);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-34 * s, -40 * s, 15 * s, 15 * s);
  ctx.fillRect(20 * s, -40 * s, 15 * s, 15 * s);
  ctx.strokeStyle = '#6e452a'; ctx.lineWidth = 2 * s;
  ctx.strokeRect(-34 * s, -40 * s, 15 * s, 15 * s);
  ctx.strokeRect(20 * s, -40 * s, 15 * s, 15 * s);
  // Chimney smoke: villages are inhabited, not stage sets.
  ctx.fillStyle = '#9a8f85';
  ctx.fillRect(24 * s, -88 * s, 13 * s, 26 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (var i = 0; i < 3; i++) {
    var rise = ((state.time * 0.24 + house.x * 0.001 + i / 3) % 1);
    ctx.globalAlpha = 0.5 * (1 - rise);
    ctx.beginPath();
    ctx.arc((31 + rise * 22) * s, (-92 - rise * 46) * s, (6 + rise * 11) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
function drawRock(ctx, rock) {
  shadowEllipse(ctx, rock.x + 8, rock.y + 4, 24 * rock.s, 8 * rock.s, 0.18);
  ctx.fillStyle = rock.v < 0.5 ? '#8d9299' : '#7a7f87';
  ctx.beginPath();
  ctx.moveTo(rock.x - 22 * rock.s, rock.y);
  ctx.lineTo(rock.x - 10 * rock.s, rock.y - 24 * rock.s);
  ctx.lineTo(rock.x + 8 * rock.s, rock.y - 30 * rock.s);
  ctx.lineTo(rock.x + 24 * rock.s, rock.y - 8 * rock.s);
  ctx.lineTo(rock.x + 18 * rock.s, rock.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(rock.x - 10 * rock.s, rock.y - 24 * rock.s);
  ctx.lineTo(rock.x + 8 * rock.s, rock.y - 30 * rock.s);
  ctx.lineTo(rock.x + 2 * rock.s, rock.y - 10 * rock.s);
  ctx.closePath(); ctx.fill();
}
function drawLamp(ctx, state, lamp) {
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y); ctx.lineTo(lamp.x, lamp.y - 44); ctx.stroke();
  var glow = 0.55 + 0.45 * Math.sin(state.time * 2.2 + lamp.v * 9);
  var grad = ctx.createRadialGradient(lamp.x, lamp.y - 52, 2, lamp.x, lamp.y - 52, 34);
  grad.addColorStop(0, 'rgba(255,214,120,' + (0.75 * glow) + ')');
  grad.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 52, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 2.4;
  ctx.strokeRect(lamp.x - 8, lamp.y - 62, 16, 20);
}
function drawFlowerPatch(ctx, state, patch) {
  var season = BW.SEASONS[seasonAt(patch.x, patch.y, state)];
  if (season.id === 'winter') return;
  var colors = season.id === 'autumn' ? ['#e8a13a', '#c2542a', '#edb25e'] :
    season.id === 'spring' ? ['#ff9ecb', '#ffffff', '#ffd166'] : ['#ffd166', '#ff8fa3', '#ffffff'];
  for (var i = 0; i < patch.n; i++) {
    var x = patch.x + Math.sin(i * 2.7 + patch.v * 8) * 30;
    var y = patch.y + Math.cos(i * 1.9 + patch.v * 5) * 16;
    ctx.strokeStyle = 'rgba(46,110,60,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y - 4); ctx.stroke();
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.arc(x, y - 7, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(x, y - 7, 1.9, 0, Math.PI * 2); ctx.fill();
  }
}
function drawReeds(ctx, state, reed) {
  var season = BW.SEASONS[seasonAt(reed.x, reed.y, state)];
  ctx.strokeStyle = season.id === 'winter' ? '#9db8a4' : '#3e7d4a';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (var i = -2; i <= 2; i++) {
    var sway = Math.sin(state.time * 1.4 + reed.v * 9 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(reed.x + i * 7, reed.y);
    ctx.quadraticCurveTo(reed.x + i * 7 + sway * 0.4, reed.y - 26,
      reed.x + i * 9 + sway, reed.y - 44 - Math.abs(i) * -4);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath(); ctx.ellipse(reed.x, reed.y - 42, 4, 10, 0.2, 0, Math.PI * 2); ctx.fill();
}
function drawMountain(ctx, state, m) {
  var season = BW.SEASONS[seasonAt(m.x, m.y, state)];
  shadowEllipse(ctx, m.x + m.r * 0.22, m.y + m.r * 0.34, m.r * 0.78, m.r * 0.2, 0.16);
  var peaks = [[0, 1, 0], [-0.52, 0.68, 0.16], [0.55, 0.74, 0.1]];
  peaks.forEach(function (pk) {
    var cx = m.x + pk[0] * m.r, baseY = m.y + m.r * 0.36, h = m.r * 1.18 * pk[1], w = m.r * 0.72 * pk[1];
    ctx.fillStyle = '#7d828c';
    ctx.beginPath();
    ctx.moveTo(cx - w, baseY); ctx.lineTo(cx, baseY - h); ctx.lineTo(cx + w, baseY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5f646e';
    ctx.beginPath();
    ctx.moveTo(cx, baseY - h); ctx.lineTo(cx + w, baseY); ctx.lineTo(cx + w * 0.18, baseY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = season.id === 'winter' || pk[1] > 0.9 ? '#ffffff' : '#eef6fa';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, baseY - h * 0.7);
    ctx.lineTo(cx, baseY - h);
    ctx.lineTo(cx + w * 0.3, baseY - h * 0.7);
    ctx.lineTo(cx + w * 0.12, baseY - h * 0.6);
    ctx.lineTo(cx, baseY - h * 0.72);
    ctx.lineTo(cx - w * 0.14, baseY - h * 0.58);
    ctx.closePath(); ctx.fill();
  });
}
