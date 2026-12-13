// WebAudio synth: no audio files. Chimes, splashes, line creaks, ambient pad.
let ctx = null, master = null, muted = false, padStarted = false;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    startPad();
  } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.25, freq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
function startPad() {
  if (!ctx || padStarted) return; padStarted = true;
  const g = ctx.createGain(); g.gain.value = 0.035; g.connect(master);
  [196, 246.9, 293.7].forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.07 + i * 0.03; lg.gain.value = 0.012;
    lfo.connect(lg); lg.connect(g.gain);
    o.connect(g); o.start(); lfo.start();
  });
}
export const sfx = {
  cast: () => { noise(0.35, 0.12, 2400); tone(700, 0.3, 'sine', 0.05, 300); },
  plop: () => { tone(320, 0.18, 'sine', 0.18, 90); noise(0.15, 0.15, 700); },
  nibble: () => tone(880, 0.08, 'sine', 0.07),
  bite: () => { tone(1320, 0.16, 'triangle', 0.22); tone(1760, 0.22, 'triangle', 0.18, null, 0.07); noise(0.2, 0.2, 1200); },
  strike: () => { noise(0.25, 0.2, 1800); tone(500, 0.2, 'sawtooth', 0.05, 900); },
  creak: () => tone(140 + Math.random() * 60, 0.12, 'sawtooth', 0.045, 90),
  splash: (big = false) => { noise(big ? 0.7 : 0.35, big ? 0.4 : 0.22, 900); tone(200, 0.3, 'sine', 0.12, 60); },
  snap: () => { tone(1800, 0.1, 'square', 0.12, 300); noise(0.2, 0.2, 3000); },
  catchJingle: (rare = false) => { [523, 659, 784, rare ? 1047 : 880].forEach((f, i) => tone(f, 0.35, 'triangle', 0.16, null, i * 0.09)); },
  coin: () => { tone(1568, 0.12, 'triangle', 0.15); tone(2093, 0.2, 'triangle', 0.12, null, 0.06); },
  buy: () => { sfx.coin(); tone(784, 0.25, 'triangle', 0.14, null, 0.12); },
  error: () => tone(180, 0.2, 'square', 0.08, 120),
  ui: () => tone(660, 0.07, 'sine', 0.08),
};
