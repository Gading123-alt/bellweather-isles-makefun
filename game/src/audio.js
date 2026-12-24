// Every sound is synthesised: valley bells with inharmonic partials, a
// soft wind bed, chimes for parcels. Nothing loads, nothing streams.
var audioCtx = null;
var windGain = null;
function ensureAudio(state) {
  if (audioCtx || state.shot) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    var buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < data.length; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    var source = audioCtx.createBufferSource();
    source.buffer = buffer; source.loop = true;
    var filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    windGain = audioCtx.createGain(); windGain.gain.value = 0.035;
    source.connect(filter); filter.connect(windGain);
    windGain.connect(audioCtx.destination);
    source.start();
  } catch (err) { audioCtx = null; }
}
function tone(freq, at, dur, gain, type) {
  if (!audioCtx) return;
  var osc = audioCtx.createOscillator();
  var g = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g); g.connect(audioCtx.destination);
  osc.start(at); osc.stop(at + dur + 0.05);
}
// Each valley bell has its own pitch, so you can hear which season you
// just turned from across the water.
function playBell(state, zone) {
  ensureAudio(state);
  if (!audioCtx || state.muted) return;
  var base = [196, 220, 174.6, 164.8, 261.6][zone] || 196;
  var t = audioCtx.currentTime;
  [1, 2.02, 2.74, 3.76, 5.4].forEach(function (partial, i) {
    tone(base * partial, t, 3.4 - i * 0.45, 0.16 / (i + 1), 'sine');
  });
  tone(base * 0.5, t, 4.2, 0.1, 'triangle');
}
function playChime(state, freq) {
  ensureAudio(state);
  if (!audioCtx || state.muted) return;
  var t = audioCtx.currentTime;
  tone(freq, t, 0.7, 0.07, 'sine');
  tone(freq * 1.5, t + 0.09, 0.8, 0.05, 'sine');
}
function updateWind(state) {
  if (!windGain) return;
  var speed = state.player.speedNow;
  var target = state.muted ? 0 : 0.03 + clamp(speed / 650, 0, 1) * 0.075;
  windGain.gain.value += (target - windGain.gain.value) * 0.04;
}
