// The glass pipe: it fills as you scroll and empties into the footer flask. It keeps to the margins and to the gaps between sections. The reaction behind it is in reaction.js.
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const dice = seed => { let s = stir(seed); return (a = 1, b = 0) => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return b + ((s ^ s >>> 13) >>> 0) / 4294967296 * (a - b); }; };
// ---------- the pipe ----------
let pipe = null, built = '', flow = 0;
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
function buildWorld() {
  const box = $('#bg'), room = $('.page').dataset.room, w = box.clientWidth, h = box.clientHeight; if (!room || !w || !h) return;   // no room yet: the page is still loading
  if (built !== room) { pipe = null; built = room; } drawPipe(w, h); box.dataset.ready = room;
}
let later; const rebuild = () => { clearTimeout(later); later = setTimeout(buildWorld, 60); };
const newElement = () => RX.drop();
new ResizeObserver(rebuild).observe($('.page')); addEventListener('scroll', pour, { passive: true });

// ---------- a tap on empty background sets off a small reaction ----------
const PUFFS = [['2H2 + O2 -> 2H2O', '#1787d1', '#e0245e'], ['2Na + Cl2 -> 2NaCl', '#8a4bbd', '#8ac926'], ['C + O2 -> CO2', '#5e6870', '#e0245e'], ['N2 + 3H2 -> 2NH3', '#1787d1', '#ffd21f'], ['2Mg + O2 -> 2MgO', '#ffd21f', '#f26a1b'], ['Fe + S -> FeS', '#c8692f', '#ffd21f'], ['CaO + H2O -> Ca(OH)2', '#0b9f7f', '#8ed0f7'], ['H2 + Cl2 -> 2HCl', '#ea5f9c', '#8ac926']];
let puffs = 0;
$('.page').addEventListener('click', e => {
  if (!e.target.matches('main,.band,.wrap,.part,.try,.vb,.lab2,.bench,.head,.courses,.tiles,.sheets,.jobs,.lifegrid,.lifegrid>div,.troom,.troom>div,.stat,.todaygrid,.sheetgrid') || e.target.closest('.blue,.pinkb,.factscene')) return;
  const p = PUFFS[puffs++ % PUFFS.length], el = document.createElement('div');
  el.className = 'puff'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = `left:${Math.max(120, Math.min(innerWidth - 120, e.clientX))}px;top:${Math.max(70, e.clientY)}px`;
  el.innerHTML = `${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 25.7}deg;--d:${60 + i * 37 % 60}px;--s:${10 + i * 7 % 16}px;background:${p[1 + i % 2]}"></i>`).join('')}<b>${chem(p[0])}</b>`;
  RX.drop(e.clientX, e.clientY); document.body.append(el); setTimeout(() => el.remove(), 2200);
});
