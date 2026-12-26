// Student characters, the hands-on experiment station, and the footer scene.
// Text pairs are [English, Arabic]; T() picks the current language. {…} in Arabic stays left-to-right.
const T = p => L(p[0], p[1]);

// ---------- student characters ----------
const STUDENTS = [
  { name: ['Layla', 'ليلى'], skin: '#e3ad80', shade: '#cf9566', top: '#f26a1b' },
  { name: ['Omar', 'عمر'], skin: '#c78a5c', shade: '#ad7347', top: '#1787d1' },
  { name: ['Lina', 'لينا'], skin: '#f1c7a0', shade: '#dcab82', top: '#8a1258' }
];
const TEACHER = { name: ['The teacher', 'المعلم'], skin: '#d9a273', shade: '#bf8757', top: '#0b8f73' };   // drawn as student(3)
const MOUTH = {
  happy: '<path d="M-15 24q15 18 30 0z" fill="#2b0a1d"/><path d="M-8 31q8 5 16 0-8-5-16 0z" fill="#ea5f9c"/>',
  wow: '<ellipse cy="30" rx="9" ry="11" fill="#2b0a1d"/><ellipse cy="36" rx="5" ry="4" fill="#ea5f9c"/>',
  think: '<path d="M-9 29q9-5 19-1" stroke="#2b0a1d" stroke-width="4" fill="none" stroke-linecap="round"/>',
  oops: '<path d="M-12 32q6-9 12-3t12-3" stroke="#2b0a1d" stroke-width="4" fill="none" stroke-linecap="round"/>'
};
const BROW = { happy: 'M-27-13q9-7 18-1M9-14q9-6 18 1', wow: 'M-28-21q10-8 19-2M9-23q9-6 19 2', think: 'M-27-12h18M9-19q9-6 18 1', oops: 'M-27-11q9-8 18-7M9-18q9-1 18 7' };
// Drawn around the centre of the head. arm: 'rest', 'reach' (towards the glassware) or 'wave'. gear: [goggles, gloves].
function student(i, face = 'happy', [eyes, hands] = [true, true], arm = 'rest') {
  const s = STUDENTS[i] || TEACHER, hand = hands ? '#8a4bbd' : s.skin, sleeve = (d, x, y) => `<path d="${d}" stroke="#d5dee6" stroke-width="35" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#f7fafc" stroke-width="29" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="16" fill="${hand}"/>`;
  const back = [
    '<path d="M-60-4c0-84 120-84 120 0 0 34 8 60 24 84H-84c16-24 24-50 24-84z" fill="#0f5f98"/>',
    '',
    '<path d="M36-46c60-10 62 60 34 92 0-34-8-54-30-66z" fill="#5b2a17"/><path d="M-56 6c-8-84 120-84 112 0l-6 34H-50z" fill="#5b2a17"/>', ''
  ][i];
  const hair = [
    '<path fill-rule="evenodd" d="M-58 2c0-80 116-80 116 0 0 40-20 66-58 66S-58 42-58 2zM-39 6c0 30 16 46 39 46S39 36 39 6-19-46 0-38-39-24-39 6z" fill="#1787d1"/><path d="M-46 40q46 46 92 0l22 42q-68 36-136 0z" fill="#1787d1"/><path d="M-30 58q34 22 74 0" stroke="#0f5f98" stroke-width="4" fill="none"/>',
    '<path d="M-46-2c-10-30 2-54 24-54 8-12 30-12 38-2 24-2 38 26 30 56-4-14-10-22-18-26-16 8-44 8-58 0-8 6-13 14-16 26z" fill="#2b1a14"/>',
    '<path d="M-46 4c-6-70 98-70 92 0-6-18-16-28-30-32-12 14-36 20-52 16-6 4-8 10-10 16z" fill="#6f351d"/><circle cx="47" cy="-36" r="8" fill="#ffd21f"/>',
    '<path d="M-47 0c-8-34 6-56 30-56 14-8 36-6 46 6 16 6 22 26 18 50-6-8-9-14-12-22-20 6-48 4-62-4-8 6-14 14-20 26z" fill="#8b8f98"/><path d="M-45 6q4 22 14 14 14-8 31-4 17-4 31 4 10 8 14-14 2 52-45 52T-45 6z" fill="#8b8f98"/><path d="M-20 22q20-8 40 0-2 18-20 18T-20 22z" fill="#d9a273"/>'
  ][i];
  const goggles = `<path d="M-46 4h92" stroke="#2b0a1d" stroke-width="9"/><rect x="-38" y="-13" width="35" height="32" rx="14" fill="#dff3ff" stroke="#2b0a1d" stroke-width="6"/><rect x="3" y="-13" width="35" height="32" rx="14" fill="#dff3ff" stroke="#2b0a1d" stroke-width="6"/>`;
  const specs = `<path d="M-46 2h8M38 2h8M-3 2h6" stroke="#2b0a1d" stroke-width="4"/><circle cx="-20" cy="4" r="17" fill="#ffffff66" stroke="#2b0a1d" stroke-width="4"/><circle cx="20" cy="4" r="17" fill="#ffffff66" stroke="#2b0a1d" stroke-width="4"/>`;
  const eye = face === 'wow' ? 7 : 5.5;
  return `${back}<path d="M-88 240c-4-116 8-158 58-168h60c50 10 62 52 58 168z" fill="#f7fafc"/><path d="M30 72c50 10 62 52 58 168H46c8-70 4-130-16-168z" fill="#d5dee6"/><path d="M-26 70L0 128 26 70z" fill="${s.top}"/><path d="M-28 70L0 130l-20 14-22-66zM28 70L0 130l20 14 22-66z" fill="#fff" stroke="#d5dee6" stroke-width="3"/><path d="M0 134v106" stroke="#d5dee6" stroke-width="4"/><path d="M30 162h28v26H30z" fill="#fff" stroke="#c3ced8" stroke-width="3"/><path d="M38 150v20" stroke="#f26a1b" stroke-width="6" stroke-linecap="round"/>
  <path d="M-15 40h30v32q-15 14-30 0z" fill="${s.shade}"/>${i === 0 ? '' : `<circle cx="-46" cy="8" r="9" fill="${s.shade}"/><circle cx="46" cy="8" r="9" fill="${s.shade}"/>`}<ellipse cy="6" rx="45" ry="49" fill="${s.skin}"/>${hair}
  ${i === 3 ? specs : eyes ? goggles : ''}<circle cx="-19" cy="4" r="${eye}" fill="#2b0a1d"/><circle cx="19" cy="4" r="${eye}" fill="#2b0a1d"/><circle cx="-17" cy="2" r="2" fill="#fff"/><circle cx="21" cy="2" r="2" fill="#fff"/><path d="${BROW[face]}" stroke="#2b0a1d" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-29" cy="24" r="6" fill="#ea5f9c" opacity=".35"/><circle cx="29" cy="24" r="6" fill="#ea5f9c" opacity=".35"/>${MOUTH[face]}
  ${sleeve('M-72 112Q-98 160-76 196L-44 202', -26, 202)}${arm === 'reach' ? sleeve('M72 112Q120 118 168 58', 182, 42) : arm === 'wave' ? sleeve('M72 112Q122 112 118 40', 117, 16) : sleeve('M72 112Q98 160 76 196L52 202', 36, 202)}`;
}
const bust = (face, i = S.who || 0) => `<svg class="bust" viewBox="-76 -72 152 152" aria-hidden="true"><circle r="76" cy="4" fill="#ffd21f"/><clipPath id="bc${i}"><circle r="76" cy="4"/></clipPath><g clip-path="url(#bc${i})">${student(i, face)}</g></svg>`;
const buddy = (face, text) => `<div class="buddy">${bust(face)}<p class="bubble">${text}</p></div>`;

// Drag a button's picture onto a zone. Clicking or pressing Enter always works too.
function dragTo(el, zone, drop, touch) {
  el.addEventListener('pointerdown', e => {
    if (e.button || el.disabled || (!touch && e.pointerType === 'touch')) return;
    const x0 = e.clientX, y0 = e.clientY; let g = null;
    const inside = e => { const r = zone.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
    const move = e => {
      if (!g) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 8) return; g = $('svg', el).cloneNode(true); g.setAttribute('class', 'ghost'); document.body.append(g); }
      g.style.transform = `translate(${e.clientX - 42}px,${e.clientY - 56}px)`; zone.classList.toggle('over', inside(e));
    };
    const up = e => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); zone.classList.remove('over');
      if (!g) return; g.remove(); el.dataset.drag = 1; setTimeout(() => delete el.dataset.drag, 60);
      if (e.type === 'pointerup' && inside(e) && el.isConnected) drop();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}

// ---------- things on the bench (each fits a 60 × 70 box) ----------
const K = '#2b0a1d', jar = (c, label = '') => `<path d="M22 4h16v10H22z" fill="#8a1258"/><path d="M20 14h20q10 6 10 18v28a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V32q0-12 10-18z" fill="#fff" stroke="${K}" stroke-width="2.5"/><path d="M12 34h36v25a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z" fill="${c}"/>${label && `<path d="M15 40h30v16H15z" fill="#fff"/><text x="30" y="53" text-anchor="middle" font-size="13" font-weight="700" fill="${K}">${label}</text>`}`;
const tub = (c, label) => `<path d="M10 22h40v40a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="${c}" stroke="${K}" stroke-width="2.5"/><path d="M7 14h46v10H7z" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="30" cy="44" r="13" fill="#fff"/><text x="30" y="49" text-anchor="middle" font-size="13" font-weight="700" fill="${K}">${label}</text>`;
const PROPS = {
  goggles: [['Goggles', 'نظارات واقية'], `<path d="M2 34h56" stroke="${K}" stroke-width="8"/><rect x="5" y="22" width="24" height="24" rx="10" fill="#dff3ff" stroke="${K}" stroke-width="5"/><rect x="31" y="22" width="24" height="24" rx="10" fill="#dff3ff" stroke="${K}" stroke-width="5"/>`],
  gloves: [['Gloves', 'قفازات'], `<path d="M14 64V40L6 28q4-7 10 0l3 5V12q4-6 8 0v16-20q4-6 8 0v20-16q4-5 8 0v18-10q4-5 7 0v26q0 8-6 14v4z" fill="#8a4bbd" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 58h34v8H12z" fill="#6a2c91"/>`],
  soda: [['Baking soda', 'صودا الخبز'], tub('#1787d1', 'Na'), '#fff'],
  soap: [['Dish soap', 'سائل الجلي'], `<path d="M26 2h8v12h-8z" fill="#fff" stroke="${K}" stroke-width="2.5"/><path d="M18 14h24q8 10 8 26v20a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V40q0-16 8-26z" fill="#45b5a4" stroke="${K}" stroke-width="2.5"/><circle cx="26" cy="44" r="8" fill="#fff" opacity=".8"/><circle cx="38" cy="36" r="5" fill="#fff" opacity=".8"/>`, '#45b5a4'],
  dye: [['Red colouring', 'ملوّن أحمر'], `<path d="M22 2h16v18H22z" fill="${K}"/><path d="M25 20h10v26l-5 14-5-14z" fill="#e0245e" stroke="${K}" stroke-width="2.5"/>`, '#e0245e'],
  vinegar: [['Vinegar', 'خل'], jar('#f3e2a8'), '#f3e2a8'],
  cabbage: [['Red cabbage juice', 'عصير الملفوف الأحمر'], jar('#8d5bd0'), '#8d5bd0'],
  lemon: [['Lemon juice', 'عصير الليمون'], `<ellipse cx="30" cy="38" rx="25" ry="21" fill="#ffd21f" stroke="${K}" stroke-width="2.5"/><circle cx="30" cy="38" r="15" fill="#fff6c2"/><path d="M30 23v30M17 31l26 14M17 45l26-14" stroke="#ffd21f" stroke-width="3"/>`, '#fff0a0'],
  washing: [['Washing soda', 'صودا الغسيل'], tub('#f26a1b', 'pH'), '#fff'],
  mix: [['Salt and sand', 'ملح ورمل'], `<path d="M8 44q22-34 44 0z" fill="#d9a441"/><g fill="#fff"><circle cx="24" cy="36" r="2.5"/><circle cx="34" cy="32" r="2.5"/><circle cx="40" cy="40" r="2.5"/><circle cx="18" cy="41" r="2"/><circle cx="30" cy="40" r="2"/></g><path d="M3 44h54q-4 20-27 20T3 44z" fill="#fff" stroke="${K}" stroke-width="2.5"/>`, '#d9a441'],
  water: [['Water', 'ماء'], jar('#8ed0f7'), '#8ed0f7'],
  rod: [['Glass rod', 'قضيب زجاجي'], `<path d="M44 6L16 62" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M44 6L16 62" stroke="#dff3ff" stroke-width="5" stroke-linecap="round"/>`],
  filter: [['Filter funnel', 'قمع ترشيح'], `<path d="M4 12h52L35 42v22H25V42z" fill="#dff3ff" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 14h40L30 42z" fill="#fff" stroke="#c3ced8" stroke-width="2"/>`],
  burner: [['Burner', 'موقد'], `<path d="M30 4c4 12 11 14 11 23a11 11 0 0 1-22 0c0-9 7-11 11-23z" fill="#2c7be0"/><path d="M30 18c2 6 5 7 5 11a5 5 0 0 1-10 0c0-4 3-5 5-11z" fill="#dff3ff"/><path d="M25 38h10v20H25zM12 58h36v8H12z" fill="#5e6870"/>`],
  silver: [['Silver nitrate', 'نترات الفضة'], jar('#e4e9ee', 'Ag'), '#e4e9ee'],
  copper: [['Copper wire tree', 'شجرة من سلك النحاس'], `<path d="M30 66V8M30 24L16 14M30 24l14-10M30 40L12 28M30 40l18-12M30 56L14 46M30 56l16-10" stroke="#c8692f" stroke-width="5" stroke-linecap="round" fill="none"/>`]
};
const prop = id => `<svg viewBox="0 0 60 70" aria-hidden="true">${PROPS[id][1]}</svg>`;

// ---------- glassware in the scene (base of the glass sits at y = 395, centre x = 450) ----------
const glass = (liq, h, extra = '') => `<path d="M372 ${395 - h}h156v${h - 14}a14 14 0 0 1-14 14H386a14 14 0 0 1-14-14z" fill="${liq}"/>${extra}<path d="M362 214q10 0 10 14v153a14 14 0 0 0 14 14h128a14 14 0 0 0 14-14V228q0-14 10-14" fill="#ffffff33" stroke="${K}" stroke-width="4.5"/><path d="M386 236v120" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/>`;
const steam = [0, 1, 2].map(i => `<path class="bub" style="animation-delay:-${i * .5}s" d="M${420 + i * 30} 290q-10-14 0-26t0-26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('');
const dots = (n, x, y, w, h, r, c, cls = '') => Array.from({ length: n }, (_, i) => `<circle class="${cls}" style="animation-delay:${(i * .04).toFixed(2)}s" cx="${x + i * 53 % w}" cy="${y + i * 37 % h}" r="${r + i % 3}" fill="${c}"/>`).join('');
const VESSEL = {
  volcano(k) {
    const f = 'M426 190h48v70l54 116q8 19-12 19H384q-20 0-12-19l54-116z';
    let o = '';
    if (k >= 4) o += `<path d="M412 290h76l40 86q8 19-12 19H384q-20 0-12-19z" fill="#f0567f"/><g class="grow"><path d="M426 196c-10-60 58-60 48 0l16 60c26 40 60 90 72 139H338c12-49 46-99 72-139z" fill="#f7a8c4"/>${[[450, 150, 34], [420, 180, 24], [482, 182, 26], [404, 236, 24], [498, 240, 26], [384, 300, 28], [520, 304, 28], [360, 366, 30], [542, 368, 30], [450, 210, 26], [440, 270, 24], [470, 320, 28], [410, 350, 28], [494, 376, 24]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? '#fbd0e0' : '#f28cb2'}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .25}" fill="#fff"/>`).join('')}</g>`;
    else {
      if (k >= 1) o += `<path class="${k === 1 ? 'fall' : ''}" d="M376 390q40-44 74-40t74 40q-4 5-10 5H386q-7 0-10-5z" fill="${k >= 3 ? '#fbb6c9' : '#fff'}" stroke="#c3ced8" stroke-width="2"/>`;
      if (k >= 2) o += `<path class="${k === 2 ? 'fall' : ''}" d="M400 362q50-26 100 0-50 18-100 0z" fill="${k >= 3 ? '#e0245e' : '#45b5a4'}"/>`;
    }
    return `${k >= 4 ? '' : `<path d="${f}" fill="#ffffff55"/>`}${o}<path d="${f}" fill="none" stroke="${K}" stroke-width="4.5" stroke-linejoin="round" ${k >= 4 ? 'opacity=".35"' : ''}/>${k >= 4 ? '' : `<path d="M418 190h64" stroke="${K}" stroke-width="9" stroke-linecap="round"/>`}`;
  },
  rainbow(k) {
    const c = [k >= 2 ? '#e8294f' : 0, k >= 3 ? '#2f7fe0' : 0, k >= 4 ? '#12a06f' : 0, 0];
    return c.map((x, i) => { const X = 330 + i * 64; return `${k ? `<path class="liq" d="M${X} 305h52v78a10 10 0 0 1-10 10h-32a10 10 0 0 1-10-10z" fill="${x || '#8d5bd0'}"/>` : ''}<path d="M${X - 3} 270h58M${X} 270v113a10 10 0 0 0 10 10h32a10 10 0 0 0 10-10V270" fill="#ffffff33" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/><path d="M${X + 10} 284v70" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/>${x ? dots(5, X + 10, 330, 34, 46, 2, '#ffffffaa') : ''}`; }).join('');
  },
  separate(k) {
    const pile = `<path class="${k === 1 ? 'fall' : ''}" d="M374 388q76-64 152 0-4 7-12 7H386q-8 0-12-7z" fill="#d9a441"/>`;
    if (k >= 5) return `<path d="M366 338h168q-10 34-84 34t-84-34z" fill="#fff" stroke="${K}" stroke-width="4.5"/>${dots(26, 388, 326, 126, 16, 3, '#fff', 'fall')}<path d="M378 338q72-30 144 0z" fill="#fff" stroke="#c3ced8" stroke-width="2"/>${steam}<path d="M390 372v23M510 372v23" stroke="#5e6870" stroke-width="7"/><path class="flame" d="M450 366c5 8 11 11 11 17a11 11 0 0 1-22 0c0-6 6-9 11-17z" fill="#2c7be0"/>`;
    if (k >= 4) return `${glass('#cfe9f8', 74)}<path d="M372 176h156l-62 84v44h-32v-44z" fill="#ffffff99" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M386 180h128l-64 84z" fill="#fff" stroke="#c3ced8" stroke-width="3"/><path d="M404 204q46-22 92 0l-46 58z" fill="#d9a441"/>${dots(3, 446, 312, 8, 40, 3, '#8ed0f7', 'fall')}`;
    return glass(k >= 2 ? (k >= 3 ? '#bfe0f2' : '#cfe9f8') : 'none', k >= 2 ? 120 : 14, k ? pile + (k < 3 ? dots(10, 392, 360, 116, 24, 2, '#fff') : dots(8, 390, 300, 120, 60, 1, '#d9a441')) : '');
  },
  silver(k) {
    const tree = `<path d="M450 392V206M450 250l-34-24M450 250l34-24M450 300l-46-30M450 300l46-30M450 350l-42-26M450 350l42-26" stroke="#c8692f" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    const ice = [[416, 296], [404, 270], [428, 286], [496, 270], [476, 284], [408, 324], [430, 338], [492, 324], [468, 338], [450, 310], [450, 340], [450, 372], [438, 360], [464, 362]].map(([x, y], i) => `<g class="fall" style="animation-delay:${i * .07}s"><path d="M${x - 11} ${y}h22M${x} ${y - 11}v22M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="#8b97a3" stroke-width="6" stroke-linecap="round"/><path d="M${x - 9} ${y}h18M${x} ${y - 9}v18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`).join('');
    return glass(k >= 4 ? '#8fd0f0' : k ? '#d3ecf9' : 'none', k ? 136 : 14, (k === 2 ? dots(16, 392, 366, 116, 22, 2, '#fff', 'fall') : '') + (k >= 4 ? tree + ice : ''));
  }
};

// ---------- the experiments ----------
const GEAR = [
  { item: 'goggles', text: ['Put on the goggles', 'ارتدِ النظارات الواقية'], say: ['Goggles on. Now nothing can splash into my eyes.', 'ارتديت النظارات. لن يصل أي رذاذ إلى عيني.'] },
  { item: 'gloves', text: ['Put on the gloves', 'ارتدِ القفازات'], say: ['Gloves on. We are ready to work safely.', 'ارتديت القفازات. نحن جاهزون للعمل بأمان.'] }
];
const EXPERIMENTS = [
  { id: 'volcano', name: ['Foam volcano', 'بركان الرغوة'], goal: ['Find out what happens when an acid meets baking soda.', 'اكتشف ما يحدث عندما يلتقي حمض بصودا الخبز.'],
    predict: [['What will happen when the vinegar goes in?', 'ماذا سيحدث عند إضافة الخل؟'], ['Foam will rise out of the flask', 'سترتفع رغوة خارج الدورق'], ['It will turn into a hard solid', 'سيتحول إلى مادة صلبة'], ['Nothing at all', 'لن يحدث شيء']],
    items: ['vinegar', 'soap', 'soda', 'dye'], steps: [
      { item: 'soda', text: ['Add two spoons of baking soda', 'أضف ملعقتين من صودا الخبز'], say: ['A white powder. It is sodium hydrogencarbonate.', 'مسحوق أبيض، وهو كربونات الصوديوم الهيدروجينية.'] },
      { item: 'soap', text: ['Squeeze in some dish soap', 'أضف قليلًا من سائل الجلي'], say: ['The soap will trap gas in bubbles, so we can see it.', 'سيحبس الصابون الغاز في فقاعات كي نراه.'] },
      { item: 'dye', text: ['Add a few drops of red colouring', 'أضف بضع قطرات من الملوّن الأحمر'], say: ['Now it looks like lava. The colour does not react.', 'يبدو الآن كالحمم. الملوّن لا يتفاعل.'] },
      { item: 'vinegar', text: ['Pour in the vinegar and watch', 'اسكب الخل وراقب'], say: ['It erupted! The gas is pushing the foam out.', 'لقد ثار البركان! الغاز يدفع الرغوة إلى الخارج.'], face: 'wow' }],
    eq: ['CH₃COOH + NaHCO₃ →', 'CH₃COONa + H₂O + CO₂'], why: ['The acid in vinegar reacts with baking soda and makes carbon dioxide gas. The soap traps the gas, so foam climbs out of the flask.', 'يتفاعل الحمض الموجود في الخل مع صودا الخبز فينتج غاز ثاني أكسيد الكربون. ويحبس الصابون الغاز، فتصعد الرغوة خارج الدورق.'],
    quiz: [['Which gas filled the bubbles?', 'أي غاز ملأ الفقاعات؟'], ['Carbon dioxide', 'ثاني أكسيد الكربون'], ['Oxygen', 'الأكسجين'], ['Hydrogen', 'الهيدروجين']] },
  { id: 'rainbow', name: ['Colour-changing juice', 'العصير المتلوّن'], goal: ['Use red cabbage juice to tell acids from bases.', 'استخدم عصير الملفوف الأحمر للتمييز بين الأحماض والقواعد.'],
    predict: [['What colour will lemon juice turn the purple juice?', 'إلى أي لون سيحوّل عصير الليمون العصير البنفسجي؟'], ['Red', 'أحمر'], ['Blue', 'أزرق'], ['It will stay purple', 'سيبقى بنفسجيًا']],
    items: ['washing', 'lemon', 'cabbage', 'soda'], steps: [
      { item: 'cabbage', text: ['Pour cabbage juice into all four glasses', 'اسكب عصير الملفوف في الأكواب الأربعة'], say: ['Four purple glasses. The last one stays as it is, so we can compare.', 'أربعة أكواب بنفسجية. سيبقى الأخير كما هو كي نقارن به.'] },
      { item: 'lemon', text: ['Add lemon juice to the first glass', 'أضف عصير الليمون إلى الكوب الأول'], say: ['It turned red! Lemon juice is an acid.', 'أصبح أحمر! عصير الليمون حمض.'], face: 'wow' },
      { item: 'soda', text: ['Add baking soda to the second glass', 'أضف صودا الخبز إلى الكوب الثاني'], say: ['Blue this time. Baking soda is a weak base.', 'أزرق هذه المرة. صودا الخبز قاعدة ضعيفة.'], face: 'wow' },
      { item: 'washing', text: ['Add washing soda to the third glass', 'أضف صودا الغسيل إلى الكوب الثالث'], say: ['Green! Washing soda is a stronger base than baking soda.', 'أخضر! صودا الغسيل قاعدة أقوى من صودا الخبز.'], face: 'wow' }],
    eq: ['pH', '2 · 8 · 11 · 7'], why: ['Red cabbage holds a natural indicator. Its molecules change shape when the pH changes, and each shape shows a different colour.', 'يحتوي الملفوف الأحمر على كاشف طبيعي. يتغير شكل جزيئاته عندما يتغير الرقم الهيدروجيني، ولكل شكل لون مختلف.'],
    quiz: [['A mystery liquid turns the juice red. What is it?', 'سائل مجهول حوّل العصير إلى أحمر. ما هو؟'], ['An acid', 'حمض'], ['A base', 'قاعدة'], ['Pure water', 'ماء نقي']] },
  { id: 'separate', name: ['Separate salt and sand', 'فصل الملح عن الرمل'], goal: ['Get both solids back from one mixture.', 'استرجع المادتين الصلبتين من خليط واحد.'],
    predict: [['After filtering, where will the salt be?', 'أين سيكون الملح بعد الترشيح؟'], ['In the water that went through', 'في الماء الذي مرّ عبر الورقة'], ['On the filter paper', 'على ورقة الترشيح'], ['It will be gone', 'سيختفي']],
    items: ['burner', 'mix', 'filter', 'rod', 'water'], steps: [
      { item: 'mix', text: ['Tip the salt and sand into the beaker', 'أفرغ خليط الملح والرمل في الكأس'], say: ['I can see both kinds of grain, but picking them apart would take all day.', 'أرى نوعَي الحبيبات، لكن فصلها باليد يستغرق اليوم كله.'], face: 'think' },
      { item: 'water', text: ['Pour in the water', 'اسكب الماء'], say: ['Salt dissolves in water. Sand does not.', 'الملح يذوب في الماء، أما الرمل فلا يذوب.'] },
      { item: 'rod', stir: 1, text: ['Stir until the salt dissolves', 'حرّك حتى يذوب الملح'], say: ['The white grains are gone. The salt is dissolved, not lost.', 'اختفت الحبيبات البيضاء. لقد ذاب الملح ولم يضع.'] },
      { item: 'filter', text: ['Pour the mixture through the filter', 'مرّر الخليط عبر قمع الترشيح'], say: ['The paper holds back the sand. Salty water runs through.', 'تحجز الورقة الرمل، ويمر الماء المالح.'], face: 'wow' },
      { item: 'burner', text: ['Heat the salty water', 'سخّن الماء المالح'], say: ['The water boiled away and left white salt crystals!', 'تبخر الماء وترك بلورات ملح بيضاء!'], face: 'wow' }],
    eq: ['NaCl(s) →', 'Na⁺(aq) + Cl⁻(aq)'], why: ['The two solids differ in one property: only salt dissolves in water. Filtering removes the sand, and evaporating the water brings the salt back.', 'تختلف المادتان في خاصية واحدة: الملح وحده يذوب في الماء. يزيل الترشيح الرمل، ثم يعيد تبخير الماء الملح.'],
    quiz: [['What kind of change was this?', 'ما نوع هذا التغير؟'], ['Physical: no new substance formed', 'فيزيائي: لم تتكوّن مادة جديدة'], ['Chemical: salt became sand', 'كيميائي: تحوّل الملح إلى رمل'], ['Chemical: water became salt', 'كيميائي: تحوّل الماء إلى ملح']] },
  { id: 'silver', name: ['Silver tree', 'شجرة الفضة'], goal: ['Grow silver crystals on copper.', 'نمِّ بلورات من الفضة على النحاس.'],
    predict: [['What will happen to the copper tree?', 'ماذا سيحدث لشجرة النحاس؟'], ['Silver crystals will grow on it', 'ستنمو عليها بلورات فضة'], ['It will melt', 'ستنصهر'], ['It will catch fire', 'ستشتعل']],
    items: ['copper', 'rod', 'silver', 'water'], steps: [
      { item: 'water', text: ['Pour in the water', 'اسكب الماء'], say: ['We use distilled water. Tap water contains chloride, which would turn it cloudy.', 'نستخدم ماءً مقطرًا. ففي ماء الصنبور كلوريد يجعل المحلول عكرًا.'] },
      { item: 'silver', text: ['Add the silver nitrate crystals', 'أضف بلورات نترات الفضة'], say: ['Careful: silver nitrate stains skin black. Good thing we wear gloves.', 'انتبه: نترات الفضة تترك بقعًا سوداء على الجلد. من الجيد أننا نرتدي القفازات.'], face: 'think' },
      { item: 'rod', stir: 1, text: ['Stir until the solution is clear', 'حرّك حتى يصفو المحلول'], say: ['All dissolved. The silver is now in the water as ions.', 'ذاب كل شيء. الفضة الآن في الماء على شكل أيونات.'] },
      { item: 'copper', text: ['Lower the copper tree into the solution', 'أنزل شجرة النحاس في المحلول'], say: ['Look, silver needles are growing and the water is turning blue!', 'انظر، تنمو إبر من الفضة ويتحول الماء إلى أزرق!'], face: 'wow' }],
    eq: ['Cu + 2AgNO₃ →', 'Cu(NO₃)₂ + 2Ag'], why: ['Copper is more reactive than silver. Copper atoms give electrons to silver ions, so silver metal comes out of the solution and copper goes in. A real one takes about an hour.', 'النحاس أنشط من الفضة. تمنح ذرات النحاس إلكترونات لأيونات الفضة، فتخرج الفضة من المحلول فلزًا ويدخل النحاس. تستغرق التجربة الحقيقية نحو ساعة.'],
    quiz: [['Why did the solution turn blue?', 'لماذا أصبح المحلول أزرق؟'], ['Copper ions went into it', 'لأن أيونات النحاس انتقلت إليه'], ['Silver is blue', 'لأن الفضة زرقاء'], ['The water got cold', 'لأن الماء برد']] }
];

STATION.experiment = function () {
  let timer; S.who ??= 0;
  const load = i => { G.exp = { i, n: G.geared ? 2 : 0, guess: null, stir: null, busy: null, oops: null, ans: null }; };
  if (!G.exp) load(Math.max(0, EXPERIMENTS.findIndex(x => !S.done['x-' + x.id])));
  G.exp.busy = null;
  main.innerHTML = labTop('experiment') + `<section class="band"><div class="wrap"><div class="row who" role="group" aria-label="${L('Choose your student', 'اختر الطالب')}"><b>${L('Choose your student', 'اختر الطالب')}</b><span class="row" id="who"></span></div>
  <div class="row" id="xs"></div><div class="lab2"><div><p class="bubble big-b" id="say" role="status"></p><div class="room" id="room"></div><div class="tray" id="tray"></div></div><div id="side"></div></div></div></section>`;
  const cur = () => { const g = G.exp, x = EXPERIMENTS[g.i], steps = [...GEAR, ...x.steps]; return { g, x, steps, step: steps[g.n], over: g.n >= steps.length, k: Math.max(0, g.n - 2), needGuess: g.n === 2 && g.guess == null }; };

  const room = () => {
    const { g, x, steps, over, k, needGuess } = cur(), b = g.busy, p = b && PROPS[b], place = b && !p[2], stirring = g.stir != null;
    const face = g.oops ? 'oops' : b || stirring || needGuess ? 'think' : (g.n && steps[g.n - 1].face) || 'happy';
    $('#room').classList.toggle('stirring', stirring);
    const shown = `${x.id}${k}`; $('#room').classList.toggle('still', $('#room').dataset.shown === shown); $('#room').dataset.shown = shown;   // only new things fall in
    $('#room').innerHTML = `<svg viewBox="0 0 700 460" role="img" aria-label="${T(STUDENTS[S.who].name)}: ${T(x.name)}">
    <path d="M0 0h700v460H0z" fill="#bfe3f8"/><path d="M0 250h700v110H0z" fill="#a9d6f0"/><path d="M24 24h108v128H24z" fill="#fff"/><path d="M32 32h42v54H32zM82 32h42v54H82zM32 94h42v50H32zM82 94h42v50H82z" fill="#eaf7ff"/><circle cx="104" cy="56" r="13" fill="#ffd21f"/>
    <path d="M348 14h340v116H348z" fill="#8a1258"/><path d="M356 22h324v100H356z" fill="#3d0a2b"/>${over ? `<g fill="#fff" font-size="25" font-weight="700" text-anchor="middle"><text x="518" y="64">${x.eq[0]}</text><text x="518" y="100">${x.eq[1]}</text></g>` : '<g stroke="#f7a8c4" stroke-width="4" fill="none" stroke-linecap="round"><path d="M392 50v18l-18 32h48l-18-32V50M386 50h24"/><path d="M470 74l18-26 30 0 18 26-18 26h-30z"/><path d="M570 60h34M598 52l8 8-8 8M570 88h70"/></g><circle cx="650" cy="54" r="9" fill="#ffd21f"/>'}
    <g transform="translate(190 168)">${student(S.who, face, [g.n > 0, g.n > 1], b || stirring ? 'reach' : over ? 'wave' : 'rest')}</g>
    <path d="M0 356h700v104H0z" fill="#ffd21f"/><path d="M0 356h700v10H0z" fill="#fff0a3"/><path d="M0 442h700v18H0z" fill="#e8b400"/><ellipse cx="452" cy="397" rx="118" ry="9" fill="#cf9c00"/>
    ${VESSEL[x.id](k)}
    ${b ? `<g class="act ${place ? 'lower' : 'tilt'}"><g transform="translate(362 ${place ? 130 : 142}) scale(1.35)">${p[1]}</g></g>${place ? '' : `<path class="stream" d="M446 206v120" stroke="${p[2]}" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 9"/>`}` : ''}
    ${g.stir != null ? `<g id="stick" transform="translate(${Math.sin(g.stir / 9) * 38} 0)"><path d="M478 150L446 380" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M478 150L446 380" stroke="#dff3ff" stroke-width="7" stroke-linecap="round"/></g><path d="M372 424h156" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path id="bar" d="M372 424h${Math.max(1, g.stir / 100 * 156)}" stroke="#f26a1b" stroke-width="14" stroke-linecap="round"/>` : ''}
    ${over ? dots(26, 300, 24, 380, 200, 4, '#ffd21f', 'party') + dots(18, 20, 30, 320, 160, 4, '#ea5f9c', 'party') : ''}</svg>`;
  };

  const say = () => {
    const { g, x, steps, step, over, needGuess } = cur(), prev = g.n && !(G.geared && g.n === 2 && !g.fresh) ? steps[g.n - 1] : null;
    $('#say').innerHTML = g.oops === 'guess' ? L('Wait, let us make a prediction first. Scientists always do.', 'انتظر، لنضع توقعًا أولًا. هكذا يفعل العلماء دائمًا.')
      : g.oops ? `${L('Not that one yet.', 'ليس هذا بعد.')} <b>${T(step.text)}.</b>`
      : g.stir != null ? L('Move in circles over the beaker, or press Stir.', 'حرّك المؤشر دائريًا فوق الكأس، أو اضغط «حرّك».')
      : over ? `${T(prev.say)} ${L('Answer the last question to finish.', 'أجب عن السؤال الأخير لتنهي التجربة.')}`
      : `${prev ? T(prev.say) : g.n ? '' : `${L(`Hi, I am ${STUDENTS[S.who].name[0]}. Safety first!`, `مرحبًا، أنا ${STUDENTS[S.who].name[1]}. السلامة أولًا!`)}`} <b>${needGuess ? T(x.predict[0]) : `${T(step.text)}.`}</b>`;
    if (over && S.done['x-' + x.id] && g.ans === 0) $('#say').textContent = L('Experiment complete. Great work!', 'اكتملت التجربة. عمل رائع!');
  };
  const tray = () => {
    const { g, x, step, over } = cur(), list = g.n < 2 ? ['goggles', 'gloves'] : x.items, used = id => over || [...GEAR, ...x.steps].slice(0, g.n).some(s => s.item === id);
    $('#tray').innerHTML = g.stir != null ? `<button id="stir">${L('Stir', 'حرّك')}</button>` : over ? '' : `<p>${L('Drag an item to the student, or tap it.', 'اسحب أداة إلى الطالب، أو اضغط عليها.')}</p>` + list.map(id => `<button data-item="${id}" data-f="${id}" ${used(id) || g.busy ? 'disabled' : ''}>${prop(id)}<span>${T(PROPS[id][0])}</span></button>`).join('');
    $$('[data-item]').forEach(b => { const f = () => use(b.dataset.item); b.onclick = () => { if (!b.dataset.drag) f(); }; dragTo(b, $('#room'), f, true); });
    if ($('#stir')) $('#stir').onclick = () => stir(20);
  };
  const ask = (q, pick, done) => `<fieldset><legend>${T(q[0])}</legend>${[1, 2, 3].sort((a, b) => hash(q[0][0] + q[a][0]) - hash(q[0][0] + q[b][0])).map(j => `<button class="opt ${pick === j - 1 ? (done ? (j === 1 ? 'yes' : 'no') : 'sel') : ''}" data-${done ? 'ans' : 'guess'}="${j - 1}"><span>${T(q[j])}</span></button>`).join('')}</fieldset>`;
  const side = () => {
    const { g, x, steps, over, needGuess } = cur(), fin = over && g.ans === 0;
    $('#side').innerHTML = `<h2>${T(x.name)}</h2><p style="margin-top:8px">${T(x.goal)}</p>
    ${over ? `<div class="key" style="font-size:17px;margin:0 0 18px"><p>${g.guess === 0 ? L('Your prediction was right.', 'كان توقعك صحيحًا.') : L(`You predicted: ${T(x.predict[g.guess + 1]).toLowerCase()}. The result was different, and that is how we learn.`, `توقعت: ${T(x.predict[g.guess + 1])}. جاءت النتيجة مختلفة، وهكذا نتعلم.`)}</p><p style="margin:0">${T(x.why)}</p></div>${ask(x.quiz, g.ans, true)}<p role="status" class="${fin ? 'good' : 'bad'}">${g.ans == null ? '' : fin ? L('Correct.', 'صحيح.') : L('Not that one. Try again.', 'ليست هذه. حاول مرة أخرى.')}</p><div class="row">${fin ? `<button id="nx">${L('Next experiment', 'التجربة التالية')}</button>` : ''}<button class="w" id="ag">${L('Do it again', 'أعد التجربة')}</button></div>`
      : `${needGuess ? `<div class="guess">${ask(x.predict, g.guess, false)}</div>` : ''}<ol class="steps">${steps.map((s, i) => `<li class="${i < g.n ? 'done' : ''}" ${i === g.n && !needGuess ? 'aria-current="step"' : ''}>${T(s.text)}</li>`).join('')}</ol>`}`;
    $$('[data-guess]').forEach(b => b.onclick = () => { g.guess = +b.dataset.guess; g.oops = null; draw(); });
    $$('[data-ans]').forEach(b => b.onclick = () => { g.ans = +b.dataset.ans; if (g.ans === 0) award('x-' + x.id, 30, L('Experiment complete.', 'أكملت التجربة.')); draw(); });
    if ($('#nx')) $('#nx').onclick = () => { load((g.i + 1) % EXPERIMENTS.length); draw(); $('#xs').scrollIntoView({ block: 'nearest' }); };
    if ($('#ag')) $('#ag').onclick = () => { load(g.i); draw(); };
    METHOD.experiment(x, g.n, over);
  };
  const top = () => {
    $('#who').innerHTML = STUDENTS.map((s, i) => `<button class="w face" data-who="${i}" aria-pressed="${i === S.who}">${bust('happy', i)}<span>${T(s.name)}</span></button>`).join('');
    $('#xs').innerHTML = EXPERIMENTS.map((x, i) => `<button class="w xp-tab" data-x="${i}" aria-pressed="${i === G.exp.i}">${T(x.name)}${S.done['x-' + x.id] ? ` <span class="tick" aria-label="${L('done', 'مكتملة')}">✓</span>` : ''}</button>`).join('');
    $$('[data-who]').forEach(b => b.onclick = () => { S.who = +b.dataset.who; save(); draw(); drawFoot(); $(`[data-who="${S.who}"]`).focus(); });
    $$('[data-x]').forEach(b => b.onclick = () => { clearTimeout(timer); load(+b.dataset.x); draw(); $(`[data-x="${G.exp.i}"]`).focus(); });
  };
  const draw = () => { top(); room(); say(); tray(); side(); };
  const finish = () => { const { g } = cur(); g.busy = null; g.stir = null; g.n++; g.fresh = true; if (g.n === 2) G.geared = true; keep(draw); };
  const use = id => {
    const { g, step, needGuess, over } = cur(); if (over || g.busy || g.stir != null) return;
    if (needGuess) { g.oops = 'guess'; return draw(); }
    if (id !== step.item) { g.oops = id; return keep(draw); }
    g.oops = null;
    if (g.n < 2) return finish();
    if (step.stir) { g.stir = 0; draw(); return $('#stir').focus(); }
    g.busy = id; draw(); timer = setTimeout(finish, 1300);
    if (innerWidth < 900) $('#say').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const stir = d => { const { g } = cur(); if (g.stir == null) return; g.stir = Math.min(100, g.stir + d); $('#stick').setAttribute('transform', `translate(${Math.sin(g.stir / 9) * 38} 0)`); $('#bar').setAttribute('d', `M372 424h${g.stir * 1.56}`); if (g.stir >= 100) finish(); };
  let px = null; $('#room').onpointermove = e => { if (G.exp.stir == null) { px = null; return; } if (px) stir(Math.min(4, Math.hypot(e.clientX - px[0], e.clientY - px[1]) / 14)); px = [e.clientX, e.clientY]; };
  draw(); leave = () => clearTimeout(timer);
};
ART.experiment = art('0 0 260 150', `<circle cx="130" cy="120" r="104" fill="#bfe3f8"/><g transform="translate(78 62) scale(.62)">${student(0, 'happy')}</g><g transform="translate(192 64) scale(-.62 .62)">${student(1, 'wow')}</g><path d="M0 132h260v18H0z" fill="#ffd21f"/>${flask(134, 112, .6, '#f0567f')}<circle cx="134" cy="58" r="7" fill="#f7a8c4"/><circle cx="144" cy="44" r="5" fill="#f7a8c4"/><circle cx="128" cy="38" r="6" fill="#fff"/>`);

// ---------- footer ----------
const FOOT_EL = ['He', 'Cu', 'Ne', 'Na', 'Au', 'O', 'Hg', 'W'];
const FOOT_POS = [[6, 16], [19, 44], [31, 10], [43, 24], [57, 8], [68, 30], [81, 12], [92, 42]];
function drawFoot() {
  const who = S.who || 0, a = (who + 1) % 3, b = (who + 2) % 3;
  $('#fscene').innerHTML = `<svg viewBox="0 0 1240 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="620" cy="330" r="300" fill="#ffdf57"/><circle cx="620" cy="330" r="210" fill="#ffe985"/>
  <g fill="#f3b900"><path d="M30 176h290v10H30zM920 160h290v10H920z"/><path d="M60 176v-50h34v50zM104 176v-34h40v34zM166 116h20v22l24 38h-68l24-38zM226 176v-60h16v60zM250 176v-60h16v60zM282 150a13 13 0 1 1 1 0v26h-1z"/><path d="M944 160v-62h22v62zM970 160v-52h16v52zM990 160v-66h26v66zM1034 160l24-44v-20h18v20l24 44zM1112 160v-40h40v40zM1164 160v-56h30v56z"/></g>
  <g transform="translate(464 186) scale(.8)">${student(who)}</g><g transform="translate(782 186) scale(-.8 .8)">${student(a, 'wow')}</g><g transform="translate(1050 190) scale(-.78 .78)">${student(b, 'happy', [true, true], 'wave')}</g>
  <path d="M0 318h1240v42H0z" fill="#8a1258"/><path d="M0 318h1240v9H0z" fill="#b92a7c"/>
  <g transform="translate(438 108) scale(.46)">${mascot('#1787d1')}</g>
  <g transform="translate(868 214) scale(1.6)">${TOOLS[5].icon}</g><g transform="translate(1184 290) scale(.64)">${flask(0, 0, 1, '#12a06f')}</g><g transform="translate(150 316) scale(1.25)">${flask(0, -36, 1, '#f26a1b')}</g><g transform="translate(40 0)">${tube(196, 236, '#8a1258', 40)}${tube(230, 236, '#12a06f', 58)}${tube(264, 236, '#1787d1', 48)}<path d="M186 282h110v12H186zM190 306h102v12H190z" fill="#3d0a2b"/><path d="M192 282v36M290 282v36" stroke="#3d0a2b" stroke-width="6"/></g></svg>
  ${FOOT_POS.map(([x, y], i) => `<button class="bubl" data-b="${i}" style="left:${x}%;top:${y}%;--t:${3 + i % 3}s"></button>`).join('')}`;
  const pool = Object.keys(USES), set = (btn, sym) => { btn.dataset.sym = sym; btn.textContent = sym; btn.setAttribute('aria-label', L(`Pop the ${ELEMENTS.find(e => e.sym === sym).name} bubble`, `افقع فقاعة ${ELEMENTS.find(e => e.sym === sym).name}`)); };
  $$('.bubl').forEach((btn, i) => {
    set(btn, FOOT_EL[i]);
    btn.onclick = () => {
      const e = ELEMENTS.find(e => e.sym === btn.dataset.sym); $('#fact').innerHTML = `<i aria-hidden="true" style="--c:${KINDS[e.kind][1]}">${e.sym}</i><span><b>${e.name}</b> ${rich(USES[e.sym])}</span>`; btn.classList.add('pop');
      setTimeout(() => { const shown = $$('.bubl').map(x => x.dataset.sym), free = pool.filter(s => !shown.includes(s)); set(btn, free[Math.floor(Math.random() * free.length)]); btn.classList.remove('pop'); }, 450);
    };
  });
  $('#fact').innerHTML = `<i aria-hidden="true" style="--c:#ffd21f;font-family:Rubik;font-weight:700">?</i><span>${L('Pop a bubble to meet an element.', 'افقع فقاعة لتتعرّف على عنصر.')}</span>`;
}
