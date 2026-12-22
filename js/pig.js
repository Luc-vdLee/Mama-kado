// The dancing pig: a rubber-hose puppet. A pose is a plain object of numbers, so any two poses can be blended.
import { C, P, pigBody, pigHead, gloveOpen, glovePoint, hoof } from './art.js';

// Hands (lh, rh) and feet (lf, rf) are positions relative to the middle of the body.
export const stand = { lhx: -62, lhy: 48, rhx: 62, rhy: 48, lfx: -38, lfy: 130, lfr: 0, rfx: 40, rfy: 130, rfr: 0, lean: 0, hx: 0, hy: -80, hr: 0 };
const pose = o => ({ ...stand, ...o });
export const mirror = p => ({ lhx: -p.rhx, lhy: p.rhy, rhx: -p.lhx, rhy: p.lhy, lfx: -p.rfx, lfy: p.rfy, lfr: -p.rfr, rfx: -p.lfx, rfy: p.lfy, rfr: -p.lfr, lean: -p.lean, hx: -p.hx, hy: p.hy, hr: -p.hr });

const kick = pose({ lhx: -110, lhy: -84, rhx: 64, rhy: 50, rfx: 108, rfy: 86, rfr: -52, lean: -6, hx: -6, hy: -78, hr: -9 });
const cheer = pose({ lhx: -98, lhy: -106, rhx: 98, rhy: -106, lfx: -52, rfx: 54, lfy: 122, rfy: 122, hy: -72 });
const wave = pose({ lhx: -120, lhy: -30, rhx: 14, rhy: 14, lfx: -30, rfx: 48, lean: 9, hx: 8, hr: 12 });
const knee = pose({ lfx: -64, lfy: 88, lfr: 24, lhx: -70, lhy: 40, rhx: 104, rhy: -70, lean: 5, hr: 8 });
const crouch = pose({ lfx: -66, rfx: 68, lfy: 112, rfy: 112, lfr: 10, rfr: -10, lhx: -74, lhy: 62, rhx: 74, rhy: 62, hy: -66 });
export const tuck = pose({ lhx: -90, lhy: -70, rhx: 90, rhy: -70, lfx: -30, rfx: 32, lfy: 104, rfy: 104, lfr: 14, rfr: -14 });
export const freeze = pose({ lhx: -104, lhy: -30, rhx: 104, rhy: -30, lfx: -60, rfx: 62, lfy: 124, rfy: 124, lfr: -8, rfr: 8, hy: -86 });
export { cheer, crouch };
export const routine = [kick, mirror(kick), kick, mirror(kick), cheer, crouch, cheer, crouch, wave, mirror(wave), wave, mirror(wave), knee, mirror(knee), knee, cheer];

export const blend = (a, b, k) => { const o = {}; for (const key in a) o[key] = a[key] + (b[key] - a[key]) * k; return o; };
const backOut = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
// The pose on any beat of the music: snap into each move, then hold it.
export function dancePose(beat) {
  const n = routine.length, i = Math.floor(beat), k = Math.min(1, (beat - i) / .6);
  return blend(routine[(i + n - 1) % n], routine[i % n], backOut(k));
}

const limb = (id, w) => `<g data-limb="${id}"><path fill="none" stroke="${C.ink}" stroke-width="${w + 10}" stroke-linecap="round"/><path fill="none" stroke="${C.pink}" stroke-width="${w}" stroke-linecap="round"/></g>`;
export function makePig(el) {
  el.innerHTML = `${limb('ll', 24)}<g data-end="ll">${hoof}</g>${limb('rl', 24)}<g data-end="rl">${hoof}</g>${pigBody}`
    + `${limb('la', 20)}<g data-end="la">${gloveOpen}</g>${limb('ra', 20)}<g data-end="ra"><g data-open>${gloveOpen}</g><g data-point style="display:none">${glovePoint}</g></g><g data-head>${pigHead(['happy', 'shock'])}</g>`;
  const $ = s => el.querySelector(s), paths = id => [...el.querySelectorAll(`[data-limb="${id}"] path`)];
  const limbs = { la: paths('la'), ra: paths('ra'), ll: paths('ll'), rl: paths('rl') };
  const ends = { la: $('[data-end="la"]'), ra: $('[data-end="ra"]'), ll: $('[data-end="ll"]'), rl: $('[data-end="rl"]') };
  const headEl = $('[data-head]'), hatEl = $('[data-hat]'), happy = $('[data-face="happy"]'), shock = $('[data-face="shock"]'), open = $('[data-open]'), point = $('[data-point]');
  const pig = {
    x: 0, y: 0, r: 0, s: 1, flip: 1, squash: 1, pose: { ...stand }, aim: null, el,
    face(f) { happy.style.display = f === 'happy' ? '' : 'none'; shock.style.display = f === 'shock' ? '' : 'none'; },
    pointing(on) { open.style.display = on ? 'none' : ''; point.style.display = on ? '' : 'none'; },
    hat(on) { hatEl.style.display = on ? '' : 'none'; },
    render() {
      const p = pig.pose, sq = pig.squash;
      // Squash around the feet, 140 units below the middle.
      el.setAttribute('transform', `translate(${pig.x.toFixed(2)} ${pig.y.toFixed(2)}) rotate(${(pig.r + p.lean).toFixed(2)}) scale(${(pig.s * pig.flip / Math.sqrt(sq)).toFixed(4)} ${(pig.s * sq).toFixed(4)}) translate(0 ${(140 / sq - 140).toFixed(2)})`);
      for (const [id, side, sx, sy, hx, hy] of [['la', -1, -46, -12, p.lhx, p.lhy], ['ra', 1, 46, -12, p.rhx, p.rhy]]) {
        const down = Math.min(1, Math.max(0, (hy + 40) / 80)), cx = (sx + hx) / 2 + side * (12 + 26 * down), cy = (sy + hy) / 2 + (1 - down) * 14;
        const d = `M${sx},${sy} Q${cx.toFixed(1)},${cy.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}`; limbs[id].forEach(e => e.setAttribute('d', d));
        const a = pig.aim !== null && id === 'ra' ? pig.aim : Math.atan2(hy - cy, hx - cx) * 180 / Math.PI, rad = a * Math.PI / 180;
        ends[id].setAttribute('transform', `translate(${(hx + 10 * Math.cos(rad)).toFixed(1)} ${(hy + 10 * Math.sin(rad)).toFixed(1)}) rotate(${a.toFixed(1)}) scale(1 ${-side * -1})`);
      }
      for (const [id, side, sx, fx, fy, fr] of [['ll', -1, -26, p.lfx, p.lfy, p.lfr], ['rl', 1, 26, p.rfx, p.rfy, p.rfr]]) {
        const lift = Math.max(0, 130 - fy), d = `M${sx},58 Q${((sx + fx) / 2 + side * (6 + lift * .3)).toFixed(1)},${((58 + fy) / 2 - lift * .35).toFixed(1)} ${fx.toFixed(1)},${(fy - 10).toFixed(1)}`;
        limbs[id].forEach(e => e.setAttribute('d', d));
        ends[id].setAttribute('transform', `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${fr.toFixed(1)}) scale(${side} 1)`);
      }
      headEl.setAttribute('transform', `translate(${p.hx.toFixed(1)} ${p.hy.toFixed(1)}) rotate(${p.hr.toFixed(1)})`);
    },
  };
  pig.face('happy');
  return pig;
}
