// Every sound is made here with Web Audio, so there are no sound files to load.
// "Jingle Bells" (1857) and the "Hallelujah" chorus (1741) are in the public domain.

let ctx, out, dry, wet, noiseBuf;
const rnd = (a, b) => a + Math.random() * (b - a);
const midi = n => 440 * 2 ** ((n - 69) / 12);

// `context` is only passed in by tests, to render without speakers.
export function start(context) {
  if (ctx && !context) { if (ctx.state !== 'running') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!context && !AC) return;
  // Without this, an iPhone with its side switch on silent plays nothing.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }
  ctx = context || new AC();
  if (!context) ctx.resume();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12; limiter.ratio.value = 12; limiter.attack.value = .003; limiter.release.value = .15;
  out = ctx.createGain(); out.gain.value = .8;
  limiter.connect(out).connect(ctx.destination);
  dry = ctx.createGain(); dry.gain.value = 1.9; dry.connect(limiter);
  // A church-like echo for the choir.
  const len = ctx.sampleRate * 3 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = rnd(-1, 1) * (1 - i / len) ** 3; }
  const room = ctx.createConvolver(); room.buffer = ir;
  wet = ctx.createGain(); wet.gain.value = .95; wet.connect(room).connect(limiter);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = rnd(-1, 1);
}
export const now = () => (ctx && ctx.state === 'running' ? ctx.currentTime : performance.now() / 1000);
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

function env(peak, t, attack, dur, dest = dry) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  g.connect(dest);
  return g;
}
function sweep(param, points, t, dur) {
  param.setValueAtTime(points[0], t);
  points.slice(1).forEach((v, i) => param.exponentialRampToValueAtTime(v, t + dur * (i + 1) / (points.length - 1)));
}
function tone(type, freqs, dur, vol, t = ctx.currentTime, { attack = .005, dest = dry, filter } = {}) {
  const o = ctx.createOscillator(); o.type = type;
  sweep(o.frequency, [].concat(freqs), t, dur);
  let node = o;
  if (filter) { const f = ctx.createBiquadFilter(); f.type = filter[0]; f.frequency.value = filter[1]; f.Q.value = filter[2] ?? 1; node = o.connect(f); }
  node.connect(env(vol, t, attack, dur, dest));
  o.start(t); o.stop(t + dur + .05);
  return o;
}
function hiss(type, freqs, dur, vol, t = ctx.currentTime, { q = 1, attack = .005, dest = dry } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
  sweep(f.frequency, [].concat(freqs), t, dur);
  s.connect(f).connect(env(vol, t, attack, dur, dest));
  s.start(t, rnd(0, 1.5)); s.stop(t + dur + .05);
}
const safe = fn => (...a) => { if (ctx) fn(...a); };

// ---------------------------------------------------------------- effects

export const ribbon = safe(() => { hiss('bandpass', [900, 4200, 1800], .75, .5, undefined, { q: 1.4, attack: .15 }); tone('sine', [300, 900], .5, .06); });
export const crackle = safe((dur = .8, vol = .5, low = 2200, high = 6500) => {
  for (let i = 0; i < dur * 45; i++) hiss('bandpass', rnd(low, high), rnd(.012, .05), vol * rnd(.3, 1), ctx.currentTime + rnd(0, dur), { q: 1.2, attack: .002 });
  hiss('bandpass', [low, high * .7], dur, vol * .25, undefined, { q: .7, attack: dur * .3 });
});
export const oink = safe((pitch = 1, vol = .7, muffled = false, t = ctx.currentTime) => {
  // Two grunts: a buzzing throat, chopped up quickly, through a snout-shaped pair of filters.
  [[0, .16, [150, 230, 170]], [.19, .26, [190, 330, 120]]].forEach(([at, dur, f]) => {
    const o = ctx.createOscillator(), chop = ctx.createOscillator(), depth = ctx.createGain(), am = ctx.createGain();
    o.type = 'sawtooth'; sweep(o.frequency, f.map(v => v * pitch), t + at, dur);
    chop.type = 'square'; chop.frequency.value = 34 * pitch; depth.gain.value = .4; am.gain.value = .6; chop.connect(depth).connect(am.gain);
    const e = env(vol, t + at, .015, dur);
    o.connect(am);
    (muffled ? [[320, 2, 1.4]] : [[650, 4, 1.6], [1500, 5, 1.1], [2700, 6, .5]]).forEach(([fr, q, g]) => {
      const b = ctx.createBiquadFilter(), v = ctx.createGain(); b.type = muffled ? 'lowpass' : 'bandpass'; b.frequency.value = fr * Math.sqrt(pitch); b.Q.value = q; v.gain.value = g; am.connect(b).connect(v).connect(e);
    });
    [o, chop].forEach(n => { n.start(t + at); n.stop(t + at + dur + .05); });
    if (!muffled) hiss('bandpass', 1100 * pitch, dur, vol * .25, t + at, { q: 2 });
  });
});
export const squeal = safe((vol = .3, t = ctx.currentTime, dur = .55) => {
  const o = tone('sawtooth', [800, 1700, 1500, 900], dur, vol * 2.2, t, { filter: ['bandpass', 1900, 1.2], attack: .03 });
  const v = ctx.createOscillator(), g = ctx.createGain(); v.frequency.value = 22; g.gain.value = 90; v.connect(g).connect(o.frequency); v.start(t); v.stop(t + dur);
});
export const boing = safe((base = 170, vol = .45) => {
  const t = ctx.currentTime, o = tone('triangle', [base * 1.6, base], .9, vol, t);
  const v = ctx.createOscillator(), g = ctx.createGain(); sweep(v.frequency, [22, 9], t, .9); sweep(g.gain, [base * .6, 4], t, .9); v.connect(g).connect(o.frequency); v.start(t); v.stop(t + .95);
});
export const clang = safe((base = 420, vol = .3, t = ctx.currentTime) => {
  [[1, 1, 1.1], [2.76, .7, .8], [5.4, .5, .5], [8.93, .3, .25]].forEach(([m, g, d]) => tone('sine', base * m, d, vol * g, t, { attack: .001 }));
  hiss('highpass', 3000, .05, vol, t);
});
export const thud = safe((vol = .8, t = ctx.currentTime) => { tone('sine', [150, 45], .22, vol, t); hiss('lowpass', [900, 200], .1, vol * .6, t); });
export const smack = safe((t = ctx.currentTime) => { hiss('bandpass', [2600, 500], .12, 1, t, { q: .8, attack: .001 }); tone('sine', [210, 50], .16, .8, t); });
export const jump = safe(() => tone('square', [240, 760], .26, .4, undefined, { filter: ['lowpass', 2200] }));
export const whistleDown = safe((dur = .8) => { const o = tone('sine', [1900, 1500, 380], dur, .28, undefined, { attack: .04 }), v = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; v.frequency.value = 7; g.gain.value = 22; v.connect(g).connect(o.frequency); v.start(t); v.stop(t + dur); });
export const scratch = safe(() => {
  const t = ctx.currentTime;
  hiss('bandpass', [700, 4200], .12, 1, t, { q: 3 }); hiss('bandpass', [3800, 500], .2, 1, t + .12, { q: 3 });
  tone('sawtooth', [180, 900, 120], .3, .22, t, { filter: ['bandpass', 1200, 1] });
});
export const plop = safe(() => { tone('sine', [220, 900], .1, .5); thud(.4, ctx.currentTime + .06); });
export const poof = safe(() => { hiss('lowpass', [3200, 180], 1.1, .9, undefined, { attack: .02 }); });
export const blip = safe(() => tone('triangle', [520, 780], .16, .4));

// ---------------------------------------------------------------- dance music: disco "Jingle Bells"

export const BPM = 128;
const spb = 60 / BPM;
const E5 = 76, G5 = 79, C5 = 72, D5 = 74, F5 = 77, G4 = 67;
const tune = [
  [E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2], [E5, 1], [G5, 1], [C5, 1.5], [D5, .5], [E5, 4],
  [F5, 1], [F5, 1], [F5, 1.5], [F5, .5], [F5, 1], [E5, 1], [E5, 1], [E5, .5], [E5, .5], [E5, 1], [D5, 1], [D5, 1], [E5, 1], [D5, 2], [G5, 2],
  [E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2], [E5, 1], [G5, 1], [C5, 1.5], [D5, .5], [E5, 4],
  [F5, 1], [F5, 1], [F5, 1.5], [F5, .5], [F5, 1], [E5, 1], [E5, 1], [E5, .5], [E5, .5], [G5, 1], [G5, 1], [F5, 1], [D5, 1], [C5, 2], [G4, 2],
];
const chords = 'CCCCFCDGCCCCFCGC';
const roots = { C: 36, F: 41, G: 43, D: 38 }, triads = { C: [60, 64, 67], F: [60, 65, 69], G: [59, 62, 67], D: [60, 62, 66] };
const byBeat = new Map(); { let b = 0; for (const [n, d] of tune) { byBeat.set(b, [n, d]); b += d; } }
let timer, bus, t0 = 0, step = 0;
function playStep(s, t) {
  const beat = (s / 2) % 64, chord = chords[Math.floor(beat / 4)], root = roots[chord], on = s % 2 === 0;
  if (on) { tone('sine', [160, 46], .2, .85, t, { dest: bus }); } else hiss('highpass', 7500, .07, .28, t, { dest: bus });
  if (on && beat % 2 === 1) { hiss('bandpass', 1700, .14, .6, t, { q: .7, dest: bus }); }
  hiss('highpass', 9500, .035, .14, t, { dest: bus });                                           // sleigh bells
  tone('sawtooth', midi(root + (on ? 0 : 12)), .2, .3, t, { dest: bus, filter: ['lowpass', 650, 3] });
  if (!on) triads[chord].forEach(n => tone('sawtooth', midi(n), .13, .055, t, { dest: bus, filter: ['lowpass', 2600] }));
  const m = byBeat.get(beat);
  if (m) { const d = Math.min(m[1] * spb * .85, .7); tone('square', midi(m[0]), d, .13, t, { dest: bus, filter: ['lowpass', 3200] }); tone('triangle', midi(m[0] + 12), d, .1, t, { dest: bus }); }
}
export const music = {
  start() {
    t0 = now() + .06; step = 0;
    if (!ctx) return;
    bus = ctx.createGain(); bus.gain.value = .42; bus.connect(dry);
    const ahead = () => { while (t0 + step * spb / 2 < ctx.currentTime + .18) { const t = t0 + step * spb / 2; if (t > ctx.currentTime - .02) playStep(step, Math.max(t, ctx.currentTime)); step++; } };
    ahead(); timer = setInterval(ahead, 40);
  },
  stop() {
    clearInterval(timer);
    if (bus) { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, .015); const b = bus; setTimeout(() => b.disconnect(), 300); bus = null; }
  },
  beat: () => Math.max(0, (now() - t0) / spb),
  renderStep(s, t, dest) { bus = dest || ctx.createGain(); if (!dest) { bus.gain.value = .42; bus.connect(dry); } playStep(s, t); },
};

// ---------------------------------------------------------------- the choir

const vowels = {
  a: [[800, 1, 8], [1150, .55, 9], [2900, .2, 12], [3500, .1, 13]],
  e: [[420, 1, 8], [1900, .32, 12], [2600, .25, 12], [3400, .1, 13]],
  u: [[330, 1, 7], [760, .28, 9], [2500, .04, 12], [3300, .02, 13]],
};
// syllable, length in beats, soprano, alto, tenor, bass
const D = [74, 69, 66, 50], A = [69, 66, 62, 50], hallelujah = [
  ['a', 1.5, ...D], ['e', .5, ...A], ['u', .5, 71, 67, 62, 43], ['a', 1.5, ...A],
  ['a', 1.5, ...D], ['e', .5, ...A], ['u', .5, 71, 67, 62, 43], ['a', 1.5, ...A],
  ['a', .5, ...D], ['e', .25, ...D], ['u', .25, ...D], ['a', 1, 73, 69, 64, 45], ['a', .5, ...D], ['e', .25, ...D], ['u', .25, ...D], ['a', 1, 73, 69, 64, 45],
  ['a', 1, 74, 71, 67, 43], ['e', 1, 74, 71, 67, 43], ['u', 1, 74, 71, 67, 43], ['a', 5, 74, 69, 66, 38],
];
const choirBeat = .5;
export const choirLength = hallelujah.reduce((s, h) => s + h[1], 0) * choirBeat;
// Times (in seconds from the start) at which the singers open their mouths, for the drawing.
export const syllables = (() => { let t = 0; return hallelujah.map(h => { const s = { at: t, dur: h[1] * choirBeat, open: h[0] === 'a' ? 1 : h[0] === 'e' ? .7 : .45 }; t += s.dur; return s; }); })();
export const choir = safe((t = ctx.currentTime + .05) => {
  [0, 1, 2, 3].forEach(part => {
    const level = [.5, .42, .46, .6][part], pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    if (pan.pan) pan.pan.value = [-.35, .35, -.15, .15][part];
    const amp = ctx.createGain(); amp.gain.value = 0; amp.connect(pan); pan.connect(dry); pan.connect(wet);
    const bands = vowels.a.map(([f, g, q]) => { const b = ctx.createBiquadFilter(), v = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.value = g; b.connect(v).connect(amp); return { b, v }; });
    // Four slightly different singers per part.
    const singers = [-9, -3, 4, 10].map(cents => {
      const o = ctx.createOscillator(), vib = ctx.createOscillator(), depth = ctx.createGain(); o.type = 'sawtooth'; o.detune.value = cents + rnd(-2, 2);
      vib.frequency.value = rnd(4.7, 5.8); depth.gain.value = rnd(12, 20); vib.connect(depth).connect(o.detune);
      const g = ctx.createGain(); g.gain.value = .5; o.connect(g); bands.forEach(({ b }) => g.connect(b));
      o.start(t); vib.start(t); o.stop(t + choirLength + 1.6); vib.stop(t + choirLength + 1.6);
      return o;
    });
    let at = t;
    hallelujah.forEach(([v, beats, ...notes], i) => {
      const dur = beats * choirBeat, last = i === hallelujah.length - 1;
      singers.forEach(o => o.frequency.setTargetAtTime(midi(notes[part]), at, .012));
      bands.forEach(({ b, v: g }, k) => { b.frequency.setTargetAtTime(vowels[v][k][0], at, .035); g.gain.setTargetAtTime(vowels[v][k][1], at, .035); });
      const loud = level * (beats >= 1 ? 1 : .85);
      amp.gain.setTargetAtTime(loud, at, i % 4 ? .02 : .04);
      if (last) amp.gain.setTargetAtTime(0, at + dur - .5, .45); else if (v === 'a' && i % 4 === 3) amp.gain.setTargetAtTime(0, at + dur - .1, .04); else amp.gain.setTargetAtTime(loud * .55, at + dur - .05, .02);
      if (v === 'a' && i % 4 === 0) hiss('bandpass', 1500, .07, .07 * level, at, { q: .8, dest: wet });   // the breathy "h"
      at += dur;
    });
  });
  tone('sine', [73.4, 73.4], choirLength + 1, .12, t, { attack: .5 });                              // organ pedal
});
