// The virtual laboratory: mixing bench, titration and flame test.
const labTop = id => `<section class="title" style="--c:var(--pink);--o:var(--dark)"><a class="back" href="#lab">${L('← Virtual laboratory', '→ المختبر الافتراضي')}</a><h1>${LABS.find(l => l[0] === id)[1]}</h1><div class="tabs" style="margin-top:16px">${LABS.map(l => `<a href="#lab-${l[0]}" ${l[0] === id ? 'aria-current="page"' : ''}>${l[1]}</a>`).join('')}</div></section>`;
const findRx = (a, b) => REACTIONS.find(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
function whyNot(a, b) {
  const A = REAGENTS[a], B = REAGENTS[b], metals = ['mg', 'zn', 'cu'], acids = ['hcl', 'h2so4'];
  if (A[3] && B[3]) return L('Two dry solids just sit next to each other. Try a solution with one of them.', 'مادتان صلبتان جافتان تبقيان متجاورتين فقط. جرّب محلولًا مع إحداهما.');
  if ([a, b].includes('cu') && acids.some(x => [a, b].includes(x))) return L('Copper is less reactive than hydrogen, so it cannot push hydrogen out of a dilute acid.', 'النحاس أقل نشاطًا من الهيدروجين، فلا يستطيع أن يطرده من حمض مخفف.');
  if (metals.includes(a) || metals.includes(b)) return L('No visible change here. The metal is not reactive enough to displace the metal ion, or the reaction is far too slow to see.', 'لا تغيّر مرئيًا هنا. الفلز ليس نشطًا بما يكفي ليحل محل أيون الفلز الآخر، أو أن التفاعل أبطأ من أن يُرى.');
  if (a === 'caco3' || b === 'caco3') return L('Marble hardly dissolves in water, and nothing here is acidic enough to attack it visibly.', 'الرخام لا يكاد يذوب في الماء، ولا شيء هنا حمضي بما يكفي ليؤثر فيه بشكل مرئي.');
  if (a === b) return L('That is the same chemical twice.', 'هذه هي المادة نفسها مرتين.');
  return L('All the possible products stay dissolved, so the ions simply mix. No solid, gas or water forms.', 'كل النواتج الممكنة تبقى ذائبة، فتختلط الأيونات فقط. لا يتكوّن راسب ولا غاز ولا ماء.');
}
const beakerLiquid = m => { // colour of what is in the beaker
  if (!m.a) return null; const A = REAGENTS[m.a], B = m.b && REAGENTS[m.b], r = m.b && findRx(m.a, m.b);
  if (r?.[5].c) return r[5].c; const clear = '#d3ecf9';
  if (r) return r[5].m || r[5].p ? ([m.a, m.b].includes('cuso4') && !r[5].p ? '#a9dbf5' : clear) : clear;
  const cs = [A, B].filter(x => x && !x[3]).map(x => x[2]).filter(c => c !== '#e4f3fb');
  return cs.length === 2 ? '#8fae4e' : cs[0] || ([A, B].some(x => x && !x[3]) ? clear : null);
};
function beaker(m) {
  const r = m.b && findRx(m.a, m.b), fx = r?.[5] || {}, liq = beakerLiquid(m), wet = [m.a, m.b].filter(x => x && !REAGENTS[x][3]).length, top = 290 - wet * 62;
  const solid = [m.a, m.b].filter(x => x && REAGENTS[x][3]).map((x, j) => [0, 1, 2, 3, 4].map(k => `<rect class="${r ? '' : 'fall'}" x="${88 + k * 25 + j * 8}" y="${270 - j * 16 - (k % 2) * 5}" width="21" height="15" rx="4" fill="${fx.m || (r && fx.p && x === 'caco3' ? fx.p : REAGENTS[x][2])}" stroke="#2b0a1d" stroke-width="1.5"/>`).join('')).join('');
  let o = `<svg viewBox="0 0 300 340" role="img" aria-label="${m.a ? L('Beaker with ', 'كأس فيها ') + [m.a, m.b].filter(Boolean).map(x => REAGENTS[x][1]).join(L(' and ', ' و')) : L('Beaker, empty', 'كأس فارغة')}"><ellipse cx="150" cy="298" rx="104" ry="10" fill="#cf9c00"/>`;
  if (fx.h) o += `<g fill="none" stroke="#f26a1b" stroke-width="5" stroke-linecap="round"><path d="M110 52q-10-12 0-22t0-22M150 52q-10-12 0-22t0-22M190 52q-10-12 0-22t0-22"/></g>`;
  if (liq) o += `<path class="liq" d="M70 ${top}h160v${280 - top}a14 14 0 0 1-14 14H84a14 14 0 0 1-14-14z" fill="${liq}" fill-opacity=".85"/><ellipse cx="150" cy="${top}" rx="80" ry="8" fill="#fff" opacity=".45"/>`;
  o += solid;
  if (fx.p) { o += `<path class="fall" d="M71 ${fx.f ? 282 : 252}q40-14 80 0t79 0v${fx.f ? 0 : 28}a13 13 0 0 1-13 13H84a13 13 0 0 1-13-13z" fill="${fx.p}" stroke="#2b0a1d33"/>`; for (let i = 0; i < (fx.f ? 8 : 18); i++) o += `<circle class="fall" style="animation-delay:${i * .05}s" cx="${84 + i * 53 % 134}" cy="${top + 18 + i * 37 % 72}" r="${2 + i % 3}" fill="${fx.p}" stroke="#2b0a1d44" stroke-width=".7"/>`; }
  if (fx.g) for (let i = 0; i < fx.g * 11; i++) o += `<circle class="bub" style="animation-delay:-${(i * .37 % 1.5).toFixed(2)}s" cx="${86 + i * 47 % 130}" cy="${280 - i * 29 % 40}" r="${3 + i % 4}" fill="#fff" fill-opacity=".8" stroke="#1787d1" stroke-width="1"/>`;
  return o + `<path d="M60 84q10 0 10 14v182a14 14 0 0 0 14 14h132a14 14 0 0 0 14-14V98q0-14 10-14z" fill="#ffffff33" stroke="#2b0a1d" stroke-width="4"/><path d="M84 110v150" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/><g stroke="#2b0a1d" stroke-width="3"><path d="M230 166h-18M230 197h-12M230 228h-18M230 259h-12"/></g></svg>`;
}
const bottleArt = k => { const [, , c, s] = REAGENTS[k]; return `<path d="M13 2h14v8H13z" fill="#8a1258"/><path d="M14 10h12v5q8 3 8 10v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V25q0-7 8-10z" fill="#fff" stroke="#2b0a1d" stroke-width="2"/>${s ? `<g fill="${c}" stroke="#2b0a1d" stroke-width="1"><rect x="9" y="35" width="9" height="8" rx="2"/><rect x="20" y="35" width="10" height="8" rx="2"/><rect x="14" y="28" width="10" height="8" rx="2"/></g>` : `<path d="M7 26h26v16a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="${c}"/>`}`; };
const bottle = k => `<button data-r="${k}"><svg viewBox="0 0 40 48" aria-hidden="true">${bottleArt(k)}</svg><b>${chem(REAGENTS[k][0])}</b>${REAGENTS[k][1]}</button>`;
// The student's first reaction to whatever is in the beaker: [face, words]
function reaction(m, r) {
  if (!m.a) return ['happy', L('Pick a bottle, or drag one over the beaker.', 'اختر قارورة، أو اسحبها فوق الكأس.')];
  if (!m.b) return ['think', L('What should we add to it? Guess before you pour!', 'ماذا نضيف إليها؟ توقّع قبل أن تسكب!')];
  if (!r) return ['think', L('Nothing changed. That is a result too, so write it down.', 'لم يتغير شيء. هذه نتيجة أيضًا، فدوّنها.')];
  const f = r[5];
  return ['wow', f.g > 1 ? L('Wow, look at it fizz!', 'رائع، انظر إلى هذا الفوران!') : f.p ? L('It went cloudy. A solid is forming!', 'أصبح عكرًا. تتكوّن مادة صلبة!') : f.g ? L('Bubbles! A gas is escaping.', 'فقاعات! غاز يتصاعد.') : f.m ? L('The metal is getting a new coat!', 'الفلز يكتسي طبقة جديدة!') : f.c ? L('The colour changed!', 'تغيّر اللون!') : L('The beaker feels warm!', 'الكأس دافئة!')];
}

const STATION = {
  mix() {
    G.mix ??= { a: 'cuso4', b: null };
    main.innerHTML = labTop('mix') + `<section class="band"><div class="wrap"><div class="bench"><div class="shelf">${Object.keys(REAGENTS).map(bottle).join('')}</div><div class="stage" id="bk"></div><div class="result" id="rs" role="status"></div></div><h2 style="margin-top:44px">${L('Lab notebook', 'دفتر المختبر')}</h2><p id="nt" style="margin-top:8px"></p><ul class="note" id="nb"></ul></div></section>`;
    const draw = poured => {
      const m = G.mix, r = m.b && findRx(m.a, m.b), re = reaction(m, r);
      $('#bk').innerHTML = beaker(m).replace('</svg>', typeof poured === 'string' ? `<g class="once"><g class="act tilt"><g transform="translate(78 4) scale(1.5)">${bottleArt(poured)}</g></g>${REAGENTS[poured][3] ? '' : `<path class="stream" d="M158 66v110" stroke="${REAGENTS[poured][2] === '#e4f3fb' ? '#9fd3f2' : REAGENTS[poured][2]}" stroke-width="7" stroke-dasharray="10 7" stroke-linecap="round"/>`}</g></svg>` : '</svg>');
      const fresh = r && award('r-' + [r[0], r[1]].join('_'), 10, L('New reaction in your notebook.', 'تفاعل جديد في دفترك.'));
      $('#rs').innerHTML = !m.a ? `<h3>${L('The beaker is empty', 'الكأس فارغة')}</h3><p style="margin-top:8px">${L('Choose a bottle from the shelf.', 'اختر قارورة من الرف.')}</p>` : !m.b ? `<h3>${L(`${REAGENTS[m.a][1]} is in the beaker`, `في الكأس: ${REAGENTS[m.a][1]}`)}</h3><p style="margin-top:8px">${L('Choose a second chemical to add to it.', 'اختر مادة ثانية لتضيفها إليها.')}</p>` : r ? `<h3>${r[2]}</h3><p class="f">${chem(r[3])}</p><p>${r[4]}</p>${fresh ? `<p class="good">${L('New discovery, saved in your notebook.', 'اكتشاف جديد، حُفظ في دفترك.')}</p>` : ''}` : `<h3>${L('No visible reaction', 'لا تفاعل مرئيًا')}</h3><p style="margin-top:8px">${whyNot(m.a, m.b)}</p>`;
      $('#rs').insertAdjacentHTML('afterbegin', buddy(...re));
      if (m.a) { $('#rs').insertAdjacentHTML('beforeend', `<button class="w" id="cl">${L('Empty the beaker', 'أفرغ الكأس')}</button>`); $('#cl').onclick = () => { G.mix = { a: null, b: null }; draw(); }; }
      $$('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === m.a || b.dataset.r === m.b));
      const f = REACTIONS.filter(r => S.done['r-' + r[0] + '_' + r[1]]);
      $('#nt').textContent = f.length === REACTIONS.length ? L('You found every reaction on this shelf.', 'اكتشفت كل التفاعلات على هذا الرف.') : L(`${f.length} of ${REACTIONS.length} reactions found.`, `اكتشفت ${f.length} من ${REACTIONS.length} تفاعلًا.`) + (f.length ? '' : L(' Your discoveries will be written here.', ' ستُكتب اكتشافاتك هنا.'));
      $('#nb').innerHTML = f.map(r => `<li><small>${r[2]}</small>${chem(r[3])}</li>`).join('');
    };
    const add = k => { const m = G.mix; if (!m.a || m.b) G.mix = { a: k, b: null }; else if (m.a === k) return; else m.b = k; draw(k); if (innerWidth < 1000 && G.mix.b) $('#bk').scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    $$('[data-r]').forEach(b => { b.onclick = () => { if (!b.dataset.drag) add(b.dataset.r); }; dragTo(b, $('#bk'), () => add(b.dataset.r)); });
    draw();
  },

  titration() {
    const Va = 25, Cb = 0.1, fresh = () => ({ c: Math.round(600 + Math.random() * 1000) / 10000, v: 0, pts: [0], ans: '', msg: '', ok: false });
    // feedback is stored as a code so it can be shown in either language
    const SAY = {
      type: () => L('Type a number such as 0.085.', 'اكتب عددًا مثل {0.085}.'),
      run: () => L('Run the titration first, then work out the answer from the volume.', 'نفّذ المعايرة أولًا، ثم احسب الجواب من الحجم.'),
      ok: t => L(`Correct. The acid is ${t.c.toFixed(4)} mol/L, and you were within ${t.err}%.`, `صحيح. تركيز الحمض {${t.c.toFixed(4)} mol/L}، ونسبة خطئك ${t.err}%.`),
      vol: () => L('Your calculation is right, but the volume is off. Find the drop where the pink first stays.', 'حسابك صحيح، لكن الحجم غير دقيق. جد القطرة التي يثبت عندها اللون الوردي أول مرة.'),
      no: () => L('Not yet. Moles of NaOH = 0.100 × volume in litres. Divide that by 0.0250 L of acid.', 'ليس بعد. مولات {NaOH} = {0.100} × الحجم باللتر. اقسم الناتج على {0.0250 L} من الحمض.')
    };
    S.tit ??= fresh();
    const pH = v => { const d = (S.tit.c * Va - Cb * v) / (Va + v), h = d >= 0 ? (d + Math.sqrt(d * d + 4e-14)) / 2 : 1e-14 / ((-d + Math.sqrt(d * d + 4e-14)) / 2); return -Math.log10(h); };
    main.innerHTML = labTop('titration') + `<section class="band"><div class="wrap"><div class="bench b2"><div class="stage" id="ts"></div><div><p>${L('The flask holds <b>25.0 mL</b> of hydrochloric acid of unknown concentration, with phenolphthalein. The burette holds <b>0.100 mol/L</b> sodium hydroxide. Add it until the pink just stays.', 'في الدورق <b>{25.0 mL}</b> من حمض الهيدروكلوريك مجهول التركيز مع الفينولفثالين. وفي السحّاحة هيدروكسيد الصوديوم بتركيز <b>{0.100 mol/L}</b>. أضفه حتى يثبت اللون الوردي بالكاد.')}</p><div class="row"><button data-a="5">${ltr('+5 mL')}</button><button data-a="1">${ltr('+1 mL')}</button><button data-a="0.1">${ltr('+0.1 mL')}</button><button data-a="0.05">${L('One drop', 'قطرة واحدة')}</button><button class="w" id="un">${L('Undo', 'تراجع')}</button><button class="w" id="rf">${L('Refill, same acid', 'أعد الملء بالحمض نفسه')}</button></div><svg id="cv" height="260" style="width:100%;margin:18px 0" role="img" aria-label="${L('Titration curve of pH against volume added', 'منحنى المعايرة: الرقم الهيدروجيني مقابل الحجم المضاف')}"></svg><form class="row" id="fm"><label for="ans">${L('Acid concentration, mol/L', 'تركيز الحمض {(mol/L)}')}</label><input id="ans" dir="ltr" inputmode="decimal" autocomplete="off" style="width:130px"><button>${L('Check', 'تحقق')}</button><button type="button" class="w" id="nw">${L('New acid', 'حمض جديد')}</button></form><div class="buddy"><span id="fa"></span><p class="bubble" id="tm" role="status"></p></div></div></div></div></section>`;
    const curve = () => {
      const s = $('#cv'), W = s.clientWidth || 600, H = 260, x = v => 40 + v / 50 * (W - 56), y = p => H - 36 - p / 14 * (H - 56), t = S.tit; if (!t) return;
      s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const vs = []; for (let v = 0; v < t.v; v += .1) vs.push(v); vs.push(t.v);
      s.innerHTML = `<rect x="40" y="${y(10)}" width="${W - 56}" height="${y(8.2) - y(10)}" fill="#ea5f9c" opacity=".35"/><text x="${W - 22}" y="${y(9.1) + 5}" text-anchor="end" font-size="13" fill="var(--ink)">${L('phenolphthalein changes', 'مدى تغيّر الفينولفثالين')}</text>${[0, 7, 14].map(p => `<path d="M40 ${y(p)}H${W - 16}" stroke="var(--line)" stroke-width="2"/><text x="30" y="${y(p) + 5}" text-anchor="end" font-size="14" fill="var(--ink)">${p}</text>`).join('')}${[0, 10, 20, 30, 40, 50].map(v => `<text x="${x(v)}" y="${H - 16}" text-anchor="middle" font-size="14" fill="var(--ink)">${v}</text>`).join('')}<text x="${W - 16}" y="${H - 1}" text-anchor="end" font-size="13" fill="var(--soft)">${L('mL of NaOH added', '\u2067حجم {NaOH} المضاف {(mL)}\u2069')}</text><text x="46" y="14" font-size="13" fill="var(--soft)">pH</text><path d="M${vs.map(v => `${x(v).toFixed(1)} ${y(pH(v)).toFixed(1)}`).join('L')}" fill="none" stroke="var(--org)" stroke-width="4" stroke-linejoin="round"/><circle cx="${x(t.v)}" cy="${y(pH(t.v))}" r="7" fill="var(--org)" stroke="var(--bg)" stroke-width="2"/>`;
    };
    const draw = () => {
      const t = S.tit, p = pH(t.v), pk = Math.max(0, Math.min(1, (p - 8.2) / 1.8)), top = 20 + t.v / 50 * 150;
      $('#ts').innerHTML = `<svg viewBox="0 0 300 440" role="img" aria-label="${L(`Burette above a flask. The flask is ${pk > 0 ? 'pink' : 'colourless'}.`, `سحّاحة فوق دورق. لون الدورق: ${pk > 0 ? 'وردي' : 'عديم اللون'}.`)}"><path d="M40 402h110v12H40z" fill="#3d0a2b"/><path d="M58 14h9v392h-9z" fill="#6d4a5e"/><path d="M58 90h100v9H58z" fill="#6d4a5e"/><path d="M158 12h26v184h-26z" fill="#fff" stroke="#2b0a1d" stroke-width="3"/><path d="M160 ${top}h22v${194 - top}h-22z" fill="#8ed0f7"/>${[0, 10, 20, 30, 40, 50].map(v => `<path d="M184 ${20 + v * 3}h-9" stroke="#2b0a1d" stroke-width="2"/><text x="190" y="${25 + v * 3}" font-size="14" fill="#2b0a1d">${v}</text>`).join('')}<path d="M167 196h8v32h-8z" fill="#fff" stroke="#2b0a1d" stroke-width="3"/><path d="M152 206h38" stroke="#8a1258" stroke-width="9" stroke-linecap="round"/><ellipse cx="171" cy="406" rx="84" ry="9" fill="#cf9c00"/><path d="M${152 - 22} 330h82l28 56q6 18-12 18h-114q-18 0-12-18z" fill="${pk > 0 ? '#ea2f86' : '#e2f3fc'}" fill-opacity="${pk > 0 ? .25 + pk * .65 : .9}"/><path d="M154 250h34v44l52 92q6 18-12 18H114q-18 0-12-18l52-92z" fill="#ffffff33" stroke="#2b0a1d" stroke-width="4"/><path d="M148 250h46" stroke="#2b0a1d" stroke-width="7" stroke-linecap="round"/><text x="220" y="60" font-size="24" font-weight="700" fill="#2b0a1d">${t.v.toFixed(2)}</text><text x="220" y="80" font-size="14" fill="#2b0a1d">${L('mL added', '\u2067{mL} مضافة\u2069')}</text><text x="220" y="124" font-size="24" font-weight="700" fill="#2b0a1d">${p.toFixed(2)}</text><text x="220" y="144" font-size="14" fill="#2b0a1d">pH</text></svg>`;
      $('#un').disabled = t.pts.length < 2; $$('[data-a]').forEach(b => b.disabled = t.v + +b.dataset.a > 50.001); $('#tm').textContent = (SAY[t.msg] && (t.msg !== 'ok' || t.err) && SAY[t.msg](t)) || (pk > 0 && t.v - Va * t.c / Cb <= .1001 ? L('The pink stays. This is the end point: read the burette.', 'ثبت اللون الوردي. هذه نقطة النهاية: اقرأ السحّاحة.') : pk > 0 ? L('Deep pink. You have passed the end point, so undo a few drops for a better reading.', 'وردي داكن. تجاوزت نقطة النهاية، فتراجع بضع قطرات لقراءة أدق.') : L('Still colourless, so there is acid left.', 'ما زال عديم اللون، أي بقي حمض.')); $('#fa').innerHTML = bust(t.ok ? 'happy' : SAY[t.msg] ? 'oops' : pk > 0 ? (t.v - Va * t.c / Cb <= .1001 ? 'wow' : 'oops') : 'think'); curve(); save();
    };
    const load = () => { $('#ans').value = S.tit.ans; draw(); };
    const move = v => { const t = S.tit; t.v = Math.round(v * 100) / 100; if (!t.ok) t.msg = ''; draw(); };
    $$('[data-a]').forEach(b => b.onclick = () => { const v = S.tit.v + +b.dataset.a; S.tit.pts.push(Math.round(v * 100) / 100); move(v); });
    $('#un').onclick = () => { S.tit.pts.pop(); move(S.tit.pts.at(-1)); }; $('#rf').onclick = () => { S.tit.pts = [0]; move(0); }; $('#nw').onclick = () => { S.tit = fresh(); load(); };
    $('#ans').oninput = e => { S.tit.ans = e.target.value.slice(0, 12); save(); };
    $('#fm').onsubmit = e => { e.preventDefault(); const t = S.tit, a = parseFloat(t.ans.replace(',', '.')), err = Math.abs(a - t.c) / t.c;
      if (!(a > 0)) t.msg = 'type'; else if (t.v === 0) t.msg = 'run'; else if (err <= .015) { t.ok = true; t.msg = 'ok'; t.err = (err * 100).toFixed(1); }
      else t.msg = Math.abs(a - Cb * Va / t.v) / a < .02 ? 'vol' : 'no';
      draw(); if (t.ok) award('t-1', 40, L('Titration solved.', 'أنجزت المعايرة.')); };
    load(); const ro = new ResizeObserver(curve); ro.observe($('#cv')); leave = () => ro.disconnect();
  },

  flame() {
    const mystery = not => { let i; do i = Math.floor(Math.random() * FLAMES.length); while (i === not); return i; };
    S.flame ??= { q: mystery(), see: -1, g: -1, ok: false };
    main.innerHTML = labTop('flame') + `<section class="band"><div class="wrap"><div class="bench b2"><div class="stage" id="fs" style="background:linear-gradient(#2b0a1d 78%,#8a1258 78%)"></div><div><h2>${L('Learn the colours', 'تعرّف على الألوان')}</h2><p style="margin:8px 0 14px">${L('Dip a clean wire in each salt solution and hold it in the flame.', 'اغمس سلكًا نظيفًا في محلول كل ملح ثم ضعه في اللهب.')}</p><div class="row" id="kn">${FLAMES.map((f, i) => `<button class="w" data-s="${i}">${f[1]} <span>${chem(f[0])}</span></button>`).join('')}</div><h2 style="margin-top:36px">${L('Name the mystery metal', 'ما الفلز المجهول؟')}</h2><p style="margin:8px 0 14px">${L('Burn the unknown sample, then choose which metal it contains.', 'ضع العينة المجهولة في اللهب، ثم اختر الفلز الذي تحويه.')}</p><div class="row" style="margin-bottom:14px"><button id="bu">${L('Burn the unknown', 'اختبر العينة المجهولة')}</button><button class="w" id="nw">${L('New sample', 'عينة جديدة')}</button></div><div class="row" id="gs">${FLAMES.map((f, i) => `<button class="w" data-g="${i}">${f[1]}</button>`).join('')}</div><div class="buddy" style="margin:16px 0"><span id="fa"></span><p class="bubble" id="fm" role="status"></p></div><p>${L('Why colours? Heat lifts electrons to higher energy levels. As they fall back they give out light, and each metal has its own set of energy gaps.', 'لماذا تظهر الألوان؟ ترفع الحرارة الإلكترونات إلى مستويات طاقة أعلى. وعند عودتها تطلق ضوءًا، ولكل فلز فروق طاقة خاصة به.')}</p></div></div></div></section>`;
    const draw = () => {
      const s = S.flame, i = s.see === 99 ? s.q : s.see, f = FLAMES[i], [a, b] = f ? [f[3], f[4]] : ['#2c7be0', '#a9d8ff'];
      $('#fs').innerHTML = `<svg viewBox="0 0 300 400" role="img" aria-label="${s.see === 99 ? L('Bunsen burner with the flame of the unknown sample', 'موقد بنسن ولهب العينة المجهولة') : f ? L(`Bunsen burner with a ${f[2].toLowerCase()} flame`, `موقد بنسن، لون اللهب ${f[2]}`) : L('Bunsen burner with a plain blue flame', 'موقد بنسن بلهب أزرق عادي')}"><circle cx="150" cy="140" r="124" fill="${a}" opacity=".16"/><circle cx="150" cy="150" r="84" fill="${a}" opacity=".2"/><g class="flame"><path d="M150 20c14 68 56 92 56 146a56 56 0 0 1-112 0c0-54 42-78 56-146z" fill="${a}"/><path d="M150 104c8 36 28 46 28 74a28 28 0 0 1-56 0c0-28 20-38 28-74z" fill="${b}"/></g><path d="M134 208h32v128h-32z" fill="#9aa3ab"/><path d="M134 208h10v128h-10z" fill="#d3d9de"/><path d="M128 286h44v22h-44z" fill="#5e6870"/><path d="M166 318h70q30 0 34 30" fill="none" stroke="#f26a1b" stroke-width="10"/><path d="M96 336h108l14 22H82z" fill="#5e6870"/>${s.see >= 0 ? '<path d="M300 100L158 128" stroke="#e9eef2" stroke-width="4"/><circle cx="152" cy="130" r="8" fill="none" stroke="#e9eef2" stroke-width="4"/>' : ''}<text x="150" y="386" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${s.see === 99 ? L('Unknown sample', 'عينة مجهولة') : f ? `${f[1]}: ${f[2].toLowerCase()}` : L('No sample', 'لا توجد عينة')}</text></svg>`;
      $$('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === s.see)); const w = FLAMES[s.g]; $('#fm').textContent = !w ? (s.see === 99 ? L('What colour do you see? Compare it with the known metals.', 'ما اللون الذي تراه؟ قارنه بالفلزات المعروفة.') : s.see >= 0 ? L(`${FLAMES[s.see][1]} gives a ${FLAMES[s.see][2].toLowerCase()} flame. Remember it!`, `لون لهب عنصر ${FLAMES[s.see][1]}: ${FLAMES[s.see][2]}. تذكّره!`) : L('Try a few known metals first, then test me with the unknown.', 'جرّب بعض الفلزات المعروفة أولًا، ثم اختبر العينة المجهولة.')) : s.ok ? L(`Yes, ${w[1].toLowerCase()}. Take a new sample to go on.`, `نعم، ${w[1]}. خذ عينة جديدة للمتابعة.`) : L(`Not ${w[1].toLowerCase()}. Its flame is ${w[2].toLowerCase()}. Compare them.`, `ليس ${w[1]}. لون لهبه ${w[2]}. قارن بينهما.`); $('#fa').innerHTML = bust(w ? (s.ok ? 'happy' : 'oops') : s.see >= 0 ? 'wow' : 'happy'); save();
    };
    $$('[data-s]').forEach(b => b.onclick = () => { S.flame.see = +b.dataset.s; if (!S.flame.ok) S.flame.g = -1; draw(); });
    $('#bu').onclick = () => { S.flame.see = 99; draw(); }; $('#nw').onclick = () => { S.flame = { q: mystery(S.flame.q), see: 99, g: -1, ok: false }; draw(); };
    $$('[data-g]').forEach(b => b.onclick = () => { const s = S.flame, g = +b.dataset.g; s.see = 99; s.ok = g === s.q; s.g = g; draw(); if (s.ok) award('f-' + s.q, 15, L(`${FLAMES[s.q][1]} identified.`, `تعرّفت على ${FLAMES[s.q][1]}.`)); });
    draw();
  }
};
