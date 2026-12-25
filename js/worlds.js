// The living background. Every page has a glass pipe that fills as you scroll and empties into the footer flask, and every section has its own world behind it.
// Text always sits on pale, even colours: the pipe keeps to the margins and to the gaps between sections. Colours --w1 to --w4 are set per room in the stylesheet.
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const dice = seed => { let s = stir(seed); return (a = 1, b = 0) => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return b + ((s ^ s >>> 13) >>> 0) / 4294967296 * (a - b); }; };
const spark = (x, y, r) => `<path d="M${x - r * .55} ${y - r * .32}a${r * .65} ${r * .65} 0 0 1 ${r * .5}-${r * .36}" fill="none" stroke="var(--w1)" stroke-width="${r * .13}" stroke-linecap="round"/>`;

// Density column: these liquids really stack in this order. [name, grams per millilitre, light, dark]
const LAYERS = [[['Cooking oil', 'زيت الطبخ'], 0.92, '#fff3c4', '#2e2a10'], [['Water', 'ماء'], 1.0, '#d3effb', '#0e2733'], [['Milk', 'حليب'], 1.03, '#f4eeff', '#241c33'], [['Dish soap', 'سائل الجلي'], 1.06, '#cdf3dc', '#0f2b20'], [['Corn syrup', 'شراب الذرة'], 1.33, '#ffdfe9', '#331523'], [['Honey', 'عسل'], 1.42, '#ffdf9e', '#33240b']];
const HEX = [[0, -60], [52, -30], [52, 30], [0, 60], [-52, 30], [-52, -30]], ring = 'M0-60L52-30V30L0 60-52 30V-30z';
// Real skeletal formulas: [name, bonds, atoms that are not carbon chains]
const SKELETON = [
  [['Caffeine, in coffee and tea', 'الكافيين، في القهوة والشاي'], `${ring}M52-30L109-48 144 0 109 48 52 30M41-24V24M104 36L130 0M0-60V-106M-9-60V-106M-52-30L-96-56M-52 30L-96 56M-57 21L-101 47M0 60V106M109-48L124-98`, [[-52, -30, 'N'], [0, 60, 'N'], [109, -48, 'N'], [109, 48, 'N'], [-4, -120, 'O'], [-110, 58, 'O']]],
  [['Aspirin, a painkiller', 'الأسبرين، مسكّن للألم'], `${ring}M41-24V24M-4-48L-42-26M-42 26L-4 48M52-30L104-60V-108M95-60V-108M104-60L146-36M52 30L104 60V120L62 144M99 112L57 136M104 120L150 146`, [[104, 60, 'O'], [100, -120, 'O'], [160, -28, 'OH'], [48, 148, 'O']]],
  [['Vanillin, the smell of vanilla', 'الفانيلين، رائحة الفانيليا'], `${ring}M41-24V24M-4-48L-42-26M-42 26L-4 48M0-60V-120L42-144M5-112L47-136M52 30L104 60 150 34M0 60V106`, [[56, -148, 'O'], [104, 60, 'O'], [0, 122, 'OH']]]
];
let marks = [];   // things a tap can name: [y from, y to, text pair, x from, x to]

const WORLD = {
  // giant ball-and-stick molecules
  home(w, h, rnd) {
    let o = ''; const k = w < 700 ? .55 : 1, shapes = [[[0, 0, 120, 3, 'O'], [-150, 110, 72, 2, 'H'], [150, 110, 72, 4, 'H']], [[0, 0, 100, 2, 'C'], [-190, -30, 92, 3, 'O'], [190, 30, 92, 4, 'O']], [[0, 0, 110, 4, 'N'], [-120, 120, 62, 3, 'H'], [30, 170, 62, 2, 'H'], [160, 60, 62, 3, 'H']], [[-70, 0, 112, 3, 'Cl'], [80, 20, 112, 2, 'Cl']]];
    for (let y = 240, i = 0; y < h; y += 620 * (k + .1), i++) { const s = shapes[i % 4], x = i % 2 ? w * .13 : w * .87, a = rnd(30, -30); o += `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s.slice(1).map(([p, q]) => `<path d="M${s[0][0]} ${s[0][1]}L${p} ${q}" stroke="var(--w5)" stroke-width="38"/>`).join('')}${[...s].reverse().map(([p, q, r, c, t]) => `<circle cx="${p}" cy="${q}" r="${r}" fill="var(--w${c})"/>${spark(p, q, r)}<text transform="translate(${p} ${q + r * .34}) rotate(${-a})" text-anchor="middle" font-size="${r}" font-family="Lalezar,sans-serif" fill="var(--w1)">${t}</text>`).join('')}</g>`; }
    return o;
  },
  // crystals on both sides: the more points a student has, the taller they grow
  progress(w, h, rnd) {
    const grow = Math.min(1, .4 + S.xp / 900), k = w < 700 ? .6 : 1; let o = '';
    for (let y = 120, i = 0; y < h + 200; y += 330, i++) for (const side of [0, 1]) { o += `<g transform="translate(${side ? w : 0} ${y + side * 150}) scale(${side ? -k : k} ${k})">`; for (let j = 0; j < 5; j++) { const len = rnd(330, 150) * grow, t = rnd(44, 24), c = 2 + (i + j + side) % 3; o += `<g transform="translate(-14 ${j * 36 - 80}) rotate(${-44 + j * 22 + rnd(8, -8)})"><path d="M0 ${-t}H${len - t * 1.3}L${len} 0 ${len - t * 1.3} ${t}H0z" fill="var(--w${c})"/><path d="M0 0H${len}L${len - t * 1.3} ${t}H0z" fill="#000" opacity=".06"/><path d="M0 ${-t * .4}H${len - t}" stroke="var(--w1)" stroke-width="4" opacity=".8"/></g>`; } o += '</g>'; }
    return o;
  },
  // stacked cubes, like a crystal lattice seen from a corner
  games(w) {
    return `<defs><pattern id="iso" width="120" height="208" patternUnits="userSpaceOnUse">${[[60, 0], [0, 104], [120, 104], [60, 208]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0-69L60-35 0 0-60-35z" fill="var(--w2)"/><path d="M-60-35L0 0V69L-60 35z" fill="var(--w1)"/><path d="M60-35L0 0V69L60 35z" fill="var(--w3)"/></g>`).join('')}</pattern></defs><rect width="100%" height="100%" fill="url(#iso)"/>`;
  },
  // a column of real liquids, lightest on top
  lab(w, h, rnd) {
    const n = LAYERS.length, wave = (y, a) => { let d = `M0 ${y}`; for (let x = 0; x < w; x += 240) d += `q60 ${-a} 120 0t120 0`; return `${d}V${h}H0z`; }; marks = [];
    return LAYERS.map(([name, den, a, b], i) => { const y = i ? h * i / n : -60; marks.push([y, h * (i + 1) / n, [`${name[0]}, ${den.toFixed(2)} g/mL`, `${name[1]}، {${den.toFixed(2)} g/mL}`]]); return `<path d="${wave(y, 26)}" style="fill:light-dark(${a},${b})"/>${i ? `<path d="${wave(y, 26).split('V')[0]}" fill="none" style="stroke:light-dark(#ffffff99,#ffffff2e)" stroke-width="7"/>` : ''}`; }).join('')
      + LAYERS.slice(1).map((_, i) => { const y = h * (i + 1) / n, x = i % 2 ? w * .1 : w * .86; return `<g transform="translate(${x} ${y}) rotate(${rnd(18, -18)})">${[`<rect x="-46" y="-46" width="92" height="92" rx="16" fill="var(--w2)"/><path d="M-26-22h26M-26-22v22" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`, `<circle r="48" fill="var(--w3)"/><path d="M-24-18a34 34 0 0 1 24-18" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>`, `<path d="M-60 0a60 44 0 0 0 120 0z" fill="var(--w4)"/><path d="M-68-4H68" stroke="var(--w3)" stroke-width="12" stroke-linecap="round"/>`][i % 3]}</g>`; }).join('');
  },
  // a leaf under the microscope
  life(w, h, rnd) {
    let o = ''; const cw = w < 700 ? 210 : 330, ch = cw * .8;
    for (let r = 0, y = -40; y < h; y += ch, r++) for (let x = (r % 2 ? -cw / 2 : 0) - 20; x < w; x += cw) { const j = () => rnd(12, -12), a = 14; o += `<path d="M${x + a + 40 + j()} ${y + a}H${x + cw - 60 + j()}Q${x + cw - a} ${y + a} ${x + cw - a} ${y + 60 + j()}V${y + ch - 60 + j()}Q${x + cw - a} ${y + ch - a} ${x + cw - 60} ${y + ch - a}H${x + 60 + j()}Q${x + a} ${y + ch - a} ${x + a} ${y + ch - 60 + j()}V${y + 60}Q${x + a} ${y + a} ${x + a + 40} ${y + a}z" fill="var(--w2)"/>`; for (let i = 0; i < 6; i++) { const p = i / 6 * 6.283 + rnd(.5), px = x + cw / 2 + Math.cos(p) * cw * .33, py = y + ch / 2 + Math.sin(p) * ch * .32; o += `<g transform="translate(${px.toFixed(0)} ${py.toFixed(0)}) rotate(${(p * 57 + 90).toFixed(0)})"><ellipse rx="25" ry="14" fill="var(--w3)"/><path d="M-13 0h26M-8-6h16M-8 6h16" stroke="var(--w2)" stroke-width="3"/></g>`; } o += `<circle cx="${x + cw * .5}" cy="${y + ch * .5}" r="22" fill="var(--w4)"/>`; }
    return o;
  },
  // an engineer's drawing of a distillation and a titration
  homework(w, h) {
    let o = ''; const line = 'fill="none" stroke="var(--w3)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"', k = w < 700 ? .5 : 1, dim = (x, y, l) => `<path d="M${x} ${y}h${l}M${x} ${y - 10}v20M${x + l} ${y - 10}v20" stroke-width="3" stroke-dasharray="10 9"/>`;
    for (let y = 110, i = 0; y < h; y += 640 * k + 60, i++) o += `<g ${line} transform="translate(${i % 2 ? w * .5 - 330 * k : w * .5 - 380 * k} ${y}) scale(${k})">${i % 2 ? `<path d="M300 0v330M340 0v330M300 330l12 34v36M340 330l-12 34v36M290 366h60M250 480h140L450 580q8 20-14 20H204q-22 0-14-20zM250 480v-50M390 480v-50M120 610h420M150 610V20M150 90h150M300 40h14M300 90h22M300 140h14M300 190h22M300 240h14M300 290h22M230 540h180"/>${dim(190, 640, 260)}` : `<path d="M120 300a90 90 0 1 0 60 0V150h-60zM52 390h196M180 190L560 330M168 226L540 364M250 190L470 272L454 312L236 232zM300 206v-46M430 300v50M560 330l40 70v50M540 364l30 50v36M530 450h110l40 130q6 20-14 20H504q-20 0-14-20zM100 500h100M120 500l-20 90M180 500l20 90M150 470q-20-20 0-46 20 26 0 46M150 150V70M138 70h24M510 550h150"/>${dim(180, 640, 400)}`}</g>`;
    return o;
  },
  class(w, h) {
    marks = []; let o = ''; const k = w < 700 ? .8 : 1.45;
    for (let y = 230, i = 0; y < h; y += 380 * k + 40, i++) { const [name, d, at] = SKELETON[i % 3], x = i % 2 ? w * .2 : w * .8; marks.push([y - 190 * k, y + 190 * k, name, x - 190 * k, x + 190 * k]); o += `<g transform="translate(${x} ${y}) scale(${k}) rotate(${i % 2 ? -8 : 8})"><path d="${ring}" fill="var(--w2)"/><path d="${d}" fill="none" stroke="var(--w3)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${at.map(([p, q, t]) => `<circle cx="${p}" cy="${q}" r="21" fill="var(--w4)"/><text x="${p}" y="${q + 9}" text-anchor="middle" font-size="${t.length > 1 ? 21 : 27}" font-weight="700" font-family="Rubik,sans-serif" fill="var(--w1)">${t}</text>`).join('')}</g>`; }
    return o;
  },
  courses: () => '', elements: () => ''
};
WORLD.teacher = WORLD.class;

// Turning shells: plain round boxes, so the browser can spin them cheaply. shells = electrons in each.
const shellsAt = (x, y, shells, step, first, tag) => `<div class="atom" style="left:${x}px;top:${y}px">${shells.map((n, i) => { const r = first + i * step; return `<i class="shell" style="--r:${r}px;--t:${40 + i * 22}s;${i % 2 ? 'animation-direction:reverse' : ''}">${Array.from({ length: n }, (_, k) => `<b style="transform:rotate(${(k / n * 360).toFixed(1)}deg) translateX(${r}px)"></b>`).join('')}</i>`; }).reverse().join('')}<span>${tag}</span></div>`;
function movers(room, w, h) {
  const rnd = dice(room + 'm'), k = w < 700 ? .55 : 1;
  if (room === 'courses') return Array.from({ length: Math.ceil(h / 860) }, (_, i) => shellsAt(i % 2 ? w * .1 : w * .9, 330 + i * 860, [[2, 8, 1], [2, 4], [2, 8, 7], [2, 6]][i % 4], 112 * k, 150 * k, ['Na', 'C', 'Cl', 'O'][i % 4])).join('');
  if (room === 'elements') { const z = G.el || 29; return shellsAt(w * .5, Math.min(620, h * .5), config(z).shells, 98 * k, 170 * k, ELEMENTS[z - 1].sym); }
  if (room === 'lab') return Array.from({ length: 16 }, (_, i) => `<i class="riser" style="left:${rnd(98).toFixed(1)}%;--s:${rnd(54, 16).toFixed(0)}px;--t:${rnd(22, 11).toFixed(1)}s;animation-delay:-${rnd(20).toFixed(1)}s"></i>`).join('');
  if (room === 'games') return Array.from({ length: Math.ceil(h / 300) * 2 }, (_, i) => { const e = ELEMENTS[Math.floor(rnd(54))], row = Math.floor((90 + (i >> 1) * 300 + rnd(120)) / 104), col = Math.round((i % 2 ? rnd(w - 60, w - 200) : rnd(200, 60)) / 120); return `<i class="cube" style="left:${col * 120 + (row % 2 ? 0 : 60)}px;top:${row * 104}px;--t:${rnd(7, 4).toFixed(1)}s;animation-delay:-${rnd(7).toFixed(1)}s"><svg viewBox="-62 -71 124 142"><path d="M0-69L60-35 0 0-60-35z" fill="${KINDS[e.kind][1]}"/><path d="M-60-35L0 0V69L-60 35z" fill="var(--w2)"/><path d="M60-35L0 0V69L60 35z" fill="var(--w4)"/><path d="M0-69L60-35V35L0 69-60 35V-35zM-60-35L0 0 60-35M0 0V69" fill="none" stroke="#2b0a1d" stroke-width="4" stroke-linejoin="round"/><text transform="matrix(.87 .5 0 1 -30 24)" text-anchor="middle" font-size="36" font-weight="700" fill="var(--ink)">${e.sym}</text></svg></i>`; }).join('');
  return '';
}

// ---------- drawings inside the coloured bands ----------
// Black shapes under white writing and white shapes under dark writing, so the words only ever get easier to read. Drawn around x = 0, the middle of the band.
const ink = (o, w) => w ? `fill="none" stroke="currentColor" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : `fill="currentColor" fill-opacity="${o}"`;
const span = (a, b, step) => Array.from({ length: Math.ceil((b - a) / step) }, (_, i) => a + i * step);
const BAND = {
  // a sheet of graphene, one atom thick
  home(h, rnd) { const a = 72, dx = a * 1.732; return span(-80, h, a * 1.5).map((y, r) => span(-1300, 1300, dx).map(x0 => { const x = x0 + (r % 2 ? dx / 2 : 0), c = rnd(); return `<path d="M${x} ${y - a}l${dx / 2} ${a / 2}v${a}l${-dx / 2} ${a / 2} ${-dx / 2} ${-a / 2}v${-a}z" ${c < .28 ? ink(.13) : 'fill="none"'}/><path d="M${x - dx / 2} ${y + a / 2}v${-a}l${dx / 2} ${-a / 2} ${dx / 2} ${a / 2}" ${ink(.13, 6)}/><circle cx="${x}" cy="${y - a}" r="13" ${ink(.2)}/><circle cx="${x - dx / 2}" cy="${y - a / 2}" r="13" ${ink(.2)}/>`; }).join('')).join(''); },
  courses: h => span(0, h, 620).map(y => [[-560, y + 40, 4], [330, y + 230, 5], [1080, y + 10, 4]].map(([x, cy, n]) => `<circle cx="${x}" cy="${cy}" r="58" ${ink(.2)}/>` + Array.from({ length: n }, (_, i) => { const r = 120 + i * 78; return `<circle cx="${x}" cy="${cy}" r="${r}" ${ink(.13, 9)}/>` + Array.from({ length: [2, 5, 8, 6, 9][i] }, (_, k) => { const p = k * 6.283 / [2, 5, 8, 6, 9][i] + i; return `<circle cx="${(x + Math.cos(p) * r).toFixed(0)}" cy="${(cy + Math.sin(p) * r).toFixed(0)}" r="17" ${ink(.2)}/>`; }).join(''); }).join('')).join('')).join(''),
  games: h => { const id = 'cb' + uid++; return `<defs><pattern id="${id}" width="120" height="208" patternUnits="userSpaceOnUse">${[[60, 0], [0, 104], [120, 104], [60, 208]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-60-35L0 0V69L-60 35z" ${ink(.07)}/><path d="M60-35L0 0V69L60 35z" ${ink(.16)}/></g>`).join('')}</pattern></defs><rect x="-1300" width="2600" height="${h}" fill="url(#${id})"/>`; },
  // liquids that do not mix
  lab: (h, rnd) => span(46, h, 92).slice(0, 26).map((y, i) => { const a = i % 2 ? 34 : -34, x = -1300 - i * 57 % 300; return `<path d="M${x} ${y}${'q75 ' + a + ' 150 0t150 0'}${'t150 0t150 0'.repeat(9)}v46${'q-75 ' + -a + ' -150 0t-150 0'}${'t-150 0t-150 0'.repeat(9)}z" ${ink(.13)}/>`; }).join('') + span(20, h, 70).map(y => `<circle cx="${rnd(1200, -1200).toFixed(0)}" cy="${y}" r="${rnd(30, 10).toFixed(0)}" ${ink(.2, 6)}/>`).join(''),
  // the veins of a leaf
  life: h => span(150, h + 200, 420).map((y, r) => `<path d="M-1300 ${y}Q0 ${y - 50} 1300 ${y}" ${ink(.18, 20)}/>` + span(-1300, 1300, 130).map(x => [-1, 1].map(s => `<path d="M${x} ${y - 14}q50 ${s * 90} 170 ${s * 200}" ${ink(.15, 9)}/>${[.3, .55, .8].map(p => `<path d="M${x + 100 * p + 70 * p * p} ${y - 14 + s * (180 * p + 20 * p * p)}q42 ${s * -4} 78 ${s * 34 - 14}" ${ink(.12, 5)}/>`).join('')}`).join('')).join('')).join(''),
  // graph paper with titration curves
  homework: h => `<path d="${span(-1300, 1300, 40).map(x => `M${x} 0V${h}`).join('')}${span(20, h, 40).map(y => `M-1300 ${y}H1300`).join('')}" ${ink(.09, 3)}/>` + span(0, h, 300).map(y => span(-1300, 1300, 520).map((x, i) => `<path d="M${x + 40} ${y + 20}V${y + 260}H${x + 480}" ${ink(.18, 8)}/><path d="M${x + 50} ${y + (i % 2 ? 50 : 236)}C${x + 330} ${y + (i % 2 ? 60 : 226)} ${x + 210} ${y + (i % 2 ? 232 : 54)} ${x + 470} ${y + (i % 2 ? 240 : 46)}" ${ink(.2, 13)}/><circle cx="${x + 266}" cy="${y + 144}" r="17" ${ink(.2)}/>`).join('')).join(''),
  class: h => span(0, h, 400).map(y => span(-1140, 1300, 380).map((x, i) => { const [, d, at] = SKELETON[(i + y / 400) % 3]; return `<g transform="translate(${x} ${y + (i % 2 ? 60 : 190)}) rotate(${i % 2 ? 12 : -14}) scale(1.150)"><path d="${ring}" ${ink(.1)}/><path d="${d}" ${ink(.15, 9)}/>${at.map(([p, q]) => `<circle cx="${p}" cy="${q}" r="20" ${ink(.2)}/>`).join('')}</g>`; }).join('')).join(''),
  // the periodic table itself
  elements: h => span(0, h, 700).map(y0 => ELEMENTS.map(e => { const x = (e.col - 9.5) * 104, y = y0 + (e.row - 3.300) * 104; return e.row > 7 ? '' : `<rect x="${x - 47}" y="${y - 47}" width="94" height="94" rx="12" ${ink([.09, .15, .21][Object.keys(KINDS).indexOf(e.kind) % 3])}/>`; }).join('')).join(''),
  // crystals hanging from the roof of a cave
  progress: (h, rnd) => span(-1300, 1300, 66).map(x => { const l = rnd(260, 50), w = rnd(46, 26), t = rnd(14, -14); return `<g transform="translate(${x.toFixed(0)} -12) rotate(${t.toFixed(0)})"><path d="M${-w} 0V${l}L0 ${l + w * 1.5} ${w} ${l}V0z" ${ink(.12)}/><path d="M${w * .2} 0V${l + 6}L0 ${l + w * 1.5} ${w} ${l}V0z" ${ink(.13)}/></g>`; }).join(''),
  // the pen lines of a lie detector
  facts: (h, rnd) => span(70, h, 150).map((y, r) => { let d = `M-1300 ${y}`; for (let x = -1300; x < 1300; x += 130) { const a = rnd(62, 12) * (r % 2 ? 1 : .7); d += `h26l13 ${-a * .4} 13 ${a * .4 + a} 15 ${-a * 2} 13 ${a}h50`; } return `<path d="${d}" ${ink(.17, 7)}/>`; }).join('')
};
BAND.teacher = BAND.class;
function wallpaper(room, el) {
  const small = innerWidth < 700, k = small ? .62 : 1, [r, g, b] = el ? getComputedStyle(el).color.match(/[\d.]+/g).map(Number) : [255, 255, 255];
  return `<svg class="paper" aria-hidden="true" style="color:${r + g + b > 380 ? '#000' : '#fff'}"><svg x="50%" overflow="visible"><g transform="scale(${k})">${BAND[room]((el && el.matches('.title,.hero') ? 760 : small ? 3600 : 1500) / k, dice(room + 'b'))}</g></svg></svg>`;
}

// ---------- the pipe ----------
let pipe = null, built = {}, flow = 0;
function pipeRoute(w, h) {
  const page = $('.page').getBoundingClientRect().top, m = Math.max(w * .04, 16, (w - 1240) / 2), x = m > 90 ? m - 46 : m < 20 ? 7 : m / 2, pw = Math.max(7, Math.min(24, m * .4)), r = Math.max(12, Math.min(26, x));
  const ys = $$('main>.band,main>.factscene>.band').filter(s => !s.matches('.blue,.pinkb')).map(s => s.getBoundingClientRect().bottom - page - parseFloat(getComputedStyle(s).paddingBottom) / 2);
  let side = 1, d = `M${w - x} 0`, joints = []; const at = s => s ? w - x : x;
  ys.forEach((y, i) => {
    if (i === ys.length - 1) y += 30; const a = at(side), dir = side ? -1 : 1, last = i === ys.length - 1, b = last ? w / 2 : at(!side), mid = (a + b) / 2;
    d += `V${y - r}Q${a} ${y} ${a + dir * r} ${y}`; joints.push([a, y - r - 8, 0], [a + dir * (r + 8), y, 1]);
    if (!last && w > 640) { const s = dir * 42, bend = (n, t) => `c${n * s / 2} 0 ${n * s / 2} ${t} ${n * s} ${t}`; d += `H${mid - s * 4.5}${bend(1, -9)}${[18, -18, 18, -18, 18, -18, 18].map(t => bend(1, t)).join('')}${bend(1, -9)}`; joints.push([mid - s * 4.5 - dir * 6, y, 1], [mid + s * 4.5 + dir * 6, y, 1]); }
    d += `H${b - dir * r}Q${b} ${y} ${b} ${y + r}`; joints.push([b - dir * (r + 8), y, 1]); if (!last) side = side ? 0 : 1; else d += `V${h + 80}`;
  });
  if (!ys.length) d += `V${h + 80}`;
  return { d, pw, joints };
}
function drawPipe(w, h) {
  const { d, pw, joints } = pipeRoute(w, h), id = 'liq', e = pw < 9 ? 3 : 6;
  $('#pipe').innerHTML = `<svg class="glass" width="${w}" height="${h}"><path d="${d}" fill="none" stroke="var(--pipe)" stroke-width="${pw + (pw < 9 ? 4 : 6)}"/><path d="${d}" fill="none" stroke="var(--glass)" stroke-width="${pw}"/></svg><svg class="liquid" width="${w}" height="${h}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${Math.max(h, 900)}">${[0, 1, 2, 3, 4].map(i => `<stop offset="${i * 25}%" stop-color="var(--l${1 + i % 3})"/>`).join('')}</linearGradient></defs><path class="run" d="${d}" fill="none" stroke="url(#${id})" stroke-width="${pw < 9 ? 5 : pw - 4}"/></svg><svg class="glass" width="${w}" height="${h}"><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${pw * .14}" transform="translate(${-pw * .22} ${-pw * .22})"/>${joints.map(([x, y, flat]) => `<rect x="${x - (flat ? 5 : pw / 2 + e)}" y="${y - (flat ? pw / 2 + e : 5)}" width="${flat ? 10 : pw + e * 2}" height="${flat ? pw + e * 2 : 10}" rx="3" fill="#ffd21f" stroke="#2b0a1d" stroke-width="3"/>`).join('')}</svg>`;
  const run = $('.run'), len = run.getTotalLength(), n = Math.min(500, Math.ceil(len / 30)), tops = []; let top = 0; for (let i = 0; i <= n; i++) { top = Math.max(top, run.getPointAtLength(len * i / n).y); tops.push(top); }
  pipe = { run, len, tops, cur: Math.min(pipe?.cur || 0, len), goal: 0 }; run.style.strokeDasharray = `${len} ${len}`; run.style.strokeDashoffset = len - pipe.cur; pour();
}
// The liquid runs along the pipe until it is level with the lower part of the window.
function pour() {
  if (!pipe) return; const y = innerHeight * .72 - $('.page').getBoundingClientRect().top, end = scrollY + innerHeight > document.documentElement.scrollHeight - 700; let i = pipe.tops.findIndex(t => t >= y); if (i < 0 || end) i = pipe.tops.length - 1;
  pipe.goal = pipe.len * i / (pipe.tops.length - 1); if (still()) { pipe.cur = pipe.goal; pipe.run.style.strokeDashoffset = pipe.len - pipe.cur; return; } flow ||= requestAnimationFrame(step);
}
function step() { flow = 0; const p = pipe, gap = p.goal - p.cur; p.cur += Math.abs(gap) < 1 ? gap : gap * .085; p.run.style.strokeDashoffset = p.len - p.cur; if (p.cur !== p.goal) flow = requestAnimationFrame(step); }

// ---------- building ----------
function buildWorld(force) {
  const box = $('#bg'), room = $('.page').dataset.room, w = box.clientWidth, h = box.clientHeight; if (!room || !w || !h) return;   // no room yet: the page is still loading
  if (force || built.room !== room || built.w !== w || h > built.h || h < built.h - 900) { const tall = Math.ceil(h / 400) * 400; if (built.room !== room) pipe = null; built = { room, w, h: tall }; marks = []; $('#scenery').innerHTML = `<svg width="${w}" height="${tall}">${WORLD[room](w, tall, dice(room))}</svg>`; $('#movers').innerHTML = movers(room, w, tall); }
  drawPipe(w, h); box.dataset.ready = room;
}
let later; const rebuild = () => { clearTimeout(later); later = setTimeout(buildWorld, 60); };
const newElement = () => { if ($('.page').dataset.room === 'elements' && built.room === 'elements') $('#movers').innerHTML = movers('elements', built.w, built.h); };
new ResizeObserver(rebuild).observe($('.page')); addEventListener('scroll', pour, { passive: true });

// ---------- a tap on empty background sets off a small reaction ----------
const PUFFS = [['2H2 + O2 -> 2H2O', '#1787d1', '#e0245e'], ['2Na + Cl2 -> 2NaCl', '#8a4bbd', '#8ac926'], ['C + O2 -> CO2', '#5e6870', '#e0245e'], ['N2 + 3H2 -> 2NH3', '#1787d1', '#ffd21f'], ['2Mg + O2 -> 2MgO', '#ffd21f', '#f26a1b'], ['Fe + S -> FeS', '#c8692f', '#ffd21f'], ['CaO + H2O -> Ca(OH)2', '#0b9f7f', '#8ed0f7'], ['H2 + Cl2 -> 2HCl', '#ea5f9c', '#8ac926']];
let puffs = 0;
$('.page').addEventListener('click', e => {
  if (!e.target.matches('main,.band,.wrap,.head,.courses,.tiles,.sheets,.jobs,.lifegrid,.lifegrid>div,.troom,.troom>div,.stat,.todaygrid,.sheetgrid') || e.target.closest('.blue,.pinkb,.factscene')) return;
  const p = PUFFS[puffs++ % PUFFS.length], y = e.clientY - $('.page').getBoundingClientRect().top, hit = marks.find(m => y >= m[0] && y < m[1] && (m[3] == null || e.clientX >= m[3] && e.clientX <= m[4])), el = document.createElement('div');
  el.className = 'puff'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = `left:${Math.max(120, Math.min(innerWidth - 120, e.clientX))}px;top:${Math.max(70, e.clientY)}px`;
  el.innerHTML = `${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 25.7}deg;--d:${60 + i * 37 % 60}px;--s:${10 + i * 7 % 16}px;background:${p[1 + i % 2]}"></i>`).join('')}<b>${hit ? T(hit[2]) : chem(p[0])}</b>`;
  document.body.append(el); setTimeout(() => el.remove(), 2200);
});
