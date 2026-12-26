// The header is part of the lab: liquid leaves Mahmoud's flask, runs along a glass pipe and drops into the tube of the section you are in.
// Tubes fill as the work in their section gets done, and the round flask fills on the way to the next level.
const share = (n, all) => all ? Math.min(1, n / all) : 0, done = (...p) => p.reduce((n, x) => n + doneCount(x), 0);
const RACK = {
  courses: ['#ffd21f', () => share(done('l-'), COURSES.reduce((n, c) => n + c.lessons.length, 0))],
  games: ['#4db2f7', () => share(done('b-', 'i-', 'a-'), 40)],
  lab: ['#ff7ab5', () => share(done('p-', 'x-', 'u-', 'r-', 't-', 'f-', 'k-'), BENCH.LAB.length + EXPERIMENTS.length + TOOLS.length + REACTIONS.length + 1 + FLAMES.length + FACTS.length)],
  life: ['#7ed957', () => share(done('o-', 'z-'), 24 + MAGIC.SPELL.length)],
  homework: ['#c39bfa', () => share(done('w-'), HOMEWORK.length)],
  class: ['#ff8a3d', () => share((S.cls || []).filter(x => x.in).length, (S.cls || []).length)],
  elements: ['#36d6b5', () => share(done('j-'), JARS.QUEST.length)]
};
const TUBE = '<svg class="tube" viewBox="0 0 34 52" aria-hidden="true"><path d="M7 4v34a10 10 0 0 0 20 0V4" fill="#ffffff1c"/><g clip-path="url(#tubein)"><g class="lv"><path d="M-17 0q8.500-4 17 0t17 0 17 0 17 0v60h-68z" fill="var(--c)"/><circle class="b" cx="13" cy="24" r="2.500"/><circle class="b" cx="20" cy="26" r="1.800"/><circle class="b" cx="16" cy="22" r="1.400"/></g></g><path d="M7 4v34a10 10 0 0 0 20 0V4M4 4h26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M12 12v18" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" stroke-linecap="round"/></svg>';
const head = $('header'), FLASK = '<svg class="lvl" viewBox="0 0 48 56" aria-hidden="true"><circle cx="24" cy="34" r="18" fill="#ffffff1c"/><g clip-path="url(#ballin)"><path class="lv" d="M-24 0q12-5 24 0t24 0 24 0 24 0v50h-96z" fill="#ffd21f"/></g><path d="M18 4v13a18 18 0 1 0 12 0V4M14 4h20" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><text x="24" y="42" text-anchor="middle"></text></svg><span class="lt"><b></b><small></small></span>';
$$('nav a', head).forEach(a => { a.style.setProperty('--c', RACK[a.hash.slice(1)][0]); a.insertAdjacentHTML('afterbegin', TUBE); });
$('#xp').innerHTML = FLASK;

let headKey = '', headAt = null, lastXp = null;
function drawHead() {
  $$('nav a', head).forEach(a => $('.lv', a).style.transform = `translateY(${(36 - 25 * RACK[a.hash.slice(1)][1]()).toFixed(1)}px)`);
  const x = $('#xp'), lv = level(); $('.lv', x).style.transform = `translateY(${(47 - 25 * (S.xp % 100) / 100).toFixed(1)}px)`; const n = $('text', x); n.textContent = lv; n.setAttribute('font-size', lv > 99 ? 15 : 21);
  $('b', x).textContent = `${L('Level', 'المستوى')} ${lv}`; $('small', x).textContent = `${S.xp} ${L('XP', pts(S.xp))}`;
  if (lastXp !== null && S.xp > lastXp) { head.classList.remove('yay'); void head.offsetWidth; head.classList.add('yay'); } lastXp = S.xp;
  drawRack();
}
// The pipe is measured from the real positions, so it fits both languages and every width.
function drawRack() {
  const o = head.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2 - o.left, t: r.top - o.top, b: r.bottom - o.top }; };
  const tubes = $$('nav a', head).filter(a => a.offsetWidth), at = tubes.map(a => box($('.tube', a))), from = box($('.logo svg')), ball = box($('.lvl')); if (!at.length || !o.width) return;
  const two = at.findIndex(p => p.t > at[0].t + 10), m = two < 0 ? at.length : two;   // m: how many tubes hang in the first row. On phones held upright the rest hang in a second one
  const rows = at[0].t > from.b - 14, dir = at[0].x < at[m - 1].x ? 1 : -1, y = rows ? at[0].t - 11 : 13, r = rows ? 7 : 12, pw = rows ? 6 : 9;
  const start = rows ? `M${from.x} ${from.b - 3}V${y - r}` : `M${from.x} ${from.t + 4}V${y + r}`, turn = `${start}Q${from.x} ${y} ${from.x + dir * r} ${y}`;
  const y2 = two < 0 ? y : at[m].t - 11, edge = dir > 0 ? o.width - 9 : 9, Y = k => k < m ? y : y2, down = `H${edge - dir * r}Q${edge} ${y} ${edge} ${y + r}V${y2 - r}Q${edge} ${y2} ${edge - dir * r} ${y2}`;   // the pipe turns at the edge and runs back over the second row
  const end = two >= 0 ? `${down}H${at[m].x}` : rows ? `H${at[at.length - 1].x}` : `H${ball.x - dir * r}Q${ball.x} ${y} ${ball.x} ${y + r}V${ball.t + 5}`;
  const i = tubes.findIndex(a => a.hasAttribute('aria-current')), fall = p => (p.t + (p.b - p.t) * (37 - 25 * RACK[tubes[i].hash.slice(1)][1]()) / 52).toFixed(1), to = i >= 0 ? `${turn}${i < m ? '' : down}H${at[i].x + (i < m ? -5 : 5) * dir}Q${at[i].x} ${Y(i)} ${at[i].x} ${Y(i) + 5}V${fall(at[i])}` : turn + end;   // on Home and My progress it runs the whole way
  const key = [o.width, turn, end, at.map(p => p.x + ',' + p.t), to].join('|'); if (key === headKey) return; headKey = key;
  const place = i >= 0 ? tubes[i].hash : 'all', color = i >= 0 ? RACK[place.slice(1)][0] : '#ffd21f', fresh = headAt !== place; headAt = place; head.style.setProperty('--hc', color);
  const spouts = at.map((p, k) => `M${p.x} ${Y(k)}V${p.t - 1}`).join(''), line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  $('#hpipe').innerHTML = `<defs><clipPath id="tubein"><path d="M8.500 5v33a8.500 8.500 0 0 0 17 0V5z"/></clipPath><clipPath id="ballin"><circle cx="24" cy="34" r="16.500"/></clipPath></defs>${line(spouts, '#b98aa6', pw + 1)}${line(turn + end, '#b98aa6', pw + 4)}${line(turn + end, '#250518', pw)}${line(spouts, '#250518', pw - 3)}${`<path class="flow ${fresh ? 'go' : ''}" d="${to}" pathLength="100" fill="none" stroke="${color}" stroke-width="${pw - 3}" stroke-linejoin="round"/>`}${line(turn + end, '#ffffff66', 1.5).replace('<path', `<path transform="translate(-1.500 ${-pw * .22})"`)}${at.map((p, k) => `<rect x="${p.x - pw * .75}" y="${Y(k) - pw / 2 - 3}" width="${pw * 1.5}" height="${pw + 6}" rx="2.500" fill="#ffd21f" stroke="#2b0a1d" stroke-width="2"/>`).join('')}`;
}
new ResizeObserver(drawRack).observe(head); document.fonts?.ready.then(drawRack);
// Mahmoud watches the pointer.
addEventListener('pointermove', e => { const r = $('.logo svg').getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .6, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 60) * 2.6; $('.logo .look').style.transform = `translate(${(dx / d * k).toFixed(2)}px,${(dy / d * k).toFixed(2)}px)`; }, { passive: true });
