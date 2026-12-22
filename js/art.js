// All artwork, drawn in code as SVG. Every function returns a string of SVG markup.
// Outlined shapes: P(path, fill, stroke, width, extra attributes).

export const C = {
  ink: '#2b0f1e', pink: '#f9a3b0', pinkShade: '#ea7a90', pinkLight: '#ffcdd2', hoof: '#6b2b3f',
  gold: '#f4b72f', goldShade: '#c67f12', goldLight: '#ffe493', goldInk: '#7a4606',
  red: '#bd1622', redDark: '#8c0d1a', cream: '#ffe8c6',
  canvas: '#f3e6cb', canvasShade: '#d9c4a0', navy: '#33496f', navyDark: '#22324f', navyLight: '#5470a0',
  navyInk: '#141f36', logo: '#c8283d', steelInk: '#26303a',
};

export const P = (d, f = 'none', s = C.ink, w = 5, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
export const F = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
export const E = (cx, cy, rx, ry, f, s = C.ink, w = 5, x = '') =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${x}/>`;
export const EF = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
export const G = (inner, x = 0, y = 0, r = 0, sx = 1, sy = sx) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})">${inner}</g>`;
const limb = (d, w, f = C.pink) => P(d, 'none', C.ink, w + 10) + P(d, 'none', f, w);

// A one-colour silhouette of any artwork, used for cast shadows.
export const silhouette = (svg, c = '#3a0008') => svg.replace(/(fill|stroke)="#[^"]+"/g, `$1="${c}"`);

// ---------------------------------------------------------------- wrapping paper

export function paperPattern() {
  const c = C.cream;
  const pig = `<g transform="translate(38 40) rotate(-8) scale(.34)"><path d="M-62,-20 L-54,-66 L-18,-52 Z M62,-20 L54,-66 L18,-52 Z" fill="${C.pink}"/><ellipse rx="66" ry="56" fill="${C.pink}"/><ellipse cy="14" rx="28" ry="19" fill="${C.pinkLight}"/><circle cx="-10" cy="13" r="5" fill="${C.hoof}"/><circle cx="10" cy="13" r="5" fill="${C.hoof}"/><circle cx="-26" cy="-14" r="7" fill="${C.ink}"/><circle cx="26" cy="-14" r="7" fill="${C.ink}"/><path d="M-44,-46 C-20,-104 40,-110 62,-62 L44,-44 Z" fill="${c}"/><circle cx="64" cy="-58" r="13" fill="${c}"/></g>`;
  const tree = `<g transform="translate(102 42)"><path d="M0,-26 L15,-6 L8,-6 L20,12 L-20,12 L-8,-6 L-15,-6 Z" fill="#2f7d4f"/><rect x="-4" y="12" width="8" height="8" fill="${c}"/><path d="M0,-34 l2.6,5.4 5.8,.8 -4.2,4 1,5.8 -5.2,-2.8 -5.2,2.8 1,-5.8 -4.2,-4 5.8,-.8 Z" fill="${C.gold}"/></g>`;
  const flake = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0,0 L0,-16 M-5,-14 L0,-9 L5,-14"/>`).join('')}</g>`;
  const cane = `<g transform="translate(28 114) rotate(14)" fill="none" stroke-linecap="round"><path d="M0,20 L0,-8 C0,-22 18,-22 18,-8" stroke="${c}" stroke-width="8"/><path d="M0,16 L0,-8 C0,-22 18,-22 18,-8" stroke="${C.redDark}" stroke-width="8" stroke-dasharray="4 8" stroke-linecap="butt"/></g>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`;
  return `<pattern id="paper" width="130" height="150" patternUnits="userSpaceOnUse" patternTransform="translate(-197 -416)"><rect width="130" height="150" fill="${C.red}"/>${pig}${tree}${flake(70, 76, .62)}${flake(5, 75, .4)}${flake(125, 78, .4)}${cane}${flake(100, 118, .95)}${dot(68, 16)}${dot(62, 136)}${dot(8, 142)}</pattern>`;
}

// ---------------------------------------------------------------- bow

export const bowLoop = P('M0,0 C-30,-86 -150,-112 -172,-52 C-186,-6 -110,44 0,0 Z', C.gold, C.goldInk)
  + F('M-8,-2 C-60,24 -140,16 -166,-22 C-176,14 -100,40 -8,-2 Z', C.goldShade)
  + P('M-30,-14 C-56,-60 -128,-72 -142,-42 C-148,-20 -90,-4 -30,-14 Z', '#a8640a', C.goldInk, 4)
  + F('M-26,-40 C-56,-84 -120,-96 -150,-72 C-120,-84 -70,-72 -36,-30 Z', C.goldLight);
export const bowSmall = P('M0,0 C-26,-50 -92,-70 -106,-30 C-112,4 -60,22 0,0 Z', C.gold, C.goldInk)
  + P('M-22,-8 C-40,-36 -76,-42 -84,-24 C-86,-8 -54,-2 -22,-8 Z', '#a8640a', C.goldInk, 4);
export const bowTail = P('M-6,6 C-30,50 -34,100 -78,152 L-46,152 L-34,182 C0,130 10,70 22,14 Z', C.gold, C.goldInk)
  + F('M10,20 C2,70 -8,118 -36,172 L-40,160 C-18,110 -10,60 0,18 Z', C.goldShade);
export const bowKnot = P('M-30,-22 C-14,-34 14,-34 30,-22 C38,-6 36,14 28,24 C12,34 -14,34 -28,24 C-36,14 -38,-6 -30,-22 Z', C.gold, C.goldInk)
  + F('M-20,-20 C-8,-27 6,-27 16,-22 C4,-18 -8,-6 -10,10 C-22,4 -26,-8 -20,-20 Z', C.goldLight)
  + P('M12,-20 C20,-4 18,10 10,24', 'none', C.goldShade, 5);

// A loose ribbon is five stacked strokes that share one path.
export const ribbonStrokes = w => [[C.goldInk, w + 7], [C.gold, w], [C.goldShade, w * .62], [C.gold, w * .5], [C.goldLight, w * .12]];

// ---------------------------------------------------------------- pig

export const gloveOpen = P('M-15,-14 C-4,-24 22,-22 27,-6 C31,8 20,20 4,19 C-14,18 -24,0 -15,-14 Z', '#ffffff')
  + P('M-2,-17 C-4,-32 12,-34 13,-20', '#ffffff', C.ink, 4.5) + P('M27,-5 L15,-3', 'none', C.ink, 3) + P('M25,6 L14,5', 'none', C.ink, 3);
export const glovePoint = P('M-16,-13 C-4,-19 12,-17 18,-10 L58,-11 C70,-11 70,5 58,5 L22,6 C24,17 8,21 -6,18 C-20,15 -24,-6 -16,-13 Z', '#ffffff')
  + P('M2,-15 C6,-26 20,-26 20,-16', '#ffffff', C.ink, 4.5) + P('M20,6 C10,4 4,4 0,6', 'none', C.ink, 3) + P('M15,14 C8,11 4,12 0,13', 'none', C.ink, 3);
export const hoof = P('M-20,8 C-20,-10 -8,-14 2,-14 C16,-14 24,-6 24,8 Z', C.hoof) + P('M9,8 L7,-3', 'none', C.ink, 3.5);

export const hat = P('M-40,0 C-34,-42 -4,-64 30,-58 C52,-54 64,-34 64,-12 C58,-14 50,-12 46,-6 C44,-3 42,0 42,2 Z', '#d8202e')
  + F('M-24,-4 C-18,-30 2,-46 22,-48 C6,-38 -4,-22 -6,-4 Z', '#f0505a')
  + P('M-46,4 C-48,-12 -34,-14 -26,-10 C-14,-18 0,-16 8,-11 C20,-17 34,-14 38,-9 C52,-10 54,6 46,11 C20,18 -24,18 -46,4 Z', '#ffffff')
  + E(63, -5, 13, 13, '#ffffff');

const ear = P('M-20,10 C-34,-22 -30,-50 -14,-58 C10,-52 26,-28 24,2 Z', C.pink) + F('M-12,0 C-20,-20 -18,-38 -10,-44 C4,-36 12,-20 12,-2 Z', C.pinkShade);
const faces = {
  happy: E(-25, -16, 13, 17, '#ffffff', C.ink, 4) + E(25, -16, 13, 17, '#ffffff', C.ink, 4)
    + EF(-21, -13, 7, 10, C.ink) + EF(29, -13, 7, 10, C.ink) + EF(-19, -18, 2.6, 3.4, '#ffffff') + EF(31, -18, 2.6, 3.4, '#ffffff')
    + P('M-28,30 C-16,58 18,58 30,30 Z', '#7a1230', C.ink, 4.5) + F('M-14,44 C-6,34 10,34 18,43 C10,52 -6,52 -14,44 Z', '#f0566e'),
  shock: E(-26, -20, 18, 23, '#ffffff', C.ink, 4) + E(26, -20, 18, 23, '#ffffff', C.ink, 4)
    + EF(-22, -20, 5, 7, C.ink) + EF(30, -20, 5, 7, C.ink) + E(2, 41, 9, 10, '#7a1230', C.ink, 4.5),
  sing: P('M-38,-12 C-32,-24 -20,-24 -14,-12') + P('M14,-12 C20,-24 32,-24 38,-12')
    + `<g data-mouth transform="translate(0 33)">${E(0, 9, 13, 14, '#7a1230', C.ink, 4.5) + EF(0, 16, 8, 5, '#f0566e')}</g>`,
};
export function pigHead(which, withHat = true) {
  const snout = EF(-48, 14, 10, 7, '#ff7f97') + EF(48, 14, 10, 7, '#ff7f97') + E(0, 14, 29, 20, C.pinkLight, C.ink, 4.5)
    + F('M-24,20 C-14,32 14,32 25,18 C14,24 -12,25 -24,20 Z', '#f6a4b2') + EF(-10, 13, 5, 8, C.hoof) + EF(10, 13, 5, 8, C.hoof);
  return `<g data-ear="l">${G(ear, -44, -34, -28)}</g><g data-ear="r">${G(ear, 44, -34, 28, -1, 1)}</g>`
    + P('M-68,2 C-70,-42 -34,-62 0,-62 C34,-62 70,-42 68,2 C68,38 36,56 0,56 C-36,56 -68,38 -68,2 Z', C.pink)
    + F('M-62,16 C-52,44 -24,53 0,53 C30,53 58,40 65,8 C54,30 28,40 0,40 C-28,40 -50,32 -62,16 Z', C.pinkShade)
    + F('M-52,-18 C-46,-40 -26,-52 -6,-54 C-26,-44 -40,-32 -44,-14 Z', C.pinkLight)
    + which.map(f => `<g data-face="${f}">${faces[f]}</g>`).join('') + snout
    + (withHat ? `<g data-hat>${G(hat, 6, -50, -6)}</g>` : '');
}
const curl = 'M52,38 C76,40 84,22 72,14 C62,8 54,20 66,28 C78,36 92,24 92,12';
export const pigBody = P(curl, 'none', C.ink, 13) + P(curl, 'none', C.pink, 5)
  + P('M-50,-20 C-44,-50 44,-50 50,-20 C70,30 60,76 0,76 C-60,76 -70,30 -50,-20 Z', C.pink)
  + F('M-59,34 C-52,64 -28,73 0,73 C38,73 62,52 57,10 C50,44 28,58 0,58 C-28,58 -48,50 -59,34 Z', C.pinkShade)
  + EF(-4, 26, 34, 34, C.pinkLight);

// The pig from behind, upside down in the pot. Origin is the middle of the pot's mouth.
const diveTail = 'M2,-56 C-20,-70 -34,-48 -18,-40 C-4,-34 4,-54 -12,-62 C-24,-68 -40,-62 -42,-50';
export const pigDive = `<g data-leg="l">${limb('M-24,-70 C-44,-104 -72,-112 -78,-140', 24) + G(hoof, -80, -152, 168)}</g>`
  + `<g data-leg="r">${limb('M26,-70 C30,-108 58,-118 52,-150', 24) + G(hoof, 54, -163, 186)}</g>`
  + P('M-56,60 L-60,0 C-66,-50 -44,-94 0,-94 C44,-94 66,-50 60,0 L56,60 Z', C.pink)
  + F('M58,60 L60,0 C64,-36 54,-66 34,-82 C44,-40 40,10 30,60 Z', C.pinkShade)
  + F('M-46,-10 C-50,-44 -36,-76 -12,-84 C-28,-64 -34,-40 -34,-8 Z', C.pinkLight)
  + P(diveTail, 'none', C.ink, 14) + P(diveTail, 'none', C.pinkShade, 6);

export const trotter = limb('M0,0 C-20,-40 -30,-60 -30,-90', 24) + G(hoof, -31, -104, 182);
export const punch = limb('M0,0 C-10,-30 -6,-50 0,-74', 20) + G(gloveOpen, 0, -92, -90);

const halo = E(0, 0, 34, 10, 'none', '#8a5a06', 12) + E(0, 0, 34, 10, 'none', '#ffe27a', 7);
export function angelPig() {
  const wing = P('M0,0 C-30,-50 -88,-54 -96,-18 C-84,-16 -84,-6 -90,2 C-76,2 -74,12 -78,20 C-52,30 -20,26 0,10 Z', '#ffffff', '#7b8896');
  return `<g data-wing="l">${G(wing, -44, 40)}</g><g data-wing="r">${G(wing, 44, 40, 0, -1, 1)}</g>`
    + P('M-54,150 C-54,40 54,40 54,150 Z', '#ffffff', '#7b8896') + pigHead(['sing'], false) + `<g data-halo>${G(halo, 0, -84, 0, 1.1)}</g>`;
}

// ---------------------------------------------------------------- canvas tote. Origin is the middle of its base.

const backHandle = 'M-66,-232 C-70,-330 -56,-372 0,-372 C56,-372 70,-330 66,-232';
export const toteBack = P(backHandle, 'none', '#0f182b', 26) + P(backHandle, 'none', C.navyDark, 18)
  + P('M-150,-232 C-120,-252 120,-252 150,-232 C120,-214 -120,-214 -150,-232 Z', '#7d6a4a', '#3a2c1a')
  + F('M-138,-232 C-110,-244 110,-244 138,-232 C110,-222 -110,-222 -138,-232 Z', '#2a1e12');
const strap = 'M-69,-54 L-66,-226 C-72,-312 -58,-350 0,-350 C58,-350 72,-312 66,-226 L69,-54';
const stitch = (d, c = C.navyLight, w = 2) => P(d, 'none', c, w, 'stroke-dasharray="7 6"');
const logoFont = `font-family="'Caesar Dressing', Impact, sans-serif" fill="${C.logo}" stroke="${C.logo}" stroke-width=".6" text-anchor="middle"`;
export const toteFront = P('M-150,-232 C-120,-216 120,-216 150,-232 C154,-180 152,-110 156,-52 L-156,-52 C-152,-110 -154,-180 -150,-232 Z', C.canvas, '#3a2c1a')
  + F('M150,-228 C154,-180 152,-110 155,-54 L108,-54 C128,-100 130,-170 126,-223 Z', C.canvasShade)
  + ['M-134,-200 C-126,-164 -138,-126 -128,-88', 'M-108,-210 C-98,-184 -106,-168 -98,-150', 'M112,-196 C102,-156 116,-120 106,-84', 'M-36,-186 C-10,-180 20,-180 38,-187'].map(d => P(d, 'none', C.canvasShade, 4)).join('')
  + stitch('M-148,-218 C-118,-203 118,-203 148,-218', '#b99d70')
  + P('M-156,-54 L156,-54 C158,-32 146,-8 126,0 L-126,0 C-146,-8 -158,-32 -156,-54 Z', C.navy, C.navyInk)
  + F('M154,-51 C155,-32 144,-10 124,-3 L40,-3 C90,-12 112,-30 116,-51 Z', C.navyDark)
  + stitch('M-150,-45 L150,-45', C.navyLight, 2.4)
  + P(strap, 'none', C.navyInk, 32, 'style="stroke-linecap:butt"') + P(strap, 'none', C.navy, 24, 'style="stroke-linecap:butt"')
  + stitch('M-77,-58 L-74,-226 C-80,-316 -64,-358 0,-358 C64,-358 80,-316 74,-226 L77,-58') + stitch('M-61,-58 L-58,-226 C-64,-308 -52,-342 0,-342 C52,-342 64,-308 58,-226 L61,-58')
  + `<g transform="translate(0 -118)"><circle r="42" fill="none" stroke="${C.logo}" stroke-width="4.5"/><path d="M-3,-10 L-3,-34 L0,-60 L3,-34 L3,-10 Z M-24,-6 L-24,-16 L-14,-22 L-14,-14 L-8,-18 L-8,-6 Z M8,-6 L8,-20 L16,-14 L16,-20 L25,-13 L25,-6 Z" fill="${C.logo}" stroke="${C.logo}" stroke-width="2" stroke-linejoin="round"/><text y="12" font-size="20" ${logoFont}>TRADER</text><text y="29" font-size="17" ${logoFont}>JOE'S</text></g>`;

// ---------------------------------------------------------------- Ham-maker. Origin is the middle of its base.

const S = C.steelInk;
export const steelGradient = `<linearGradient id="steel" x1="0" x2="1" y1="0" y2="0">${[[0, '#8e99a3'], [.16, '#e9eef1'], [.3, '#ffffff'], [.48, '#c3ccd3'], [.72, '#99a5af'], [.88, '#cfd7dc'], [1, '#717d88']].map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const potBack = P('M-84,-250 C-84,-282 84,-282 84,-250 C84,-218 -84,-218 -84,-250 Z', '#dfe5e9', S) + EF(0, -250, 73, 20, '#3a454f')
  + F('M-73,-250 C-73,-276 73,-276 73,-250 C60,-264 -60,-264 -73,-250 Z', '#87939d');
export const potFront = P('M-76,-244 L-76,-14 C-70,16 70,16 76,-14 L76,-244 C60,-224 -60,-224 -76,-244 Z', 'url(#steel)', S)
  + [-200, -150, -96, -44].map(y => P(`M-72,${y} C-58,${y + 14} 58,${y + 14} 72,${y}`, 'none', '#ffffff', 1.4, 'opacity=".55"')).join('')
  + P('M-84,-250 C-84,-218 84,-218 84,-250 C86,-242 82,-236 76,-233 C52,-212 -52,-212 -76,-233 C-82,-236 -86,-242 -84,-250 Z', '#eef2f4', S);
const grip = 'M-52,2 C-46,-52 46,-52 52,2';
export const potLid = P('M-88,0 C-88,-26 88,-26 88,0 C88,8 86,12 80,15 C50,34 -50,34 -80,15 C-86,12 -88,8 -88,0 Z', '#a9b4bd', S)
  + P('M-88,0 C-88,-26 88,-26 88,0 C88,26 -88,26 -88,0 Z', '#e6ebee', S) + EF(-10, -4, 46, 9, '#f8fafb')
  + P(grip, 'none', S, 24) + P(grip, 'none', '#cbd4da', 15) + P('M-46,-8 C-38,-44 10,-48 26,-34', 'none', '#ffffff', 4)
  + E(-54, 5, 8, 5, '#8e99a3', S, 3) + E(54, 5, 8, 5, '#8e99a3', S, 3);
export const thermometer = P('M0,30 L0,130', 'none', S, 12) + P('M0,30 L0,130', 'none', '#cfd8dd', 5) + E(0, 0, 42, 42, '#b3bec7', S) + E(0, 0, 32, 32, '#ffffff', S, 3)
  + Array.from({ length: 11 }, (_, i) => { const a = (i * 24 - 210) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return P(`M${(26 * c).toFixed(1)},${(26 * s).toFixed(1)} L${(30 * c).toFixed(1)},${(30 * s).toFixed(1)}`, 'none', S, 2.6); }).join('')
  + `<g data-needle>${P('M-9,12 L15,-19', 'none', '#e2202c', 5)}</g>` + EF(0, 0, 5, 5, '#e2202c');
export function spring(n = 4, w = 46, h = 22) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const y = -i * h, d = `M${-w},${y} C${-w},${y + 16} ${w},${y + 12} ${w},${y - 4} C${w},${y - 20} ${-w},${y - h} ${-w},${y - h}`;
    o = P(d, 'none', S, 11) + P(d, 'none', '#d5dde2', 5) + o;
  }
  return o;
}

// ---------------------------------------------------------------- ham

function holly() {
  const leaf = P('M0,0 C8,-16 14,-10 22,-22 C28,-12 38,-18 48,-22 C44,-12 54,-6 60,0 C52,4 46,8 46,18 C36,12 28,12 22,20 C16,10 8,14 0,0 Z', '#2a8a4e', '#0f3a22', 4) + P('M4,0 L48,-2', 'none', '#0f3a22', 2.5);
  const berry = (x, y) => E(x, y, 8, 8, '#e2202c', '#5a0a12', 3.5);
  return leaf + G(leaf, 0, 0, 180) + berry(-6, -8) + berry(8, -6) + berry(0, 7);
}
export function hamOnPlatter() {
  const ink = '#4a1a0c', bone = '#fff3dc', d = 'M-122,8 C-126,-70 -58,-108 20,-98 C84,-90 126,-48 140,-10 C146,12 136,32 112,44 C62,84 -8,100 -60,90 C-108,80 -120,50 -122,8 Z';
  let score = '';
  for (let i = -4; i < 7; i++) score += P(`M${i * 38 - 60},-120 C${i * 38 - 20},-40 ${i * 38 - 10},20 ${i * 38 - 50},110`, 'none', '#8a3012', 4) + P(`M${i * 38 + 60},-120 C${i * 38 + 10},-60 ${i * 38 - 50},10 ${i * 38 - 120},70`, 'none', '#8a3012', 4);
  const platter = P('M-190,78 C-190,58 190,58 190,78 C176,112 90,122 0,122 C-90,122 -176,112 -190,78 Z', '#e6ebee', S) + F('M-60,117 C50,124 166,112 185,82 C150,100 40,110 -60,117 Z', '#aab6bf');
  const meat = `<clipPath id="hamClip"><path d="${d}"/></clipPath>` + P('M112,12 L176,30', 'none', '#4a2413', 36) + P('M112,12 L176,30', 'none', bone, 26)
    + P('M168,20 C168,2 192,-2 196,14 C214,14 214,38 198,40 C194,56 170,52 172,36 Z', bone, '#4a2413') + P('M168,18 L172,38', 'none', bone, 9)
    + P(d, '#d2682a', ink, 6) + `<g clip-path="url(#hamClip)">${F('M-130,60 C-60,80 60,70 150,-20 L150,120 L-130,120 Z', '#9d3d17')}${score}${F('M-40,-84 C10,-98 64,-84 96,-50 C60,-66 10,-76 -40,-64 Z', '#ffbe6b')}${EF(112, -28, 9, 6, '#ffbe6b', 'transform="rotate(48 112 -28)"')}</g>`
    + [[-22, -46], [18, -32], [58, -34], [0, 8], [40, 14], [80, 0], [20, 52], [60, 42]].map(([x, y]) => EF(x, y, 4.5, 4.5, ink)).join('') + P(d, 'none', ink, 6)
    + E(-80, 2, 44, 82, '#fbe3cb', ink, 6, 'transform="rotate(5 -80 2)"') + EF(-80, 2, 34, 70, '#f08f97', 'transform="rotate(5 -80 2)"')
    + P('M-96,-40 C-80,-52 -62,-44 -58,-24', 'none', '#fbc6c4', 6) + P('M-104,20 C-98,46 -82,58 -68,50', 'none', '#fbc6c4', 6) + E(-80, 4, 14, 17, bone, '#c96a70', 4) + EF(-80, 4, 6, 8, '#d99a7c');
  return platter + meat + G(holly(), -128, 92, -8, .7) + G(holly(), 128, 90, 12, .7) + `<g data-ham-hat>${G(hat, 34, -86, 12, .95)}</g>`;
}

// ---------------------------------------------------------------- effects

export function burst(r1, r2, n, fill, stroke = C.ink, w = 5) {
  const pts = Array.from({ length: 2 * n }, (_, i) => { const r = i % 2 ? r2 : r1, a = (7 + i * 180 / n - 90) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; });
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
export function word(text, size, fill, back) {
  const a = `text-anchor="middle" y="${Math.round(size * .34)}" font-family="Bangers, Impact, sans-serif" font-size="${size}" letter-spacing="1"`;
  return (back ? `<g transform="scale(${text.length > 4 ? 1.4 : 1.25} 1)">${burst(size * 1.08, size * .72, 11, back)}</g>` : '')
    + `<text ${a} fill="${C.ink}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round" aria-hidden="true">${text}</text><text ${a} fill="${fill}">${text}</text>`;
}
export const note = (c, two) => two
  ? P('M-12,18 L-12,-22 L18,-28 L18,12', 'none', c) + P('M-12,-14 L18,-20', 'none', c) + EF(-19, 19, 9, 7, c) + EF(11, 13, 9, 7, c)
  : P('M6,18 L6,-26 C10,-14 22,-14 20,0', 'none', c) + EF(-2, 19, 10, 7.5, c);
