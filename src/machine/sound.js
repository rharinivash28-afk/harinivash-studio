// The machine's sounds, made on the spot with Web Audio: no files to download. Off until the visitor turns them on.
let ac = null, out = null, roll = null, rollGain = null, rollFilter = null;

function ctx() {
  if (ac) return ac;
  ac = new AudioContext();
  out = ac.createGain();
  out.gain.value = 0.55;
  const comp = ac.createDynamicsCompressor();
  out.connect(comp).connect(ac.destination);
  // the ball rolling: soft noise, louder when it goes faster
  const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0, b = 0; i < len; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6; }
  roll = ac.createBufferSource(); roll.buffer = buf; roll.loop = true;
  rollFilter = ac.createBiquadFilter(); rollFilter.type = "bandpass"; rollFilter.frequency.value = 500; rollFilter.Q.value = 0.8;
  rollGain = ac.createGain(); rollGain.gain.value = 0;
  roll.connect(rollFilter).connect(rollGain).connect(out); roll.start();
  return ac;
}

function noise(t, dur, freq, q, gain, type = "bandpass") {
  const n = ac.createBufferSource(), len = Math.max(1, Math.ceil(ac.sampleRate * dur)), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = b;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + dur + 0.02);
}
function tone(t, f0, f1, dur, gain, type = "sine") {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function bell(t, k) {
  // a struck bell: a few inharmonic partials that die away at different speeds
  for (const [r, a, dur] of [[1, 0.5, 2.4], [2.76, 0.28, 1.4], [5.4, 0.16, 0.8], [8.9, 0.08, 0.45]]) tone(t, 1046 * r, 1046 * r * 0.999, dur, a * k);
  noise(t, 0.03, 4000, 1, 0.25 * k);
}

const VOICES = {
  click: (t, k) => { noise(t, 0.03, 2600, 2, 0.6 * k); tone(t, 1800, 900, 0.03, 0.15 * k); },
  latch: (t, k) => { noise(t, 0.025, 3200, 3, 0.4 * k); noise(t + 0.05, 0.02, 2400, 3, 0.3 * k); },
  bowl: (t, k) => tone(t, 520, 480, 0.18, 0.2 * k),
  rail: (t, k) => { tone(t, 760, 600, 0.07, 0.22 * k); noise(t, 0.03, 1800, 2, 0.2 * k); },
  stop: (t, k) => { tone(t, 330, 220, 0.09, 0.35 * k); noise(t, 0.02, 2000, 2, 0.3 * k); },
  tock: (t, k) => tone(t, 980, 560, 0.06, 0.3 * k, "triangle"),
  wood: (t, k) => { tone(t, 260, 180, 0.14, 0.45 * k, "triangle"); noise(t, 0.04, 900, 1.5, 0.25 * k); },
  ram: (t, k) => { tone(t, 120, 48, 0.3, 0.8 * k); noise(t, 0.12, 400, 0.7, 0.5 * k, "lowpass"); },
  slide: (t, k) => noise(t, 0.35, 700, 0.6, 0.12 * k),
  tick: (t, k) => { noise(t, 0.018, 3400, 4, 0.45 * k); tone(t, 2300, 1900, 0.015, 0.1 * k); },
  bell: (t, k) => bell(t, k),
  print: (t, k) => { tone(t, 150, 150, 0.07, 0.07 * k, "square"); noise(t, 0.02, 2800, 3, 0.18 * k); },
  cup: (t, k) => tone(t, 1250, 1180, 0.22, 0.3 * k),
  bin: (t, k) => { tone(t, 190, 120, 0.12, 0.5 * k, "triangle"); noise(t, 0.05, 700, 1, 0.3 * k); },
};

export const sound = {
  on: false,
  /** Has to be called from a click, so the browser lets the page make sound. */
  enable(v) {
    this.on = v;
    if (v) { ctx(); if (ac.state === "suspended") ac.resume(); }
    else if (rollGain) rollGain.gain.setTargetAtTime(0, ac.currentTime, 0.03);
  },
  hit(type, k = 1) {
    if (!this.on || !ac) return;
    const v = VOICES[type];
    if (v) v(ac.currentTime + 0.005, k);
  },
  /** speed of the ball in m/s; 0 when it is held or in the air */
  rolling(speed) {
    if (!this.on || !ac) return;
    const k = Math.min(1, speed / 1.2);
    rollGain.gain.setTargetAtTime(k * 0.22, ac.currentTime, 0.05);
    rollFilter.frequency.setTargetAtTime(300 + 900 * k, ac.currentTime, 0.05);
  },
};
