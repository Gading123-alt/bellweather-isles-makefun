// Keyboard and mouse, both first-class: WASD or arrows to travel, E to
// ring and ride, Q to whistle, M for the map, click to set a waypoint
// the courier walks to, wheel to zoom, drag to peek across the valley.
function makeInput(canvas, state) {
  var input = { x: 0, y: 0, sprint: false, keys: {}, walkTo: null };
  function recompute() {
    var k = input.keys;
    input.x = (k['arrowright'] || k['d'] ? 1 : 0) - (k['arrowleft'] || k['a'] ? 1 : 0);
    input.y = (k['arrowdown'] || k['s'] ? 1 : 0) - (k['arrowup'] || k['w'] ? 1 : 0);
    var len = Math.sqrt(input.x * input.x + input.y * input.y);
    if (len > 1) { input.x /= len; input.y /= len; }
    input.sprint = !!(k['shift']);
    if (input.x !== 0 || input.y !== 0) input.walkTo = null;
  }
  window.addEventListener('keydown', function (ev) {
    var key = ev.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(key) >= 0) ev.preventDefault();
    ensureAudio(state);
    if (key === 'e' && !ev.repeat) interact(state);
    else if (key === 'q' && !ev.repeat) whistleVehicle(state);
    else if (key === 'm' && !ev.repeat) state.mapOpen = !state.mapOpen;
    else if (key === 'escape') state.mapOpen = false;
    else if (key === 'p' && !ev.repeat) toggleAutopilot(state);
    else if (key === 'n' && !ev.repeat) {
      state.muted = !state.muted;
      showToast(state, state.muted ? 'Sound off' : 'Sound on',
        'Bells, wind and chimes are synthesised live. N toggles them.', 2.6);
    }
    input.keys[key] = true;
    recompute();
  });
  window.addEventListener('keyup', function (ev) {
    input.keys[ev.key.toLowerCase()] = false;
    recompute();
  });
  var drag = null;
  function canvasPoint(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * 1280,
      y: (ev.clientY - rect.top) / rect.height * 800
    };
  }
  canvas.addEventListener('mousedown', function (ev) {
    ensureAudio(state);
    var pt = canvasPoint(ev);
    drag = { sx: pt.x, sy: pt.y, moved: false };
  });
  canvas.addEventListener('mousemove', function (ev) {
    if (!drag) return;
    var pt = canvasPoint(ev);
    var dx = pt.x - drag.sx, dy = pt.y - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 7) drag.moved = true;
    if (drag.moved) {
      state.camera.peekX = clamp(-dx / state.camera.zoom, -420, 420);
      state.camera.peekY = clamp(-dy / state.camera.zoom, -300, 300);
    }
  });
  canvas.addEventListener('mouseup', function (ev) {
    var pt = canvasPoint(ev);
    if (drag && !drag.moved && !state.mapOpen) {
      var cam = state.camera;
      var wx = cam.x + (pt.x - 640) / cam.zoom;
      var wy = cam.y + (pt.y - 400) / cam.zoom;
      state.pin = { x: clamp(wx, 40, BW.WORLD_W - 40), y: clamp(wy, 40, BW.WORLD_H - 40) };
      input.walkTo = state.pin;
      spawnSparkle(state, state.pin.x, state.pin.y - 18, '#ffd166');
    }
    drag = null;
    state.camera.peekX = 0;
    state.camera.peekY = 0;
  });
  canvas.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    state.camera.zoom = clamp(state.camera.zoom * (ev.deltaY < 0 ? 1.1 : 0.91), 0.62, 1.45);
  }, { passive: false });
  return input;
}
// Click-to-walk steering: the courier heads for the pin, mounting the
// trike first if it is close and the way is long.
function applyWalkTo(state, input) {
  if (!input.walkTo) return input;
  var p = state.player;
  var d = dist(p.x, p.y, input.walkTo.x, input.walkTo.y);
  if (d < 36) { input.walkTo = null; state.pin = null; return { x: 0, y: 0, sprint: false }; }
  var ang = Math.atan2(input.walkTo.y - p.y, input.walkTo.x - p.x);
  return { x: Math.cos(ang), y: Math.sin(ang), sprint: d > 620 };
}
function drawPin(ctx, state) {
  if (!state.pin) return;
  var bob = Math.sin(state.time * 3.6) * 7;
  ctx.save();
  ctx.translate(state.pin.x, state.pin.y);
  ctx.strokeStyle = 'rgba(255,209,102,0.8)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(0, 6, 30, 12, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c63b3b';
  ctx.beginPath();
  ctx.moveTo(0, -4 + bob);
  ctx.quadraticCurveTo(-17, -30 + bob, 0, -46 + bob);
  ctx.quadraticCurveTo(17, -30 + bob, 0, -4 + bob);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, -31 + bob, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
