// The periodic table as a cupboard of 118 glass jars. Every jar holds its element as moving particles, and the
// jars share one temperature: each sample melts and boils at its own real melting and boiling point.
// The jars can stand in the usual table, in a snail that counts the protons one by one, or sorted by state.

// melting point, boiling point (kelvin, normal pressure), year found (0 = known since ancient times), in order of atomic number.
// Source: PubChem periodic table (US National Library of Medicine), with a few entries corrected: carbon and arsenic turn
// straight into gas, helium never freezes at normal pressure, and the years for Al, Ca, F, Si and As are those of isolation.
// Elements that were only ever seen a few atoms at a time (At, Fr and 100 upwards) have no measured values here.
const MELT = `13.81,20.28,1766;,4.22,1868;453.65,1615,1817;1560,2744,1798;2348,4273,1808;,3915,0;63.15,77.36,1772;54.36,90.2,1774;53.53,85.03,1886;24.56,27.07,1898;370.95,1156,1807;923,1363,1808;933.437,2792,1825;1687,3538,1824;317.3,553.65,1669;388.36,717.75,0;171.65,239.11,1774;83.8,87.3,1894;336.53,1032,1807;1115,1757,1808;1814,3109,1879;1941,3560,1791;2183,3680,1801;2180,2944,1797;1519,2334,1774;1811,3134,0;1768,3200,1735;1728,3186,1751;1357.77,2835,0;692.68,1180,1746;302.91,2477,1875;1211.4,3106,1886;,887,1250;493.65,958,1817;265.95,331.95,1826;115.79,119.93,1898;312.46,961,1861;1050,1655,1790;1795,3618,1794;2128,4682,1789;2750,5017,1801;2896,4912,1778;2430,4538,1937;2607,4423,1827;2237,3968,1803;1828.05,3236,1803;1234.93,2435,0;594.22,1040,1817;429.75,2345,1863;505.08,2875,0;903.78,1860,0;722.66,1261,1782;386.85,457.55,1811;161.36,165.03,1898;301.59,944,1860;1000,2170,1808;1191,3737,1839;1071,3697,1803;1204,3793,1885;1294,3347,1885;1315,3273,1945;1347,2067,1879;1095,1802,1901;1586,3546,1880;1629,3503,1843;1685,2840,1886;1747,2973,1878;1802,3141,1843;1818,2223,1879;1092,1469,1878;1936,3675,1907;2506,4876,1923;3290,5731,1802;3695,5828,1783;3459,5869,1925;3306,5285,1803;2719,4701,1803;2041.55,4098,1735;1337.33,3129,0;234.32,629.88,0;577,1746,1861;600.61,2022,0;544.55,1837,1753;527,1235,1898;,,1940;202,211.45,1900;,,1939;973,1413,1898;1324,3471,1899;2023,5061,1828;1845,,1913;1408,4404,1789;917,4175,1940;913,3501,1940;1449,2284,1944;1618,3400,1944;1323,,1949;1173,,1950;1133,,1952;,,1952;,,1955;,,1957;,,1961;,,1964;,,1967;,,1974;,,1976;,,1984;,,1982;,,1994;,,1994;,,1996;,,2004;,,1998;,,2003;,,2000;,,2010;,,2006`.split(';').map(x => x.split(',').map(Number));

const JARS = (() => {
  const RARE = z => z === 85 || z === 87 || z > 99;
  // 's' solid, 'l' liquid, 'g' gas, '?' not measured, at a temperature in °C
  const stateAt = (z, c) => { const [m, b] = MELT[z - 1], k = c + 273.15; if (RARE(z)) return '?'; if (b && k >= b) return 'g'; if (!m) return z === 2 ? 'l' : 's'; if (k < m) return 's'; return b || k < m + 1000 ? 'l' : '?'; };
  // what the samples really look like; the rest are silvery metals
  const LOOK = { H: '#e9f1ff', He: '#fff0e2', C: '#4b4650', N: '#dfe8ff', O: '#a9d2ff', F: '#f4f0a0', Ne: '#ffe3d6', B: '#6b4f48', Si: '#8791a3', P: '#f4e8b4', S: '#ffe04a', Cl: '#d6e55c', Ar: '#e6defc', Cu: '#e08a4c', Se: '#7d828c', Br: '#b5401f', Kr: '#eef0f4', I: '#8a56c9', Xe: '#d8e8ff', Cs: '#ecd58d', Au: '#ffcf3a', Rn: '#e8ecf4', As: '#8e9199', Os: '#a9bfd6', Bi: '#e3c3cc', Zn: '#b4c2cd', Pb: '#8f98a6', Hg: '#dfe5ea' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const BASE = ELEMENTS.map(e => rgb(LOOK[e.sym] || '#c5ccd4'));
  const HOT = [[500, [90, 8, 0]], [800, [205, 40, 10]], [1100, [255, 106, 28]], [1500, [255, 172, 72]], [2500, [255, 230, 170]], [4000, [255, 249, 238]]];
  const glow = c => { let i = 1; while (i < HOT.length - 1 && c > HOT[i][0]) i++; const [a, b] = [HOT[i - 1], HOT[i]]; return mix(a[1], b[1], clamp((c - a[0]) / (b[0] - a[0]))); };
  // the slider gives more room to the temperatures where most things happen
  const STOP = [[0, -272], [170, -180], [300, -40], [360, 25], [430, 250], [620, 1200], [850, 3500], [1000, 6000]];
  const along = (v, a, b) => { let i = 1; while (i < STOP.length - 1 && v > STOP[i][a]) i++; const p = STOP[i - 1], q = STOP[i]; return p[b] + (q[b] - p[b]) * clamp((v - p[a]) / (q[a] - p[a])); };
  const degOf = p => along(p, 0, 1), posOf = c => along(c, 1, 0), NOW = 2026, OLD = 1650;
  const round = c => Math.abs(c) >= 1000 ? Math.round(c / 10) * 10 : Math.round(c), deg = c => ltr(`${String(round(c)).replace('-', '−')} °C`);
  const PLACE = [[-270, ['Deep space', 'الفضاء البعيد']], [-196, ['Liquid nitrogen', 'النيتروجين السائل']], [-18, ['Freezer', 'المجمّد']], [25, ['Room', 'الغرفة']], [250, ['Oven', 'الفرن']], [1200, ['Lava', 'الحمم']], [5500, ['Surface of the Sun', 'سطح الشمس']]];
  const VIEW = [['table', ['Cupboard', 'الخزانة']], ['snail', ['Snail', 'الحلزون']], ['sort', ['Solid, liquid, gas', 'صلب، سائل، غاز']]];
  const STATE = { s: ['Solid', 'صلب'], l: ['Liquid', 'سائل'], g: ['Gas', 'غاز'], '?': ['Not measured', 'لم يُقَس'] };
  const zOf = s => ELEMENTS.find(e => e.sym === s).z;
  // quests: [task, test(now), demonstration, what it shows]. now = {c: °C, y: year, v: view, z: jar pressed, hit: jars pressed here}
  const QUEST = [
    [['Only two jars are liquid at room temperature. Find them and press both.', 'مرطبانان فقط فيهما سائل عند حرارة الغرفة. جدهما واضغط على كليهما.'], n => n.c > 18 && n.c < 27 && n.hit.has(35) && n.hit.has(80), d => { d.heat(25); d.press(35, 900); d.press(80, 2400); }, ['Bromine and mercury. Every other element is a solid or a gas in your room.', 'البروم والزئبق. كل عنصر آخر في غرفتك صلب أو غاز.']],
    [['The oxygen you breathe is a gas. Make it cold enough to become a liquid.', 'الأكسجين الذي تتنفسه غاز. برّده حتى يصبح سائلًا.'], n => stateAt(8, n.c) === 'l', d => { d.press(8, 100); d.heat(-200); }, ['Below −183 °C, oxygen particles slow down and stick together. Liquid oxygen is pale blue.', 'تحت {−183 °C} تتباطأ جسيمات الأكسجين وتتماسك. الأكسجين السائل أزرق فاتح.']],
    [['Melt the gold, but keep the iron solid.', 'اصهر الذهب، وأبقِ الحديد صلبًا.'], n => stateAt(79, n.c) === 'l' && stateAt(26, n.c) === 's', d => { d.press(79, 100); d.heat(1300); }, ['Gold melts at 1064 °C and iron at 1538 °C. A goldsmith’s iron tools stay solid while the gold melts.', 'ينصهر الذهب عند {1064 °C} والحديد عند {1538 °C}. لذلك تبقى أدوات الصائغ الحديدية صلبة بينما ينصهر الذهب.']],
    [['Turn up the heat until only two jars still hold a solid.', 'ارفع الحرارة حتى يبقى الصلب في مرطبانين فقط.'], n => n.y >= 2010 && ELEMENTS.filter(e => stateAt(e.z, n.c) === 's').length === 2, d => { d.view('sort'); d.heat(3300); }, ['Carbon and tungsten. That is why old light bulbs used a tungsten wire: it glows white and does not melt.', 'الكربون والتنغستن. لهذا استُخدم سلك التنغستن في المصابيح القديمة: يتوهج أبيض ولا ينصهر.']],
    [['Go back to a year when nobody had found oxygen. Press its empty jar.', 'ارجع إلى عام لم يكن أحد قد اكتشف فيه الأكسجين، ثم اضغط على مرطبانه الفارغ.'], n => n.y < MELT[7][2] && n.z === 8 && n.hit.has(8), d => { d.view('table'); d.heat(25); d.year(1700); d.press(8, 1500); }, ['Oxygen was found in the 1770s. People breathed it all along without knowing it was there.', 'اكتُشف الأكسجين في سبعينيات القرن الثامن عشر. كان الناس يتنفسونه دائمًا دون أن يعرفوا بوجوده.']],
    [['Open the snail. It counts protons: 1, 2, 3 and on. Find the atom with 79 protons.', 'افتح الحلزون. إنه يعدّ البروتونات: 1، 2، 3 وهكذا. جد الذرة التي فيها 79 بروتونًا.'], n => n.v === 'snail' && n.z === 79 && n.hit.has(79), d => { d.year(NOW); d.heat(25); d.view('snail'); d.press(79, 1500); }, ['Gold! The number of protons decides which element an atom is. One more proton and it would be mercury.', 'إنه الذهب! عدد البروتونات يحدد نوع العنصر. لو زاد بروتونًا واحدًا لصار زئبقًا.']]
  ];
  QUEST.push(
    [['Make table salt. Drag one jar onto another, or choose Mix and press two jars.', 'اصنع ملح الطعام. اسحب مرطبانًا فوق آخر، أو اختر «اخلط» واضغط على مرطبانين.'], n => n.mix === 'Cl+Na', d => { d.calm(); d.tool('mix'); d.mix(11, 17, 500); }, ['Sodium and chlorine are both dangerous. Joined, they are the salt on your food: a compound is nothing like its elements.', 'الصوديوم والكلور كلاهما خطر، لكنهما معًا ملح طعامك. فالمركّب لا يشبه العناصر التي صُنع منها.']],
    [['One nonmetal lights the lamp. Test the jars at room temperature and find it.', 'لا فلز واحد يضيء المصباح. اختبر المرطبانات عند حرارة الغرفة وجده.'], n => n.tool === 'lamp' && n.last === 6, d => { d.calm(); d.tool('lamp'); d.test(16, 500); d.test(15, 1200); d.test(6, 1900); }, ['Carbon, as graphite. Some of its electrons can move, just as in a metal. Pencil lead really does carry electricity.', 'إنه الكربون على شكل غرافيت. بعض إلكتروناته حرة الحركة كما في الفلزات. رصاص القلم ينقل الكهرباء فعلًا.']],
    [['Test iron with the magnet. Then heat it until the magnet lets go.', 'اختبر الحديد بالمغناطيس، ثم سخّنه حتى يفلت منه.'], n => n.tool === 'magnet' && n.tested(26) && n.c > ACT.CURIE.Fe && stateAt(26, n.c) === 's', d => { d.calm(); d.tool('magnet'); d.test(26, 500); d.later(() => d.heat(900), 2200); }, ['Above 770 °C iron is still solid, but it stops being magnetic. Heat shakes its tiny magnets out of line.', 'فوق {770 °C} يبقى الحديد صلبًا لكنه يفقد مغناطيسيته، لأن الحرارة تبعثر المغانط الصغيرة في داخله.']],
    [['Drop water on the metals of the first column. Find the most violent one.', 'أسقط الماء على فلزات العمود الأول، وجد أعنفها تفاعلًا.'], n => n.tool === 'water' && n.last === 55, d => { d.calm(); d.tool('water'); [3, 11, 19, 37, 55].forEach((z, i) => d.test(z, 500 + i * 900)); }, ['Caesium. Going down the column, the outer electron is farther from the nucleus and easier to lose. Never try this yourself.', 'إنه السيزيوم. كلما نزلنا في العمود ابتعد الإلكترون الخارجي عن النواة وسهُل فقده. لا تجرّب هذا بنفسك أبدًا.']]
  );
  const TOOL = [
    ['look', ['Look', 'انظر'], '<circle cx="17" cy="17" r="10" fill="#8ed0f7" stroke="#fff" stroke-width="4"/><path d="M25 25l10 10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>', ['Press a jar to meet the element.', 'اضغط على مرطبان لتتعرف على العنصر.']],
    ['mix', ['Mix', 'اخلط'], '<circle cx="14" cy="15" r="9" fill="#f26a1b"/><circle cx="27" cy="25" r="9" fill="#4db2f7"/><path d="M28 5v8m-4-4h8" stroke="#ffd21f" stroke-width="3.500" stroke-linecap="round"/>', ['Drag a jar onto another, or press one and then the other.', 'اسحب مرطبانًا فوق آخر، أو اضغط على واحد ثم على الآخر.']],
    ['lamp', ['Lamp', 'المصباح'], '<path d="M20 4a11 11 0 0 0-6 20v4h12v-4A11 11 0 0 0 20 4z" fill="#ffd21f"/><path d="M15 32h10M17 36h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', ['Press jars, or sweep across them. Does electricity get through?', 'اضغط على المرطبانات أو مرّ فوقها. هل تمر الكهرباء؟']],
    ['magnet', ['Magnet', 'المغناطيس'], '<path d="M8 6v13a12 12 0 0 0 24 0V6h-8v13a4 4 0 0 1-8 0V6z" fill="#e23b3b"/><path d="M8 6h8v6H8zM24 6h8v6h-8z" fill="#fff"/>', ['Press jars, or sweep across them. Which ones jump to the magnet?', 'اضغط على المرطبانات أو مرّ فوقها. أيها يقفز نحو المغناطيس؟']],
    ['water', ['Water', 'الماء'], '<path d="M20 4c7 9 11 14 11 20a11 11 0 0 1-22 0c0-6 4-11 11-20z" fill="#4db2f7"/><path d="M14 24a6 6 0 0 0 5 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>', ['Drip water into the jars. Most stay quiet, some do not!', 'قطّر الماء في المرطبانات. معظمها هادئ، وبعضها لا!']]
  ];
  const icon = i => `<svg viewBox="0 0 40 40" aria-hidden="true">${TOOL[i][2]}</svg>`;
  const isDone = i => S.done[`j-${i}`];

  function open() {
    G.el ??= 29; G.kind ??= ''; const J = G.jar ??= { p: 360, y: NOW, v: 'table' };
    main.innerHTML = `<section class="title" style="--c:var(--blue)"><h1>${L('Periodic table', 'الجدول الدوري')}</h1><p>${L('A cupboard with every kind of atom there is, one in each jar. Heat them, freeze them, or go back in time.', 'خزانة فيها كل أنواع الذرات، نوع في كل مرطبان. سخّنها أو جمّدها أو ارجع بالزمن.')}</p></section><section class="band"><div class="wrap">
      <div class="jquest" id="jquest"></div>
      <div class="cup" id="cup">
        <div class="jtop"><div class="jviews" role="group" aria-label="${L('How the jars stand', 'ترتيب المرطبانات')}">${VIEW.map(v => `<button type="button" data-v="${v[0]}">${T(v[1])}</button>`).join('')}</div>
          <label class="jyear"><span>${L('Year', 'العام')} <output id="jyo"></output></span><input type="range" id="jy" min="${OLD}" max="${NOW}" value="${J.y}"></label></div>
        <div class="jtools"><div role="group" aria-label="${L('What to do with the jars', 'ماذا تفعل بالمرطبانات')}">${TOOL.map((t, i) => `<button type="button" data-tool="${t[0]}">${icon(i)}${T(t[1])}</button>`).join('')}</div><button type="button" id="jall" hidden>${L('Test every jar', 'اختبر كل المرطبانات')}</button><p id="jhow"></p></div>
        <div class="jheat"><div class="jline"><label for="jt">${L('Heat', 'الحرارة')}</label><input type="range" id="jt" min="0" max="1000" step="1" value="${J.p}"><output id="jto" for="jt"></output></div>
          <div class="jplaces"><button type="button" id="jplay"></button>${PLACE.map(([c, n]) => `<button type="button" data-c="${c}">${T(n)}</button>`).join('')}</div></div>
        <div class="jscroll" tabindex="0" role="region" aria-label="${L('Jars of elements, may scroll sideways', 'مرطبانات العناصر، وقد تُمرَّر أفقيًا')}"><div class="jstage" id="jstage"><canvas id="jcv" aria-hidden="true"></canvas>${['s', 'l', 'g', '?'].map(k => `<b class="jh" data-h="${k}" hidden></b>`).join('')}${ELEMENTS.map(e => `<button type="button" class="jar" data-z="${e.z}" style="--c:${KINDS[e.kind][1]}" aria-label="${e.name}, ${e.z}"><span><small>${e.z}</small>${e.sym}</span></button>`).join('')}<div class="jinfo" id="jinfo"></div></div></div>
        <p class="jcount" id="jcount"></p>
        <details class="jbook" id="jbook"><summary></summary><div></div></details>
      </div>
      <div class="row jfind"><label for="find">${L('Find by name, symbol or number', 'ابحث بالاسم أو الرمز أو العدد الذري')}</label><input id="find" autocomplete="off"></div>
      <p class="jlid">${L('The lid shows the family. Press a family to see only its jars.', 'لون الغطاء يدل على العائلة. اضغط على عائلة لترى مرطباناتها فقط.')}</p><div class="kinds">${Object.entries(KINDS).map(([k, v]) => `<button type="button" data-kind="${k}" style="--c:${v[1]}">${v[0]}</button>`).join('')}</div>
      <div class="el" id="el" tabindex="-1"></div>
      <p class="jnote">${L('The dots stand for particles and are drawn far too big. Melting and boiling points are for normal air pressure, from the PubChem database. Some discovery years are debated.', 'تمثل النقاط الجسيمات، وهي مرسومة أكبر بكثير من حقيقتها. درجات الانصهار والغليان عند الضغط الجوي العادي، من قاعدة بيانات {PubChem}. وبعض أعوام الاكتشاف موضع خلاف.')}</p></div></section>`;
    const cup = $('#cup'), stage = $('#jstage'), scroll = $('.jscroll'), cv = $('#jcv'), g = cv.getContext('2d'), info = $('#jinfo'), btn = $$('.jar', stage), calm = still();
    let tool = 'look', pick = 0, mixed = null, lastMix = '', lastTest = 0, tested = new Map(), fx = [], drag = null, press0 = null, block = 0, W = 0, H = 0, ratio = 1, raf = 0, last = 0, closed = false, seen = true, goal = null, sweep = false, hold = 0, timers = [], qi = 0, hit = new Set(), won = false, keyS = '', keyT = '', snail = '', pitch = 0;
    // each jar: where it stands (x, y), where it is going (u, v), its size and its twelve particles
    const jar = ELEMENTS.map((e, i) => { const r = dice('jar' + e.sym); return { e, i, z: e.z, x: 0, y: 0, u: 0, v: 0, w: 50, h: 58, st: '', dim: false, kick: 0, b: Array.from({ length: 12 }, () => ({ x: r(), y: r(), hx: r(), hy: r(), a: r() * 6.28, f: .6 + r(), dx: 0, dy: 0, s: r() * 6.28 })) }; });
    const temp = () => degOf(J.p), found = z => MELT[z - 1][2] <= J.y, stOf = z => found(z) ? stateAt(z, temp()) : '-';

    // ---------- where the jars stand ----------
    function place(jump) {
      const room = scroll.clientWidth; if (!room) return; const small = room < 860, pad = 12; stage.dataset.v = J.v; snail = ''; $$('.jh', stage).forEach(x => { x.hidden = J.v !== 'sort'; });
      if (J.v === 'table') { W = Math.max(room, 960); const c = (W - pad * 2) / 18; pitch = 70; jar.forEach(q => { q.w = c - 6; q.h = 60; q.u = pad + (q.e.col - 1) * c + 3; q.v = pad + (q.e.row > 7 ? q.e.row - 1 : q.e.row - 1) * pitch + (q.e.row > 7 ? 20 : 0); }); H = pad + 9 * pitch + 24; }
      else if (J.v === 'snail') {
        const jw = 50, jh = 54, turn = 61, step = 56, side = 752; W = Math.max(room, side); const cx = small ? W / 2 : side / 2, cy = side / 2 + 4; let th = 2.2, d = '';
        jar.forEach((q, i) => { const r = turn * th / 6.283; q.w = jw; q.h = jh; q.u = cx + r * Math.cos(th) - jw / 2; q.v = cy + r * Math.sin(th) - jh / 2; if (i < 117) th += step / Math.hypot(r, turn / 6.283); });
        for (let a = 2.2; a < th; a += .08) { const r = turn * a / 6.283; d += `${d ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a) + 6).toFixed(1)}`; } snail = new Path2D(d); H = side + 14;
      } else {
        W = room; const n = Math.max(6, Math.floor((W - pad * 2) / (small ? 50 : 62))), c = (W - pad * 2) / n; pitch = 70; let y = pad;
        for (const k of ['s', 'l', 'g', '?']) { const list = jar.filter(q => (q.st === '-' ? '?' : q.st) === k), t = $(`[data-h="${k}"]`, stage); t.style.top = y + 'px'; t.innerHTML = `${k === '?' && list.some(q => q.st === '-') ? L('Not found yet, or not measured', 'لم يُكتشف بعد أو لم يُقَس') : T(STATE[k])} <span>${list.length}</span>`; y += 34; list.forEach((q, i) => { q.w = c - 6; q.h = 60; q.u = pad + (i % n) * c + 3; q.v = y + Math.floor(i / n) * pitch; }); y += Math.max(1, Math.ceil(list.length / n)) * pitch + 8; } H = y;
      }
      stage.style.width = W + 'px'; stage.style.height = H + 'px'; ratio = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * ratio) || cv.height !== Math.round(H * ratio)) { cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
      const c = (W - pad * 2) / 18, wide = room >= 860 && (J.v === 'table' || J.v === 'snail' && room >= 1040); cup.classList.toggle('strip', !wide); if (wide ? info.parentNode !== stage : info.parentNode === stage) wide ? stage.append(info) : scroll.after(info);
      info.style.cssText = !wide ? '' : J.v === 'table' ? `left:${pad + 2 * c + 8}px;top:${pad}px;width:${10 * c - 16}px;height:${3 * pitch - 14}px` : `left:772px;top:70px;width:${Math.min(420, W - 772 - pad)}px`;
      jar.forEach((q, i) => { btn[i].style.width = q.w + 'px'; btn[i].style.height = q.h + 'px'; }); if (jump || calm) jar.forEach(q => { q.x = q.u; q.y = q.v; }); jar.forEach(put); if (small && jump !== 2) scroll.scrollLeft = J.v === 'snail' ? (W - room) / 2 : 0;
    }
    const put = q => { btn[q.i].style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; };

    // ---------- drawing ----------
    // one ready-made picture per colour and size of particle: much quicker than drawing 1,400 circles again and again
    let balls = new Map(); const ball = (col, r, line) => { const k = col.map(v => v >> 2) + '|' + r.toFixed(1) + line + ratio; let c = balls.get(k); if (c) return c; if (balls.size > 900) balls = new Map(); c = document.createElement('canvas'); const n = Math.ceil((r + 1.5) * 2 * ratio); c.width = c.height = n; const q = c.getContext('2d'); q.scale(ratio, ratio); const m = n / ratio / 2; q.beginPath(); q.arc(m, m, r, 0, 6.29); q.fillStyle = css(col); q.fill(); if (line) { q.lineWidth = .9; q.strokeStyle = css(mix(col, [30, 6, 20], .5)); q.stroke(); } q.beginPath(); q.arc(m - r * .35, m - r * .35, r * .27, 0, 6.29); q.fillStyle = '#ffffffb8'; q.fill(); c.m = m; c.s = n / ratio; balls.set(k, c); return c; };
    function draw(t, dt) {
      const c = temp(), hot = glow(c), red = clamp((c - 520) / 520) * .88; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round';
      if (snail) { g.strokeStyle = '#6b2a50'; g.lineWidth = 20; g.stroke(snail); g.strokeStyle = '#250518'; g.lineWidth = 13; g.stroke(snail); g.strokeStyle = '#8a1258'; g.lineWidth = 5; g.stroke(snail); }
      else { g.fillStyle = '#8a1258'; for (const q of jar) g.fillRect(q.x - 3.5, q.y + q.h, q.w + 7, 6); g.fillStyle = '#5d0b3b'; for (const q of jar) g.fillRect(q.x - 3.5, q.y + q.h + 4, q.w + 7, 2); }
      const up = jar.filter(q => q.go || q.held), order = up.length ? jar.filter(q => !up.includes(q)).concat(up) : jar;
      for (const q of order) {
        const R0 = tested.get(q.z), res = R0 && (q.st === 's' || q.st === 'l' || q.st === 'g') ? R0 : null, pull = tool === 'magnet' && res ? res.v || 0 : 0, wet = tool === 'water' && res && res.v !== null;
        const lid = 23, x = q.x + 1.5, y = q.y + lid - 2, w = q.w - 3, h = q.h - lid + 1, r = Math.min(4.9, w * .088), s = q.st; g.globalAlpha = q.dim ? .16 : 1;
        g.beginPath(); g.roundRect(x, y, w, h, [2, 2, 9, 9]);
        if (snail) { g.fillStyle = '#2b0a1dd9'; g.fill(); }
        if (s === '-') { g.setLineDash([4, 5]); g.strokeStyle = '#b98aa6'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); continue; }
        if (s === '?') { g.fillStyle = '#ffffff12'; g.fill(); g.strokeStyle = '#d9b9ca'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#e7cfdc'; g.font = '700 20px Rubik,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x + w / 2, y + h / 2 + 1); continue; }
        const base = BASE[q.i], body = mix(base, hot, s === 'g' ? red * .45 : red); g.fillStyle = s === 'g' ? css(body, .2) : red > .02 ? css(hot, .1 + red * .26) : '#ffffff17'; g.fill();
        if (s === 'l') { const top = y + h * .42; g.beginPath(); g.moveTo(x, y + h - 9); for (let i = 0; i <= 8; i++) g.lineTo(x + w * i / 8, top + Math.sin(i * 1.5 + (calm ? 0 : t * 3) + q.i) * 1.8 * (1 + q.kick * 2)); g.lineTo(x + w, y + h - 9); g.quadraticCurveTo(x + w, y + h, x + w - 9, y + h); g.lineTo(x + 9, y + h); g.quadraticCurveTo(x, y + h, x, y + h - 9); g.fillStyle = css(mix(body, [43, 10, 29], .3), .85); g.fill(); }
        if (wet) { g.fillStyle = '#4db2f766'; g.beginPath(); g.roundRect(x, y + h * .3, w, h * .7, [0, 0, 9, 9]); g.fill(); }
        if (tool === 'lamp' && res?.v) { g.fillStyle = res.glow ? res.glow + 'b0' : `rgba(255,214,60,${.1 + .32 * res.v})`; g.beginPath(); g.roundRect(x, y, w, h, [2, 2, 9, 9]); g.fill(); }
        const e = calm ? 1 : Math.min(1, dt * 7), warm = clamp((c + 273) / ((MELT[q.i][0] || MELT[q.i][1]) || 1)), fast = .28 + Math.sqrt(c + 274) / 60;
        const im = ball(body, s === 'g' ? r * .72 : r, s !== 'g');
        q.b.forEach((b, i) => {
          let X, Y;
          if (s === 's') { const row = i < 5 ? 0 : i < 9 ? 1 : 2, k = row ? row === 1 ? i - 5 : i - 9 : i, n = 5 - row, j = calm ? 0 : (.15 + warm * 1.1 + q.kick * 3) * r * .22; X = w / 2 + (k - (n - 1) / 2) * r * 2.04 + Math.sin(t * 17 * b.f + b.s) * j; Y = (pull ? r + 1 + row * r * 1.76 : h - r - 1 - row * r * 1.76) + Math.cos(t * 15 * b.f + b.a) * j; }
          else if (s === 'l') { const v = calm ? 0 : t * (.7 + q.kick) * b.f; X = w / 2 + (w / 2 - r - 1) * Math.sin(v + b.s + i); Y = h - r - 1 - (h * (pull ? .8 : .5) - r * 1.4) * (.5 + .5 * Math.sin(v * 1.3 + b.a + i * 2)); }
          else { const v = dt * fast * 34 * (1 + q.kick * 3); if (!calm) { b.dx ||= Math.cos(b.a) * b.f; b.dy ||= Math.sin(b.a) * b.f; b.gx = (b.gx ?? b.x * w) + b.dx * v; b.gy = (b.gy ?? b.y * h) + b.dy * v; } else { b.gx = b.hx * w; b.gy = b.hy * h; } if (b.gx < r) { b.gx = r; b.dx = Math.abs(b.dx); } if (b.gx > w - r) { b.gx = w - r; b.dx = -Math.abs(b.dx); } if (b.gy < r) { b.gy = r; b.dy = Math.abs(b.dy); } if (b.gy > h - r) { b.gy = h - r; b.dy = -Math.abs(b.dy); } X = b.gx; Y = b.gy; }
          if (s !== 'g') b.gx = b.gy = undefined; b.px = b.px === undefined ? X : b.px + (X - b.px) * (s === 'g' ? 1 : e); b.py = b.py === undefined ? Y : b.py + (Y - b.py) * (s === 'g' ? 1 : e); if (s !== 'g') { b.x = b.px / w; b.y = b.py / h; }
          g.drawImage(im, x + b.px - im.m, y + b.py - im.m, im.s, im.s);
        });
        g.beginPath(); g.roundRect(x, y, w, h, [2, 2, 9, 9]); g.strokeStyle = red > .1 ? css(mix([255, 255, 255], hot, red * .7), .95) : '#ffffffb0'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.moveTo(x + 4.5, y + 6); g.lineTo(x + 4.5, y + h - 11); g.strokeStyle = '#ffffff66'; g.lineWidth = 2; g.stroke();
        if (tool === 'mix' && q.pal && q.i !== pick - 1) { g.beginPath(); g.roundRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2, 9); g.strokeStyle = '#ffd21f'; g.lineWidth = 2.4 + (calm ? 0 : Math.sin(t * 4) * .8); g.stroke(); }
        if (res && res.v !== null) { const X = x + w - 9, Y = y + 10; g.beginPath(); g.arc(X, Y, 5.5, 0, 6.29); if (res.v) { g.fillStyle = tool === 'lamp' ? res.v < 1 ? '#c98a2a' : '#ffe14d' : tool === 'magnet' ? '#e23b3b' : '#4db2f7'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); } else { g.fillStyle = '#2b0a1dcc'; g.fill(); g.strokeStyle = '#d9b9ca'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.moveTo(X - 2, Y - 2); g.lineTo(X + 2, Y + 2); g.moveTo(X + 2, Y - 2); g.lineTo(X - 2, Y + 2); g.stroke(); } }
        if (wet && res.lv && !calm && Math.random() < res.lv * .2) spark(q, res.lv >= 3 ? 'flame' : 'bubble', 1, q.z === 19 ? '#c79bff' : 0);
      }
      g.globalAlpha = 1; fx = fx.filter(p => (p.a -= dt * p.k) > 0); for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; g.globalAlpha = Math.min(1, p.a * 1.5); g.beginPath(); g.arc(p.x, p.y, p.r * (p.grow ? 1.6 - p.a * .6 : Math.max(.2, p.a)), 0, 6.29); if (p.ring) { g.strokeStyle = p.c; g.lineWidth = 1.4; g.stroke(); } else { g.fillStyle = p.c; g.fill(); } }
      g.globalAlpha = 1;
    }

    // small bits that fly: bubbles, flames, flakes, stars
    function spark(q, kind, n, tint) {
      if (calm || fx.length > 500) return; const X = q.x + q.w / 2, Y = q.y + q.h * .62, R = () => Math.random() - .5, any = a => a[Math.random() * a.length | 0];
      for (let i = 0; i < n; i++) fx.push(kind === 'bubble' ? { x: X + R() * q.w * .7, y: Y + 8, vx: R() * 12, vy: -34 - Math.random() * 30, g: 0, r: 1.5 + Math.random() * 2.5, a: 1, k: 1.3, c: '#e4f5ff', ring: 1 } : kind === 'flame' ? { x: X + R() * q.w * .6, y: Y, vx: R() * 40, vy: -50 - Math.random() * 60, g: -20, r: 3 + Math.random() * 5, a: 1, k: 1.7, c: tint || any(['#ffd21f', '#ff8a1f', '#ff5a1f', '#fff1b0']) } : kind === 'fire' ? { x: X, y: Y, vx: R() * 420, vy: R() * 420 - 60, g: 260, r: 2 + Math.random() * 5, a: 1, k: 1.1, c: any(['#ffd21f', '#ff8a1f', '#ff5a1f', '#ffffff']) } : kind === 'slow' ? { x: X + R() * q.w, y: Y - 10, vx: R() * 30, vy: 12 + Math.random() * 26, g: 8, r: 2 + Math.random() * 3, a: 1, k: .7, c: any(['#c9a27c', '#e6d3b8', '#f7a8c4']) } : kind === 'alloy' || kind === 'glow' ? { x: X + R() * 20, y: Y + R() * 20, vx: R() * 160, vy: R() * 160, g: 0, r: 2 + Math.random() * 4, a: 1, k: .9, c: any(kind === 'glow' ? ['#8ed0f7', '#c39bfa', '#ffffff'] : ['#ffcf3a', '#e08a4c', '#e9edf1']) } : { x: X + R() * 20, y: Y - 10, vx: R() * 26, vy: -14 - Math.random() * 12, g: 0, r: 7, a: .6, k: .8, c: '#b98aa688', grow: 1 });
    }

    // ---------- the numbers around the jars ----------
    function states(force) {
      const k = Math.round(J.p * 2) + '|' + J.y; if (k === keyT && !force) return false; keyT = k; const c = temp(), n = { s: 0, l: 0, g: 0, '?': 0, '-': 0 }; let list = '';
      jar.forEach(q => { const s = stOf(q.z); if (s !== q.st) { if (q.st && q.st !== '-') q.kick = 1; q.st = s; btn[q.i].classList.toggle('none', s === '-'); } n[s]++; list += s; });
      $('#jto').textContent = deg(c); $('#jt').value = J.p; $('#jt').setAttribute('aria-valuetext', deg(c)); $('#jy').value = J.y; $('#jyo').textContent = J.y; $$('[data-c]', cup).forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.c - c) < 2)); cup.style.setProperty('--hot', css(c > 500 ? glow(c) : c > 25 ? mix([255, 210, 31], [242, 106, 27], (c - 25) / 475) : mix([142, 208, 247], [255, 210, 31], clamp((c + 60) / 85))));
      $('#jcount').innerHTML = `${L('Now', 'الآن')}: ${['s', 'l', 'g'].map(k => `<b>${n[k]}</b> ${T(STATE[k]).toLowerCase()}`).join(L(', ', '، '))}${n['?'] ? L(', ', '، ') + `<b>${n['?']}</b> ${T(STATE['?']).toLowerCase()}` : ''}${n['-'] ? L(', ', '، ') + `<b>${n['-']}</b> ${L('not found yet', 'لم يُكتشف بعد')}` : ''}.`;
      retest();
      if (list !== keyS) { keyS = list; if (J.v === 'sort') place(); } now(); return true;
    }
    function now() {
      const z = G.el, s = stOf(z), t = $('#jnow'); if (!t) return; t.textContent = s === '-' ? L(`Nobody had found it in ${J.y}.`, `لم يكن أحد قد اكتشفه عام ${J.y}.`) : s === '?' ? RARE(z) ? L('Only a few atoms at a time were ever seen.', 'لم تُشاهد منه إلا ذرات قليلة في كل مرة.') : L('Too hot: nobody has measured this.', 'حرارة عالية جدًا لم يقسها أحد.') : { s: L(`Solid at ${deg(temp())}.`, `صلب عند ${deg(temp())}.`), l: L(`Liquid at ${deg(temp())}.`, `سائل عند ${deg(temp())}.`), g: L(`Gas at ${deg(temp())}.`, `غاز عند ${deg(temp())}.`) }[s];
      const m = $('#jmark'); if (m) m.style.left = J.p / 10 + '%';
    }
    function tell(z) {
      info.classList.toggle('mixing', tool === 'mix'); if (tool === 'mix') return tellMix();
      const e = ELEMENTS[z - 1], [m, b, y] = MELT[z - 1], C = k => Math.round(k - 273.15), a = m ? posOf(C(m)) / 10 : 0, d = b ? posOf(C(b)) / 10 : 100;
      const deg = k => ltr(`${String(k).replace('-', '−')} °C`), facts = RARE(z) ? '' : !m ? z === 2 ? L(`Boils at ${deg(C(b))}. It never freezes at normal pressure.`, `يغلي عند ${deg(C(b))}. ولا يتجمد أبدًا عند الضغط العادي.`) : L(`Turns straight into gas at ${deg(C(b))}.`, `يتحول مباشرة إلى غاز عند ${deg(C(b))}.`) : `${L(`Melts at ${deg(C(m))}.`, `ينصهر عند ${deg(C(m))}.`)}${b ? ' ' + L(`Boils at ${deg(C(b))}.`, `يغلي عند ${deg(C(b))}.`) : ''}`;
      const seg = (k, from, to) => to > from ? `<i class="${k}" style="left:${from}%;width:${to - from}%">${to - from > 13 ? T(STATE[k]) : ''}</i>` : '';
      info.innerHTML = `<div class="jsym" style="--c:${KINDS[e.kind][1]}"><small>${z}</small><b>${e.sym}</b></div><div class="jtx"><h2>${e.name}<span class="jpro"><button type="button" data-p="-1" ${z < 2 ? 'disabled' : ''}>${L('−1 proton', '{−1} بروتون')}</button><button type="button" data-p="1" ${z > 117 ? 'disabled' : ''}>${L('+1 proton', '{+1} بروتون')}</button></span></h2>${tool === 'look' ? `<p><b id="jnow"></b> ${facts} ${y ? L(`Found in ${y}.`, `اكتُشف عام ${y}.`) : L('Known since ancient times.', 'معروف منذ القدم.')}</p>` : `<p class="jres" id="jres" role="status">${tested.has(z) ? sayTest(z) : `<b>${T(TOOL.find(t => t[0] === tool)[3])}</b>`}</p>`}${RARE(z) ? '' : `<div class="jbar" aria-hidden="true">${z === 2 ? seg('l', 0, d) + seg('g', d, 100) : m ? seg('s', 0, a) + seg('l', a, d) + (b ? seg('g', d, 100) : '') : seg('s', 0, d) + seg('g', d, 100)}<u id="jmark"></u></div>`}<p class="juse">${USES[e.sym] ? rich(USES[e.sym]) : ''} <button type="button" class="jmore" id="jmore">${L('Look inside this atom', 'انظر داخل هذه الذرة')}</button></p></div>`;
      $$('[data-p]', info).forEach(b => b.onclick = () => { const d = +b.dataset.p, to = z + d; jar[to - 1].kick = 1; if (!still()) spark(jar[to - 1], 'glow', 14); tool === 'look' ? press(to) : tryJar(to); toast(L(`${to} protons: now it is ${ELEMENTS[to - 1].name.toLowerCase()}.`, `عدد البروتونات {${to}}: صار ${ELEMENTS[to - 1].name}.`)); $(`[data-p="${d}"]`, info)?.focus(); });
      $('#jmore').onclick = () => { $('#el').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); $('#el').focus({ preventScroll: true }); }; now();
    }
    const show = z => {
      G.el = z; newElement(); const e = ELEMENTS[z - 1], c = config(z), s = stateAt(z, 25);
      $('#el').innerHTML = `<div class="sq" style="--c:${KINDS[e.kind][1]}"><span>${z}</span><b>${e.sym}</b><span>${e.mass}</span></div><div><h2>${e.name}</h2><dl><dt>${wd('group', L('Family', 'العائلة'))}</dt><dd>${KINDS[e.kind][0]}</dd><dt>${wd('period', L('Position', 'الموقع'))}</dt><dd>${L(`Period ${e.period}, ${e.group ? `group ${e.group}` : 'f-block'}`, `الدورة ${e.period}، ${e.group ? `المجموعة ${e.group}` : 'الفئة {f}'}`)}</dd><dt>${L('At 25 °C', 'عند {25 °C}')}</dt><dd>${s === '?' ? L('Never made in visible amounts', 'لم يُحضَّر بكميات مرئية') : T(STATE[s])}</dd><dt>${wd('shell', L('Shells', 'الأغلفة'))}</dt><dd>${ltr(c.shells.join(', '))}</dd><dt>${wd('electron', L('Electrons', 'التوزيع'))}</dt><dd><bdi dir="ltr">${c.text}</bdi></dd></dl>${USES[e.sym] ? `<p>${rich(USES[e.sym])}</p>` : ''}</div>${bohr(c.shells, e.sym)}`;
      btn.forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === z)); tell(z);
    };
    const press = z => { jar[z - 1].kick = 1; hit.add(z); show(z); hold = 0; wake(); };

    // ---------- tools: lamp, magnet, water ----------
    const sayTest = z => { const r = tested.get(z); return `<b class="${r.v ? 'yes' : ''}">${pair(r.t)}</b>${r.eq ? ` <span class="jeq">${chem(r.eq)}</span>` : ''}`; };
    const result = z => ACT.test(tool, z, stOf(z), temp());
    function retest() { if (!tested.size) return; let change = false; tested.forEach((r, z) => { const n = result(z); if (n.v !== r.v || n.t[0] !== r.t[0]) { tested.set(z, n); change = true; if (tool === 'magnet') jar[z - 1].kick = .6; } }); if (change) { const p = $('#jres'); if (p && tested.has(G.el)) p.innerHTML = sayTest(G.el); tally(); } }
    function tally() { const v = [...tested.values()].filter(r => r.v !== null), yes = v.filter(r => r.v === 1 || tool !== 'lamp' && r.v).length, bit = tool === 'lamp' ? v.filter(r => r.v && r.v < 1).length : 0, p = $('#jhow'); if (!v.length || tool === 'look' || tool === 'mix') p.textContent = T(TOOL.find(t => t[0] === tool)[3]); else p.innerHTML = { lamp: L(`Tested <b>${v.length}</b>. The lamp shines for <b>${yes}</b>${bit ? ` and glows weakly for <b>${bit}</b>` : ''}.`, `اختبرت <b>${v.length}</b>. أضاء المصباح مع <b>${yes}</b>${bit ? `، وتوهج بضعف مع <b>${bit}</b>` : ''}.`), magnet: L(`Tested <b>${v.length}</b>. Pulled by the magnet: <b>${yes}</b>.`, `اختبرت <b>${v.length}</b>. انجذب إلى المغناطيس: <b>${yes}</b>.`), water: L(`Tested <b>${v.length}</b>. Did something in water: <b>${yes}</b>.`, `اختبرت <b>${v.length}</b>. تفاعل مع الماء أو ذاب فيه: <b>${yes}</b>.`) }[tool]; }
    function tryJar(z, quiet) {
      const q = jar[z - 1], r = result(z); tested.set(z, r); q.kick = r.v ? 1 : .3; if (tool === 'water' && r.lv >= 1) spark(q, r.lv >= 4 ? 'fire' : r.lv >= 3 ? 'flame' : 'bubble', r.lv >= 5 ? 90 : r.lv >= 4 ? 45 : 14, z === 19 ? '#c79bff' : 0); else if (tool === 'lamp' && r.v === 1 && !quiet) spark(q, 'alloy', 6);
      if (tool === 'water' && r.lv >= 4 && !quiet && !calm) { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
      if (!quiet) { lastTest = z; hold = 0; if (G.el !== z) show(z); else tell(z); } tally(); wake();
    }
    const setTool = t => { tool = t; tested = new Map(); pick = 0; mixed = null; fx = []; pals(); cup.dataset.tool = t; $$('[data-tool]', cup).forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t)); $('#jall').hidden = t === 'look' || t === 'mix'; tally(); show(G.el); if (t !== 'look' && info.parentNode !== stage) scroll.after(info); wake(); };

    // ---------- mixing ----------
    const pals = () => { const s = pick ? ACT.partners(pick) : []; jar.forEach(q => { q.pal = s.includes(q.e.sym); }); };
    const lid = (z, k) => z ? `<span class="jslot" style="--c:${KINDS[ELEMENTS[z - 1].kind][1]}"><b>${ELEMENTS[z - 1].sym}</b><small>${ELEMENTS[z - 1].name}</small></span>` : `<span class="jslot none"><b>?</b><small>${k}</small></span>`;
    function tellMix() {
      const m = mixed, n = pick ? ACT.partners(pick).length : 0;
      info.innerHTML = `<div class="jmix"><div class="jslots">${lid(m ? m.a : pick, L('First jar', 'المرطبان الأول'))}<i>+</i>${lid(m ? m.b : 0, L('Second jar', 'المرطبان الثاني'))}</div><div role="status">${m ? `<h2>${pair(m.r.n)}${m.r.f ? ` <span class="jform">${chem(m.r.f)}</span>` : ''}</h2><p>${pair(m.r.t)}</p>${m.r.eq ? `<p class="jeq">${chem(m.r.eq)}</p>` : ''}` : `<p class="jres"><b>${pick ? n ? L(`Now the second jar. ${n === 1 ? 'One jar has a yellow ring: it has a recipe' : `${n} jars have a yellow ring: they have recipes`} with ${ELEMENTS[pick - 1].name.toLowerCase()}.`, `والآن المرطبان الثاني. الحلقة الصفراء تدل على وصفة مع ${ELEMENTS[pick - 1].name}. عددها {${n}}.`) : L('Now the second jar. This one has no recipes in our book, but try!', 'والآن المرطبان الثاني. ليس لهذا وصفات في كتابنا، لكن جرّب!') : T(TOOL[1][3])}</b></p>`}</div></div>`;
    }
    function react(a, b) {
      const r = ACT.mix(a, b), q = jar[b - 1], gone = [a, b].find(z => stOf(z) === '-'); pick = 0; pals(); mixed = { a, b, r: gone ? { n: ['An empty jar', 'مرطبان فارغ'], t: [`Nobody had found ${ELEMENTS[gone - 1].en.toLowerCase()} in ${J.y}. Move the year forward.`, `لم يكن أحد قد اكتشف ${ELEMENTS[gone - 1].ar} عام ${J.y}. قدّم العام.`], f: '', eq: '', fx: 'none' } : r };
      q.kick = 1; jar[a - 1].kick = 1; G.el = b; btn.forEach(x => x.setAttribute('aria-pressed', +x.dataset.z === b)); tellMix(); spark(q, mixed.r.fx, { fire: 70, slow: 30, alloy: 40, glow: 46, none: 6 }[mixed.r.fx]); if (gone) return wake();
      lastMix = r.key || ''; hold = 0; if (r.key) { award(`jm-${r.key}`, 5, L(`New recipe: ${r.n[0].toLowerCase()}.`, `وصفة جديدة: ${r.n[1]}.`)); book(); } wake();
    }
    const choose = z => { if (!pick) { pick = z; mixed = null; pals(); jar[z - 1].kick = 1; G.el = z; btn.forEach(x => x.setAttribute('aria-pressed', +x.dataset.z === z)); tellMix(); wake(); } else fly(pick, z); };
    const fly = (a, b) => { pick = 0; pals(); if (calm || a === b) return react(a, b); const A = jar[a - 1], B = jar[b - 1]; A.go = { x: B.u, y: B.v - 8 }; btn[a - 1].style.zIndex = 5; wake(); timers.push(setTimeout(() => { A.go = null; btn[a - 1].style.zIndex = ''; if (!closed) react(a, b); }, 620)); };
    function book() {
      const b = $('#jbook'), have = ACT.BOOK.filter(r => S.done[`jm-${[r[0], r[1]].sort().join('+')}`]); $('summary', b).textContent = L(`Recipe book: ${have.length} of ${ACT.BOOK.length} found`, `كتاب الوصفات: وجدت ${have.length} من ${ACT.BOOK.length}`);
      b.lastElementChild.innerHTML = have.length ? have.map(r => `<button type="button" data-r="${r[0]},${r[1]}"><b>${r[2] ? chem(r[2]) : ltr(`${r[0]} + ${r[1]}`)}</b>${pair(r[3])}</button>`).join('') : `<p>${L('Empty so far. Each new recipe pays 5 XP.', 'فارغ حتى الآن. كل وصفة جديدة تمنحك 5 نقاط.')}</p>`;
      $$('[data-r]', b).forEach(x => x.onclick = () => { const [m, n] = x.dataset.r.split(',').map(zOf); setTool('mix'); cup.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); timers.push(setTimeout(() => !closed && fly(m, n), 500)); });
    }
    const use = z => tool === 'look' ? press(z) : tool === 'mix' ? choose(z) : tryJar(z);

    // ---------- a mouse can carry a jar or sweep a tool; a finger presses ----------
    const at = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, under = (x, y, not) => jar.find(q => q.i !== not && x >= q.u && x <= q.u + q.w && y >= q.v && y <= q.v + q.h);
    stage.onpointerdown = e => { if (e.pointerType === 'touch' || e.button) return; const [x, y] = at(e), q = under(x, y, -1); if (q) press0 = { q, x, y, id: e.pointerId }; };
    stage.onpointermove = e => {
      if (!press0) return; const [x, y] = at(e); if (!drag) { if (Math.hypot(x - press0.x, y - press0.y) < 7) return; try { stage.setPointerCapture(press0.id); } catch (err) { /* pointer already gone */ } if (tool === 'look' || tool === 'mix') { if (tool === 'look') setTool('mix'); drag = press0.q; pick = drag.z; mixed = null; pals(); tellMix(); drag.held = true; btn[drag.i].style.zIndex = 6; } else { drag = 'sweep'; tryJar(press0.q.z); } stage.classList.add('drag'); }
      if (drag === 'sweep') { const q = under(x, y, -1); if (q && !tested.has(q.z)) tryJar(q.z); return; }
      drag.x = x - drag.w / 2; drag.y = y - drag.h / 2; put(drag); const o = under(x, y, drag.i); if (o) o.kick = Math.max(o.kick, .5); wake();
    };
    const drop = e => { const d = drag, had = press0; press0 = drag = null; if (!d) return; stage.classList.remove('drag'); block = performance.now() + 60; if (d === 'sweep') return; d.held = false; btn[d.i].style.zIndex = ''; const [x, y] = at(e), o = e.type === 'pointerup' && under(x, y, d.i); if (o) { if (!calm) { d.x = o.x; d.y = o.y; } react(d.z, o.z); } else { pick = d.z; pals(); tellMix(); } wake(); };
    stage.onpointerup = drop; stage.onpointercancel = drop;
    stage.onkeydown = e => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], q = d && jar[e.target.closest?.('.jar')?.dataset.z - 1]; if (!q) return; e.preventDefault(); let best = null, low = 1e9; for (const o of jar) { const a = (o.u - q.u) * d[0] + (o.v - q.v) * d[1], b = Math.abs((o.u - q.u) * d[1]) + Math.abs((o.v - q.v) * d[0]); if (a < 8 || b > a * 1.2) continue; const s = a + b * 2.5; if (s < low) { low = s; best = o; } } if (best) btn[best.i].focus(); };

    // ---------- quests ----------
    const next = () => { const i = QUEST.findIndex((_, i) => !isDone(i)); return i < 0 ? QUEST.length : i; };
    function quest() {
      won = false; hit = new Set(); hold = 0; lastMix = ''; lastTest = 0; const end = qi >= QUEST.length, n = QUEST.filter((_, i) => isDone(i)).length;
      $('#jquest').innerHTML = `${bust(end ? 'wow' : 'happy')}<div class="bubble">${end ? `<p id="jsay" role="status">${L('All ten quests are done. The cupboard is yours: can you fill the recipe book?', 'أنجزت المهام العشر كلها. الخزانة لك: هل تملأ كتاب الوصفات؟')}</p><div class="row"><button type="button" class="w" id="jagain">${L('Play the quests again', 'العب المهام من جديد')}</button></div>` : `<small>${L(`Quest ${qi + 1} of ${QUEST.length}`, `المهمة ${qi + 1} من ${QUEST.length}`)}${n ? L(`, ${n} done`, `، أُنجز ${n}`) : ''}</small><p id="jsay" role="status">${pair(QUEST[qi][0])}</p><div class="row"><button type="button" class="w" id="jshow">${L('Show me', 'أرني')}</button></div>`}</div>`;
      if (end) $('#jagain').onclick = () => { qi = 0; quest(); }; else $('#jshow').onclick = () => { QUEST[qi][2](demo); $('#jshow').disabled = true; if (cup.getBoundingClientRect().top > innerHeight * .5) cup.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
    }
    function check(dt) {
      if (won || qi >= QUEST.length) return; hold = QUEST[qi][1]({ c: temp(), y: J.y, v: J.v, z: G.el, hit, tool, mix: lastMix, last: lastTest, tested: z => tested.has(z) }) && goal === null && !sweep ? hold + dt : 0; if (hold < .5) return; won = true;
      const i = qi; $('#jquest .bubble').innerHTML = `<small>${L('Quest done', 'أُنجزت المهمة')}</small><p id="jsay" role="status" class="good">${pair(QUEST[i][3])}</p><div class="row"><button type="button" id="jnext">${i + 1 < QUEST.length ? L('Next quest', 'المهمة التالية') : L('Finish', 'إنهاء')}</button></div>`; $('#jnext').onclick = () => { qi = i + 1; quest(); };
      timers.push(setTimeout(() => { const b = $('#jquest'); if (!closed && b && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }, 1600));   // look at the change first, then read why
      award(`j-${i}`, 10, L('The cupboard obeys you.', 'الخزانة تطيعك.')); drawHead();
    }
    const later = (f, ms) => timers.push(setTimeout(() => { if (!closed) f(); }, ms)), seeJar = z => btn[z - 1].scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' });
    const demo = { later, calm: () => { J.y = NOW; states(); if (J.v !== 'table') view('table'); playing(false); goal = null; J.p = posOf(25); states(); wake(); }, tool: t => setTool(t), test: (z, ms) => later(() => { tryJar(z); seeJar(z); }, ms), mix: (a, b, ms) => later(() => { choose(a); later(() => { fly(a, b); seeJar(b); }, 900); }, ms), heat: c => heat(c), year: y => { J.y = y; states(); wake(); }, view: v => view(v), press: (z, ms) => timers.push(setTimeout(() => { if (closed) return; if (tool !== 'look') setTool('look'); press(z); btn[z - 1].scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); }, ms)) };

    // ---------- controls ----------
    const playing = on => { sweep = on; $('#jplay').textContent = on ? L('Stop', 'توقف') : L('Heat from cold to hot', 'سخّن من البارد إلى الحار'); $('#jplay').setAttribute('aria-pressed', on); };
    const heat = c => { playing(false); goal = posOf(c); if (calm) { J.p = goal; goal = null; states(); } wake(); };
    const view = v => { J.v = v; $$('[data-v]', cup).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); place(); wake(); };
    const norm = s => s.trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');   // forgiving Arabic spelling
    const filter = () => { const q = norm($('#find').value); jar.forEach(j => { const e = j.e; j.dim = !!(G.kind && e.kind !== G.kind) || !!(q && !([e.en, e.ar].some(n => norm(n).startsWith(q)) || e.sym.toLowerCase() === q || String(e.z) === q)); btn[j.i].classList.toggle('dim', j.dim); }); $$('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === G.kind)); const hits = jar.filter(j => !j.dim); if (q && hits.length === 1) show(hits[0].z); wake(); };
    $('#find').oninput = filter; $$('[data-kind]').forEach(b => b.onclick = () => { G.kind = G.kind === b.dataset.kind ? '' : b.dataset.kind; filter(); }); btn.forEach(b => b.onclick = () => { if (performance.now() > block) use(+b.dataset.z); }); stage.onclick = e => { if (performance.now() <= block) e.stopPropagation(); };
    $$('[data-tool]', cup).forEach(b => b.onclick = () => setTool(b.dataset.tool)); $('#jall').onclick = () => { const t = tool; jar.forEach(q => { const go = () => { if (tool === t) tryJar(q.z, true); }; calm ? go() : later(go, 60 + (q.u + q.v * .35) * 1.5); }); };
    $('#jt').oninput = e => { playing(false); goal = null; J.p = +e.target.value; states(); wake(); }; $('#jy').oninput = e => { J.y = +e.target.value; states(); wake(); };
    $$('[data-c]', cup).forEach(b => b.onclick = () => heat(+b.dataset.c)); $$('[data-v]', cup).forEach(b => b.onclick = () => view(b.dataset.v)); $('#jplay').onclick = () => { if (sweep) return playing(false); goal = null; J.p = 0; playing(true); states(); wake(); };

    // ---------- time ----------
    function frame(ms) {
      raf = 0; if (closed) return; if (!cup.isConnected) return; const gap = (ms - last) / 1000; if (gap < .028 && !calm) { raf = requestAnimationFrame(frame); return; } const dt = Math.min(.06, gap); last = ms;
      if (sweep) { J.p = Math.min(1000, J.p + dt * 36); if (J.p >= 1000) playing(false); } else if (goal !== null) { const d = goal - J.p; J.p = Math.abs(d) < 1.5 ? goal : J.p + d * Math.min(1, dt * 3.2) + Math.sign(d) * dt * 20; if (Math.abs(goal - J.p) < 1.5) { J.p = goal; goal = null; } } states();
      for (const q of jar) { q.kick = Math.max(0, q.kick - dt * 1.6); if (q.held) continue; const a = (q.go ? q.go.x : q.u) - q.x, b = (q.go ? q.go.y : q.v) - q.y; if (a || b) { const k = Math.min(1, dt * (q.go ? 8 : 4.2 + q.i % 7 * .35)); if (Math.abs(a) + Math.abs(b) < .6) { q.x += a; q.y += b; } else { q.x += a * k; q.y += b * k; } put(q); } }
      check(dt); if (seen) draw(ms / 1000, dt); if (!calm ? seen || goal !== null || sweep : sweep || hold && !won) raf = requestAnimationFrame(frame);
    }
    const wake = () => { if (!raf && !closed) { last = performance.now() - 33; raf = requestAnimationFrame(frame); } };
    const eye = new IntersectionObserver(x => { seen = x[0].isIntersecting; if (seen) wake(); }, { rootMargin: '80px' }); eye.observe(stage); let wide = 0; const size = new ResizeObserver(() => { if (scroll.clientWidth !== wide) { const first = !wide; wide = scroll.clientWidth; place(first ? 1 : 2); wake(); } }); size.observe(scroll);
    playing(false); states(true); view(J.v); place(1); setTool('look'); book(); filter(); qi = next(); quest(); wake();
    G.hint = () => qi >= QUEST.length ? null : won ? $('#jnext') : $('#jshow')?.disabled ? null : $('#jshow');
    leave = () => { closed = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); eye.disconnect(); size.disconnect(); G.hint = null; };
  }
  return { open, stateAt, QUEST, MELT, posOf, degOf };
})();
