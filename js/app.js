// Core: saved progress, page routing, home, courses, periodic table, progress page.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main');
const KEY = 'mahmoud-v1';
let S = { xp: 0, done: {}, hunt: 0, tit: null, flame: null, formula: 'Ca(OH)2' };   // saved in this browser
let G = {};                                                                            // current round of each game
let leave = null;                                                                      // clean-up for the current page

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: progress lasts until the tab closes */ } drawXp(); }
// Language. L(english, arabic) picks one; {…} in the Arabic keeps a number or formula left-to-right.
let lang = 'en';
const ltr = s => lang === 'ar' ? `\u2066${s}\u2069` : String(s);
const L = (en, ar) => lang === 'ar' ? ar.replace(/\{(.+?)\}/g, (_, s) => ltr(s)) : en;
const pts = n => n % 100 >= 3 && n % 100 <= 10 ? 'نقاط' : 'نقطة';
const level = () => Math.floor(S.xp / 100) + 1;
const drawXp = () => drawHead();   // the header, in header.js, shows points and levels
let toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
// Each thing pays out once, so points mean something.
function award(id, xp, why) { if (S.done[id]) return false; daily(); const l = level(); S.done[id] = 1; S.xp += xp; save(); toast(L(`+${xp} XP. ${level() > l ? `You reached level ${level()}!` : why}`, `حصلت على ${xp} ${pts(xp)}. ${level() > l ? `وصلت إلى المستوى ${level()}!` : why}`)); checkTasks(); return true; }

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const chem = s => `<bdi dir="ltr">${chemRaw(s)}</bdi>`;
const chemRaw = s => esc(s).replace(/-&#62;/g, '→').replace(/\^(\d*)([+-])/g, (_, n, c) => `<sup>${n}${c === '-' ? '−' : '+'}</sup>`).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
const rich = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\{(.+?)\}/g, (_, f) => `<span>${chem(f)}</span>`);
const opt = s => /[\u0600-\u06ff]/.test(s) ? rich(s) : `<bdi dir="ltr">${s}</bdi>`;   // quiz answers may be bare formulas
const doneCount = p => Object.keys(S.done).filter(k => k.startsWith(p)).length;

// ---------- drawings ----------
function bohr(shells, label, p, n) {
  const R = i => 40 + i * (shells.length > 4 ? 15 : 24), m = R(shells.length - 1) + 12;
  let o = `<svg viewBox="${-m} ${-m} ${2 * m} ${2 * m}" role="img" aria-label="${L('Atom with electron shells', 'ذرة أغلفتها الإلكترونية')} ${ltr(shells.join(', '))}">`;
  shells.forEach((c, i) => {
    o += `<circle r="${R(i)}" fill="none" stroke="var(--line)" stroke-width="2"/>`;
    for (let k = 0; k < c; k++) { const a = k / c * 6.2832 - 1.57 + i * .3; o += `<circle cx="${(R(i) * Math.cos(a)).toFixed(1)}" cy="${(R(i) * Math.sin(a)).toFixed(1)}" r="${shells.length > 4 ? 3 : 5.5}" fill="var(--blue)"/>`; }
  });
  if (n == null) o += `<circle r="25" fill="var(--org)"/><text text-anchor="middle" y="8" font-size="22" font-weight="700" fill="#2b0a1d">${label}</text>`;
  else { // packed protons and neutrons
    const t = p + n, r = t > 24 ? 4.6 : 6.4; let pp = p, nn = n;
    for (let k = 0; k < t; k++) { const proton = pp > 0 && (nn === 0 || k * p / t >= p - pp); proton ? pp-- : nn--; const d = r * .98 * Math.sqrt(k), a = k * 2.4; o += `<circle cx="${(d * Math.cos(a)).toFixed(1)}" cy="${(d * Math.sin(a)).toFixed(1)}" r="${r}" fill="${proton ? '#f26a1b' : '#a88d9b'}" stroke="#2b0a1d" stroke-width=".8"/>`; }
  }
  return o + '</svg>';
}
const simpleShells = e => { const o = []; for (const c of [2, 8, 8, 18]) { if (e <= 0) break; o.push(Math.min(c, e)); e -= c; } return o; };

const flask = (x, y, s, liq) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12-70h24v36l36 60q6 14-9 14h-78q-15 0-9-14l36-60z" fill="#ffffff55"/><path d="M-28-4h56l20 30q6 14-9 14h-78q-15 0-9-14z" fill="${liq}"/><path d="M-12-70h24v36l36 60q6 14-9 14h-78q-15 0-9-14l36-60z" fill="none" stroke="#fff" stroke-width="4"/><path d="M-17-72h34" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`;
const tube = (x, y, c, h = 46) => `<path d="M${x} ${y}v66a11 11 0 0 0 22 0v-66z" fill="#ffffff44"/><path d="M${x} ${y + 66 - h + 8}v${h - 8}a11 11 0 0 0 22 0v-${h - 8}z" fill="${c}"/><path d="M${x} ${y}v66a11 11 0 0 0 22 0v-66M${x - 4} ${y}h30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const ball = (x, y, r, c, t = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x - r * .55} ${y - r * .35}a${r * .65} ${r * .65} 0 0 1 ${r * .5}-${r * .35}" stroke="#fff" stroke-width="${r * .14}" fill="none" stroke-linecap="round"/>${t && `<text x="${x}" y="${y + r * .3}" text-anchor="middle" font-size="${r * .85}" font-weight="700" fill="#2b0a1d">${t}</text>`}`;
const art = (vb, body) => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const ART = {
  start: art('0 0 128 128', `<path d="M64 118V62" stroke="#ffd21f" stroke-width="9" stroke-linecap="round"/><path d="M64 84Q24 84 18 46q42 0 46 38zM64 66q4-44 48-50 2 48-48 50z" fill="#8ef0c4"/><path d="M22 110h84l-8 18H30z" fill="#f26a1b"/>${ball(64, 34, 15, '#ffd21f')}${ball(30, 26, 8, '#fff')}`),
  atoms: art('0 0 128 128', `<g fill="none" stroke="#f7a8c4" stroke-width="4"><ellipse cx="70" cy="70" rx="54" ry="20"/><ellipse cx="70" cy="70" rx="54" ry="20" transform="rotate(60 70 70)"/><ellipse cx="70" cy="70" rx="54" ry="20" transform="rotate(120 70 70)"/></g>${ball(70, 70, 15, '#ffd21f')}${ball(18, 66, 7, '#fff')}${ball(98, 24, 7, '#fff')}${ball(96, 118, 7, '#fff')}`),
  table: art('0 0 128 128', [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2], [1, 3], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3]].map(([c, r], i) => `<rect x="${8 + c * 31}" y="${8 + r * 31}" width="28" height="28" rx="5" fill="${['#ffd21f', '#fff', '#f7a8c4', '#f26a1b'][(i * 3 + c) % 4]}"/>`).join('')),
  bonds: art('0 0 128 128', `<path d="M34 92L68 52L108 88" stroke="#2b0a1d" stroke-width="11" fill="none"/>${ball(68, 52, 30, '#f26a1b', 'O')}${ball(28, 100, 20, '#fff', 'H')}${ball(108, 98, 20, '#fff', 'H')}`),
  reactions: art('0 0 128 128', `<path d="M64 10c8 26 40 36 40 72a40 40 0 0 1-80 0c0-18 10-26 16-38 4 10 8 14 14 16 4-16 0-32 10-50z" fill="#8a1258"/><path d="M66 56c4 14 20 20 20 38a22 22 0 0 1-44 0c0-10 6-14 10-20 4 6 6 8 9 9 3-9 0-17 5-27z" fill="#ffd21f"/>`),
  moles: art('0 0 128 128', `<path d="M64 24v84M34 108h60M20 38h88" stroke="#f7a8c4" stroke-width="6" stroke-linecap="round"/><path d="M4 74l18-36 18 36zM88 74l18-36 18 36z" fill="none" stroke="#f7a8c4" stroke-width="3"/><path d="M2 74h40a20 14 0 0 1-40 0zM86 74h40a20 14 0 0 1-40 0z" fill="#ffd21f"/>${ball(15, 66, 8, '#1787d1')}${ball(29, 66, 8, '#1787d1')}${ball(22, 54, 8, '#1787d1')}${ball(106, 60, 14, '#f26a1b')}`),
  acids: art('0 0 128 128', `${tube(10, 40, '#e0245e')}${tube(39, 40, '#8a4bbd', 40)}${tube(68, 40, '#1787d1', 50)}${tube(97, 40, '#0b9f7f', 36)}<path d="M0 84h128v14H0z" fill="#8a1258"/>`),
  balance: art('0 0 260 150', `<path d="M130 30v92M90 124h80" stroke="#2b0a1d" stroke-width="8" stroke-linecap="round"/><path d="M42 48L218 30" stroke="#2b0a1d" stroke-width="8" stroke-linecap="round"/><path d="M8 100l34-50 34 50zM184 82l34-50 34 50z" fill="none" stroke="#2b0a1d" stroke-width="3"/><path d="M4 100h76a38 18 0 0 1-76 0zM180 82h76a38 18 0 0 1-76 0z" fill="#8a1258"/>${ball(28, 86, 14, '#fff', 'H')}${ball(56, 86, 14, '#fff', 'H')}${ball(218, 64, 18, '#f26a1b', 'O')}`),
  hunt: art('0 0 260 150', `${[0, 1, 2, 3, 4, 5].map(c => [0, 1, 2].map(r => `<rect x="${12 + c * 41}" y="${18 + r * 41}" width="37" height="37" rx="6" fill="${['#ffd21f', '#f7a8c4', '#fff', '#8ed0f7'][(c * 2 + r) % 4]}"/>`).join('')).join('')}<circle cx="154" cy="76" r="38" fill="#fff" stroke="#2b0a1d" stroke-width="9"/><path d="M182 104l34 34" stroke="#2b0a1d" stroke-width="14" stroke-linecap="round"/><text x="154" y="92" text-anchor="middle" font-size="42" font-weight="700" fill="#8a1258">Au</text>`),
  ions: art('0 0 260 150', `<path d="M112 60l10 14-12 6 12 14" stroke="#fff" stroke-width="5" fill="none"/><path d="M150 56l-10 14 12 8-12 14" stroke="#fff" stroke-width="5" fill="none"/>${ball(64, 76, 46, '#f26a1b', '2+')}${ball(192, 44, 30, '#8ed0f7', '−')}${ball(192, 110, 30, '#8ed0f7', '−')}`),
  atom: art('0 0 260 150', `<circle cx="130" cy="76" r="62" fill="none" stroke="#2b0a1d" stroke-width="3"/><circle cx="130" cy="76" r="40" fill="none" stroke="#2b0a1d" stroke-width="3"/>${ball(122, 70, 11, '#8a1258')}${ball(140, 72, 11, '#fff')}${ball(130, 88, 11, '#8a1258')}${ball(130, 36, 7, '#1787d1')}${ball(130, 116, 7, '#1787d1')}${ball(192, 76, 7, '#1787d1')}<g transform="rotate(-24 60 60)"><path d="M22 112h20v-40l-10-16-10 16z" fill="#f26a1b"/><path d="M22 72h20" stroke="#2b0a1d" stroke-width="4"/></g>`),
  mix: art('0 0 260 150', `<path d="M0 118h260v32H0z" fill="#8a1258"/><path d="M60 40h84v78a10 10 0 0 1-10 10H70a10 10 0 0 1-10-10z" fill="#ffffff66"/><path d="M60 72h84v46a10 10 0 0 1-10 10H70a10 10 0 0 1-10-10z" fill="#6cc3ee"/><path d="M54 40h96M60 40v78a10 10 0 0 0 10 10h64a10 10 0 0 0 10-10V40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${ball(86, 100, 6, '#fff')}${ball(112, 88, 5, '#fff')}${ball(102, 58, 5, '#fff')}${flask(208, 92, .85, '#f26a1b')}`),
  titration: art('0 0 260 150', `<path d="M0 126h260v24H0z" fill="#2b0a1d"/><path d="M70 6v120M70 26h62" stroke="#2b0a1d" stroke-width="7"/><path d="M122 0h18v66h-18z" fill="#fff"/><path d="M122 24h18v42h-18z" fill="#8ed0f7"/><path d="M127 66h8v14h-8zM118 68h26" stroke="#2b0a1d" stroke-width="4" fill="#fff"/><g transform="translate(131 104) scale(.62)"><path d="M-12-34h24l36 60q6 14-9 14h-78q-15 0-9-14z" fill="#fff"/><path d="M-26-2h52l22 28q6 14-9 14h-78q-15 0-9-14z" fill="#ea5f9c"/></g><path d="M180 104c14 0 20-2 22-34s8-42 34-42" fill="none" stroke="#8a1258" stroke-width="6" stroke-linecap="round"/>`),
  flame: art('0 0 260 150', `<path d="M0 132h260v18H0z" fill="#8a1258"/>${[[62, '#e0123c', '#ff9db0'], [130, '#ffae00', '#fff0a8'], [198, '#12b7a0', '#a5f0e4']].map(([x, a, b]) => `<path d="M${x - 9} 84h18v40h-18zM${x - 22} 122h44v12h-44z" fill="#2b0a1d"/><path d="M${x} 10c6 26 22 36 22 54a22 22 0 0 1-44 0c0-18 16-28 22-54z" fill="${a}"/><path d="M${x} 44c3 12 10 16 10 26a10 10 0 0 1-20 0c0-10 7-14 10-26z" fill="${b}"/>`).join('')}`)
};

// ---------- home ----------
const DROPS = [['Lemon juice', 2, '#e8294f', 'Acid turns red cabbage juice red.'], ['Water', 7, '#8d5bd0', 'Neutral. Red cabbage juice stays purple.'], ['Baking soda', 8, '#2f7fe0', 'A weak base turns it blue.'], ['Soap', 10, '#11a596', 'More alkaline, and it turns blue-green.'], ['Bleach', 12, '#b9d432', 'Strongly alkaline: yellow-green, before bleach destroys the dye.']];
// Mahmoud, the flask character. c is the colour of the liquid.
const mascot = (c, id = '') => `<path d="M352 62h96v116l118 220q26 62-40 62H274q-66 0-40-62l118-220z" fill="#ffffff2e"/>
  <path class="liq"${id} d="M296 282q52-18 104 0t104 0l62 116q26 62-40 62H274q-66 0-40-62z" fill="${c}"/>
  <path d="M514 302l52 96q26 62-40 62h-60q70-20 48-158z" fill="#2b0a1d" opacity=".18"/>
  <circle cx="300" cy="420" r="9" fill="#fff" opacity=".6"/><circle cx="326" cy="438" r="5" fill="#fff" opacity=".6"/><circle cx="490" cy="330" r="7" fill="#fff" opacity=".6"/><circle cx="394" cy="220" r="8" fill="#fff" opacity=".4"/><circle cx="414" cy="176" r="5" fill="#fff" opacity=".4"/>
  <path d="M352 62v116L234 398q-26 62 40 62h252q66 0 40-62L448 178V62" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M336 60h128" stroke="#fff" stroke-width="20" stroke-linecap="round"/><path d="M372 90v88L300 312" stroke="#fff" stroke-width="7" opacity=".5" fill="none" stroke-linecap="round"/>
  <path d="M282 308L518 308" stroke="#2b0a1d" stroke-width="18"/><circle cx="350" cy="312" r="48" fill="#eaf7ff" stroke="#2b0a1d" stroke-width="13"/><circle cx="450" cy="312" r="48" fill="#eaf7ff" stroke="#2b0a1d" stroke-width="13"/>
  <circle cx="358" cy="316" r="19" fill="#2b0a1d"/><circle cx="442" cy="316" r="19" fill="#2b0a1d"/><circle cx="365" cy="309" r="6" fill="#fff"/><circle cx="449" cy="309" r="6" fill="#fff"/><path d="M322 292q8-14 22-16M422 292q8-14 22-16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M362 386q38 40 76 0z" fill="#2b0a1d"/><path d="M382 400q18 14 36 0-18-9-36 0z" fill="#f7a8c4"/>`;
function scene(d) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  return `<svg class="scene" viewBox="0 0 760 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${L('Mahmoud the flask, wearing goggles, on a laboratory bench. The liquid inside changes colour.', 'محمود، دورق يرتدي نظارات واقية على طاولة المختبر، ويتغير لون السائل بداخله.')}">
  <circle cx="400" cy="250" r="250" fill="#a51c6b"/><circle cx="400" cy="250" r="180" fill="#b92a7c"/><g fill="none" stroke="#f7a8c4" stroke-width="3" opacity=".55"><ellipse cx="400" cy="240" rx="330" ry="104" transform="rotate(-18 400 240)"/><ellipse cx="400" cy="240" rx="330" ry="104" transform="rotate(18 400 240)"/></g>${[[-18, 0, 9, '#ffd21f'], [18, -4, 11, '#8ed0f7'], [-18, -5, 9, '#fff']].map(([r, d, t, c]) => `<g transform="translate(400 240) rotate(${r})"><circle r="12" fill="${c}" ${still ? 'cx="-330"' : ''}>${still ? '' : `<animateMotion dur="${t}s" begin="${d}s" repeatCount="indefinite" path="M-330 0a330 104 0 1 1 660 0a330 104 0 1 1-660 0"/>`}</circle></g>`).join('')}
  <path d="M40 150h210v12H40zM560 190h200v12H560z" fill="#3d0a2b"/><path d="M40 162h210v6H40zM560 202h200v6H560z" fill="#5e0c3c"/>
  ${flask(84, 124, .66, '#ffd21f')}${tube(126, 74, '#f7a8c4', 40)}${tube(158, 74, '#1787d1', 56)}<path d="M196 86h44v64h-44z" fill="#f26a1b"/><path d="M203 72h30v14h-30z" fill="#3d0a2b"/><path d="M196 104h44v26h-44z" fill="#fff"/><text x="218" y="123" text-anchor="middle" font-size="16" font-weight="700" fill="#2b0a1d">NaCl</text>
  ${flask(612, 164, .6, '#f26a1b')}<path d="M660 122h54v68h-54z" fill="#ffffff55"/><path d="M660 150h54v40h-54z" fill="#8ed0f7"/><path d="M656 122h62M660 122v68h54v-68" fill="none" stroke="#fff" stroke-width="4"/>
  <path d="M-1600 430h4000v90h-4000z" fill="#ffd21f"/><path d="M-1600 430h4000v12h-4000z" fill="#fff0a3"/><path d="M-1600 500h4000v20h-4000z" fill="#e8b400"/>
  <ellipse cx="420" cy="462" rx="200" ry="16" fill="#cf9c00"/>
  ${mascot(d[2], ' id="heroliq"')}
  <path d="M244 372q-60-4-82-62" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="160" cy="302" r="17" fill="#fff"/><g transform="rotate(-18 150 250)"><path d="M139 206h24v82a12 12 0 0 1-24 0z" fill="#ffffff66" stroke="#fff" stroke-width="4"/><path d="M141 240h20v46a10 10 0 0 1-20 0z" fill="#ffd21f"/></g>
  <path d="M556 372q52 8 76 58" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="634" cy="438" r="17" fill="#fff"/></svg>`;
}
const courseCard = c => { const n = c.lessons.filter((_, i) => S.done[`l-${c.id}-${i + 1}`]).length; return `<a class="course ${c.id === 'start' ? 'wide2' : ''}" href="#course-${c.id}" style="--c:${c.color};--o:${c.on}"><div><h3>${c.name}</h3><p>${c.blurb}</p><span>${n ? L(`${n} of ${c.lessons.length} lessons done`, `أنجزت ${n} من ${c.lessons.length} دروس`) : L(`${c.lessons.length} lessons`, `${c.lessons.length} دروس`)}</span></div>${ART[c.id]}</a>`; };
const GAMES = [
  ['balance', 'Balance it', 'Add molecules until both sides have the same atoms.', '#ffd21f', () => L(`${doneCount('b-')} of ${EQUATIONS.length} solved`, `حُلّ ${doneCount('b-')} من ${EQUATIONS.length}`)],
  ['hunt', 'Element hunt', 'Find as many elements as you can in 60 seconds.', '#1787d1', () => S.hunt ? L(`Best: ${S.hunt}`, `أفضل نتيجة: ${S.hunt}`) : L('No score yet', 'لا نتيجة بعد')],
  ['ions', 'Ion match', 'Cancel the charges to build a real compound.', '#8a1258', () => L(`${doneCount('i-')} of ${IONS.length} solved`, `حُلّ ${doneCount('i-')} من ${IONS.length}`)],
  ['atom', 'Atom builder', 'Add protons, neutrons and electrons to hit the target.', '#f7a8c4', () => L(`${doneCount('a-')} of ${ATOMS.length} built`, `بُني ${doneCount('a-')} من ${ATOMS.length}`)]
];
const LABS = [
  ['experiment', 'Do an experiment', 'Help a student work safely, make a prediction and see what happens.', '#1787d1', () => L(`${doneCount('x-')} of ${EXPERIMENTS.length} experiments done`, `أنجزت ${doneCount('x-')} من ${EXPERIMENTS.length} تجارب`)],
  ['tools', 'Lab tools', 'Use eight real tools, from the balance to the microscope.', '#ffd21f', () => L(`${doneCount('u-')} of ${TOOLS.length} tools mastered`, `أتقنت ${doneCount('u-')} من ${TOOLS.length} أدوات`)],
  ['mix', 'Mixing bench', 'Combine two of 14 chemicals and watch for gas, colour or a solid.', '#f7a8c4', () => L(`${doneCount('r-')} of ${REACTIONS.length} reactions found`, `اكتشفت ${doneCount('r-')} من ${REACTIONS.length} تفاعلًا`)],
  ['titration', 'Titration', 'Find an unknown acid’s concentration, drop by drop.', '#ffd21f', () => doneCount('t-') ? L('Solved once', 'حُلّت مرة') : L('Not solved yet', 'لم تُحل بعد')],
  ['flame', 'Flame test', 'Identify a mystery metal by the colour of its flame.', '#3d0a2b', () => L(`${doneCount('f-')} of ${FLAMES.length} metals identified`, `عرفت ${doneCount('f-')} من ${FLAMES.length} فلزات`)],
  ['facts', 'Fact lab', 'Fact or myth? Decide, then let the detector show you.', '#8ed0f7', () => L(`${doneCount('k-')} of ${FACTS.length} claims checked`, `تحققت من ${doneCount('k-')} من ${FACTS.length} عبارة`)]
];
const tile = (pre, [id, n, p, c, s]) => `<a class="tile" href="#${pre}-${id}"><div class="pic" style="--c:${c}">${ART[id]}</div><div><h3>${n}</h3><p>${p}</p><b>${s()}</b></div></a>`;
function nextLesson() { for (const c of COURSES) for (let i = 0; i < c.lessons.length; i++) if (!S.done[`l-${c.id}-${i + 1}`]) return [c, i + 1]; return null; }

function home() {
  const nx = nextLesson(); G.drop ??= 2;
  main.innerHTML = `<section class="hero"><div class="wrap"><div class="txt"><h1>${L('Chemistry courses, games and a virtual lab', 'دروس وألعاب ومختبر افتراضي في الكيمياء')}</h1><p>${L('Start from zero. You tap, build, heat and mix your way through every lesson, with hardly anything to read.', 'ابدأ من الصفر. في كل درس تلمس وتبني وتسخّن وتمزج، ولا تقرأ إلا القليل.')}</p><div class="row"><a class="btn y" href="#${nx ? `lesson-${nx[0].id}-${nx[1]}` : 'courses'}">${!nx ? L('Review the courses', 'راجع الدروس') : S.xp ? `${L('Continue', 'تابع')}: ${nx[0].lessons[nx[1] - 1].t}` : L('Start the first lesson', 'ابدأ الدرس الأول')}</a><a class="btn w" href="#lab-bench">${L('Open the virtual lab', 'افتح المختبر الافتراضي')}</a></div></div>${scene(DROPS[G.drop])}</div></section>
  <section class="bottles"><div class="wrap"><p id="dropmsg"></p>${DROPS.map((d, i) => `<button data-d="${i}" style="--c:${d[2]}"><i></i>${d[0]}</button>`).join('')}</div></section>
  <section class="band"><div class="wrap try"><div><h2>${L('Never learned chemistry? Good.', 'لم تتعلم الكيمياء من قبل؟ جيد.')}</h2><p>${L('Try it right now. Water is made of three atoms. Can you build it?', 'جرّب الآن. يتكوّن الماء من ثلاث ذرات. هل تستطيع بناءه؟')}</p><p>${L('Any underlined word tells you its meaning when you press it, like this one:', 'كل كلمة تحتها خط تخبرك بمعناها عندما تضغط عليها، مثل هذه:')} ${tx(['[[molecule|molecule]].', '[[molecule|جزيء]].'])}</p><div class="row"><a class="btn" href="#course-start">${L('Start from zero', 'ابدأ من الصفر')}</a><a class="btn w" href="#words">${L('All the words', 'كل الكلمات')}</a></div></div><div class="play"><div id="trybox"></div><p id="tryfb" role="status"></p></div></div></section>
  <section class="band tight"><div class="wrap">${TEACH.invite()}</div></section>
  <section class="band tight"><div class="wrap"><div class="head"><h2>${L('Today’s tasks', 'مهام اليوم')}</h2><a class="btn" href="#homework">${L('Homework and tasks', 'الواجبات والمهام')}</a></div><div class="jobs three">${taskCards()}</div></div></section>
  <section class="band tight"><div class="wrap"><div class="head"><h2>${L(`Seven courses, ${COURSES.reduce((n, c) => n + c.lessons.length, 0)} lessons`, `سبع وحدات، ${COURSES.reduce((n, c) => n + c.lessons.length, 0)} درسًا`)}</h2><p>${L('Each lesson is a few small things to do, then two questions.', 'كل درس بضعة أشياء صغيرة تفعلها، ثم سؤالان.')}</p></div><div class="courses">${COURSES.map(courseCard).join('')}</div></div></section>
  <section class="band blue"><div class="wrap"><div class="head"><h2>${L('Four games', 'أربع ألعاب')}</h2></div><div class="tiles">${GAMES.map(g => tile('game', g)).join('')}</div></div></section>
  <section class="band pinkb"><div class="wrap">${BENCH.invite()}<div class="head"><h2>${L('Six lab stations', 'ست محطات في المختبر')}</h2></div><div class="tiles six">${LABS.map(g => tile('lab', g)).join('')}</div></div></section>
  <section class="band"><div class="wrap"><div class="head"><h2>${L('Chemistry in life', 'الكيمياء في الحياة')}</h2><p>${L('Touch things in everyday places and see what they are made of.', 'المس الأشياء في أماكن الحياة اليومية وشاهد ممّ تتكوّن.')}</p></div>${lifeTiles()}</div></section>
  <section class="band tight"><div class="wrap">${classBand()}</div></section>
  <section class="band tight"><div class="wrap"><div class="head"><h2>${L('All 118 elements', 'العناصر الـ118 كلها')}</h2><a class="btn" href="#elements">${L('Open the periodic table', 'افتح الجدول الدوري')}</a></div><div class="scroll">${table()}</div></div></section>`;
  const drop = i => { G.drop = i; const d = DROPS[i]; $('#heroliq').setAttribute('fill', d[2]); $('#dropmsg').textContent = L(`${d[0]}, about pH ${d[1]}. ${d[3]}`, `${d[0]}: الرقم الهيدروجيني نحو ${d[1]}. ${d[3]}`); $$('[data-d]').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  $$('[data-d]').forEach(b => b.onclick = () => drop(+b.dataset.d)); drop(G.drop);
  const cheer = t => { $('#tryfb').innerHTML = tx(t); };
  KIND.make($('#trybox'), { a: ['H', 'O'], g: [['H2O', ['water', 'الماء']]] }, { say: cheer, done: () => cheer(['**You built a water molecule!** That was real chemistry.', '**لقد بنيت جزيء ماء!** هذه كيمياء حقيقية.']) });
  $$('.pt button').forEach(b => b.onclick = () => { G.el = +b.dataset.z; location.hash = 'elements'; });
}

// ---------- courses ----------
function courses() { main.innerHTML = `<section class="title"><h1>${L('Courses', 'الدروس')}</h1><p>${L('New to chemistry? Begin with the green one. You learn by doing: tap, build, heat and sort.', 'الكيمياء جديدة عليك؟ ابدأ بالوحدة الخضراء. ستتعلم بالتجربة: المس وابنِ وسخّن وصنّف.')}</p><div class="row" style="margin-top:14px"><a class="btn y" href="#words">${L('Chemistry words', 'كلمات الكيمياء')}</a></div></section><section class="band"><div class="wrap">${TEACH.invite()}</div><div class="wrap courses">${COURSES.map(courseCard).join('')}</div></section>`; }
function course(id) {
  const c = COURSES.find(c => c.id === id); if (!c) return home();
  main.innerHTML = `<section class="title" style="--c:${c.color};--o:${c.on}"><a class="back" href="#courses">${L('← All courses', '→ كل الوحدات')}</a><h1>${c.name}</h1><p>${c.blurb}</p></section><section class="band"><div class="wrap part"><h2><i>1</i>${L('Learn', 'تعلّم')}</h2><span>${L(`${doneCount(`l-${id}-`)} of ${c.lessons.length} lessons`, `${doneCount(`l-${id}-`)} من ${c.lessons.length} دروس`)}</span></div><ol class="wrap list">${c.lessons.map((l, i) => { const d = S.done[`l-${id}-${i + 1}`]; const at = S.at?.[`l-${id}-${i + 1}`]; return `<li><a href="#lesson-${id}-${i + 1}"><span class="num ${d ? 'ok' : ''}">${i + 1}</span><b>${l.t}</b><span>${d ? L('Done', 'تم') : at ? L('Keep going', 'تابع') : L('20 XP', '20 نقطة')}</span></a></li>`; }).join('')}</ol>
  <div class="wrap part"><h2><i>2</i>${L('Do it in the virtual lab', 'جرّب في المختبر الافتراضي')}</h2><span>${(([n, t]) => L(`${n} of ${t} practicals`, `${n} من ${t} تجارب عملية`))(BENCH.count(id))}</span></div><ul class="wrap list">${BENCH.rows(id)}</ul>
  <div class="wrap part"><h2><i>3</i>${L('Teach it to Mahmoud', 'علّمه لمحمود')}</h2></div><div class="wrap">${TEACH.invite(id)}</div></section>`;
}
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function lesson(id, no) {
  const c = COURSES.find(c => c.id === id), l = c?.lessons[no - 1]; if (!l) return home();
  playLesson(c, l, no, c.lessons[no] ? [id, no + 1] : (n => n && [n.id, 1])(COURSES[COURSES.indexOf(c) + 1]));   // the player is in steps.js
}

// ---------- lesson figures ----------
function parse(f) { // 'Ca(OH)2' -> {Ca:1,O:2,H:2}, or null if it is not a formula
  const st = [{}]; let i = 0; const re = /([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/y;
  while (i < f.length) { re.lastIndex = i; const x = re.exec(f); if (!x) return null; i = re.lastIndex;
    if (x[3]) st.push({}); else if (x[1]) { if (!ELEMENTS.some(e => e.sym === x[1])) return null; st.at(-1)[x[1]] = (st.at(-1)[x[1]] || 0) + +(x[2] || 1); }
    else { if (st.length < 2) return null; const t = st.pop(); for (const k in t) st.at(-1)[k] = (st.at(-1)[k] || 0) + t[k] * +(x[4] || 1); } }
  return st.length === 1 && Object.keys(st[0]).length ? st[0] : null;
}
const PH = [['Battery acid', 0.8], ['Lemon juice', 2], ['Vinegar', 2.9], ['Black coffee', 5], ['Milk', 6.6], ['Pure water', 7], ['Sea water', 8.1], ['Soap', 10], ['Household ammonia', 11.5], ['Drain cleaner', 13.8]];
const phCol = p => ['#d7191c', '#e8412a', '#f26a1b', '#f79a1f', '#fbc02d', '#f2dc3a', '#b8d432', '#4caf50', '#1fa187', '#1787d1', '#2c6fd1', '#3f51b5', '#5b3fa8', '#6a2c91', '#5a1a7a'][Math.round(p)];
const FIGS = {
  atom(el) {
    G.z ??= 11; el.innerHTML = `<label for="fz">${L('Number of protons', 'عدد البروتونات')}</label><input type="range" id="fz" min="1" max="20" value="${G.z}"><div id="fa"></div><p id="ft"></p>`;
    const d = () => { G.z = +$('#fz').value; const e = ELEMENTS[G.z - 1], s = simpleShells(G.z); $('#fa').innerHTML = `<div style="max-width:340px;margin:auto">${bohr(s, e.sym)}</div>`; $('#ft').innerHTML = `<b>${e.name}</b>: ${L(`${G.z} proton${G.z > 1 ? 's' : ''} in the nucleus, ${G.z} electron${G.z > 1 ? 's' : ''} arranged ${s.join(', ')}.`, `عدد البروتونات في النواة ${G.z}، وعدد الإلكترونات ${G.z}، وتوزيعها {${s.join(', ')}}.`)}`; };
    $('#fz').oninput = d; d();
  },
  ionic(el) {
    el.innerHTML = `<svg viewBox="0 0 400 300" role="img" aria-label="${L('Sodium gives one electron to chlorine, then ions pack into a lattice', 'يمنح الصوديوم إلكترونًا للكلور، ثم تنتظم الأيونات في شبكة بلورية')}">${ball(90, 70, 40, '#f26a1b', 'Na')}${ball(300, 70, 50, '#8ed0f7', 'Cl')}<path d="M138 50q50-36 104-8" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="M246 48l-20-2 12-16z" fill="var(--ink)"/>${ball(186, 26, 9, '#1787d1')}<text x="190" y="82" text-anchor="middle" font-size="15" fill="var(--ink)">${L('1 electron', 'إلكترون واحد')}</text>${[0, 1, 2].map(r => [0, 1, 2, 3, 4, 5, 6].map(c => (r + c) % 2 ? ball(50 + c * 50, 170 + r * 46, 26, '#8ed0f7', '−') : ball(50 + c * 50, 170 + r * 46, 18, '#f26a1b', '+')).join('')).join('')}</svg><p>${L('Top: sodium hands over its outer electron. Bottom: the ions pack so each + sits next to − ions.', 'في الأعلى: يمنح الصوديوم إلكترونه الخارجي. في الأسفل: تنتظم الأيونات بحيث يجاور كل أيون موجب أيونات سالبة.')}</p>`;
  },
  covalent(el) {
    const M = { 'H2': [['H', 'H'], 1], 'O2': [['O', 'O'], 2], 'N2': [['N', 'N'], 3], 'HCl': [['H', 'Cl'], 1] }; G.cov ??= 'O2';
    el.innerHTML = `<div class="row" id="cv">${Object.keys(M).map(k => `<button class="w" data-m="${k}">${chem(k)}</button>`).join('')}</div><div id="cs"></div><p id="ct"></p>`;
    const d = k => { G.cov = k; const [[a, b], n] = M[k], c = COL; let s = ''; for (let i = 0; i < n; i++) { const y = 120 + (i - (n - 1) / 2) * 34; s += `<circle cx="190" cy="${y}" r="8" fill="#8a1258"/><circle cx="212" cy="${y}" r="8" fill="#8a1258"/>`; }
      $('#cs').innerHTML = `<svg viewBox="0 0 400 240" role="img" aria-label="${L(`${n} shared pair${n > 1 ? 's' : ''}`, `عدد الأزواج المشتركة ${n}`)}"><circle cx="140" cy="120" r="94" fill="${c[a]}" fill-opacity=".85" stroke="#2b0a1d" stroke-width="3"/><circle cx="262" cy="120" r="94" fill="${c[b]}" fill-opacity=".6" stroke="#2b0a1d" stroke-width="3"/><text x="96" y="132" text-anchor="middle" font-size="36" font-weight="700" fill="#2b0a1d">${a}</text><text x="306" y="132" text-anchor="middle" font-size="36" font-weight="700" fill="#2b0a1d">${b}</text>${s}</svg>`;
      $('#ct').textContent = L(`${n} shared pair${n > 1 ? 's' : ''}: a ${['single', 'double', 'triple'][n - 1]} bond. Only the shared electrons are drawn.`, `رابطة ${['أحادية', 'ثنائية', 'ثلاثية'][n - 1]}: عدد الأزواج المشتركة ${n}. لا تظهر في الرسم إلا الإلكترونات المشتركة.`); $$('#cv button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === k)); };
    $$('#cv button').forEach(x => x.onclick = () => d(x.dataset.m)); d(G.cov);
  },
  energy(el) {
    el.innerHTML = `<label><input type="checkbox" id="cat" style="width:22px;min-height:22px;vertical-align:middle"> ${L('Add a catalyst', 'أضف عاملًا حفازًا')}</label><div id="es"></div><p>${L('Exothermic: the products end up lower than the reactants. A catalyst lowers the hill, not the start or the finish.', 'تفاعل طارد للحرارة: طاقة النواتج أقل من طاقة المتفاعلات. يخفض العامل الحفاز القمة، لا البداية ولا النهاية.')}</p>`;
    const d = () => { const c = $('#cat').checked, y = c ? 78 : 10; $('#es').innerHTML = `<svg viewBox="0 0 400 270" role="img" aria-label="${L('Energy profile of an exothermic reaction', 'منحنى الطاقة لتفاعل طارد للحرارة')}"><path d="M36 12v230h352" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M50 140h60C150 140 160 ${y} 200 ${y}S250 212 290 212h90" fill="none" stroke="var(--org)" stroke-width="7"/><path d="M200 140V${y + 8}" stroke="var(--blue)" stroke-width="4"/><path d="M112 140h96" stroke="var(--blue)" stroke-width="2" stroke-dasharray="5"/><g font-size="15" fill="var(--ink)"><text x="50" y="164">${L('Reactants', 'المتفاعلات')}</text><text x="305" y="200">${L('Products', 'النواتج')}</text><text x="232" y="${y + 26}">${L('Activation energy', 'طاقة التنشيط')}</text><text x="300" y="262">${L('Progress', 'سير التفاعل')}</text><text x="44" y="24">${L('Energy', 'الطاقة')}</text></g></svg>`; };
    $('#cat').onchange = d; d();
  },
  molar(el) {
    el.innerHTML = `<label for="mf">${L('Formula (capital letters matter)', 'الصيغة (انتبه للحروف الكبيرة والصغيرة)')}</label><input id="mf" dir="ltr" value="${esc(S.formula)}" autocomplete="off" spellcheck="false" style="width:100%"><div class="row" style="margin:10px 0">${['H2O', 'CO2', 'C6H12O6', 'Al2(SO4)3'].map(f => `<button class="w" data-f="${f}">${chem(f)}</button>`).join('')}</div><div id="mr"></div>`;
    const d = () => { S.formula = $('#mf').value.trim().slice(0, 60); save(); const a = parse(S.formula); if (!a) { $('#mr').innerHTML = `<p>${L('Type a formula such as NaCl or Ca(OH)2.', 'اكتب صيغة مثل {NaCl} أو {Ca(OH)2}.')}</p>`; return; }
      const rows = Object.entries(a).map(([s, n]) => { const e = ELEMENTS.find(e => e.sym === s); return [s, n, +e.mass.replace(/[()]/g, '')]; }), t = rows.reduce((x, r) => x + r[1] * r[2], 0);
      $('#mr').innerHTML = `<p class="big"><bdi dir="ltr">${t.toFixed(2)} g/mol</bdi></p>${rows.map(r => `<div style="margin-top:10px">${ltr(`${r[0]}: ${r[1]} × ${r[2]} = ${(r[1] * r[2]).toFixed(2)}`)}${L(`, ${(r[1] * r[2] / t * 100).toFixed(1)}% of the mass`, `، أي ${(r[1] * r[2] / t * 100).toFixed(1)}% من الكتلة`)}<div style="height:12px;border-radius:6px;background:var(--org);width:${r[1] * r[2] / t * 100}%"></div></div>`).join('')}`; };
    $('#mf').oninput = d; $$('[data-f]', el).forEach(b => b.onclick = () => { $('#mf').value = b.dataset.f; d(); }); d();
  },
  ph(el) {
    G.ph ??= 2; el.innerHTML = `<label for="pr">${L('Slide along the pH scale', 'حرّك المؤشر على مقياس الرقم الهيدروجيني')}</label><div dir="ltr" style="display:flex;height:34px;border-radius:8px;overflow:hidden">${Array.from({ length: 15 }, (_, i) => `<i style="flex:1;background:${phCol(i)}"></i>`).join('')}</div><input type="range" id="pr" min="0" max="14" step="0.1" value="${G.ph}"><p class="big" id="pv"></p><p id="pt"></p>`;
    const d = () => { const p = G.ph = +$('#pr').value, near = PH.reduce((a, b) => Math.abs(b[1] - p) < Math.abs(a[1] - p) ? b : a), r = 10 ** Math.abs(7 - p); $('#pv').textContent = `${ltr(`pH ${p.toFixed(1)}`)}: ${p < 6.95 ? L('acidic', 'حمضي') : p > 7.05 ? L('alkaline', 'قلوي') : L('neutral', 'متعادل')}`; const x = r < 10 ? r.toFixed(1) : Math.round(r).toLocaleString('en');
      $('#pt').textContent = `${Math.abs(p - 7) < .05 ? L('Same H⁺ as pure water.', 'تركيز {H⁺} يساوي تركيزه في الماء النقي.') : L(`${x} times ${p < 7 ? 'more' : 'less'} H⁺ than pure water.`, `تركيز {H⁺} ${p < 7 ? 'أكبر' : 'أصغر'} بنحو ${x} مرة منه في الماء النقي.`)} ${L(`Closest everyday example: ${near[0].toLowerCase()}, about pH ${near[1]}.`, `أقرب مثال يومي: ${near[0]}، نحو ${near[1]}.`)}`; };
    $('#pr').oninput = d; d();
  }
};

// ---------- periodic table ----------
const wd = (w, t) => tx(`[[${w}|${t}]]`);
const table = (max = 118, num = 1) => `<div class="pt">${ELEMENTS.filter(e => e.z <= max).map(e => `<button data-z="${e.z}" style="--c:${KINDS[e.kind][1]};grid-row:${e.row > 7 ? e.row + 1 : e.row};grid-column:${e.col}" aria-label="${num ? `${e.name}, ${e.z}` : e.sym}">${num ? `<small>${e.z}</small>` : ''}${e.sym}</button>`).join('')}</div>`;
function elements() {
  G.el ??= 29; G.kind ??= '';
  main.innerHTML = `<section class="title" style="--c:var(--blue)"><h1>${L('Periodic table', 'الجدول الدوري')}</h1><p>${L('Every kind of atom there is. Press one to see what it is used for and how its electrons are arranged.', 'كل أنواع الذرات الموجودة. اضغط على عنصر لترى استخداماته وكيف تتوزع إلكتروناته.')}</p></section><section class="band"><div class="wrap"><div class="el" id="el"></div><div class="row"><label for="find">${L('Find by name, symbol or number', 'ابحث بالاسم أو الرمز أو العدد الذري')}</label><input id="find" autocomplete="off"></div><div class="kinds">${Object.entries(KINDS).map(([k, v]) => `<button data-kind="${k}" style="--c:${v[1]}">${v[0]}</button>`).join('')}</div><div class="scroll" tabindex="0" role="region" aria-label="${L('Periodic table, scrolls sideways', 'الجدول الدوري، يُمرَّر أفقيًا')}">${table()}</div></div></section>`;
  const show = z => { G.el = z; newElement(); const e = ELEMENTS[z - 1], c = config(z), gas = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86];
    $('#el').innerHTML = `<div class="sq" style="--c:${KINDS[e.kind][1]}"><span>${z}</span><b>${e.sym}</b><span>${e.mass}</span></div><div><h2>${e.name}</h2><dl><dt>${wd('group', L('Family', 'العائلة'))}</dt><dd>${KINDS[e.kind][0]}</dd><dt>${wd('period', L('Position', 'الموقع'))}</dt><dd>${L(`Period ${e.period}, ${e.group ? `group ${e.group}` : 'f-block'}`, `الدورة ${e.period}، ${e.group ? `المجموعة ${e.group}` : 'الفئة {f}'}`)}</dd><dt>${L('At 25 °C', 'عند {25 °C}')}</dt><dd>${z > 99 ? L('Never made in visible amounts', 'لم يُحضَّر بكميات مرئية') : gas.includes(z) ? L('Gas', 'غاز') : z === 35 || z === 80 ? L('Liquid', 'سائل') : L('Solid', 'صلب')}</dd><dt>${wd('shell', L('Shells', 'الأغلفة'))}</dt><dd>${ltr(c.shells.join(', '))}</dd><dt>${wd('electron', L('Electrons', 'التوزيع'))}</dt><dd><bdi dir="ltr">${c.text}</bdi></dd></dl>${USES[e.sym] ? `<p>${rich(USES[e.sym])}</p>` : ''}</div>${bohr(c.shells, e.sym)}`;
    $$('.pt button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === z)); };
  const norm = s => s.trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');   // forgiving Arabic spelling
  const filter = () => { const q = norm($('#find').value); $$('.pt button').forEach(b => { const e = ELEMENTS[b.dataset.z - 1]; b.classList.toggle('dim', !!(G.kind && e.kind !== G.kind) || !!(q && !([e.en, e.ar].some(n => norm(n).startsWith(q)) || e.sym.toLowerCase() === q || String(e.z) === q))); }); $$('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === G.kind));
    const hits = $$('.pt button:not(.dim)'); if (q && hits.length === 1) show(+hits[0].dataset.z); };
  $('#find').oninput = filter; $$('[data-kind]').forEach(b => b.onclick = () => { G.kind = G.kind === b.dataset.kind ? '' : b.dataset.kind; filter(); });
  $$('.pt button').forEach(b => b.onclick = () => { show(+b.dataset.z); $('#el').scrollIntoView({ block: 'nearest' }); }); show(G.el); filter();
}

function progress() {
  main.innerHTML = `<section class="title"><h1>${L('My progress', 'تقدّمي')}</h1><p>${L(`${100 - S.xp % 100} XP to level ${level() + 1}. Progress is saved in this browser only.`, `بقي ${100 - S.xp % 100} ${pts(100 - S.xp % 100)} للوصول إلى المستوى ${level() + 1}. يُحفظ التقدّم في هذا المتصفح فقط.`)}</p></section><section class="band"><div class="wrap"><div class="stat">${[[level(), L('Level', 'المستوى')], [doneCount('l-'), L('Lessons done', 'دروس منجزة')], [doneCount('b-') + doneCount('i-') + doneCount('a-'), L('Puzzles solved', 'ألغاز محلولة')], [doneCount('p-'), L('Lab practicals done', 'تجارب عملية منجزة')], [doneCount('m-'), L('Things taught to Mahmoud', 'أشياء علّمتها لمحمود')], [doneCount('x-'), L('Experiments done', 'تجارب منجزة')], [doneCount('u-'), L('Tools mastered', 'أدوات أتقنتها')], [doneCount('r-'), L('Reactions found', 'تفاعلات مكتشفة')], [doneCount('k-'), L('Facts checked', 'عبارات تحققت منها')], [doneCount('w-'), L('Homework passed', 'واجبات اجتزتها')], [streak(), L('Day streak', 'أيام متتالية')], [S.hunt, L('Best element hunt', 'أفضل نتيجة في صيد العناصر')]].map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')}</div>${COURSES.map(c => { const n = doneCount(`l-${c.id}-`); return `<div class="prog"><a href="#course-${c.id}">${c.name}</a><div><i style="width:${n / c.lessons.length * 100}%"></i></div><b>${n} ${L('of', 'من')} ${c.lessons.length}</b></div>`; }).join('')}<div class="row" style="margin-top:28px" id="rs"><button class="w" id="reset">${L('Start over', 'ابدأ من جديد')}</button></div></div></section>`;
  $('#reset').onclick = () => { $('#rs').innerHTML = `<span>${L('Erase all XP, lessons, homework marks and lab discoveries? Your own list, your class work and the teacher’s room stay.', 'هل تريد مسح كل النقاط والدروس وعلامات الواجبات واكتشافات المختبر؟ ستبقى قائمتك الخاصة وأعمال الصف وغرفة المعلم.')}</span><button id="yes">${L('Erase everything', 'امسح كل شيء')}</button><button class="w" id="no">${L('Keep my progress', 'احتفظ بتقدّمي')}</button>`; $('#yes').onclick = () => { S = { xp: 0, done: {}, hunt: 0, tit: null, flame: null, formula: 'Ca(OH)2', lang, who: S.who, my: S.my, me: S.me, uid: S.uid, cls: S.cls, tea: S.tea }; G = {}; save(); progress(); }; $('#no').onclick = progress; $('#no').focus(); };
}
const index = (pre, title, text, list, c) => { main.innerHTML = `<section class="title" style="--c:${c[0]};--o:${c[1]}"><h1>${title}</h1><p>${text}</p></section><section class="band">${pre === 'lab' ? `<div class="wrap">${BENCH.invite()}${TEACH.invite()}</div>` : ''}<div class="wrap tiles ${list.length === 6 ? 'six' : ''}">${list.map(g => tile(pre, g)).join('')}</div></section>`; };

// ---------- routing ----------
function go(first) {
  if (location.hash === '#main') return;
  leave?.(); leave = null;
  const [a, b, c] = location.hash.slice(1).split('-'); daily(); enterRoom(a);
  if (a === 'courses') courses(); else if (a === 'course') course(b); else if (a === 'lesson') lesson(b, +c);
  else if (a === 'games') index('game', L('Games', 'الألعاب'), L('Every puzzle pays XP the first time you solve it.', 'كل لغز يمنحك نقاطًا عند حله لأول مرة.'), GAMES, ['var(--blue)', '#fff']);
  else if (a === 'game' && PLAY[b]) PLAY[b]();
  else if (a === 'lab' && STATION[b]) STATION[b](c); else if (a === 'lab') index('lab', L('Virtual laboratory', 'المختبر الافتراضي'), L('Real reactions and real numbers, with no real spills.', 'تفاعلات حقيقية وأرقام حقيقية، دون انسكابات حقيقية.'), LABS, ['var(--pink)', 'var(--dark)']);
  else if (a === 'teach') TEACH.open(b); else if (a === 'words') wordsPage(); else if (a === 'elements') elements(); else if (a === 'progress') progress(); else if (a === 'homework') homework(b); else if (a === 'life') life(b); else if (a === 'class') classPage(b); else if (a === 'teacher') teacherPage(b); else home();
  const on = { course: 'courses', lesson: 'courses', words: 'courses', teach: 'courses', game: 'games', teacher: 'class' }[a] || a;
  $$('header nav a').forEach(x => x.hash === '#' + on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); drawHead(); if (a === 'game' || a === 'lab') firstTime(b);
  if (first !== true) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
function start() {
  const boot = d => {
    try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* storage blocked */ }
    if (d?.S && d.S.xp >= S.xp) S = { ...S, ...d.S }; if (d?.G) G = d.G;
    setLang(S.lang || (/^ar/.test(navigator.language) ? 'ar' : 'en')); addEventListener('hashchange', go); go(true);
    $('#lang').onclick = () => { S.lang = lang === 'ar' ? 'en' : 'ar'; setLang(S.lang); save(); go(true); };
    $('#top').onclick = () => { scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); main.focus({ preventScroll: true }); };
    $('#skip').onclick = e => { e.preventDefault(); main.focus(); };
  };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, G }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
