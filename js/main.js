// The story, from the wrapped gift to both presents. Units are drawing units with (0, 0) in the middle of the screen.
import * as art from './art.js';
import * as sound from './audio.js';
import { makePig, stand, cheer, crouch, tuck, freeze, dancePose, blend } from './pig.js';

const { gsap } = window, { C, G } = art;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), stage = $('#stage'), hot = $('#hot'), card = $('#card'), holyEl = $('#holy'), live = $('#live');
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const wait = s => new Promise(r => gsap.delayedCall(s, r));
// Both skip the page update when nothing changed, which keeps phones smooth.
const at = (el, x, y, r = 0, sx = 1, sy = sx) => { const v = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`; if (el.lastT !== v) { el.lastT = v; el.setAttribute('transform', v); } };
const show = (el, on) => { if (el.lastShow !== !!on) { el.lastShow = !!on; el.style.display = on ? '' : 'none'; } };

let W = 390, H = 844, U = 1;

// ---------------------------------------------------------------- the stage, back to front

stage.innerHTML = `<defs>${art.steelGradient}${art.paperPattern()}
  <radialGradient id="edge" cx=".45" cy=".42" r=".75"><stop offset=".55" stop-color="#5a0010" stop-opacity="0"/><stop offset="1" stop-color="#3c000a" stop-opacity=".5"/></radialGradient>
  <clipPath id="potClip"><path d="M-700,-2500 H700 V-250 H72 V-6 H-72 V-250 H-700 Z"/></clipPath></defs>
<g id="scene">
  <g id="pools"></g><g id="hamG">${art.hamOnPlatter()}</g><g id="choir"></g>
  <g id="bagBack">${art.toteBack}</g><g id="inBag"></g><g id="bagFront">${art.toteFront}</g><g id="shakeLines"></g>
  <g id="potHome"><g id="pot">${art.potBack}<g id="coil"></g><g clip-path="url(#potClip)"><g id="inPot"></g></g>${art.potFront}</g></g>
  <g id="lid">${art.potLid}</g><g id="thermo">${art.thermometer}</g>
  <g id="notes"></g><g id="front"><g id="pig"></g></g><g id="flyingHat">${art.hat}</g>
  <g id="ticks"></g><g id="cloud"></g><g id="words"></g>
</g><g id="paperG"></g>`;
const el = Object.fromEntries([...stage.querySelectorAll('[id]')].map(e => [e.id, e]));
el.dive = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.dive.innerHTML = art.pigDive; el.inPot.append(el.dive);
const diveLegs = ['l', 'r'].map(k => el.dive.querySelector(`[data-leg="${k}"]`));
const pig = makePig(el.pig);

// Everything that moves is a plain object; draw() puts it on screen every frame.
const bag = { x: 0, y: 150, r: 0, s: .84, sx: 1, sy: 1, on: false };
const pot = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, on: false };
const lid = { x: 0, y: 0, r: 0, s: 1, on: false, fixed: false };
const thermo = { x: 0, y: 0, r: 0, s: .8, on: false, fixed: false };
const coil = { on: false, k: 1 }, dive = { on: false, y: 0, r: 0, legs: 0, kick: 0 };
const cap = { x: 0, y: 0, r: 0, s: 1, on: false };
const ham = { x: -8, y: -50, s: .86, r: 0, on: false }, holy = { a: 0, y: -50 };
const quake = { v: 0 };
let pigOn = false, dancing = false, singing = null;

function fit() {
  const vw = innerWidth, vh = innerHeight;
  U = Math.min(vw / 390, vh / 700); W = vw / U; H = vh / U;
  stage.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`);
  document.documentElement.style.setProperty('--u', `${U}px`);
  buildPaper(); buildChoirCloud();
  if (scene === 'gifts') placeGifts();
}

// ---------------------------------------------------------------- wrapping paper, ribbon and bow

const bow = { s: 1, loop: 1, small: 1, tail: 1, fall: 0, knot: 1, knotR: 0, strands: 0, out: 0, bands: 0 };
const flaps = [{ k: 1 }, { k: 1 }, { k: 1 }, { k: 1 }], paper = { s: 1, on: true, open: false };
// Four loose ribbon ends, each a start point plus four curves, as drawn in the mock-up.
const strandShapes = [
  [[-7, -2, -75, -70, -155, -100, -129, -174, -107, -230, -29, -186, -65, -132, -99, -82, -167, -100, -225, -48], [-1, -.25]],
  [[5, 4, 67, 70, 157, 70, 141, 156, 127, 226, 41, 204, 67, 140, 91, 86, 165, 160, 225, 120], [1, .25]],
  [[1, -4, 35, -70, 105, -50, 117, -120, 127, -186, 55, -250, 101, -304], [.3, -1]],
  [[1, 4, -35, 70, -103, 70, -111, 160, -117, 240, -45, 280, -91, 360], [-.3, 1]],
];
let flapGeo = [], p = {};
function buildPaper() {
  const rx = W * .402, ry = H * .375, hw = W / 2, hh = H / 2, T = [0, -ry], R = [rx, 0], B = [0, ry], L = [-rx, 0], c = [0, 0];
  const refl = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy); return [2 * (a[0] + t * dx) - q[0], 2 * (a[1] + t * dy) - q[1]]; };
  const xy = q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  const backs = ['#fbe9d2', '#ecd2b0', '#f3dcbe', '#fff3e2'];
  flapGeo = [[T, R], [R, B], [B, L], [L, T]].map(([a, b]) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], q = refl(c, a, b);
    const bulge = e => { const m = [(e[0] + q[0]) / 2, (e[1] + q[1]) / 2]; return refl([m[0] * 1.1, m[1] * 1.1], a, b); };
    const toward = (e, k) => [lerp(e[0], 0, k), lerp(e[1], 0, k)];
    return { a, n, front: `M${xy(a)} L${xy(b)} L0,0 Z`, back: `M${xy(a)} Q${xy(bulge(a))} 0,0 Q${xy(bulge(b))} ${xy(b)} Z`, fold: `M${xy(a)} L${xy(b)} L${xy(toward(b, .28))} L${xy(toward(a, .28))} Z` };
  });
  const band = (x, y, w, h, vertical) => {
    const strip = (o, t, f) => vertical ? `<rect x="${x + o}" y="${y}" width="${t}" height="${h}" fill="${f}"/>` : `<rect x="${x}" y="${y + o}" width="${w}" height="${t}" fill="${f}"/>`;
    return `<rect x="${x + (vertical ? 7 : 0)}" y="${y + (vertical ? 0 : 9)}" width="${w}" height="${h}" fill="#3a0008" opacity=".28"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.gold}" stroke="${C.goldInk}" stroke-width="4"/>${strip(8, 9, C.goldLight)}${strip(48, 7, C.goldShade)}`;
  };
  const edge = `<rect x="${-hw}" y="${-hh}" width="${W}" height="${H}" fill="url(#edge)"/>`, whole = `<rect x="${-hw}" y="${-hh}" width="${W}" height="${H}" fill="url(#paper)"/>`;
  const strand = strandShapes.map((_, i) => `<g data-strand>${art.ribbonStrokes(i < 2 ? 40 : 34).map(([s, w]) => `<path fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`).join('')}</g>`).join('');
  const bowParts = `<g data-small="-1">${art.bowSmall}</g><g data-small="1">${art.bowSmall}</g><g data-loop="-1">${art.bowLoop}</g><g data-loop="1">${art.bowLoop}</g>`;
  const tails = `<g data-tail="1">${art.bowTail}</g><g data-tail="-1">${art.bowTail}</g>`;
  el.paperG.innerHTML = `<g data-whole>${whole}${edge}</g>
    <g data-holed><path fill-rule="evenodd" fill="url(#paper)" d="M${-hw},${-hh} H${hw} V${hh} H${-hw} Z M${xy(T)} L${xy(R)} L${xy(B)} L${xy(L)} Z"/><path fill-rule="evenodd" fill="url(#edge)" d="M${-hw},${-hh} H${hw} V${hh} H${-hw} Z M${xy(T)} L${xy(R)} L${xy(B)} L${xy(L)} Z"/>
    ${flapGeo.map((f, i) => `<g data-flap><path data-front d="${f.front}" fill="url(#paper)" stroke="#8c0d1a" stroke-width="1.5"/><g data-back><path d="${f.back}" fill="${backs[i]}" stroke="#8a5a3a" stroke-width="4" stroke-linejoin="round"/><path d="${f.fold}" fill="#d9b78c" opacity=".6"/></g></g>`).join('')}</g>
    <g data-band="0,-1">${band(-31, -hh - 6, 62, hh + 6, true)}</g><g data-band="0,1">${band(-31, 0, 62, hh + 6, true)}</g><g data-band="-1,0">${band(-hw - 6, -31, hw + 6, 62, false)}</g><g data-band="1,0">${band(0, -31, hw + 6, 62, false)}</g>
    <g data-bow><g opacity=".28" transform="translate(9 12)">${art.silhouette(tails + bowParts + `<g data-knot>${art.bowKnot}</g>`)}</g>${strand}${tails}${bowParts}<g data-knot>${art.bowKnot}</g></g>`;
  const all = s => [...el.paperG.querySelectorAll(s)];
  p = { whole: all('[data-whole]')[0], holed: all('[data-holed]')[0], flaps: all('[data-flap]'), bands: all('[data-band]'), bow: all('[data-bow]')[0], strands: all('[data-strand]').map(g => [...g.children]), small: all('[data-small]'), loop: all('[data-loop]'), tail: all('[data-tail]'), knot: all('[data-knot]') };
}
function drawPaper(t) {
  show(el.paperG, paper.on); if (!paper.on) return;
  at(el.paperG, 0, 0, 0, paper.s);
  show(p.whole, !paper.open); show(p.holed, paper.open);
  if (paper.open) p.flaps.forEach((f, i) => {
    const { a, n } = flapGeo[i], k = flaps[i].k, m = (k - 1), A = 1 + m * n[0] ** 2, Bm = m * n[0] * n[1], D = 1 + m * n[1] ** 2;
    f.setAttribute('transform', `matrix(${A} ${Bm} ${Bm} ${D} ${a[0] - A * a[0] - Bm * a[1]} ${a[1] - Bm * a[0] - D * a[1]})`);
    show(f.children[0], k > 0); show(f.children[1], k <= 0);
  });
  p.bands.forEach(b => { const [x, y] = b.dataset.band.split(',').map(Number); show(b, bow.bands < 1); at(b, x * bow.bands * W * .62, y * bow.bands * H * .62); });
  show(p.bow, bow.bands < 1 || bow.out < 1); at(p.bow, 0, 0, 0, 1.04 * bow.s);
  p.loop.forEach(g => { show(g, bow.loop > .02); at(g, 0, 0, 0, g.dataset.loop * bow.loop, .3 + .7 * bow.loop); });
  p.small.forEach(g => { const d = +g.dataset.small; show(g, bow.small > .02); at(g, 0, 0, 62 * d, d * bow.small, bow.small); });
  p.tail.forEach(g => { show(g, bow.fall < 1); at(g, 0, bow.fall * H * .8, 0, +g.dataset.tail, bow.tail); });
  p.knot.forEach(g => { show(g, bow.knot > .01); at(g, 0, 0, bow.knotR, bow.knot); });
  p.strands.forEach((lines, i) => {
    show(lines[0].parentNode, bow.strands > 0 && bow.out < 1);
    if (!(bow.strands > 0)) return;
    const [pts, dir] = strandShapes[i], q = pts.map((v, j) => v * (1 - .25 * bow.out) + (j > 1 ? Math.sin(t * 7 + j * .9 + i) * 5 * bow.strands : 0) + dir[j % 2] * bow.out * (j % 2 ? H : W) * .95);
    let d = `M${q[0].toFixed(1)},${q[1].toFixed(1)}`; for (let j = 2; j < q.length; j += 6) d += ` C${q.slice(j, j + 6).map(v => v.toFixed(1)).join(',')}`;
    lines.forEach(l => { l.setAttribute('d', d); l.setAttribute('stroke-dasharray', bow.strands < 1 ? `${bow.strands} 2` : 'none'); });
  });
}
function openTimeline() {
  const tl = gsap.timeline({ paused: true });
  tl.to(bow, { s: .9, duration: .12, ease: 'power2.out' }).to(bow, { s: 1.04, duration: .2, ease: 'back.out(3)' })
    .to(bow, { loop: 0, duration: 1.15, ease: 'power2.in' }, .3).to(bow, { small: 0, duration: .8, ease: 'power2.in' }, .35).to(bow, { tail: 1.55, duration: 1.1, ease: 'power1.in' }, .3)
    .to(bow, { strands: 1, duration: 1.05, ease: 'power1.out' }, .6).to(bow, { fall: 1, duration: .55, ease: 'power2.in' }, 1.35)
    .to(bow, { knotR: 200, duration: .6, ease: 'power1.in' }, 1.35).to(bow, { knot: 0, duration: .5, ease: 'back.in(2.5)' }, 1.45)
    .to(bow, { out: 1, duration: .95, ease: 'power2.in' }, 1.9).to(bow, { bands: 1, duration: .7, ease: 'power2.in' }, 2.15)
    .set(paper, { open: true }, 2.86);
  flaps.forEach((f, i) => tl.to(f, { k: -1, duration: .75, ease: 'power2.inOut' }, 2.88 + i * .17));
  tl.fromTo(bag, { s: .5, y: 95 }, { s: .84, y: 150, duration: 1.15, ease: 'power2.inOut', immediateRender: false }, 3.85)
    .to(paper, { s: 3.6, duration: 1.15, ease: 'power2.in' }, 3.85).set(paper, { on: false }, 5);
  return tl;
}

// ---------------------------------------------------------------- choir, smoke and other extras

let singers = [], choirY = 1;
function buildChoirCloud() {
  let puffs = '', y = 0;
  const xs = []; for (let x = -W / 2 - 10, i = 0; x < W / 2 + 60; x += 62, i++) xs.push([x, [54, 44, 56, 46, 58][i % 5]]);
  puffs += xs.map(([x, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="#c9b98a" stroke-width="8"/>`).join('') + xs.map(([x, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff"/>`).join('');
  const side = Math.min(W / 2 - 71, 170);
  el.choir.innerHTML = [[-side, -100, .56, -5], [side, -100, .56, 5], [0, -120, .68, 0]].map(([x, yy, s, r]) => `<g data-singer transform="translate(${x} ${yy}) rotate(${r}) scale(${s})"><g>${art.angelPig()}</g></g>`).join('')
    + `${puffs}<rect x="${-W / 2}" y="0" width="${W}" height="200" fill="#ffffff"/>`;
  singers = [...el.choir.querySelectorAll('[data-singer]')].map(g => ({ g: g.firstElementChild, mouth: g.querySelector('[data-mouth]'), wings: [...g.querySelectorAll('[data-wing]')] }));
}
const lines = (list, c = '#ffffff', w = 5) => list.map(d => art.P(d, 'none', c, w)).join('');
el.shakeLines.innerHTML = lines(['M-175,-150 C-187,-122 -187,-90 -175,-62', 'M-153,-138 C-163,-114 -163,-94 -153,-72', 'M175,-170 C187,-142 187,-110 175,-82', 'M154,-158 C164,-134 164,-114 154,-92']);
el.ticks.innerHTML = lines(['M-22,-6 L-36,-22', 'M0,-14 L0,-36', 'M22,-6 L36,-22'], C.goldLight, 6);

const puffs = [];
{
  let back = '', front = '';
  // Three layers of puffs: outline and fill are separate so the puffs melt into one cloud.
  [[132, 190, 0, 15, 56, '#b9c0c9', C.ink, 12], [118, 172, -12, 12, 54, '#dfe4e9', '#8b95a1', 6], [86, 128, -26, 9, 46, '#ffffff', '#c3cad2', 5]].forEach(([rx, ry, oy, n, r, fill, ink, w], layer) => {
    let a = '', b = '';
    for (let i = 0; i < n; i++) {
      const ang = layer * .3 + 2 * Math.PI * i / n;
      puffs.push({ x: rx * Math.cos(ang), y: oy + ry * Math.sin(ang), r: r * [1, .78, 1.12, .86, 1.05, .8][i % 6], ph: rnd(0, 6), ang, layer });
      a += `<circle data-p fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`; b += `<circle data-q fill="${fill}"/>`;
    }
    front += `<g>${a}${b}<ellipse data-core cy="${oy}" rx="${rx}" ry="${ry}" fill="${fill}"/></g>`;
  });
  el.cloud.innerHTML = `<g data-bits><g data-bit>${art.trotter}</g><g data-bit>${art.spring(5, 30, 18)}</g><g data-bit>${art.punch}</g></g>${front}`;
}
const cloud = { on: false, k: 0, y: 0, burst: 0 }, pEls = [...el.cloud.querySelectorAll('[data-p]')], qEls = [...el.cloud.querySelectorAll('[data-q]')], cores = [...el.cloud.querySelectorAll('[data-core]')], bits = [...el.cloud.querySelectorAll('[data-bit]')];
function drawCloud(t) {
  show(el.cloud, cloud.on); if (!cloud.on) return;
  const j = calm ? .3 : 1; at(el.cloud, Math.sin(t * 31) * 5 * j * (1 - cloud.burst), cloud.y + Math.cos(t * 27) * 5 * j * (1 - cloud.burst), 0, cloud.k);
  el.cloud.style.opacity = 1 - cloud.burst ** 2;
  puffs.forEach((f, i) => {
    const w = 1 + Math.sin(t * 11 + f.ph) * .09 * j, far = cloud.burst * 260, x = f.x * w + Math.cos(f.ang) * far, y = f.y * w + Math.sin(f.ang) * far, r = f.r * (1 + Math.sin(t * 14 + f.ph * 2) * .08 * j) * (1 - cloud.burst * .55);
    for (const c of [pEls[i], qEls[i]]) { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', r.toFixed(1)); }
  });
  cores.forEach(c => { c.style.opacity = cloud.burst > 0 ? Math.max(0, 1 - cloud.burst * 4) : 1; });
  // A trotter, the spring and a fist keep poking out in turn.
  [[-88, -172, -16], [104, -180, 28], [104, 186, 128]].forEach(([x, y, r], i) => { const out = Math.max(0, Math.sin(t * 3.1 + i * 2.1)); show(bits[i], !cloud.burst); at(bits[i], x * (.72 + .3 * out), y * (.72 + .3 * out), r + Math.sin(t * 21 + i) * 12 * j); });
}
function popWord([text, size, fill, back], x, y) {
  const g = document.createElementNS(stage.namespaceURI, 'g'); g.innerHTML = art.word(text, size, fill, back); el.words.append(g);
  const o = { s: 0, r: rnd(-14, 14), a: 1 }, paint = () => { at(g, x, y, o.r, Math.max(0, o.s)); g.style.opacity = o.a; };
  gsap.timeline({ onUpdate: paint, onComplete: () => g.remove() }).to(o, { s: rnd(.95, 1.15), duration: .22, ease: 'back.out(3)' }).to(o, { r: `+=${rnd(-6, 6)}`, duration: .5 }).to(o, { s: 1.3, a: 0, duration: .16, ease: 'power1.in' });
}
function floatNote(x, y, color) {
  const g = document.createElementNS(stage.namespaceURI, 'g'); g.innerHTML = art.note(color, Math.random() < .5); el.notes.append(g);
  const o = { k: 0 }, side = pick([-1, 1]) * rnd(15, 40);
  gsap.to(o, { k: 1, duration: rnd(1.5, 2.2), ease: 'power1.out', onUpdate: () => { at(g, x + Math.sin(o.k * 5) * side, y - o.k * 130, Math.sin(o.k * 7) * 14, .9); g.style.opacity = Math.min(1, 4 * (1 - o.k), o.k * 8); }, onComplete: () => g.remove() });
}

// ---------------------------------------------------------------- the dance

const route = [[0, 1], [.95, .72], [1, -.05], [.72, -.95], [-.1, -.8], [-.8, -1], [-1, -.1], [-.9, .8], [.1, .62], [1, 1], [.9, .1], [-.05, -1], [-1, -.65], [-.7, .95]];
const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
function drawDance() {
  const beat = sound.music.beat(), n = route.length, seg = beat / 2, i = Math.floor(seg), k = seg - i, w = j => route[((i + j) % n + n) % n];
  const from = i === 0 ? w(0) : w(-1), nx = clamp(spline(from[0], w(0)[0], w(1)[0], w(2)[0], k), -1, 1), ny = clamp(spline(from[1], w(0)[1], w(1)[1], w(2)[1], k), -1.05, 1.05);
  pig.s = lerp(.54, .82, (ny + 1) / 2);
  pig.x = nx * (W / 2 - 96); pig.y = lerp(-H / 2 + 128, H / 2 - 132, (ny + 1) / 2) - Math.abs(Math.sin(Math.PI * beat)) * 26 * pig.s;
  pig.squash = 1 - .1 * Math.max(0, Math.cos(Math.PI * 2 * beat)); pig.pose = dancePose(beat);
  const spin = beat % 16; pig.flip = spin > 14 ? Math.cos((spin - 14) * Math.PI * 2) || .01 : 1;
  bag.sy = 1 + .035 * Math.cos(Math.PI * 2 * beat); bag.sx = 1 / bag.sy; bag.r = Math.sin(Math.PI * beat) * 3;
}

// ---------------------------------------------------------------- draw everything, every frame

let target = null;
const drawBag = () => [el.bagBack, el.bagFront].forEach(g => { show(g, bag.on); at(g, bag.x, bag.y, bag.r, bag.s * bag.sx, bag.s * bag.sy); });
const onPot = (x, y) => { const a = pot.r * Math.PI / 180, px = x * pot.s * pot.sx, py = y * pot.s * pot.sy; return [pot.x + px * Math.cos(a) - py * Math.sin(a), pot.y + px * Math.sin(a) + py * Math.cos(a)]; };
function draw(t) {
  drawPaper(t);
  if (paper.on && !paper.open && scene === 'wrapped') return placeHot();
  if (dancing) drawDance();
  drawBag();
  show(el.pig, pigOn); if (pigOn) pig.render();
  show(el.pot, pot.on);
  if (pot.on) at(el.pot, pot.x, pot.y, pot.r, pot.s * pot.sx, pot.s * pot.sy);
  show(el.coil, coil.on); if (coil.on) at(el.coil, 0, -250, Math.sin(t * 16) * 6 * (coil.k - 1), 1, coil.k);
  show(el.dive, dive.on); if (dive.on) { at(el.dive, 0, -250 + dive.y, dive.r + Math.sin(t * 19) * 5 * dive.kick, 1.02); diveLegs.forEach((g, i) => g.setAttribute('transform', `rotate(${(i ? -1 : 1) * dive.legs * 26 + Math.sin(t * 24 + i * 2.4) * 20 * dive.kick} ${i ? 26 : -24} -70)`)); }
  if (lid.fixed) { [lid.x, lid.y] = onPot(0, -254); lid.r = pot.r; lid.s = pot.s; } show(el.lid, lid.on); at(el.lid, lid.x, lid.y, lid.r, lid.s);
  if (thermo.fixed) { [thermo.x, thermo.y] = onPot(0, -340); thermo.r = pot.r; thermo.s = pot.s * .8; } show(el.thermo, thermo.on); at(el.thermo, thermo.x, thermo.y, thermo.r, thermo.s);
  show(el.flyingHat, cap.on); at(el.flyingHat, cap.x, cap.y, cap.r, cap.s);
  show(el.hamG, ham.on); if (ham.on) at(el.hamG, ham.x, ham.y + Math.sin(t * 1.6) * 5, Math.sin(t * 1.1) * 1.5, ham.s);
  holyEl.style.visibility = holy.a > 0 ? 'visible' : 'hidden'; holyEl.style.opacity = holy.a; holyEl.style.transform = `translateY(${holy.y * U}px)`;
  show(el.choir, choirY < 1); if (choirY < 1) {
    at(el.choir, 0, H / 2 - 40 + choirY * 320);
    const s = singing === null ? null : sound.syllables.find(y => { const q = sound.now() - singing; return q >= y.at && q < y.at + y.dur - .06; });
    singers.forEach((a, i) => { at(a.g, 0, Math.sin(t * 2 + i) * 5); a.open = lerp(a.open ?? .2, s ? s.open : .15, .35); a.mouth.setAttribute('transform', `translate(0 33) scale(${.75 + .35 * a.open} ${a.open * 1.25})`); a.wings.forEach((g, k) => g.setAttribute('transform', `rotate(${(k ? -1 : 1) * Math.sin(t * 5 + i) * 7} ${k ? 44 : -44} 40)`)); });
  }
  drawCloud(t);
  const q = quake.v * (calm ? 0 : 1); at(el.scene, rnd(-q, q), rnd(-q, q));
  placeHot();
}
let scene = 'wrapped';
gsap.ticker.add(t => draw(t));

// ---------------------------------------------------------------- tapping. One invisible button follows whatever can be pressed.

const spots = { bow: () => [0, 20, 370, 330], bag: () => [bag.x, bag.y - 170 * bag.s, 340 * bag.s, 390 * bag.s], pig: () => [pig.x, pig.y - 25 * pig.s, 270 * pig.s, 360 * pig.s] };
const labels = { bow: 'Maak de strik los', bag: 'Tik op de tas', pig: 'Tik op het varken' };
function placeHot() {
  if (!target) return;
  const [x, y, w, h] = spots[target](), bw = Math.max(w * U, 48), bh = Math.max(h * U, 48);
  hot.style.width = `${bw}px`; hot.style.height = `${bh}px`; hot.style.transform = `translate(${innerWidth / 2 + x * U - bw / 2}px, ${innerHeight / 2 + y * U - bh / 2}px)`;
}
// Wait until `what` is pressed; every few seconds `nudge` hints that it can be.
function tap(what, nudge, every = 4) {
  target = what; hot.disabled = false; hot.setAttribute('aria-label', labels[what]); placeHot();
  return new Promise(done => {
    let hint; const again = () => { hint = gsap.delayedCall(every, () => { nudge(); again(); }); }; if (nudge) again();
    // pointerdown catches a moving pig better than click; click still serves the keyboard.
    const go = () => { hot.removeEventListener('pointerup', go); hot.removeEventListener('pointerdown', quick); hot.removeEventListener('click', go); hint && hint.kill(); sound.start(); target = null; hot.disabled = true; done(); };
    const quick = e => { if (what === 'pig') { e.preventDefault(); go(); } };
    hot.addEventListener('pointerdown', quick); hot.addEventListener('click', go);
  });
}
const say = text => { live.textContent = text; };

// ---------------------------------------------------------------- the scenes

const bagShake = (power = 1) => gsap.timeline()
  .to(bag, { keyframes: { r: [0, -6, 6, -5, 5, -3, 0].map(v => v * power) }, duration: .75, ease: 'none' })
  .to(bag, { keyframes: { sy: [1, .95, 1.05, .97, 1.03, 1] }, duration: .75, ease: 'none' }, 0)
  .set(el.shakeLines, { opacity: 1 }, .05).set(el.shakeLines, { opacity: 0 }, .7);
const squash = (o, amount = .82) => gsap.timeline().to(o, { squash: amount, duration: .07 }).to(o, { squash: 1, duration: .45, ease: 'elastic.out(1.1,.45)' });
const poseTo = (pose, duration, ease = 'power1.out') => gsap.to(pig.pose, { ...pose, duration, ease });
const hopTo = (o, x, y, height, duration, extra = {}) => { const y0 = o.y, k = { v: 0 }, x0 = o.x; return gsap.timeline().to(k, { v: 1, duration, ease: 'none', onUpdate: () => { o.x = lerp(x0, x, k.v); o.y = lerp(y0, y, k.v) - Math.sin(Math.PI * k.v) * height; } }).to(o, { ...extra, duration, ease: 'none' }, 0); };

let opening;
function reset() {
  Object.assign(bag, { x: 0, y: 95, r: 0, s: .5, sx: 1, sy: 1, on: true }); Object.assign(pot, { on: false, r: 0, s: 1, sx: 1, sy: 1 });
  Object.assign(lid, { on: false, fixed: false }); Object.assign(thermo, { on: false, fixed: false }); Object.assign(coil, { on: false, k: 1 }); Object.assign(dive, { on: false, y: 0, r: 0, legs: 0, kick: 0 });
  cap.on = false; ham.on = false; Object.assign(holy, { a: 0, y: -50 }); choirY = 1; singing = null; pigOn = false; dancing = false; cloud.on = false; quake.v = 0; el.pools.innerHTML = '';
  Object.assign(pig, { r: 0, flip: 1, squash: 1, aim: null, s: .3 }); pig.pointing(false); pig.hat(true); pig.face('happy'); el.shakeLines.style.opacity = 0; show(el.ticks, false);
}

async function wrapped() {
  scene = 'wrapped'; say('Een ingepakt cadeau met een gouden strik.');
  await tap('bow', () => gsap.timeline().to(bow, { keyframes: { s: [1, 1.05, .97, 1.03, 1] }, duration: .7 }));
  scene = 'opening'; say('De strik gaat los en het papier vouwt open.');
  if (!opening) opening = openTimeline();
  gsap.delayedCall(.3, sound.ribbon); gsap.delayedCall(1.9, sound.ribbon); [2.9, 3.25].forEach(d => gsap.delayedCall(d, () => sound.crackle(.8, .55))); gsap.delayedCall(3.95, () => sound.crackle(1, .35, 1200, 4000));
  await opening.timeScale(1).play(0);
}

async function shakingBag() {
  scene = 'bag'; say('Een tas van Trader Joe\'s. Hij schudt, er zit iets in.');
  $('meta[name=theme-color]').content = '#000000';
  const burst = () => { at(el.shakeLines, bag.x, bag.y, 0, bag.s); bagShake(); sound.crackle(.6, .3, 900, 2600); if (Math.random() < .7) sound.oink(rnd(.8, 1.05), .9, true); };
  burst(); await tap('bag', burst, 1.7);
  gsap.killTweensOf(bag); el.shakeLines.style.opacity = 0; bag.r = 0;
}

async function pigJumpsOut() {
  scene = 'jump'; say('Er springt een varken uit!');
  sound.crackle(.3, .5, 900, 2600);
  await gsap.timeline().to(bag, { sy: .78, sx: 1.1, duration: .16, ease: 'power2.out' }).to(bag, { sy: 1.12, sx: .95, duration: .1 });
  el.inBag.append(el.pig); pigOn = true; Object.assign(pig, { x: bag.x, y: bag.y - 80, s: .42, r: 0 }); pig.pose = { ...tuck };
  sound.jump(); sound.boing(200, .3);
  gsap.to(bag, { sy: 1, sx: 1, duration: .8, ease: 'elastic.out(1,.4)' });
  await gsap.to(pig, { y: Math.max(bag.y - 400, -H / 2 + 125), s: .68, duration: .42, ease: 'power2.out' });
  el.front.append(el.pig); sound.oink(1.1, .8);
  gsap.to(bag, { s: .68, y: 120, duration: .5, ease: 'power2.inOut' });
  await gsap.to(pig, { x: 0, y: H / 2 - 132, s: .82, r: 360, duration: .55, ease: 'power2.in' });
  pig.r = 0; sound.thud(); squash(pig, .72); await poseTo(cheer, .28, 'back.out(2)');
  await wait(.15);
}

async function dance() {
  scene = 'dance'; say('Het varken danst over het hele scherm.');
  sound.music.start(); dancing = true;
  const sing = gsap.timeline({ repeat: -1 }).call(() => floatNote(pig.x + rnd(-60, 60), pig.y - 90 * pig.s, pick([C.goldLight, '#8fd3ff', '#ff9db0'])), null, .1).to({}, { duration: .45 });
  // Give the dance a moment before the pig can be stopped, so a double tap doesn't skip it.
  await wait(1.2); await tap('pig');
  sing.kill(); dancing = false; sound.music.stop(); sound.scratch();
}

async function pigPoints() {
  scene = 'point'; say('Het varken staat stil en wijst naar de tas.');
  Object.assign(pig, { flip: 1, r: 0 }); pig.face('shock'); bag.r = 0; bag.sx = bag.sy = 1;
  poseTo(freeze, .1); squash(pig, .8);
  show(el.ticks, true); at(el.ticks, pig.x - 8 * pig.s, pig.y - 200 * pig.s, 0, pig.s * 1.2); gsap.delayedCall(.75, () => show(el.ticks, false));
  await wait(.95);
  // The pig stays put. If it stopped in front of the bag, the bag hops out of the way.
  const size = Math.max(pig.s, .7), py = clamp(pig.y, -H / 2 + 150, H / 2 - 110);
  gsap.to(pig, { s: size, x: clamp(pig.x, -W / 2 + 100, W / 2 - 100), y: py, duration: .25 });
  const bagMid = bag.y - 126;
  if (Math.abs(pig.x - bag.x) < 185 && Math.abs(py - bagMid) < 118 + 150 * size) {
    // Whichever side of the pig has more room.
    const above = py > bagMid + 20 || py > 40, y = above ? Math.max(py - 205 * size - 8, -H / 2 + 262) : Math.min(py + 145 * size + 262, H / 2 - 24); sound.jump();
    await hopTo(bag, clamp(-pig.x * .5, -W / 2 + 118, W / 2 - 118), y, 60, .45); sound.thud(.5);
  }
  const bx = bag.x, by = bag.y - 110 * bag.s, dir = bx >= pig.x ? 1 : -1; pig.flip = dir;
  const dx = Math.abs(bx - pig.x), dy = by - pig.y, ang = Math.atan2(dy, Math.max(dx, 40)), hx = 46 + Math.cos(ang) * 92, hy = clamp(-12 + Math.sin(ang) * 92, -100, 70);
  const aimed = { ...stand, lhx: -60, lhy: 50, rhx: Math.max(hx, hy < -20 ? 104 : 88), rhy: hy, hx: -6, hr: -4 };
  pig.pointing(true); pig.aim = Math.atan2(by - (pig.y + aimed.rhy * pig.s), dx - aimed.rhx * pig.s) * 180 / Math.PI;
  sound.blip(); await poseTo(aimed, .3, 'back.out(2.5)');
  const jab = () => { sound.blip(); gsap.timeline().to(pig.pose, { rhx: '+=12', duration: .1, yoyo: true, repeat: 3 }); at(el.shakeLines, bag.x, bag.y, 0, bag.s); bagShake(.7); sound.crackle(.5, .22, 900, 2600); };
  gsap.delayedCall(.35, jab);
  await tap('bag', jab, 2.4);
  gsap.killTweensOf(bag); gsap.killTweensOf(pig.pose); el.shakeLines.style.opacity = 0; bag.r = 0; bag.sy = 1;
}

async function hamMaker() {
  scene = 'pot'; say('Uit de tas komt een ham-maker.');
  const floor = H / 2 - 46, side = Math.min(W / 2 - 78, 210);
  at(el.shakeLines, bag.x, bag.y, 0, bag.s); sound.crackle(.5, .5, 900, 2600); await bagShake(1.5);
  // Up out of the bag, between its back and its front...
  el.inBag.append(el.pot); Object.assign(pot, { on: true, x: bag.x, y: bag.y - 12, s: .5, r: 0, sx: 1, sy: 1 });
  Object.assign(lid, { on: true, fixed: true }); el.inBag.append(el.lid); coil.on = true; coil.k = .1;
  sound.boing(140, .5); gsap.fromTo(bag, { sy: .8 }, { sy: 1, duration: .8, ease: 'elastic.out(1,.4)' });
  const top = Math.max(-H / 2 + 262, bag.y - 330);
  await gsap.to(pot, { y: Math.min(top, bag.y - 150), s: .68, r: 9, duration: .42, ease: 'power2.out' });
  // ...then the lid pops off, everything flies, and the pot lands in front.
  el.potHome.append(el.pot); el.scene.insertBefore(el.lid, el.thermo); lid.fixed = false;
  Object.assign(thermo, { on: true, fixed: false, x: pot.x, y: pot.y - 180, r: 0, s: .6 }); sound.clang(520, .25);
  hopTo(lid, -side - 6, H / 2 - 150, 230, 1.05, { r: -424, s: .72 }); hopTo(thermo, -side + 8, H / 2 - 58, 150, 1.0, { r: 410, s: .55 });
  gsap.to(coil, { k: 1.25, duration: .7, ease: 'elastic.out(1.2,.25)' });
  hopTo(bag, -side - 2, -H * .08 + 40, 40, .75, { s: .38, r: -5 });
  poseTo(freeze, .2); pig.pointing(false); pig.aim = null;
  hopTo(pig, side - 2, -H * .14, 60, .7, { s: .5 }); pig.flip = -1;
  await wait(.12); await gsap.to(pot, { x: 28, y: floor, s: 1, r: 0, duration: .62, ease: 'power2.in' });
  sound.clang(300, .45); sound.thud(1); quake.v = 7; gsap.to(quake, { v: 0, duration: .4 });
  await gsap.timeline().to(pot, { sy: .86, sx: 1.08, duration: .08 }).to(pot, { sy: 1, sx: 1, duration: .5, ease: 'elastic.out(1,.4)' }); await wait(.5);
}

async function pigDives() {
  scene = 'dive'; say('Het varken springt in de ham-maker.');
  coil.on = false; pig.face('happy'); sound.oink(1.15, .8);
  await gsap.timeline().add(poseTo(crouch, .25, 'power2.out')).to(pig, { squash: .8, duration: .25 }, 0);
  pig.squash = 1; sound.jump(); poseTo(tuck, .15);
  const mouth = pot.y - 250, up = Math.max(-H / 2 + 135, mouth - 330);
  const flight = gsap.timeline().to(pig, { x: pot.x, duration: .62, ease: 'none' }, 0).to(pig, { y: up, duration: .4, ease: 'power2.out' }, 0).to(pig, { s: .7, duration: .62 }, 0).to(pig, { r: -540, duration: .72, ease: 'none' }, 0);
  await wait(.4); pig.hat(false); Object.assign(cap, { on: true, x: pig.x, y: pig.y - 60, r: pig.r, s: .8 }); hopTo(cap, -W * .27, -H / 2 + 175, 70, .9, { r: -34, s: .95 }); sound.whistleDown(.5);
  await flight; pig.r = 180;
  // Drawn inside the pot from here on, so the pot hides the head.
  el.inPot.append(el.pig); const inside = { x: 0, y: (pig.y - pot.y) }; pig.x = 0; pig.y = inside.y; pig.s = .74;
  await gsap.to(pig, { y: -262, duration: .22, ease: 'power2.in' });
  pigOn = false; el.front.append(el.pig); Object.assign(dive, { on: true, y: 0, kick: 1, legs: 0, r: 0 });
  sound.clang(360, .4); sound.thud(.8); gsap.fromTo(pot, { sy: .88, sx: 1.07 }, { sy: 1, sx: 1, duration: .6, ease: 'elastic.out(1,.4)' });
  gsap.delayedCall(.25, () => sound.oink(1.3, .7, true)); gsap.delayedCall(.75, () => sound.squeal(.12));
  await wait(1.5);
  await gsap.timeline().to(dive, { legs: 1, kick: .2, duration: .15 }).to(dive, { y: 226, duration: .32, ease: 'power2.in' }); sound.plop(); dive.on = false;
  hopTo(cap, cap.x, H / 2 + 120, 0, .9, { r: 60 });
  gsap.delayedCall(.05, sound.jump);
  await Promise.all([hopTo(lid, pot.x, pot.y - 254 * pot.s, 210, .5, { r: 0, s: 1 }), hopTo(thermo, pot.x, pot.y - 340 * pot.s, 150, .62, { r: 0, s: .8 })]);
  lid.fixed = thermo.fixed = true; sound.clang(620, .4); gsap.fromTo(pot, { sy: .92 }, { sy: 1, duration: .4, ease: 'elastic.out(1,.4)' }); await wait(.35);
}

const FIGHT = 5;   // seconds
async function fight() {
  scene = 'fight'; say('Gevecht in de ham-maker! Pow! Bam! Oink!');
  gsap.to(pot, { keyframes: { r: [0, -7, 8, -9, 9, 0] }, duration: .5 }); sound.clang(400, .3); await wait(.3);
  Object.assign(cloud, { on: true, k: .1, burst: 0, y: H / 2 - 292 }); sound.poof();
  gsap.to(cloud, { k: 1, duration: .4, ease: 'back.out(1.6)' }); gsap.to(pot, { x: 0, y: H / 2 - 118, duration: .4, delay: .1 }); gsap.to(bag, { x: -W / 2 - 120, duration: .4, onComplete: () => { bag.on = false; } });
  const words = [['POW!', 72, '#ffe14a', '#ef3b2c'], ['BAM!', 62, '#ffffff', '#1f8fe0'], ['OINK!', 60, '#ff9db0', '#ffe14a'], ['CLANG!', 48, '#e6eef3', null], ['BONK!', 58, '#ffffff', '#8a3ec8'], ['WHAM!', 58, '#ffe14a', '#1f8fe0'], ['SPLAT!', 54, '#ffffff', '#2f9d5a']];
  const places = [[-62, -96], [64, 26], [-58, 116], [62, 180], [52, -120], [-66, 14], [0, 70]];
  const end = gsap.ticker.time + FIGHT - .4; let i = 0;
  quake.v = 5;
  while (gsap.ticker.time < end) {
    const w = words[i % words.length], [x, y] = places[i % places.length]; popWord(w, x + rnd(-8, 8), cloud.y + y + rnd(-8, 8));
    if (w[0] === 'OINK!') sound.oink(rnd(1.1, 1.5), .9); else if (w[0] === 'CLANG!' || w[0] === 'BONK!') sound.clang(rnd(320, 620), .4); else sound.smack();
    if (i % 5 === 3) sound.squeal(.22); if (i % 4 === 1) sound.boing(rnd(150, 260), .3);
    if (!calm) quake.v = 9; gsap.to(quake, { v: 3, duration: .2 }); i++; await wait(rnd(.24, .4));
  }
  gsap.to(quake, { v: 0, duration: .15 }); await gsap.to(el.words, { opacity: 0, duration: .12 });
  gsap.delayedCall(1, () => gsap.set(el.words, { opacity: 1 }));
}

async function holyHam() {
  scene = 'ham'; say('Halleluja! Een glanzende kerstham in een hemels licht, met een zingend varkenskoor.');
  pot.on = lid.on = thermo.on = lid.fixed = thermo.fixed = cap.on = false;
  Object.assign(ham, { on: true, x: -8, y: -50, s: .5 }); holy.y = -50; sound.poof();
  gsap.to(cloud, { burst: 1, duration: 1, ease: 'power1.out', onComplete: () => { cloud.on = false; } });
  gsap.to(ham, { s: .86, duration: 1.6, ease: 'power2.out' }); gsap.to(holy, { a: 1, duration: 1.5, ease: 'power1.inOut' });
  const rise = { v: 1 }; gsap.to(rise, { v: 0, duration: 1, delay: .5, ease: 'back.out(1.2)', onUpdate: () => { choirY = rise.v; } });
  await wait(1.15); singing = sound.now() + .05; sound.choir();
  const sing = gsap.timeline({ repeat: -1 }).call(() => floatNote(rnd(-W / 2 + 40, W / 2 - 40), H / 2 - 210, '#ffffff'), null, .1).to({}, { duration: .55 });
  await wait(sound.choirLength - 1.5); sing.kill();
  await gsap.to(rise, { v: 1, duration: .9, ease: 'power2.in', onUpdate: () => { choirY = Math.max(0, Math.min(1, rise.v)); } });
}

const giftSpots = () => { const gy = H / 2 - 320, half = Math.min(W / 2, 260); return { gy, bx: -half * .385, px: half * .57, hy: -H / 2 + (H < 760 ? 100 : 176), hs: H < 760 ? .46 : .62, bs: H < 760 ? .5 : .62, ps: H < 760 ? .53 : .66 }; };
const pools = (g, a) => { el.pools.innerHTML = `<g opacity="${a}">${art.EF(g.bx, g.gy + 2, 168 * g.bs, 15, '#ffcf52', 'opacity=".55"')}${art.EF(g.px, g.gy + 2, 106 * g.ps, 13, '#ffcf52', 'opacity=".55"')}</g>`; };
function placeGifts() { const g = giftSpots(); Object.assign(bag, { x: g.bx, y: g.gy, s: g.bs }); Object.assign(pot, { x: g.px, y: g.gy - 6, s: g.ps }); Object.assign(ham, { x: 0, y: g.hy, s: g.hs }); holy.y = g.hy; pools(g, 1); }
async function gifts() {
  scene = 'showing'; say('');
  const g = giftSpots();
  gsap.to(ham, { x: 0, y: g.hy, s: g.hs, duration: 1, ease: 'power2.inOut' }); gsap.to(holy, { y: g.hy, duration: 1, ease: 'power2.inOut' });
  await wait(.55);
  Object.assign(bag, { on: true, x: -W / 2 - 150, y: g.gy, s: g.bs, r: 0, sx: 1, sy: 1 }); Object.assign(pot, { on: true, x: W / 2 + 120, y: g.gy - 6, s: g.ps, r: 0, sx: 1, sy: 1 });
  Object.assign(lid, { on: true, fixed: true }); Object.assign(thermo, { on: true, fixed: true });
  sound.jump(); await hopTo(bag, g.bx, g.gy, 90, .55); sound.thud(.7); gsap.fromTo(bag, { sy: .85 }, { sy: 1, duration: .6, ease: 'elastic.out(1,.4)' });
  sound.jump(); await hopTo(pot, g.px, g.gy - 6, 90, .55); sound.clang(500, .35); gsap.fromTo(pot, { sy: .88 }, { sy: 1, duration: .6, ease: 'elastic.out(1,.4)' });
  scene = 'gifts'; placeGifts();
  card.hidden = false; gsap.fromTo(card, { opacity: 0 }, { opacity: 1, duration: .7 });
  const wiggle = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1.5 }).to(bag, { keyframes: { r: [0, -3, 3, -2, 0] }, duration: .5 }).to(pot, { keyframes: { r: [0, 3, -3, 2, 0] }, duration: .5 }, .25);
  await new Promise(r => $('#again').addEventListener('click', r, { once: true }));
  wiggle.kill(); sound.start(); scene = 'rewrap';
  gsap.to(card, { opacity: 0, duration: .3 }); gsap.to(holy, { a: 0, duration: .4 }); gsap.to([el.hamG, el.pot, el.lid, el.thermo, el.bagBack, el.bagFront, el.pools], { opacity: 0, duration: .4 });
  await wait(.45); card.hidden = true; reset(); gsap.set([el.hamG, el.pot, el.lid, el.thermo, el.bagBack, el.bagFront, el.pools], { opacity: 1 });
  Object.assign(bag, { s: .84, y: 150 }); sound.crackle(1, .4); gsap.delayedCall(1.4, sound.ribbon); $('meta[name=theme-color]').content = '#bd1622';
  await opening.timeScale(2.2).reverse(); hot.focus({ preventScroll: true });
}

addEventListener('resize', fit); addEventListener('orientationchange', fit);
reset(); fit();
window.gift = { get scene() { return scene; }, get target() { return target; }, pig, bag, pot, gsap };   // handy for testing
for (;;) {
  reset(); await wrapped(); await shakingBag(); await pigJumpsOut(); await dance(); await pigPoints(); await hamMaker(); await pigDives(); await fight(); await holyHam(); await gifts();
}
