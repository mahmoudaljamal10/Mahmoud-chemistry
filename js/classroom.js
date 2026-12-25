// The classroom. A teacher writes homework and sends it as a code; students answer and send a code back; the teacher's page marks it.
// Nothing goes to a server: S.tea is the teacher's room and S.cls the student's class work, both saved in this browser.
// Text from other people (names, questions, notes) always goes through esc() or words().

// ---------- codes ----------
// JSON -> bytes -> letters and digits only, so chat apps cannot turn part of a code into a link or italics. The last four characters catch a code that was cut short.
const AZ = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', CHUNK = [0, 2, 3, 5, 6, 7, 9, 10, 11];
const sum4 = s => { let n = stir(s), o = ''; for (let i = 0; i < 4; i++) { o += AZ[n % 62]; n = Math.floor(n / 62); } return o; };
function pack(kind, obj) {
  const b = new TextEncoder().encode(JSON.stringify(obj)); let o = '';
  for (let i = 0; i < b.length; i += 8) { const part = b.slice(i, i + 8); let n = 0n, s = ''; for (const x of part) n = n * 256n + BigInt(x); for (let k = 0; k < CHUNK[part.length]; k++) { s = AZ[Number(n % 62n)] + s; n /= 62n; } o += s; }
  return `Mahmoud${kind}1${o}${sum4(kind + o)}`;
}
function unpack(kind, body) {
  const o = body.slice(0, -4); if (sum4(kind + o) !== body.slice(-4)) return null;
  try {
    const out = [];
    for (let i = 0; i < o.length; i += 11) { const part = o.slice(i, i + 11), len = CHUNK.indexOf(part.length); let n = 0n; for (const c of part) n = n * 62n + BigInt(AZ.indexOf(c)); const b = []; for (let k = 0; k < len; k++) { b.unshift(Number(n % 256n)); n /= 256n; } out.push(...b); }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(out)));
  } catch (e) { return null; }
}
// Every code found in a pasted text, however much other chat is around it: [kind, checked data or null].
// A word or a second message pasted right against the end of a code is cut off again.
const readCodes = text => [...String(text).matchAll(/Mahmoud([HA])1((?:(?!Mahmoud[HA]1)[0-9A-Za-z])+)/g)].map(([, kind, body]) => {
  let d = null; for (let cut = 0; cut <= 24 && !d && body.length - cut > 6; cut++) d = unpack(kind, cut ? body.slice(0, -cut) : body);
  return [kind, (kind === 'H' ? cleanHomework : cleanAnswer)(d)];
});
const newId = () => [...crypto.getRandomValues(new Uint8Array(7))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const isId = s => typeof s === 'string' && /^[a-z0-9]{7}$/.test(s);
const text = (s, max) => typeof s === 'string' ? s.trim().slice(0, max) : '';
const day = s => typeof s === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s) ? s : '';
const isNum = s => /^[+-]?\d*\.?\d+$/.test(plain(s));
// A question is 's:course:n' (from the sheets), 'l:course:lesson:n' (from a lesson), or the teacher's own [kind, question, options or answer, explanation, unit].
function cleanQ(q) {
  if (typeof q === 'string') return /^(s:[a-z]+:\d|l:[a-z]+:\d:\d)$/.test(q) && qView(q) ? q : null;
  if (!Array.isArray(q) || !text(q[1], 300)) return null;
  if (q[0] === 'c' && Array.isArray(q[2])) { const o = q[2].slice(0, 4).map(x => text(x, 90)); return o.length > 1 && o.every(Boolean) && new Set(o).size === o.length ? ['c', text(q[1], 300), o, text(q[3], 300), ''] : null; }
  return q[0] === 'n' && typeof q[2] === 'string' && q[2].length <= 16 && isNum(q[2]) ? ['n', text(q[1], 300), plain(q[2]), text(q[3], 300), text(q[4], 12)] : null;
}
const lessonOf = s => { const [, id, n] = /^([a-z]+)-(\d)$/.exec(typeof s === 'string' ? s : '') || []; const c = COURSES.find(c => c.id === id); return c?.lessons[n - 1] ? { c, l: c.lessons[n - 1] } : null; };
function cleanHomework(d) {
  if (!d || typeof d !== 'object' || !isId(d.i) || !text(d.t, 80) || !Array.isArray(d.q) || !d.q.length || d.q.length > 15) return null;
  const q = d.q.map(cleanQ); return q.every(Boolean) ? { i: d.i, t: text(d.t, 80), n: text(d.n, 40), c: text(d.c, 40), m: text(d.m, 1000), l: lessonOf(d.l) ? d.l : '', d: day(d.d), q } : null;
}
function cleanAnswer(d) {
  if (!d || typeof d !== 'object' || !isId(d.i) || !isId(d.u) || !text(d.s, 40) || !Array.isArray(d.a) || d.a.length > 15) return null;
  return { i: d.i, u: d.u, s: text(d.s, 40), a: d.a.map(x => Number.isInteger(x) && x >= 0 && x < 4 ? x : text(x, 16)), k: Number.isInteger(d.k) && d.k > 0 ? Math.min(d.k, 99) : 1, q: text(d.q, 300), d: day(d.d) };
}

// ---------- questions ----------
// Typed text: escaped, and real formulas such as H2O or Ca(OH)2 get their small numbers.
const words = s => s.split(/([A-Z][A-Za-z0-9()]*\d[A-Za-z0-9()]*)/).map(w => { const p = /^[A-Z].*\d/.test(w) && parse(w); return p && (Object.keys(p).length > 1 || /^(H|O|N|F|Cl|Br|I)[23]$/.test(w)) ? chem(w) : esc(w); }).join('');
const note = s => words(s).replace(/\n{2,}/g, '\n').split('\n').map(p => `<p dir="auto">${p}</p>`).join('');
const nameKey = s => s.trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064b-\u0652]/g, '').replace(/\s+/g, ' ');
function qView(r) {
  if (typeof r === 'string') {
    const [w, id, x, y] = r.split(':');
    if (w === 's') { const q = HOMEWORK.find(h => h.id === id)?.q[x]; return q ? qSheet(q) : null; }
    const q = COURSES.find(c => c.id === id)?.lessons[x]?.q[y];
    return q ? { k: 'c', q: rich(q[0]), o: q[1].map(opt), order: shuffle(q[1].map((_, j) => j), r), unit: '', why: rich(q[2]), raw: ['c'] } : null;
  }
  const [k, q, a, why, unit] = r, right = k === 'c' ? words(a[0]) : ltr(esc(`${a} ${unit}`.trim()));
  return { k, q: words(q), o: k === 'c' ? a.map(words) : [], order: k === 'c' ? shuffle(a.map((_, j) => j), q) : [], unit, why: `${L('The answer is', 'الإجابة هي')} <bdi>${right}</bdi>. ${words(why)}`, raw: k === 'c' ? ['c'] : ['n', 0, [+a, Math.abs(a) * .01]] };
}
const rightText = x => x.k === 'c' ? `<bdi>${x.o[0]}</bdi>` : x.k === 'f' ? chem(x.raw[2]) : ltr(esc(`${x.raw[2][0]} ${x.unit}`.trim()));
const marksOf = (h, a) => h.q.map((r, i) => hwRight(qView(r).raw, a[i]));
const count = m => m.filter(Boolean).length;

// ---------- copying ----------
const msgLine = (h, sep) => `${h.t}${h.d ? `${sep}${L('Due: ', 'موعد التسليم: ')}${longDate(h.d)}` : ''}`;
const homeworkMessage = h => `${h.n ? L(`Homework from ${h.n}: `, `واجب من ${h.n}: `) : L('Homework: ', 'واجب: ')}${msgLine(h, '\n')}\n${L('Open Mahmoud, choose Class, and paste this whole message there.', 'افتح موقع محمود، واختر «الصف»، ثم الصق هذه الرسالة كاملة هناك.')}\n\n${pack('H', h)}`;
const answerMessage = (h, s) => `${L(`Answers from ${S.me}: `, `إجابات ${S.me}: `)}${h.t}\n${L('Teacher: paste this whole message in your room.', 'للمعلم: الصق هذه الرسالة كاملة في غرفتك.')}\n\n${pack('A', { i: h.i, u: S.uid, s: S.me, a: h.q.map((_, i) => s.a[i] ?? ''), k: s.k, q: s.q, d: s.d })}`;
async function copy(str, box) {
  let ok = false;
  try { await navigator.clipboard.writeText(str); ok = true; } catch (e) {   // blocked in some frames: use a selected text box instead
    const t = box || document.body.appendChild(Object.assign(document.createElement('textarea'), { value: str, readOnly: true })), back = document.activeElement;
    t.focus({ preventScroll: true }); t.select(); try { ok = document.execCommand('copy'); } catch (e2) { /* tell the person to copy by hand */ }
    if (!box) t.remove(); if (ok || !box) back?.focus({ preventScroll: true });
  }
  toast(ok ? L('Copied. Now paste it in a chat.', 'نُسخت الرسالة. الصقها الآن في المحادثة.') : L('Copying is blocked here. Select the text and copy it yourself.', 'النسخ غير متاح هنا. حدد النص وانسخه بنفسك.'));
}
const sendBox = (id, title, help) => `<div class="send"><h3>${title}</h3><p>${help}</p><textarea id="${id}" readonly rows="6" dir="auto" aria-label="${title}"></textarea><button type="button" data-copy="${id}">${L('Copy the message', 'انسخ الرسالة')}</button></div>`;
const wireCopy = () => $$('[data-copy]').forEach(b => b.onclick = () => { const t = $('#' + b.dataset.copy); copy(t.value, t); });

// ---------- pictures ----------
const chalk = 'fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const board = (x, y, w, h, body) => `<path d="M${x - 10} ${y - 10}h${w + 20}v${h + 20}h-${w + 20}z" fill="#a4622c"/><path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#0b6b57"/><g transform="translate(${x} ${y})">${body}</g><path d="M${x + 20} ${y + h + 8}h${w - 40}v9h-${w - 40}z" fill="#7a451b"/>`;
const classScene = () => `<svg class="classpic" viewBox="0 0 700 380" role="img" aria-label="${L('A teacher at the board shows two students how water is made', 'معلم عند السبورة يشرح لطالبين كيف يتكوّن الماء')}"><path d="M0 0h700v380H0z" fill="#ffe08a"/><path d="M0 306h700v74H0z" fill="#f26a1b"/><path d="M0 300h700v9H0z" fill="#fff"/>
  ${board(40, 36, 400, 196, `<g ${chalk}><path d="M81 67L61 88M115 67l20 21"/><circle cx="98" cy="50" r="24"/><circle cx="50" cy="100" r="16"/><circle cx="146" cy="100" r="16"/><path d="M196 74h44M228 62l13 12-13 12M288 34h40M294 34v34l-24 44q-4 10 8 10h60q12 0 8-10l-24-44V34M280 92h56"/></g><g font-family="Rubik,sans-serif" font-weight="700" fill="#fff" text-anchor="middle"><text x="98" y="59" font-size="25">O</text><text x="50" y="107" font-size="20">H</text><text x="146" y="107" font-size="20">H</text><text x="200" y="164" font-size="30" fill="#ffd21f">2H₂ + O₂ → 2H₂O</text></g>`)}
  <g transform="translate(560 140) scale(-1 1)">${student(3, 'happy', [true, false], 'wave')}</g><g transform="translate(150 262) scale(.62)">${student(0, 'wow', [true, true], 'rest')}</g><g transform="translate(330 262) scale(.62)">${student(1, 'happy', [true, true], 'wave')}</g>
  <path d="M60 338h370v42H60z" fill="#8a1258"/><path d="M48 330h394v12H48z" fill="#b92a7c"/><path d="M212 318h54v12h-54z" fill="#1787d1"/><path d="M216 306h46v12h-46z" fill="#fff"/></svg>`;
ART.class = art('0 0 260 150', `${board(50, 20, 160, 96, `<g ${chalk}><path d="M36 58l30-26 30 26"/><circle cx="66" cy="32" r="14" fill="#0b6b57"/><circle cx="34" cy="62" r="11" fill="#0b6b57"/><circle cx="98" cy="62" r="11" fill="#0b6b57"/></g><path d="M112 34h30M112 52h22M112 70h30" stroke="#ffd21f" stroke-width="6" stroke-linecap="round"/>`)}`);
ART.teacher = art('0 0 260 150', `<path d="M130 30q-40-20-96-10v104q56-10 96 10 40-20 96-10V20q-56-10-96 10z" fill="#fff" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M130 30v104" stroke="${K}" stroke-width="5"/><g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M52 46h32M52 70h32M52 94h32M150 48h28M150 72h28M150 96h28" stroke="#8ed0f7"/><path d="M96 46l6 7 11-13M96 70l6 7 11-13M192 48l6 7 11-13M192 96l6 7 11-13" stroke="#0b8f73"/><path d="M194 66l12 12M206 66l-12 12M97 88l12 12M109 88l-12 12" stroke="#e0245e"/></g>`);
const classBand = () => `<div class="cband">${classScene()}<div><h2>${L('Learn with your teacher', 'تعلّم مع معلمك')}</h2><p>${L('Teachers explain a topic, choose the questions and send them to the class. Students answer here, and the marks fill in by themselves.', 'يشرح المعلم الموضوع ويختار الأسئلة ويرسلها إلى الصف. يجيب الطلاب هنا، وتُحسب العلامات تلقائيًا.')}</p><div class="row"><a class="btn" href="#class">${L('I am a student', 'أنا طالب')}</a><a class="btn w" href="#teacher">${L('I am a teacher', 'أنا معلم')}</a></div></div></div>`;
const teacherSays = (html, face = 'happy') => `<div class="buddy">${bust(face, 3)}<div class="bubble">${html}</div></div>`;

// ---------- student side ----------
function classPage(id) {
  const all = S.cls ||= [], one = all.find(x => x.h.i === id); S.uid ||= newId();
  if (one) return classSheet(one);
  main.innerHTML = `<section class="title" style="--c:var(--org);--o:var(--dark)"><h1>${L('Class', 'الصف')}</h1><p>${L('Do the homework your teacher sends you, then send your answers back.', 'حلّ الواجب الذي يرسله معلمك، ثم أرسل إجاباتك إليه.')}</p></section>
  <section class="band"><div class="wrap"><div class="mine"><form id="join"><h2>${L('Open your homework', 'افتح واجبك')}</h2><label for="me">${L('Your name', 'اسمك')}</label><input id="me" maxlength="40" autocomplete="off" value="${esc(S.me || '')}"><label for="code">${L('Paste the message from your teacher', 'الصق رسالة معلمك هنا')}</label><textarea id="code" rows="5" dir="auto"></textarea><button>${L('Open the homework', 'افتح الواجب')}</button><p id="cm" role="status" class="bad"></p></form>
  <div><h2>${L('My class homework', 'واجبات صفي')}</h2>${all.length ? `<ul class="clist">${all.map(x => { const n = x.h.q.length; return `<li><a href="#class-${x.h.i}"><b dir="auto">${esc(x.h.t)}</b><span>${[x.h.n && esc(x.h.n), dueText(x.h.d, x.in || x.best != null)].filter(Boolean).map(s => `<bdi>${s}</bdi>`).join(' · ')}</span></a><em class="${x.best != null ? 'ok' : ''}">${x.best != null ? ltr(`${x.best}/${n}`) : x.a.some(v => v != null && v !== '') ? L('Started', 'بدأت') : L('New', 'جديد')}</em></li>`; }).join('')}</ul>` : `<div class="empty">${ART.homework}<p>${L('Your homework will be listed here.', 'ستظهر واجباتك هنا.')}</p></div>`}</div></div></div></section>
  <section class="band tight"><div class="wrap"><div class="cband">${classScene()}<div><h2>${L('Are you a teacher?', 'هل أنت معلم؟')}</h2><p>${L('Write a homework in a few minutes and send it to your class. No accounts are needed.', 'اكتب واجبًا في بضع دقائق وأرسله إلى صفك، دون حاجة إلى حسابات.')}</p><a class="btn" href="#teacher">${L('Open the teacher’s room', 'افتح غرفة المعلم')}</a></div></div></div></section>`;
  $('#me').oninput = e => { S.me = e.target.value.trim().slice(0, 40); save(); };
  $('#join').onsubmit = e => {
    e.preventDefault(); const got = readCodes($('#code').value), hs = got.filter(([k, d]) => k === 'H' && d).map(x => x[1]), say = s => { $('#cm').textContent = s; $('#code').focus(); };
    if (!hs.length) return say(got.some(x => x[0] === 'A') ? L('This is an answer message. Your teacher pastes it in the teacher’s room.', 'هذه رسالة إجابات، ويلصقها معلمك في غرفة المعلم.') : got.length ? L('Part of the message is missing. Copy the whole message and paste it again.', 'جزء من الرسالة ناقص. انسخ الرسالة كاملة والصقها مرة أخرى.') : L('There is no homework code in this text. Copy the whole message from your teacher.', 'لا يوجد رمز واجب في هذا النص. انسخ رسالة معلمك كاملة.'));
    hs.forEach(addClass); location.hash = 'class-' + hs[0].i;
  };
}
function addClass(h) { const all = S.cls ||= []; if (!all.some(x => x.h.i === h.i)) { all.unshift({ h, a: [], in: false, best: null, k: 0, q: '', d: '' }); S.cls = all.slice(0, 60); save(); } }

function classSheet(s) {
  const h = s.h, n = h.q.length, read = lessonOf(h.l);
  main.innerHTML = `<section class="title" style="--c:var(--org);--o:var(--dark)"><a class="back" href="#class">${L('← Class', '→ الصف')}</a><h1 dir="auto">${esc(h.t)}</h1><p>${[h.n && L(`From ${esc(h.n)}`, `من ${esc(h.n)}`), h.c && esc(h.c), dueText(h.d, s.best != null)].filter(Boolean).map(x => `<bdi>${x}</bdi>`).join(' · ')}</p></section>
  <section class="band"><div class="wrap">${h.m || read ? `<div class="chalk">${bust('happy', 3)}<div>${h.m ? note(h.m) : `<p>${L('Play this lesson first, then answer the questions.', 'العب هذا الدرس أولًا، ثم أجب عن الأسئلة.')}</p>`}${read ? `<a class="btn y" href="#lesson-${h.l}">${L('Read the lesson', 'اقرأ الدرس')}: ${read.l.t}</a>` : ''}</div></div>` : ''}<div class="sheetgrid"><form class="sheet" id="sh" novalidate></form><aside id="side"></aside></div></div></section>`;
  const draw = () => {
    const marks = marksOf(h, s.a), score = count(marks), good = score >= n * .6;
    $('#sh').innerHTML = `${s.in ? `<div class="grade ${good ? 'pass' : ''}" role="status"><b>${ltr(`${score}/${n}`)}</b><div><p>${score === n ? L('Full marks. Excellent work!', 'علامة كاملة. عمل ممتاز!') : good ? L('Good work. Read the notes in red.', 'عمل جيد. اقرأ الملاحظات بالأحمر.') : L('Not there yet. Read the notes, then try again.', 'لم تصل بعد. اقرأ الملاحظات ثم حاول مرة أخرى.')}</p></div></div>` : `<div class="nameline"><label for="me">${L('Name', 'الاسم')}</label><input id="me" maxlength="40" autocomplete="off" value="${esc(S.me || '')}"></div>`}${h.q.map((r, i) => qField(qView(r), i, s.a[i], s.in, marks[i])).join('')}<div class="row handin">${s.in ? `<button type="button" class="w" id="again">${L('Try again', 'حاول مرة أخرى')}</button>` : `<button>${L('Hand in', 'سلّم الواجب')}</button><span id="hm" role="status"></span>`}</div>`;
    $('#side').innerHTML = s.in ? `${sendBox('msg', L('Send it to your teacher', 'أرسله إلى معلمك'), L('Your teacher cannot see your work until you send this message.', 'لن يرى معلمك عملك حتى ترسل هذه الرسالة.'))}<div class="send plain"><label for="ask">${L('Ask your teacher something (optional)', 'اسأل معلمك سؤالًا (اختياري)')}</label><textarea id="ask" rows="3" maxlength="300" dir="auto">${esc(s.q)}</textarea><p>${L('Your question goes inside the message.', 'يُضاف سؤالك إلى الرسالة.')}</p></div>` : buddy('think', L('Take your time. Your answers are saved as you go.', 'خذ وقتك. تُحفظ إجاباتك أولًا بأول.'));
    qWire(s); wireCopy();
    if (s.in) { const put = () => { $('#msg').value = answerMessage(h, s); }; put(); $('#ask').oninput = e => { s.q = e.target.value.trim(); save(); put(); }; $('#again').onclick = () => { s.a = []; s.in = false; save(); draw(); scrollTo(0, 0); $('#me').focus({ preventScroll: true }); }; }
    else $('#me').oninput = e => { S.me = e.target.value.trim().slice(0, 40); save(); };
  };
  $('#sh').onsubmit = e => {
    e.preventDefault(); if (s.in) return;
    if (!S.me) { $('#hm').textContent = L('Write your name first.', 'اكتب اسمك أولًا.'); $('#me').focus(); return; }
    if (qGaps(n, s)) return;
    const score = count(marksOf(h, s.a)); s.in = true; s.k++; s.d = isoDay(); s.best = Math.max(s.best ?? 0, score); save();
    if (score >= n * .6) award('c-' + h.i, 20, L('Class homework done.', 'أنجزت واجب الصف.'));
    draw(); $('#side').scrollIntoView({ block: 'nearest' }); scrollTo(0, 0); $('[data-copy]').focus({ preventScroll: true });
  };
  draw();
}

// ---------- teacher side ----------
const room = () => S.tea ||= { name: '', cls: '', roll: '', hw: [], got: {}, draft: null };
const rollNames = () => { const seen = new Set(); return room().roll.split('\n').map(s => s.trim().slice(0, 40)).filter(s => s && !seen.has(nameKey(s)) && seen.add(nameKey(s))).slice(0, 100); };
const answersOf = id => room().got[id] ||= [];
const who = a => a.u + '/' + nameKey(a.s);
// Takes any pasted chat text, files every answer it can read and says what happened.
function takeAnswers(str) {
  const tea = room(), r = { ok: 0, same: 0, bad: 0, lost: 0, hw: 0 };
  const codes = readCodes(str);
  for (const [k, d] of codes) if (k === 'H' && d && !tea.hw.some(h => h.i === d.i)) { tea.hw.unshift(d); r.hw++; }
  for (const [k, d] of codes) {
    if (!d) r.bad++; if (k === 'H' || !d) continue;
    const h = tea.hw.find(h => h.i === d.i); if (!h || d.a.length !== h.q.length) { r.lost++; continue; }
    const list = answersOf(h.i), old = list.findIndex(a => who(a) === who(d)), was = list[old];
    if (was && (d.k < was.k || JSON.stringify({ ...was, re: undefined }) === JSON.stringify(d))) { r.same++; continue; }
    if (was) list[old] = { ...d, re: was.re }; else list.push(d); r.ok++;
  }
  save();
  return [r.ok && L(`Answers added: ${r.ok}.`, `إجابات أُضيفت: ${r.ok}.`), r.hw && L(`Homework added: ${r.hw}.`, `واجبات أُضيفت: ${r.hw}.`), r.same && L(`Already here: ${r.same}.`, `موجودة من قبل: ${r.same}.`), r.bad && L(`Cut short, ask for the whole message again: ${r.bad}.`, `رسائل ناقصة، اطلبها كاملة مرة أخرى: ${r.bad}.`), r.lost && L(`For a homework that is not in this browser: ${r.lost}. Paste that homework’s own message first.`, `لواجب غير موجود في هذا المتصفح: ${r.lost}. الصق رسالة ذلك الواجب أولًا.`)].filter(Boolean).join(' ') || L('There is no answer code in this text. Paste the whole message from the student.', 'لا يوجد رمز إجابات في هذا النص. الصق رسالة الطالب كاملة.');
}
const pasteBox = () => `<form class="send" id="take"><h3>${L('Add students’ answers', 'أضف إجابات الطلاب')}</h3><label for="ans">${L('Paste one message, or many together', 'الصق رسالة واحدة أو عدة رسائل معًا')}</label><textarea id="ans" rows="6" dir="auto"></textarea><button>${L('Mark them', 'صحّحها')}</button><p id="am" role="status">${G.took ? G.took : ''}</p></form>`;
const wirePaste = redraw => { G.took = ''; $('#take').onsubmit = e => { e.preventDefault(); const y = scrollY; G.took = takeAnswers($('#ans').value); redraw(); scrollTo(0, y); $('#ans').focus({ preventScroll: true }); }; };
function teacherPage(id) {
  const h = room().hw.find(h => h.i === id);
  if (id === 'new') teacherNew(); else if (h) teacherResults(h); else teacherHome();
}
// One row per student: everyone on the list, then anyone else who sent answers.
function markBook() {
  const tea = room(), rows = new Map(), hw = [...tea.hw].reverse();
  hw.forEach((h, j) => answersOf(h.i).forEach(a => { const key = who(a); if (!rows.has(key)) rows.set(key, { name: a.s, m: [] }); rows.get(key).m[j] = count(marksOf(h, a.a)); }));
  const names = new Set([...rows.values()].map(r => nameKey(r.name))), all = [...rows.values(), ...rollNames().filter(s => !names.has(nameKey(s))).map(name => ({ name, m: [] }))];
  all.forEach(r => { let got = 0, of = 0; hw.forEach((h, j) => { if (r.m[j] != null) { got += r.m[j]; of += h.q.length; } }); r.pct = of ? Math.round(got / of * 100) : null; });
  return { hw, rows: all.sort((a, b) => a.name.localeCompare(b.name, lang)) };
}
function teacherHome() {
  const tea = room(), roll = rollNames(), book = markBook();
  main.innerHTML = `<section class="title" style="--c:#0b6b57"><a class="back" href="#class">${L('← Class', '→ الصف')}</a><h1>${L('Teacher’s room', 'غرفة المعلم')}</h1><p>${L('Homework, answers and marks are saved in this browser only.', 'تُحفظ الواجبات والإجابات والعلامات في هذا المتصفح فقط.')}</p></section>
  <section class="band"><div class="wrap troom"><div><div class="head"><h2>${L('Homework', 'الواجبات')}</h2><a class="btn" href="#teacher-new">${tea.draft?.t || tea.draft?.q.length ? L('Continue your homework', 'تابع كتابة الواجب') : L('Make a homework', 'أنشئ واجبًا')}</a></div>
    ${tea.hw.length ? `<ul class="clist">${tea.hw.map(h => { const n = answersOf(h.i).length, late = h.d && h.d < isoDay(); return `<li><a href="#teacher-${h.i}"><b dir="auto">${esc(h.t)}</b><span>${[L(`Questions: ${h.q.length}`, `الأسئلة: ${h.q.length}`), h.d && (late ? L('Was due ', 'كان موعده ') + longDate(h.d) : dueText(h.d))].filter(Boolean).join(' · ')}</span></a><em class="${n ? 'ok' : ''}">${roll.length ? L(`${n} of ${roll.length} in`, `سلّم ${n} من ${roll.length}`) : L(`${n} in`, `سلّم ${n}`)}</em></li>`; }).join('')}</ul>` : `${teacherSays(`<ol class="how"><li>${L('Make a homework: explain the topic and choose questions.', 'أنشئ واجبًا: اشرح الموضوع واختر الأسئلة.')}</li><li>${L('Copy the message and send it to your class chat.', 'انسخ الرسالة وأرسلها إلى محادثة الصف.')}</li><li>${L('Paste the answers students send back. They are marked for you.', 'الصق الإجابات التي يرسلها الطلاب، فتُصحَّح تلقائيًا.')}</li></ol>`)}`}</div>
    <aside>${pasteBox()}<form class="send plain" id="about"><h3>${L('About your class', 'عن صفك')}</h3><label for="tn">${L('Your name', 'اسمك')}</label><input id="tn" maxlength="40" autocomplete="off" value="${esc(tea.name)}"><label for="tc">${L('Class', 'الصف')}</label><input id="tc" maxlength="40" autocomplete="off" value="${esc(tea.cls)}"><label for="tr">${L('Students, one name on each line (optional)', 'الطلاب، اسم في كل سطر (اختياري)')}</label><textarea id="tr" rows="5" dir="auto">${esc(tea.roll)}</textarea><p>${L('With the names, you can see who has not handed in yet.', 'بوجود الأسماء تعرف من لم يسلّم بعد.')}</p></form></aside></div></section>
  ${book.hw.length && book.rows.length ? `<section class="band tight"><div class="wrap"><div class="head"><h2>${L('Mark book', 'سجل العلامات')}</h2><button class="w" id="xl">${L('Copy for Excel', 'انسخ إلى {Excel}')}</button></div><div class="tablebox" tabindex="0" role="region" aria-label="${L('Mark book, scrolls sideways', 'سجل العلامات، يُمرَّر أفقيًا')}"><table class="book"><thead><tr><th scope="col">${L('Student', 'الطالب')}</th>${book.hw.map(h => `<th scope="col"><a href="#teacher-${h.i}" dir="auto">${esc(h.t)}</a></th>`).join('')}<th scope="col">${L('Average', 'المعدل')}</th></tr></thead><tbody>${book.rows.map(r => `<tr><th scope="row" dir="auto">${esc(r.name)}</th>${book.hw.map((h, j) => { const m = r.m[j]; return `<td class="${m == null ? 'none' : m >= h.q.length * .6 ? 'hi' : 'lo'}">${m == null ? L('Not in', 'لم يسلّم') : ltr(`${m}/${h.q.length}`)}</td>`; }).join('')}<td><b>${r.pct == null ? '–' : ltr(r.pct + '%')}</b></td></tr>`).join('')}</tbody></table></div></div></section>` : ''}`;
  for (const [id, k, max] of [['#tn', 'name', 40], ['#tc', 'cls', 40], ['#tr', 'roll', 4000]]) $(id).oninput = e => { tea[k] = e.target.value.slice(0, max); save(); };
  $('#tr').onchange = () => { const y = scrollY; teacherHome(); scrollTo(0, y); };
  wirePaste(teacherHome);
  const safe = s => /^[=+\-@\t]/.test(s) ? "'" + s : s;   // a spreadsheet must not run a name as a formula
  if ($('#xl')) $('#xl').onclick = () => copy([[L('Student', 'الطالب'), ...book.hw.map(h => safe(h.t) + ` (${L('out of', 'من')} ${h.q.length})`), L('Average', 'المعدل')], ...book.rows.map(r => [safe(r.name), ...book.hw.map((_, j) => r.m[j] ?? ''), r.pct == null ? '' : r.pct + '%'])].map(r => r.join('\t')).join('\n'));
}

function teacherNew() {
  const tea = room(), d = tea.draft ||= { t: '', m: '', l: '', d: '', q: [] }; G.bank ??= 'atoms';
  main.innerHTML = `<section class="title" style="--c:#0b6b57"><a class="back" href="#teacher">${L('← Teacher’s room', '→ غرفة المعلم')}</a><h1>${L('Make a homework', 'أنشئ واجبًا')}</h1><p>${L('It is saved as you write.', 'يُحفظ أثناء الكتابة.')}</p></section>
  <section class="band"><div class="wrap maker"><div>
    <div class="card"><h2>${L('Teach it', 'اشرح')}</h2><label for="ht">${L('Title', 'العنوان')}</label><input id="ht" maxlength="80" autocomplete="off" value="${esc(d.t)}"><label for="hx">${L('Explain the topic to your students (optional)', 'اشرح الموضوع لطلابك (اختياري)')}</label><textarea id="hx" rows="5" maxlength="1000" dir="auto">${esc(d.m)}</textarea><div class="pairs"><div><label for="hl">${L('Lesson to read first', 'درس يُقرأ أولًا')}</label><select id="hl"><option value="">${L('No lesson', 'بلا درس')}</option>${COURSES.map(c => `<optgroup label="${esc(c.name)}">${c.lessons.map((l, i) => `<option value="${c.id}-${i + 1}" ${d.l === `${c.id}-${i + 1}` ? 'selected' : ''}>${l.t}</option>`).join('')}</optgroup>`).join('')}</select></div><div><label for="hd">${L('Due date', 'موعد التسليم')}</label><input id="hd" type="date" value="${d.d}"></div></div></div>
    <div class="card"><h2>${L('Choose questions', 'اختر الأسئلة')}</h2><div class="kinds" id="tabs">${COURSES.map(c => `<button type="button" data-bank="${c.id}" style="--c:${c.color};color:${c.on}">${c.name}</button>`).join('')}</div><div id="bank"></div></div>
    <form class="card" id="own"><h2>${L('Write your own question', 'اكتب سؤالك')}</h2><div class="pairs"><div><label for="ok">${L('Type', 'النوع')}</label><select id="ok"><option value="c">${L('Choose the answer', 'اختيار من متعدد')}</option><option value="n">${L('Type a number', 'كتابة عدد')}</option></select></div><div></div></div><label for="oq">${L('Question', 'السؤال')}</label><textarea id="oq" rows="2" maxlength="300" dir="auto"></textarea><div class="pairs"><div><label for="oa">${L('Right answer', 'الإجابة الصحيحة')}</label><input id="oa" maxlength="90" autocomplete="off" dir="auto"></div>
      ${[1, 2, 3].map(i => `<div class="isc"><label for="o${i}">${i > 1 ? L(`Wrong answer ${i} (optional)`, `إجابة خاطئة ${i} (اختياري)`) : L('Wrong answer 1', 'إجابة خاطئة 1')}</label><input id="o${i}" maxlength="90" autocomplete="off" dir="auto"></div>`).join('')}<div class="isn" hidden><label for="ou">${L('Unit (optional)', 'الوحدة (اختياري)')}</label><input id="ou" maxlength="12" autocomplete="off" dir="ltr"></div></div><p class="isn" hidden>${L('Answers within 1% of yours count as right.', 'تُقبل الإجابات التي لا يتجاوز فرقها عن إجابتك 1%.')}</p><label for="ow">${L('Explanation shown after marking (optional)', 'شرح يظهر بعد التصحيح (اختياري)')}</label><textarea id="ow" rows="2" maxlength="300" dir="auto"></textarea><div class="row"><button>${L('Add this question', 'أضف هذا السؤال')}</button><span id="om" role="status" class="bad"></span></div></form>
  </div><aside><div class="card sticky"><h2>${L('Your sheet', 'ورقتك')}</h2><div id="picked"></div><button type="button" id="make">${L('Finish and get the message', 'أنهِ الواجب واحصل على الرسالة')}</button><p id="mm" role="status" class="bad"></p></div></aside></div></section>`;
  const keep = () => save(), full = () => { if (d.q.length < 15) return false; toast(L('A sheet can hold 15 questions.', 'تتسع الورقة لـ15 سؤالًا.')); return true; };
  const picked = () => { $('#mm').textContent = ''; $('#picked').innerHTML = d.q.length ? `<ol class="picked">${d.q.map((r, i) => `<li><span dir="auto">${qView(r).q}</span><button type="button" class="w" data-off="${i}" aria-label="${L(`Remove question ${i + 1}`, `احذف السؤال ${i + 1}`)}">${L('Remove', 'احذف')}</button></li>`).join('')}</ol>` : `<p>${L('Tick questions or write your own. They appear here.', 'اختر أسئلة أو اكتب سؤالك، فتظهر هنا.')}</p>`;
    $$('[data-off]').forEach(b => b.onclick = () => { d.q.splice(+b.dataset.off, 1); keep(); picked(); bank(); $('#make').focus({ preventScroll: true }); }); };
  const bank = () => {
    const c = COURSES.find(c => c.id === G.bank), refs = [...(HOMEWORK.find(h => h.id === c.id)?.q || []).map((_, i) => `s:${c.id}:${i}`), ...c.lessons.flatMap((l, i) => l.q.map((_, j) => `l:${c.id}:${i}:${j}`))];
    $('#bank').innerHTML = refs.map(r => { const x = qView(r); return `<label class="bq"><input type="checkbox" data-ref="${r}" ${d.q.includes(r) ? 'checked' : ''}><span><span>${x.q}</span><small>${L('Answer', 'الإجابة')}: ${rightText(x)}</small></span></label>`; }).join('');
    $$('[data-bank]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bank === G.bank));
    $$('[data-ref]').forEach(x => x.onchange = () => { if (x.checked) { if (full()) { x.checked = false; return; } d.q.push(x.dataset.ref); } else d.q = d.q.filter(r => r !== x.dataset.ref); keep(); picked(); });
  };
  $$('[data-bank]').forEach(b => b.onclick = () => { G.bank = b.dataset.bank; bank(); });
  $('#ht').oninput = e => { d.t = e.target.value; $('#mm').textContent = ''; keep(); }; $('#hx').oninput = e => { d.m = e.target.value; keep(); }; $('#hl').onchange = e => { d.l = e.target.value; keep(); }; $('#hd').onchange = e => { d.d = e.target.value; keep(); };
  const kind = () => { const c = $('#ok').value === 'c'; $$('.isc').forEach(x => x.hidden = !c); $$('.isn').forEach(x => x.hidden = c); }; $('#ok').onchange = kind;
  $('#own').onsubmit = e => {
    e.preventDefault(); const v = id => $(id).value.trim(), k = $('#ok').value, say = (s, f) => { $('#om').textContent = s; $(f).focus(); };
    if (!v('#oq')) return say(L('Write the question.', 'اكتب السؤال.'), '#oq'); if (!v('#oa')) return say(L('Write the right answer.', 'اكتب الإجابة الصحيحة.'), '#oa');
    if (k === 'n' && (!isNum(v('#oa')) || plain(v('#oa')).length > 16)) return say(L('The answer must be a number, such as 0.25.', 'يجب أن تكون الإجابة عددًا، مثل 0.25.'), '#oa');
    const wrong = ['#o1', '#o2', '#o3'].map(v).filter(Boolean); if (k === 'c' && !wrong.length) return say(L('Write at least one wrong answer.', 'اكتب إجابة خاطئة واحدة على الأقل.'), '#o1');
    if (k === 'c' && new Set([v('#oa'), ...wrong]).size !== wrong.length + 1) return say(L('Two answers are the same.', 'توجد إجابتان متطابقتان.'), '#oa');
    if (full()) return; const q = cleanQ([k, v('#oq'), k === 'c' ? [v('#oa'), ...wrong] : plain(v('#oa')), v('#ow'), k === 'n' ? v('#ou') : '']); if (!q) return;
    d.q.push(q); keep(); picked(); ['#oq', '#oa', '#o1', '#o2', '#o3', '#ou', '#ow'].forEach(id => { $(id).value = ''; }); $('#om').textContent = ''; toast(L('Question added.', 'أُضيف السؤال.')); $('#oq').focus();
  };
  $('#make').onclick = () => {
    if (!d.t.trim()) { $('#mm').textContent = L('Give the homework a title.', 'اكتب عنوانًا للواجب.'); $('#ht').focus(); return; } if (!d.q.length) { $('#mm').textContent = L('Add at least one question.', 'أضف سؤالًا واحدًا على الأقل.'); return; }
    const h = cleanHomework({ i: newId(), ...d, n: tea.name, c: tea.cls }); if (!h) return; tea.hw.unshift(h); tea.draft = null; save(); location.hash = 'teacher-' + h.i;
  };
  picked(); bank();
}

function teacherResults(h) {
  const tea = room(), list = answersOf(h.i), n = h.q.length, views = h.q.map(qView), marks = list.map(a => marksOf(h, a.a)), missing = rollNames().filter(s => !list.some(a => nameKey(a.s) === nameKey(s)));
  const rate = h.q.map((_, i) => marks.filter(m => m[i]).length), avg = list.length ? Math.round(marks.reduce((t, m) => t + count(m), 0) / list.length / n * 100) : 0;
  main.innerHTML = `<section class="title" style="--c:#0b6b57"><a class="back" href="#teacher">${L('← Teacher’s room', '→ غرفة المعلم')}</a><h1 dir="auto">${esc(h.t)}</h1><p>${[L(`Questions: ${n}`, `الأسئلة: ${n}`), h.d && L('Due ', 'الموعد: ') + longDate(h.d), list.length && L(`Handed in: ${list.length}`, `سلّموا: ${list.length}`), list.length && `${L('Average', 'المعدل')} ${ltr(avg + '%')}`].filter(Boolean).join(' · ')}</p></section>
  <section class="band"><div class="wrap troom"><div>${list.length ? `<h2>${L('How each question went', 'نتيجة كل سؤال')}</h2><ol class="rates">${views.map((x, i) => { const p = Math.round(rate[i] / list.length * 100); return `<li><span dir="auto">${x.q}</span><div class="ratebar" aria-hidden="true"><i class="${p < 60 ? 'lo' : ''}" style="width:${p}%"></i></div><small>${L(`${rate[i]} of ${list.length} right`, `أصاب ${rate[i]} من ${list.length}`)}${p < 60 ? `. <b>${L('Teach this again', 'أعد شرح هذا')}</b>` : ''}</small></li>`; }).join('')}</ol>
    <h2>${L('Students', 'الطلاب')}</h2><div class="pupils">${list.map((a, k) => { const m = marks[k], sc = count(m); return `<details ${a.q && !a.re ? 'open' : ''}><summary><b class="mk ${sc >= n * .6 ? 'hi' : 'lo'}">${ltr(`${sc}/${n}`)}</b><span><bdi>${esc(a.s)}</bdi><small>${[a.k > 1 && L(`Try ${a.k}`, `المحاولة ${a.k}`), h.d && a.d > h.d && L('Handed in late', 'سلّم متأخرًا'), a.q && L('Asked a question', 'لديه سؤال')].filter(Boolean).join(' · ')}</small></span></summary><div>${a.q ? `<p class="asked" dir="auto">${esc(a.q)}</p>` : ''}${sc === n ? `<p>${L('Everything is right.', 'كل الإجابات صحيحة.')}</p>` : `<ul class="slips">${m.map((ok, i) => { const x = views[i], v = a.a[i]; return ok ? '' : `<li><b>${i + 1}</b><span>${L('Answered', 'أجاب')}: <bdi>${x.k === 'c' ? x.o[v] ?? '–' : esc(v || '–')}</bdi><br>${L('Right answer', 'الإجابة الصحيحة')}: ${rightText(x)}</span></li>`; }).join('')}</ul>`}<label for="re${k}">${L('Your reply', 'ردك')}</label><textarea id="re${k}" data-re="${k}" rows="2" maxlength="600" dir="auto">${esc(a.re || '')}</textarea><div class="row"><button type="button" data-send="${k}">${L('Copy the reply', 'انسخ الرد')}</button><button type="button" class="w" data-gone="${k}">${L('Remove these answers', 'احذف هذه الإجابات')}</button></div></div></details>`; }).join('')}</div>` : teacherSays(`<p style="margin:0">${L('Your homework is ready. Copy the message, send it to your class, and paste their answers here when they come back.', 'واجبك جاهز. انسخ الرسالة وأرسلها إلى صفك، ثم الصق إجابات الطلاب هنا عندما تصلك.')}</p>`)}
    ${missing.length ? `<h2>${L('Not handed in yet', 'لم يسلّموا بعد')}</h2><p class="missing">${missing.map(s => `<bdi>${esc(s)}</bdi>`).join('')}</p>` : ''}</div>
    <aside>${sendBox('msg', L('Message for your class', 'رسالة لصفك'), L('Send all of it, together with the link to this website.', 'أرسلها كاملة مع رابط هذا الموقع.'))}${pasteBox()}<div class="send plain" id="more"><div class="row"><button type="button" class="w" id="see">${L('See it as a student', 'شاهده كطالب')}</button><button type="button" class="w" id="del">${L('Delete this homework', 'احذف هذا الواجب')}</button></div></div></aside></div></section>`;
  $('#msg').value = homeworkMessage(h); wireCopy(); wirePaste(() => teacherResults(h));
  $$('[data-re]').forEach(x => x.oninput = () => { list[+x.dataset.re].re = x.value.trim(); save(); });
  $$('[data-send]').forEach(b => b.onclick = () => { const a = list[+b.dataset.send]; copy(`${a.s}: ${h.t}\n${L('Your mark: ', 'علامتك: ')}${count(marks[+b.dataset.send])}/${n}${a.re ? '\n' + a.re : ''}`); });
  $$('[data-gone]').forEach(b => b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L('Press again to remove', 'اضغط مرة أخرى للحذف'); return; } const y = scrollY; list.splice(+b.dataset.gone, 1); save(); teacherResults(h); scrollTo(0, y); });
  $('#see').onclick = () => { addClass(h); location.hash = 'class-' + h.i; };
  $('#del').onclick = () => { $('#more').innerHTML = `<p>${L(`Delete this homework and the ${list.length} answers you added?`, `هل تريد حذف هذا الواجب والإجابات التي أضفتها (${list.length})؟`)}</p><div class="row"><button type="button" id="yes">${L('Delete', 'احذف')}</button><button type="button" class="w" id="no">${L('Keep it', 'احتفظ به')}</button></div>`; $('#yes').onclick = () => { tea.hw = tea.hw.filter(x => x !== h); delete tea.got[h.i]; save(); location.hash = 'teacher'; }; $('#no').onclick = () => { const y = scrollY; teacherResults(h); scrollTo(0, y); }; $('#no').focus(); };
}
