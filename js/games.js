// The four games. Each draws itself into <main> and keeps its round in G.
const gameTop = (t, p, c = 'var(--blue)', o = '#fff') => `<section class="title" style="--c:${c};--o:${o}"><a class="back" href="#games">${L('← All games', '→ كل الألعاب')}</a><h1>${t}</h1><p>${p}</p></section>`;
const picker = (list, pre, cur) => `<div class="pick" aria-label="${L('Choose a puzzle', 'اختر لغزًا')}">${list.map((_, i) => `<button data-go="${i}" class="${S.done[pre + i] ? 'done' : ''}" ${i === cur ? 'aria-current="true"' : ''} aria-label="${L('Puzzle', 'لغز')} ${i + 1}${S.done[pre + i] ? L(', solved', '، محلول') : ''}">${i + 1}</button>`).join('')}</div>`;
const firstOpen = (list, pre) => { const i = list.findIndex((_, i) => !S.done[pre + i]); return i < 0 ? 0 : i; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
// Redrawing replaces the buttons, so put keyboard focus back where it was.
function keep(draw) { const a = document.activeElement, s = a?.dataset?.f; draw(); if (s) $(`[data-f="${s}"]`)?.focus(); }

const PLAY = {
  balance() {
    if (!G.bal) { const i = firstOpen(EQUATIONS, 'b-'); G.bal = { i, co: null }; }
    main.innerHTML = gameTop(L('Balance it', 'وازن المعادلة'), L('Use + and − until every row matches, with the smallest whole numbers.', 'استخدم + و − حتى تتطابق كل الصفوف بأصغر أعداد صحيحة.'), '#ffd21f', '#2b0a1d') + '<section class="band"><div class="board" id="bd"></div></section>';
    const load = i => { G.bal = { i, co: null }; draw(); };
    const draw = () => {
      const g = G.bal, [name, left, right] = EQUATIONS[g.i], all = [...left, ...right]; g.co ??= all.map(() => 1);
      const sum = (fs, off) => { const o = {}; fs.forEach((f, k) => { const a = parse(f); for (const e in a) o[e] = (o[e] || 0) + a[e] * g.co[k + off]; }); return o; };
      const l = sum(left, 0), r = sum(right, left.length), els = Object.keys(l), even = els.every(e => l[e] === r[e]), small = g.co.reduce(gcd) === 1, win = even && small, mx = Math.max(...els.flatMap(e => [l[e], r[e]]), 6);
      const term = k => `<div class="term"><button class="step" data-f="p${k}" data-k="${k}" data-v="1" aria-label="${L('More', 'زد')} ${ltr(all[k])}">+</button><span class="row" style="gap:6px;flex-wrap:nowrap"><output>${g.co[k]}</output><span>${chem(all[k])}</span></span><svg class="tmol" viewBox="-62 -52 124 104" aria-hidden="true">${molAt(all[k])}</svg><button class="step" data-f="m${k}" data-k="${k}" data-v="-1" aria-label="${L('Fewer', 'أنقص')} ${ltr(all[k])}" ${g.co[k] < 2 ? 'disabled' : ''}>−</button></div>`;
      $('#bd').innerHTML = `<div class="top"><h2>${name}</h2><b>${L(`Puzzle ${g.i + 1} of ${EQUATIONS.length}`, `اللغز ${g.i + 1} من ${EQUATIONS.length}`)}</b></div><div class="eq" dir="ltr">${left.map((_, k) => term(k)).join('<span>+</span>')}<span aria-label="${L('makes', 'ينتج')}">→</span>${right.map((_, k) => term(k + left.length)).join('<span>+</span>')}</div>
      <div class="tally" dir="ltr">${els.map(e => `<div class="${l[e] === r[e] ? 'same' : ''}"><span class="bar l"><i style="width:${l[e] / mx * 80}%"></i>${l[e]}</span>${e}<span class="bar r"><i style="width:${r[e] / mx * 80}%"></i>${r[e]}</span></div>`).join('')}</div>
      <p class="msg ${win ? 'good' : ''}" role="status">${win ? L('Balanced. Every atom is accounted for.', 'موزونة. كل ذرة في مكانها.') : even ? L('The atoms match, but you can divide all the numbers. Find the smallest set.', 'الذرات متساوية، لكن يمكن قسمة كل الأعداد. جد أصغرها.') : L('Green rows match. Orange and blue rows still need work.', 'الصفوف الخضراء متطابقة. الصفوف البرتقالية والزرقاء تحتاج إلى عمل.')}</p>
      <div class="row"><button id="nx" ${win ? '' : 'class="w"'}>${win ? L('Next puzzle', 'اللغز التالي') : L('Skip', 'تخطَّ')}</button><button class="w" id="rs">${L('Reset', 'إعادة')}</button></div>${picker(EQUATIONS, 'b-', g.i)}`;
      if (win && award('b-' + g.i, 10, L('Equation balanced.', 'وازنت المعادلة.'))) { $(`[data-go="${g.i}"]`).classList.add('done'); }
      $$('[data-v]').forEach(b => b.onclick = () => { const k = +b.dataset.k; g.co[k] = Math.max(1, Math.min(20, g.co[k] + +b.dataset.v)); keep(draw); });
      $('#nx').onclick = () => load((g.i + 1) % EQUATIONS.length); $('#rs').onclick = () => load(g.i); $$('[data-go]').forEach(b => b.onclick = () => load(+b.dataset.go));
    };
    draw();
  },

  hunt() {
    let timer, left = 60, score = 0, target, max = G.huntMax || 36, last = 0, on = false;
    main.innerHTML = gameTop(L('Element hunt', 'صيد العناصر'), L('Read the name, then hit its symbol. A wrong hit costs 2 seconds.', 'اقرأ الاسم ثم اضغط على رمزه. الخطأ يكلفك ثانيتين.')) + `<section class="band"><div class="wrap"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 id="q" role="status">${L('Ready?', 'مستعد؟')}</h2><b id="tm" style="font-size:20px"></b></div><div class="row" id="ct"></div><div class="scroll" id="tb" style="margin-top:18px" tabindex="0" role="region" aria-label="${L('Periodic table, scrolls sideways', 'الجدول الدوري، يُمرَّر أفقيًا')}"></div></div></section>`;
    const stat = () => { $('#tm').textContent = L(`${left} s left · ${score} found · best ${S.hunt}`, `بقي ${left} ث · وجدت ${score} · الأفضل ${S.hunt}`); };
    const board = () => { $('#tb').innerHTML = table(max, 0); $$('.pt button').forEach(b => b.onclick = () => hit(b)); };
    const ask = () => { do target = 1 + Math.floor(Math.random() * max); while (target === last); last = target; $('#q').textContent = L(`Find ${ELEMENTS[target - 1].name.toLowerCase()}`, `ابحث عن: ${ELEMENTS[target - 1].name}`); };
    const hit = b => { if (!on) return; const ok = +b.dataset.z === target; b.classList.add(ok ? 'hit' : 'miss'); setTimeout(() => b.classList.remove('hit', 'miss'), 350); if (ok) { score++; ask(); } else left = Math.max(0, left - 2); stat(); if (!left) end(); };
    const end = () => { on = false; clearInterval(timer); const best = score > S.hunt; if (best) S.hunt = score; save(); for (const m of [5, 10, 15, 20, 30]) if (score >= m) award('h-' + m, 15, L(`${m} elements found.`, `وجدت ${m} ${m <= 10 ? 'عناصر' : 'عنصرًا'}.`)); menu(); stat(); const t = ELEMENTS[target - 1]; $('#q').textContent = L(`Time. You found ${score}${best ? ', a new best' : ''}. The last one was ${t.name.toLowerCase()} (${t.sym}).`, `انتهى الوقت. وجدت ${score}${best ? '، وهذه أفضل نتيجة لك' : ''}. كان العنصر الأخير: ${t.name} {(${t.sym})}.`); };
    const menu = () => { $('#ct').innerHTML = `<button id="go">${L('Start', 'ابدأ')}</button><button class="w" data-n="36" aria-pressed="${max === 36}">${L('First 36 elements', 'أول 36 عنصرًا')}${max === 36 ? L(', chosen', '، محدد') : ''}</button><button class="w" data-n="118" aria-pressed="${max === 118}">${L('All 118', 'كل العناصر الـ118')}${max === 118 ? L(', chosen', '، محدد') : ''}</button>`; $$('[data-n]').forEach(b => b.onclick = () => { max = G.huntMax = +b.dataset.n; menu(); board(); }); $('#go').onclick = play; };
    const play = () => { clearInterval(timer); left = 60; score = 0; on = true; $('#ct').innerHTML = `<button class="w" id="sp">${L('Stop', 'توقف')}</button>`; $('#sp').onclick = end; ask(); stat(); timer = setInterval(() => { left = Math.max(0, left - 1); stat(); if (!left) end(); }, 1000); };
    menu(); board(); stat(); leave = () => clearInterval(timer);
  },

  ions() {
    G.ion ??= { i: firstOpen(IONS, 'i-'), a: 2, b: 2 };
    main.innerHTML = gameTop(L('Ion match', 'مطابقة الأيونات'), L('Choose how many of each ion you need. The two bars must be the same length.', 'اختر العدد اللازم من كل أيون. يجب أن يتساوى طول الشريطين.'), '#8a1258') + '<section class="band"><div class="board" id="bd"></div></section>';
    const load = i => { G.ion = { i, a: 2, b: 2 }; draw(); };
    const draw = () => {
      const g = G.ion, [c, cq, a, aq, name] = IONS[g.i], p = g.a * cq, n = g.b * aq, win = p === n && gcd(g.a, g.b) === 1, mx = Math.max(p, n, 6);
      const part = (s, k) => k > 1 ? (/[A-Z].*[A-Z]|\d/.test(s) ? `(${s})${k}` : s + k) : s, q = (z, s) => `^${z > 1 ? z : ''}${s}`;
      const blocks = (k, z, col, s) => Array.from({ length: k }, () => `<i style="width:${z / mx * 100}%;background:${col};color:#2b0a1d">${z > 1 ? z : ''}${s}</i>`).join('');
      const ctl = (k, s, z, sg) => `<div class="ctl"><span style="font-size:22px">${chem(s + q(z, sg))}</span><button class="step" data-f="${k}m" data-k="${k}" data-v="-1" aria-label="${L('Fewer', 'أنقص')} ${ltr(s)}" ${g[k] < 2 ? 'disabled' : ''}>−</button><output>${g[k]}</output><button class="step" data-f="${k}p" data-k="${k}" data-v="1" aria-label="${L('More', 'زد')} ${ltr(s)}">+</button></div>`;
      $('#bd').innerHTML = `<div class="top"><h2>${name}</h2><b>${L(`Puzzle ${g.i + 1} of ${IONS.length}`, `اللغز ${g.i + 1} من ${IONS.length}`)}</b></div><div class="charges" dir="ltr"><div>${blocks(g.a, cq, '#f26a1b', '+')}</div><div>${blocks(g.b, aq, '#8ed0f7', '−')}</div></div>
      <div class="two"><div>${ctl('a', c, cq, '+')}${ctl('b', a, aq, '-')}</div><div style="text-align:center"><span class="big" style="font-size:52px">${chem(part(c, g.a) + part(a, g.b))}</span><p style="margin:8px auto">${L('Total charge', 'الشحنة الكلية')}: ${ltr((p - n > 0 ? '+' : p - n < 0 ? '−' : '') + Math.abs(p - n))}</p></div></div>
      <p class="msg ${win ? 'good' : ''}" role="status">${win ? L(`Neutral. That is the formula of ${name.toLowerCase().replace('iron(iii)', 'iron(III)')}.`, `متعادل. هذه صيغة ${name}.`) : p === n ? L('The charges cancel, but there is a simpler ratio.', 'تلاشت الشحنات، لكن توجد نسبة أبسط.') : p > n ? L('Too much positive charge.', 'الشحنة الموجبة زائدة.') : L('Too much negative charge.', 'الشحنة السالبة زائدة.')}</p>
      <div class="row"><button id="nx" ${win ? '' : 'class="w"'}>${win ? L('Next compound', 'المركب التالي') : L('Skip', 'تخطَّ')}</button></div>${picker(IONS, 'i-', g.i)}`;
      if (win && award('i-' + g.i, 10, L('Compound built.', 'بنيت المركب.'))) $(`[data-go="${g.i}"]`).classList.add('done');
      $$('[data-v]').forEach(b => b.onclick = () => { g[b.dataset.k] = Math.max(1, Math.min(6, g[b.dataset.k] + +b.dataset.v)); keep(draw); });
      $('#nx').onclick = () => load((g.i + 1) % IONS.length); $$('[data-go]').forEach(b => b.onclick = () => load(+b.dataset.go));
    };
    draw();
  },

  atom() {
    G.at ??= { i: firstOpen(ATOMS, 'a-'), p: 1, n: 0, e: 0 };
    main.innerHTML = gameTop(L('Atom builder', 'باني الذرات'), L('Match the target: element, mass number and charge.', 'طابق الهدف: العنصر والعدد الكتلي والشحنة.'), '#f7a8c4', '#2b0a1d') + '<section class="band"><div class="board" id="bd"></div></section>';
    const load = i => { G.at = { i, p: 1, n: 0, e: 0 }; draw(); };
    const ch = q => q ? `${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}` : '';
    const label = (z, a, q) => { const e = ELEMENTS[z - 1]; return `<span dir="ltr" style="display:inline-flex;align-items:center;font-size:44px;font-weight:700;line-height:1"><span style="font-size:18px;display:grid;gap:10px;text-align:end;margin-inline-end:3px"><span>${a}</span><span>${z}</span></span>${e ? e.sym : '?'}<span style="font-size:20px;align-self:start">${ch(q)}</span></span>`; };
    const draw = () => {
      const g = G.at, [z, a, q] = ATOMS[g.i], e = ELEMENTS[z - 1], win = g.p === z && g.p + g.n === a && g.p - g.e === q;
      const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
      const hint = g.p !== z ? L(`${e.name} has atomic number ${z}, the lower number. Set the protons.`, `العدد الذري لعنصر ${e.name} هو ${z}، وهو الرقم السفلي. اضبط البروتونات.`) : g.p + g.n !== a ? L(`Protons + neutrons must equal ${a}. You have ${g.p + g.n}.`, `يجب أن يكون مجموع البروتونات والنيوترونات ${a}. لديك ${g.p + g.n}.`) : L(`Protons − electrons must equal ${sg(q)}. You have ${sg(g.p - g.e)}.`, `يجب أن يكون الفرق بين البروتونات والإلكترونات {${sg(q)}}. لديك {${sg(g.p - g.e)}}.`);
      const ctl = (k, t, c) => `<div class="ctl"><span><i style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${c};margin-inline-end:8px;vertical-align:-2px"></i>${t}</span><button class="step" data-f="${k}m" data-k="${k}" data-v="-1" aria-label="${L('Remove one from', 'أنقص')} ${t}" ${g[k] < (k === 'p' ? 2 : 1) ? 'disabled' : ''}>−</button><output>${g[k]}</output><button class="step" data-f="${k}p" data-k="${k}" data-v="1" aria-label="${L('Add one to', 'زد')} ${t}">+</button></div>`;
      $('#bd').innerHTML = `<div class="top"><div class="row" style="gap:20px"><h2>${L(`Build ${e.name.toLowerCase()}-${a}${q ? ' ion' : ''}`, `ابنِ ${q ? 'أيون' : 'ذرة'} ${e.name}-${a}`)}</h2>${label(z, a, q)}</div><b>${L(`Target ${g.i + 1} of ${ATOMS.length}`, `الهدف ${g.i + 1} من ${ATOMS.length}`)}</b></div>
      <div class="two"><div style="max-width:380px;margin:auto;width:100%">${bohr(simpleShells(g.e).length ? simpleShells(g.e) : [0], '', g.p, g.n)}</div><div>${ctl('p', L('Protons', 'البروتونات'), '#f26a1b')}${ctl('n', L('Neutrons', 'النيوترونات'), '#a88d9b')}${ctl('e', L('Electrons', 'الإلكترونات'), '#1787d1')}<p style="margin:16px 0 6px">${L('You have built', 'ما بنيته')}</p>${label(g.p, g.p + g.n, g.p - g.e)}</div></div>
      <p class="msg ${win ? 'good' : ''}" role="status">${win ? L('Exactly right.', 'صحيح تمامًا.') : hint}</p><div class="row"><button id="nx" ${win ? '' : 'class="w"'}>${win ? L('Next target', 'الهدف التالي') : L('Skip', 'تخطَّ')}</button><button class="w" id="rs">${L('Reset', 'إعادة')}</button></div>${picker(ATOMS, 'a-', g.i)}`;
      if (win && award('a-' + g.i, 10, L('Atom built.', 'بنيت الذرة.'))) $(`[data-go="${g.i}"]`).classList.add('done');
      $$('[data-v]').forEach(b => b.onclick = () => { const k = b.dataset.k; g[k] = Math.max(k === 'p' ? 1 : 0, Math.min(26, g[k] + +b.dataset.v)); keep(draw); });
      $('#nx').onclick = () => load((g.i + 1) % ATOMS.length); $('#rs').onclick = () => load(g.i); $$('[data-go]').forEach(b => b.onclick = () => load(+b.dataset.go));
    };
    draw();
  }
};
