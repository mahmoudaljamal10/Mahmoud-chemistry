// Homework and tasks: three tasks a day with a streak, seven marked homework sheets, a daily review, and the learner's own list.
// Text pairs are [English, Arabic]. {…} keeps a formula or number left-to-right.

// ---------- daily tasks ----------
// k: prefix of the things that count, n: how many are needed, max: how many exist
const TASKS = [
  { k: 'v', n: 5, max: () => 1e9, to: () => 'homework-review', art: 'review', c: '#d9a6ee', t: ['Answer five review questions', 'أجب عن خمسة أسئلة مراجعة'] },
  { k: 'l', n: 1, max: () => COURSES.reduce((n, c) => n + c.lessons.length, 0), to: () => { const x = nextLesson(); return x ? `lesson-${x[0].id}-${x[1]}` : 'courses'; }, art: 'atoms', c: '#8a1258', t: ['Play one lesson', 'العب درسًا واحدًا'] },
  { k: 'b', n: 2, max: () => EQUATIONS.length, to: () => 'game-balance', art: 'balance', c: '#ffd21f', t: ['Balance two equations', 'وازن معادلتين'] },
  { k: 'i', n: 2, max: () => IONS.length, to: () => 'game-ions', art: 'ions', c: '#8a1258', t: ['Build two compounds in Ion match', 'ابنِ مركبين في مطابقة الأيونات'] },
  { k: 'a', n: 2, max: () => ATOMS.length, to: () => 'game-atom', art: 'atom', c: '#f7a8c4', t: ['Build two atoms', 'ابنِ ذرتين'] },
  { k: 'r', n: 3, max: () => REACTIONS.length, to: () => 'lab-mix', art: 'mix', c: '#f7a8c4', t: ['Find three new reactions', 'اكتشف ثلاثة تفاعلات جديدة'] },
  { k: 'x', n: 1, max: () => EXPERIMENTS.length, to: () => 'lab-experiment', art: 'experiment', c: '#1787d1', t: ['Complete one experiment', 'أكمل تجربة واحدة'] },
  { k: 'u', n: 1, max: () => TOOLS.length, to: () => 'lab-tools', art: 'tools', c: '#ffd21f', t: ['Master one lab tool', 'أتقن أداة مخبرية واحدة'] },
  { k: 'k', n: 3, max: () => FACTS.length, to: () => 'lab-facts', art: 'facts', c: '#8ed0f7', t: ['Check three claims in the Fact lab', 'تحقق من ثلاث عبارات في مختبر الحقائق'] },
  { k: 'f', n: 1, max: () => FLAMES.length, to: () => 'lab-flame', art: 'flame', c: '#3d0a2b', t: ['Identify one metal by its flame', 'تعرّف على فلز واحد من لون لهبه'] },
  { k: 'o', n: 3, max: () => 24, to: () => 'life', art: 'life', c: '#ffd21f', t: ['Find three things in Chemistry in life', 'اكتشف ثلاثة أشياء في الكيمياء في الحياة'] }
];
const isoDay = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// hash() alone keeps similar words in order, so stir it before using it to shuffle.
const stir = s => { let h = hash(s); h = Math.imul(h ^ h >>> 16, 0x45d9f3b); h = Math.imul(h ^ h >>> 16, 0x45d9f3b); return (h ^ h >>> 16) >>> 0; };
const shuffle = (list, seed) => list.map((x, i) => [stir(seed + '/' + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// A newcomer always gets a lesson as one of the three.
const pickTasks = d => { const open = shuffle(TASKS.slice(1), d).filter(t => t.max() - doneCount(t.k + '-') >= t.n), l = open.find(t => t.k === 'l'); return doneCount('l-') < 7 ? [l, TASKS[0], open.find(t => t !== l)] : [TASKS[0], ...open.slice(0, 2)]; };
// The review only asks about lessons already finished, topped up from Start here, so a beginner never meets something new in it.
function pickReview(d) {
  if (S.rv?.d !== d) { const all = COURSES.flatMap(c => c.lessons.flatMap((l, i) => l.q.map((_, j) => ({ r: [c.id, i, j], ok: S.done[`l-${c.id}-${i + 1}`] })))), done = all.filter(x => x.ok), pool = done.length >= 5 ? done : [...done, ...all.filter(x => !x.ok && x.r[0] === 'start')]; S.rv = { d, list: shuffle(pool.map(x => x.r), d).slice(0, 5) }; save(); }
  return S.rv.list.map(([id, i, j]) => { const c = COURSES.find(c => c.id === id); return { c, q: c.lessons[i].q[j] }; });
}
// Today's list is chosen once a day. It only offers things that are not finished yet; the review is always there.
function daily() {
  const d = isoDay();
  if (S.day?.d !== d) {
    const list = pickTasks(d);
    S.day = { d, list: list.map(t => t.k), base: Object.fromEntries(list.map(t => [t.k, doneCount(t.k + '-')])) }; save();
  }
  return S.day.list.map(k => { const t = TASKS.find(t => t.k === k), ok = !!S.done[`d-${d}-${k}`]; return { ...t, ok, p: ok ? t.n : Math.max(0, Math.min(t.n, doneCount(k + '-') - S.day.base[k])) }; });
}
const streak = () => { const has = new Set(S.days || []); let n = 0, i = has.has(isoDay()) ? 0 : 1; while (has.has(isoDay(i))) { n++; i++; } return n; };
// Called after anything is earned: pays finished tasks and the practical part of homework.
function checkTasks() {
  let msg = '';
  for (const t of daily()) if (!t.ok && t.p >= t.n) { S.done[`d-${S.day.d}-${t.k}`] = 1; S.xp += 10; msg = L(`+10 XP. Task done: ${t.t[0]}.`, `حصلت على 10 نقاط. أنجزت مهمة: ${t.t[1]}.`); }
  for (const h of HOMEWORK) if (!S.done['wd-' + h.id] && doneCount(h.lab.k + '-') >= h.lab.n) { S.done['wd-' + h.id] = 1; S.xp += 10; msg ||= L('+10 XP. Homework practical done.', 'حصلت على 10 نقاط. أنجزت الجزء العملي من الواجب.'); }
  if (!(S.days ||= []).includes(S.day.d) && daily().every(t => t.ok)) { S.days = [...S.days, S.day.d].slice(-400); msg = L(`All of today’s tasks are done. Streak: ${streak()}.`, `أنجزت كل مهام اليوم. أيام متتالية: ${streak()}.`); }
  if (msg) { save(); setTimeout(() => toast(msg), 1500); }
}
const taskCards = () => daily().map(t => `<a class="job ${t.ok ? 'ok' : ''}" href="#${t.to()}"><div class="pic" style="--c:${t.c}">${ART[t.art]}</div><div><b>${T(t.t)}</b><div class="meter" aria-hidden="true">${Array.from({ length: t.n }, (_, i) => `<i class="${i < t.p ? 'on' : ''}"></i>`).join('')}</div><span>${t.ok ? L('Done', 'تم') : L(`${t.p} of ${t.n}, 10 XP`, `${t.p} من ${t.n}، 10 نقاط`)}</span></div></a>`).join('');

// ---------- homework sheets ----------
// c = choose (first option is right), n = number [answer, tolerance, unit], f = formula. lab = practical part, counted by prefix.
const HOMEWORK = [
  { id: 'start', lab: { k: 'o', n: 3, to: 'life-kitchen', t: ['Find three things in Chemistry in life.', 'اكتشف ثلاثة أشياء في الكيمياء في الحياة.'] }, q: [
    ['c', ['Which of these is **not** matter?', 'أي هذه **ليست** مادة؟'], [['Music', 'الموسيقى'], ['Air', 'الهواء'], ['A stone', 'الحجر'], ['Milk', 'الحليب']], ['Music has no weight and takes up no space.', 'لا وزن للموسيقى ولا تشغل مكانًا.']],
    ['c', ['Steam from a kettle is water in which form?', 'البخار الخارج من الغلاية ماء في أي حالة؟'], [['Gas', 'غاز'], ['Solid', 'صلب'], ['Liquid', 'سائل']], ['Its tiny pieces fly far apart.', 'قطعه الصغيرة متباعدة وتطير في كل اتجاه.']],
    ['n', ['How many hydrogen atoms are in one {CH4} molecule?', 'كم ذرة هيدروجين في جزيء {CH4} واحد؟'], [4, 0], ['The small 4 comes just after H, so it counts hydrogen.', 'الرقم الصغير 4 يأتي بعد {H} مباشرة، فهو يعدّ الهيدروجين.']],
    ['n', ['How many oxygen atoms are in {2H2O}?', 'كم ذرة أكسجين في {2H2O}؟'], [2, 0], ['Two molecules, with one oxygen atom in each.', 'جزيئان، وفي كل منهما ذرة أكسجين واحدة.']],
    ['c', ['Which one makes something **new**?', 'أي هذه ينتج شيئًا **جديدًا**؟'], [['A candle burning', 'احتراق شمعة'], ['Ice melting', 'انصهار الجليد'], ['Cutting an apple in half', 'قطع تفاحة إلى نصفين']], ['Burning turns the wax into new gases.', 'يحوّل الاحتراق الشمع إلى غازات جديدة.']]] },
  { id: 'atoms', lab: { k: 'a', n: 3, to: 'game-atom', t: ['Build three atoms in Atom builder.', 'ابنِ ثلاث ذرات في باني الذرات.'] }, q: [
    ['n', ['An atom has 17 protons and 18 neutrons. What is its mass number?', 'ذرة فيها 17 بروتونًا و18 نيوترونًا. ما عددها الكتلي؟'], [35, 0], ['Mass number = protons + neutrons = 17 + 18 = 35.', 'العدد الكتلي = البروتونات + النيوترونات، أي {17 + 18 = 35}.']],
    ['n', ['Aluminium has 13 protons. How many neutrons are in aluminium-27?', 'في الألمنيوم 13 بروتونًا. كم نيوترونًا في ألمنيوم-27؟'], [14, 0], ['27 − 13 = 14 neutrons.', '{27 − 13 = 14} نيوترونًا.']],
    ['n', ['Oxygen has 8 protons. How many electrons does the ion {O^2-} have?', 'في الأكسجين 8 بروتونات. كم إلكترونًا في الأيون {O^2-}؟'], [10, 0], ['A charge of 2− means two extra electrons: 8 + 2 = 10.', 'الشحنة السالبة الثنائية تعني إلكترونين إضافيين: {8 + 2 = 10}.']],
    ['c', ['Which two atoms are isotopes of the same element?', 'أي ذرتين نظيران للعنصر نفسه؟'], [['6 protons and 6 neutrons; 6 protons and 8 neutrons', '6 بروتونات و6 نيوترونات؛ و6 بروتونات و8 نيوترونات'], ['6 protons and 8 neutrons; 7 protons and 7 neutrons', '6 بروتونات و8 نيوترونات؛ و7 بروتونات و7 نيوترونات'], ['8 protons and 8 neutrons; 6 protons and 8 neutrons', '8 بروتونات و8 نيوترونات؛ و6 بروتونات و8 نيوترونات']], ['Isotopes have the same number of protons and different numbers of neutrons.', 'النظائر لها عدد البروتونات نفسه وتختلف في عدد النيوترونات.']],
    ['c', ['A sodium atom loses one electron. What is its charge now?', 'فقدت ذرة صوديوم إلكترونًا واحدًا. ما شحنتها الآن؟'], [['+1', '{+1}'], ['−1', '{−1}'], ['0', '0'], ['+11', '{+11}']], ['It still has 11 protons but only 10 electrons, so the charge is +1.', 'ما زال فيها 11 بروتونًا، لكن 10 إلكترونات فقط، فشحنتها {+1}.']]] },
  { id: 'table', lab: { k: 'h', n: 1, to: 'game-hunt', t: ['Find five or more elements in Element hunt.', 'جد خمسة عناصر أو أكثر في صيد العناصر.'] }, q: [
    ['c', ['Potassium is in group 1. Which element reacts most like it?', 'البوتاسيوم في المجموعة 1. أي عنصر يتفاعل بطريقة تشبهه أكثر؟'], [['Sodium', 'الصوديوم'], ['Argon', 'الأرغون'], ['Calcium', 'الكالسيوم'], ['Bromine', 'البروم']], ['Sodium is in group 1 too. Both have one outer electron.', 'الصوديوم في المجموعة 1 أيضًا، ولكل منهما إلكترون خارجي واحد.']],
    ['n', ['Magnesium is in group 2. How many electrons are in its outer shell?', 'المغنيسيوم في المجموعة 2. كم إلكترونًا في غلافه الخارجي؟'], [2, 0], ['For groups 1 and 2, the group number is the number of outer electrons.', 'في المجموعتين 1 و2، رقم المجموعة يساوي عدد الإلكترونات الخارجية.']],
    ['c', ['Which of these is a noble gas?', 'أي هذه العناصر غاز نبيل؟'], [['Neon', 'النيون'], ['Nitrogen', 'النيتروجين'], ['Chlorine', 'الكلور'], ['Hydrogen', 'الهيدروجين']], ['Neon is in group 18. Its outer shell is full, so it hardly reacts.', 'النيون في المجموعة 18، وغلافه الخارجي ممتلئ، لذلك لا يكاد يتفاعل.']],
    ['c', ['Going down group 1, the metals become…', 'عند النزول في المجموعة 1 تصبح الفلزات…'], [['more reactive', 'أكثر نشاطًا'], ['less reactive', 'أقل نشاطًا'], ['gases', 'غازات']], ['The outer electron is farther from the nucleus, so it is lost more easily.', 'يبتعد الإلكترون الخارجي عن النواة فيسهل فقده.']],
    ['n', ['Open the periodic table. What is the atomic number of iron?', 'افتح الجدول الدوري. ما العدد الذري للحديد؟'], [26, 0], ['Iron, {Fe}, is element 26.', 'الحديد {Fe} هو العنصر رقم 26.']]] },
  { id: 'bonds', lab: { k: 'i', n: 3, to: 'game-ions', t: ['Build three compounds in Ion match.', 'ابنِ ثلاثة مركبات في مطابقة الأيونات.'] }, q: [
    ['c', ['What kind of bonding holds {NaCl} together?', 'ما نوع الترابط في {NaCl}؟'], [['Ionic', 'أيوني'], ['Covalent', 'تساهمي'], ['Metallic', 'فلزي']], ['A metal gives electrons to a non-metal, and the opposite charges attract.', 'يمنح الفلز إلكترونات للافلز، ثم تتجاذب الشحنات المتعاكسة.']],
    ['f', ['Write the formula of magnesium chloride. The ions are {Mg^2+} and {Cl^-}.', 'اكتب صيغة كلوريد المغنيسيوم. الأيونان هما {Mg^2+} و{Cl^-}.'], 'MgCl2', ['One 2+ needs two 1− ions: {MgCl2}.', 'شحنة موجبة ثنائية تحتاج إلى أيونين بشحنة سالبة أحادية: {MgCl2}.']],
    ['f', ['Write the formula of aluminium oxide. The ions are {Al^3+} and {O^2-}.', 'اكتب صيغة أكسيد الألمنيوم. الأيونان هما {Al^3+} و{O^2-}.'], 'Al2O3', ['Two 3+ ions balance three 2− ions: {Al2O3}.', 'أيونان بشحنة {3+} يعادلان ثلاثة أيونات بشحنة {2−}: {Al2O3}.']],
    ['n', ['How many pairs of electrons are shared in a nitrogen molecule, {N2}?', 'كم زوجًا من الإلكترونات مشتركًا في جزيء النيتروجين {N2}؟'], [3, 0], ['Each nitrogen atom needs three more electrons, so they share three pairs: a triple bond.', 'تحتاج كل ذرة نيتروجين إلى ثلاثة إلكترونات، فتتشاركان ثلاثة أزواج: رابطة ثلاثية.']],
    ['c', ['Why does copper conduct electricity?', 'لماذا يوصل النحاس الكهرباء؟'], [['Some of its electrons are free to move', 'لأن بعض إلكتروناته حرة الحركة'], ['Its atoms are free to move', 'لأن ذراته حرة الحركة'], ['It is made of molecules', 'لأنه مكوّن من جزيئات']], ['In a metal, outer electrons are shared by the whole piece and can flow.', 'في الفلز تتشارك القطعة كلها الإلكترونات الخارجية، فتستطيع أن تتدفق.']]] },
  { id: 'reactions', lab: { k: 'r', n: 3, to: 'lab-mix', t: ['Find three reactions at the mixing bench.', 'اكتشف ثلاثة تفاعلات على طاولة المزج.'] }, q: [
    ['n', ['{2H2 + O2 -> 2H2O}. How many hydrogen atoms are on each side?', '{2H2 + O2 -> 2H2O}. كم ذرة هيدروجين في كل طرف؟'], [4, 0], ['2 × 2 = 4 on the left, and 2 × 2 = 4 on the right.', '{2 × 2 = 4} في الطرف الأيسر، و{2 × 2 = 4} في الطرف الأيمن.']],
    ['n', ['{Mg + ?HCl -> MgCl2 + H2}. Which number replaces the question mark?', '{Mg + ?HCl -> MgCl2 + H2}. ما العدد الذي يحل محل علامة السؤال؟'], [2, 0], ['The right side has two Cl and two H, so two {HCl} are needed.', 'في الطرف الأيمن ذرتا {Cl} وذرتا {H}، لذلك نحتاج إلى جزيئي {HCl}.']],
    ['c', ['A reaction makes its beaker warm. What is it called?', 'تفاعل يجعل الكأس دافئًا. ماذا يُسمى؟'], [['Exothermic', 'طارد للحرارة'], ['Endothermic', 'ماص للحرارة'], ['Catalytic', 'حفزي']], ['Exothermic reactions give out energy to their surroundings.', 'التفاعلات الطاردة للحرارة تطلق طاقة إلى محيطها.']],
    ['c', ['What does a catalyst do?', 'ماذا يفعل العامل الحفاز؟'], [['Speeds the reaction up and is not used up', 'يسرّع التفاعل ولا يُستهلك'], ['Makes more product in the end', 'يزيد كمية الناتج النهائية'], ['Heats the reactants', 'يسخّن المتفاعلات']], ['It offers a route with lower activation energy. The amount of product stays the same.', 'يوفر مسارًا بطاقة تنشيط أقل، وتبقى كمية الناتج كما هي.']],
    ['c', ['Zinc goes into blue copper sulfate. It turns brown and the blue fades. What type of reaction is this?', 'وُضع الخارصين في كبريتات النحاس الزرقاء، فاكتسى بالبني وبهت الأزرق. ما نوع هذا التفاعل؟'], [['Displacement', 'إحلال'], ['Neutralisation', 'تعادل'], ['Combustion', 'احتراق']], ['Zinc is more reactive, so it takes the place of copper in the solution.', 'الخارصين أنشط، فيحل محل النحاس في المحلول.']]] },
  { id: 'moles', lab: { k: 'b', n: 3, to: 'game-balance', t: ['Balance three equations in Balance it.', 'وازن ثلاث معادلات في لعبة وازن المعادلة.'] }, q: [
    ['n', ['What is the molar mass of {CO2}? Use C = 12 and O = 16.', 'ما الكتلة المولية لغاز {CO2}؟ استخدم {C = 12} و{O = 16}.'], [44, .1, 'g/mol'], ['12 + 2 × 16 = 44 g/mol.', '{12 + 2 × 16 = 44 g/mol}.']],
    ['n', ['How many moles are in 36 g of water? Its molar mass is 18 g/mol.', 'كم مولًا في {36 g} من الماء؟ كتلته المولية {18 g/mol}.'], [2, .01, 'mol'], ['36 ÷ 18 = 2 mol.', '{36 ÷ 18 = 2 mol}.']],
    ['n', ['What is the mass of 0.50 mol of {NaCl}? Its molar mass is 58.5 g/mol.', 'ما كتلة {0.50 mol} من {NaCl}؟ كتلته المولية {58.5 g/mol}.'], [29.25, .1, 'g'], ['0.50 × 58.5 = 29.25 g.', '{0.50 × 58.5 = 29.25 g}.']],
    ['n', ['0.20 mol of salt is dissolved to make 0.50 L of solution. What is the concentration?', 'أُذيب {0.20 mol} من الملح ليتكوّن {0.50 L} من المحلول. ما التركيز؟'], [.4, .005, 'mol/L'], ['0.20 ÷ 0.50 = 0.40 mol/L.', '{0.20 ÷ 0.50 = 0.40 mol/L}.']],
    ['c', ['About how many particles are in one mole?', 'كم جسيمًا تقريبًا في المول الواحد؟'], [['6.02 × 10²³', '{6.02 × 10²³}'], ['6.02 × 10²', '{6.02 × 10²}'], ['1 000 000', '{1 000 000}']], ['This is the Avogadro constant.', 'هذا هو ثابت أفوغادرو.']]] },
  { id: 'acids', lab: { k: 't', n: 1, to: 'lab-titration', t: ['Solve the titration in the lab.', 'أنجز المعايرة في المختبر.'] }, q: [
    ['c', ['A liquid has a pH of 3. What is it?', 'سائل رقمه الهيدروجيني 3. ما هو؟'], [['Acidic', 'حمضي'], ['Neutral', 'متعادل'], ['Alkaline', 'قلوي']], ['Below 7 is acidic at room temperature.', 'ما دون 7 حمضي عند درجة حرارة الغرفة.']],
    ['c', ['What do {HCl} and {NaOH} make together?', 'ماذا ينتج من {HCl} و{NaOH} معًا؟'], [['Salt and water', 'ملح وماء'], ['Salt and hydrogen', 'ملح وهيدروجين'], ['Only water', 'ماء فقط']], ['{HCl + NaOH -> NaCl + H2O}. This is neutralisation.', '{HCl + NaOH -> NaCl + H2O}. هذا تفاعل تعادل.']],
    ['n', ['How many times more {H^+} is there at pH 4 than at pH 6?', 'كم مرة يزيد تركيز {H^+} عند رقم هيدروجيني 4 عنه عند 6؟'], [100, 0], ['Each pH step is 10 times, so two steps are 10 × 10 = 100.', 'كل درجة تعني 10 مرات، فالدرجتان {10 × 10 = 100}.']],
    ['n', ['25.0 mL of 0.100 mol/L {NaOH} exactly neutralises 20.0 mL of {HCl}. What is the concentration of the acid?', 'يتعادل {25.0 mL} من {NaOH} تركيزه {0.100 mol/L} تمامًا مع {20.0 mL} من {HCl}. ما تركيز الحمض؟'], [.125, .002, 'mol/L'], ['They react one to one: 0.100 × 25.0 ÷ 20.0 = 0.125 mol/L.', 'يتفاعلان بنسبة واحد إلى واحد: {0.100 × 25.0 ÷ 20.0 = 0.125 mol/L}.']],
    ['c', ['Which gas fizzes out when an acid meets a carbonate?', 'أي غاز ينطلق عندما يلتقي حمض بكربونات؟'], [['Carbon dioxide', 'ثاني أكسيد الكربون'], ['Hydrogen', 'الهيدروجين'], ['Oxygen', 'الأكسجين']], ['It turns limewater cloudy.', 'وهو يعكّر ماء الجير.']]] }
];
const pair = p => rich(lang === 'ar' ? p[1] : p[0]);   // unlike T(), keeps {…} so formulas get their small numbers
const plain = s => String(s ?? '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[٫,]/g, '.').replace(/\s+/g, '');
const hwRight = ([k, , a], v) => k === 'c' ? v === 0 : k === 'f' ? plain(v) === a : /^[+-]?\d*\.?\d+$/.test(plain(v)) && Math.abs(+plain(v) - a[0]) <= a[1] + 1e-9;
const hwState = id => (S.hw ||= {})[id] ||= { a: [], in: false, best: null };
const stars = n => `<span class="stars" role="img" aria-label="${L(`${n} of 5`, `${n} من 5`)}">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="-24 -24 48 48" aria-hidden="true"><path d="M0-21l6 14 15 1.500-11.500 10 3.500 15L0 11.500-13 19.500l3.500-15L-21-5.500l15-1.500z" fill="${i <= n ? '#ffd21f' : 'none'}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`).join('')}</span>`;

// One question, ready to draw: q, o and why are safe HTML; raw is what hwRight() marks.
const qSheet = r => ({ k: r[0], q: pair(r[1]), o: r[0] === 'c' ? r[2].map(pair) : [], order: r[0] === 'c' ? r[2].map((_, j) => j).sort((x, y) => hash(r[1][0] + r[2][x][0]) - hash(r[1][0] + r[2][y][0])) : [], unit: r[0] === 'n' && r[2][2] || '', why: pair(r[3]), raw: r });
const qField = (x, i, v, done, ok) => `<fieldset class="hq ${done ? (ok ? 'right' : 'wrong') : ''}"><legend><span class="num">${i + 1}</span><span dir="auto">${x.q}</span></legend>${x.k === 'c' ? x.order.map(j => `<button type="button" class="opt ${done ? (v === j ? (j ? 'no' : 'yes') : '') : v === j ? 'sel' : ''}" data-h="${i}" data-j="${j}" aria-pressed="${v === j}" ${done ? 'disabled' : ''}><span>${x.o[j]}</span></button>`).join('') : `<div class="row"><label for="h${i}">${x.k === 'f' ? L('Formula', 'الصيغة') : L('Answer', 'الإجابة')}</label><input id="h${i}" data-in="${i}" dir="ltr" maxlength="16" autocomplete="off" spellcheck="false" autocapitalize="off" ${x.k === 'n' ? 'inputmode="decimal"' : ''} value="${esc(v ?? '')}" ${done ? 'disabled' : ''}>${x.unit ? `<span>${ltr(esc(x.unit))}</span>` : ''}</div>`}${done ? `<p class="note2" dir="auto">${ok ? L('Correct.', 'صحيح.') : L('Not right.', 'غير صحيح.')} ${x.why}</p>` : ''}</fieldset>`;
function qWire(s) {   // s.a holds the answers
  $$('[data-h]').forEach(b => b.onclick = () => { s.a[+b.dataset.h] = +b.dataset.j; save(); $$(`[data-h="${b.dataset.h}"]`).forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); });
  $$('[data-in]').forEach(x => x.oninput = () => { s.a[+x.dataset.in] = x.value; save(); });
}
function qGaps(n, s) {   // true when something is still empty; says which and moves there
  const gaps = Array.from({ length: n }, (_, i) => i).filter(i => s.a[i] == null || String(s.a[i]).trim() === ''); if (!gaps.length) return false;
  $('#hm').textContent = L(`Still empty: ${gaps.map(i => i + 1).join(', ')}.`, `أسئلة لم تُجب بعد: ${gaps.map(i => i + 1).join('، ')}.`); $(`[data-in="${gaps[0]}"],[data-h="${gaps[0]}"]`).focus(); return true;
}
const longDate = d => new Date(d + 'T12:00').toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const dueText = (due, ok) => !due ? '' : due === isoDay() ? L('Due today', 'موعده اليوم') : due === isoDay(-1) ? L('Due tomorrow', 'موعده غدًا') : (due < isoDay() && !ok ? L('Late: ', 'متأخر: ') : L('Due ', 'الموعد: ')) + longDate(due);

function homework(id) {
  if (id === 'review') return hwReview();
  const h = HOMEWORK.find(h => h.id === id); if (h) return hwSheet(h);
  const n = streak(), has = new Set(S.days || []);
  main.innerHTML = `<section class="title" style="--c:#0b6b57"><h1>${L('Homework and tasks', 'الواجبات والمهام')}</h1><p>${L('A little every day. Your answers are saved in this browser.', 'قليل كل يوم. تُحفظ إجاباتك في هذا المتصفح.')}</p></section>
  <section class="band"><div class="wrap"><div class="todaygrid"><div><h2>${L('Today', 'اليوم')}</h2><div class="jobs">${taskCards()}</div></div>
    <aside class="streak"><h3>${n ? L(`${n}-day streak`, `أيام متتالية: ${n}`) : L('Start a streak', 'ابدأ سلسلة أيام')}</h3><p>${L('Finish all of today’s tasks to fill a tube.', 'أنجز كل مهام اليوم لتملأ أنبوبًا.')}</p><svg viewBox="0 0 430 190" role="img" aria-label="${L(`${[0, 1, 2, 3, 4, 5, 6].filter(i => has.has(isoDay(i))).length} of the last 7 days complete`, `اكتمل ${[0, 1, 2, 3, 4, 5, 6].filter(i => has.has(isoDay(i))).length} من آخر 7 أيام`)}">${[6, 5, 4, 3, 2, 1, 0].map((b, i) => { const x = 24 + i * 58, on = has.has(isoDay(b)), c = ['#e0245e', '#f26a1b', '#ffd21f', '#8ac926', '#0b9f7f', '#1787d1', '#8a4bbd'][i]; return `<path d="M${x} 20v118a17 17 0 0 0 34 0V20" fill="#ffffff22"/>${on ? `<path d="M${x} 54q8-8 17 0t17 0v84a17 17 0 0 1-34 0z" fill="${c}"/><circle cx="${x + 12}" cy="86" r="4" fill="#fff" opacity=".7"/><circle cx="${x + 22}" cy="112" r="5" fill="#fff" opacity=".7"/>` : ''}<path d="M${x} 20v118a17 17 0 0 0 34 0V20M${x - 6} 20h46" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${b ? '' : `<path d="M${x + 17} 164l10 15h-20z" fill="#ffd21f" stroke="#ffd21f" stroke-width="4" stroke-linejoin="round"/>`}`; }).join('')}<path d="M6 96h418v16H6z" fill="#2b0a1d"/></svg></aside></div></div></section>
  <section class="band tight"><div class="wrap"><div class="head"><h2>${L('Homework sheets', 'أوراق الواجب')}</h2><p>${L('Five questions and one practical. Hand it in to see your mark.', 'خمسة أسئلة وجزء عملي. سلّمها لترى علامتك.')}</p></div><div class="sheets">${HOMEWORK.map(h => { const c = COURSES.find(c => c.id === h.id), s = (S.hw || {})[h.id], filled = s?.a.filter(x => x != null && x !== '').length; return `<a class="hw" href="#homework-${h.id}" style="--c:${c.color};--o:${c.on}"><div class="hwtop"><h3>${c.name}</h3>${ART[c.id]}</div><div class="hwbody">${s?.best != null ? `${stars(s.best)}<b>${L(`Best mark ${s.best} of 5`, `أفضل علامة ${s.best} من 5`)}</b>` : `<b>${filled ? L(`Started: ${filled} of 5 answered`, `بدأت: أجبت عن ${filled} من 5`) : L('Not started', 'لم تبدأ')}</b>`}<span>${S.done['wd-' + h.id] ? L('Practical done', 'أُنجز الجزء العملي') : L('Practical to do', 'بقي الجزء العملي')}</span></div></a>`; }).join('')}</div></div></section>
  <section class="band tight"><div class="wrap"><div class="mine"><div><h2>${L('My own list', 'قائمتي الخاصة')}</h2><p>${L('Add homework your teacher gave you, and tick it off when it is done.', 'أضف واجبًا أعطاك إياه معلمك، وضع علامة عليه عندما تنجزه.')}</p><form id="mf2"><label for="mt">${L('What do you need to do?', 'ماذا عليك أن تفعل؟')}</label><input id="mt" maxlength="120" autocomplete="off" required><label for="md">${L('Due date (optional)', 'موعد التسليم (اختياري)')}</label><input id="md" type="date"><button>${L('Add to my list', 'أضف إلى قائمتي')}</button></form></div><div id="ml"></div></div></div></section>`;
  const list = () => {
    const my = S.my ||= [], t = isoDay(), order = my.map((_, i) => i).sort((a, b) => my[a].ok - my[b].ok || (my[a].due || '9') .localeCompare(my[b].due || '9'));
    $('#ml').innerHTML = my.length ? `<ul class="mylist">${order.map(i => { const m = my[i]; return `<li class="${m.ok ? 'ok' : ''} ${m.due && m.due < t && !m.ok ? 'late' : ''}"><label><input type="checkbox" data-tick="${i}" ${m.ok ? 'checked' : ''}><span><b dir="auto">${esc(m.t)}</b>${m.due ? `<small>${dueText(m.due, m.ok)}</small>` : ''}</span></label><button class="w" data-del="${i}" aria-label="${L('Remove', 'احذف')}: ${esc(m.t)}">${L('Remove', 'احذف')}</button></li>`; }).join('')}</ul>` : `<div class="empty">${ART.homework}<p>${L('Nothing on your list yet.', 'لا شيء في قائمتك بعد.')}</p></div>`;
    $$('[data-tick]').forEach(x => x.onchange = () => { my[+x.dataset.tick].ok = x.checked ? 1 : 0; save(); const i = x.dataset.tick; list(); $(`[data-tick="${i}"]`).focus({ preventScroll: true }); });
    $$('[data-del]').forEach(x => x.onclick = () => { my.splice(+x.dataset.del, 1); save(); list(); $('#mt').focus({ preventScroll: true }); });
  };
  $('#mf2').onsubmit = e => { e.preventDefault(); const t = $('#mt').value.trim(); if (!t) return; if (S.my.length >= 50) return toast(L('Your list is full. Remove something first.', 'قائمتك ممتلئة. احذف شيئًا أولًا.')); S.my.push({ t: t.slice(0, 120), due: $('#md').value, ok: 0 }); save(); $('#mt').value = ''; $('#md').value = ''; list(); $('#mt').focus(); };
  list();
}

function hwSheet(h) {
  const c = COURSES.find(c => c.id === h.id), s = hwState(h.id);
  main.innerHTML = `<section class="title" style="--c:${c.color};--o:${c.on}"><a class="back" href="#homework">${L('← Homework and tasks', '→ الواجبات والمهام')}</a><h1>${L(`Homework: ${c.name}`, `واجب: ${c.name}`)}</h1></section><section class="band"><div class="wrap sheetgrid"><form class="sheet" id="sh" novalidate></form><aside id="side"></aside></div></section>`;
  const draw = () => {
    const marks = h.q.map((q, i) => hwRight(q, s.a[i])), score = marks.filter(Boolean).length;
    $('#sh').innerHTML = `${s.in ? `<div class="grade ${score >= 3 ? 'pass' : ''}" role="status"><b>${ltr(`${score}/5`)}</b><div>${stars(score)}<p>${score === 5 ? L('Full marks. Excellent work!', 'علامة كاملة. عمل ممتاز!') : score >= 3 ? L('Good work. Read the notes in red, then try for 5.', 'عمل جيد. اقرأ الملاحظات بالأحمر ثم حاول الوصول إلى 5.') : L('Not there yet. Read the notes, then try again.', 'لم تصل بعد. اقرأ الملاحظات ثم حاول مرة أخرى.')}</p></div></div>` : ''}${h.q.map((q, i) => qField(qSheet(q), i, s.a[i], s.in, marks[i])).join('')}<div class="row handin">${s.in ? `<button type="button" id="again">${score === 5 ? L('Do it again', 'أعد الحل') : L('Try again', 'حاول مرة أخرى')}</button><a class="btn w" href="#homework">${L('Back to homework', 'عودة إلى الواجبات')}</a>` : `<button>${L('Hand in', 'سلّم الواجب')}</button><span id="hm" role="status"></span>`}</div>`;
    const p = Math.min(h.lab.n, doneCount(h.lab.k + '-')), ok = p >= h.lab.n;
    $('#side').innerHTML = `${buddy(s.in ? (score >= 3 ? 'happy' : 'oops') : 'think', s.in ? (score >= 3 ? L('I knew you could do it!', 'كنت أعرف أنك تستطيع!') : L('Let’s look at it again together.', 'لنراجعه معًا مرة أخرى.')) : L('Take your time. Your answers are saved as you go.', 'خذ وقتك. تُحفظ إجاباتك أولًا بأول.'))}<div class="task ${ok ? 'ok' : ''}"><small>${ok ? L('Practical done', 'أُنجز الجزء العملي') : L('Practical, 10 XP', 'الجزء العملي، 10 نقاط')}</small><p>${T(h.lab.t)}</p><p style="margin-top:8px!important">${L(`${p} of ${h.lab.n}`, `${p} من ${h.lab.n}`)}</p></div><div class="row"><a class="btn" href="#${h.lab.to}">${L('Open the practical', 'افتح الجزء العملي')}</a><a class="btn w" href="#course-${h.id}">${L('Play the lessons', 'العب الدروس')}</a></div>`;
    qWire(s);
    if ($('#again')) $('#again').onclick = () => { s.a = []; s.in = false; save(); draw(); scrollTo(0, 0); $('#sh input,#sh button').focus({ preventScroll: true }); };
  };
  $('#sh').onsubmit = e => {
    e.preventDefault(); if (s.in) return;
    if (qGaps(h.q.length, s)) return;
    const score = h.q.filter((q, i) => hwRight(q, s.a[i])).length; s.in = true; s.best = Math.max(s.best ?? 0, score); save();
    if (score >= 3) award('w-' + h.id, 30, L('Homework passed.', 'اجتزت الواجب.')); if (score === 5) award('wp-' + h.id, 20, L('Full marks!', 'علامة كاملة!'));
    draw(); scrollTo(0, 0); $('#again').focus({ preventScroll: true });
  };
  draw();
}

// Five questions, new every day.
function hwReview() {
  const d = isoDay(), five = pickReview(d);
  main.innerHTML = `<section class="title" style="--c:#7a2a86"><a class="back" href="#homework">${L('← Homework and tasks', '→ الواجبات والمهام')}</a><h1>${L('Today’s review', 'مراجعة اليوم')}</h1><p>${L('Five questions about what you have learned so far. They change every day.', 'خمسة أسئلة عمّا تعلمته حتى الآن، تتغير كل يوم.')}</p></section><section class="band"><div class="wrap"><div class="quiz" id="rv"></div><div class="row" id="re"></div></div></section>`;
  if (G.rev?.d !== d) G.rev = { d, pick: five.map((_, i) => S.done[`v-${d}-${i}`] ? 0 : null) };
  const draw = () => {
    $('#rv').innerHTML = five.map(({ c, q: [q, o, why] }, i) => { const p = G.rev.pick[i], order = shuffle(o.map((_, k) => k), d + 'q' + i); return `<fieldset class="revq"><legend><small>${c.name}</small>${rich(q)}</legend>${order.map(k => `<button class="opt ${p === k ? (k ? 'no' : 'yes') : ''}" data-q="${i}" data-k="${k}" ${p === 0 ? 'disabled style="opacity:1"' : ''}><span>${opt(o[k])}</span></button>`).join('')}<p role="status" class="${p === 0 ? 'good' : 'bad'}">${p == null ? '' : p === 0 ? `${L('Correct.', 'صحيح.')} ${rich(why)}` : L('Not that one. Try again.', 'ليست هذه. حاول مرة أخرى.')}</p></fieldset>`; }).join('');
    const n = G.rev.pick.filter(p => p === 0).length; $('#re').innerHTML = n === 5 ? `<b>${L('Review finished. New questions tomorrow.', 'انتهت المراجعة. أسئلة جديدة غدًا.')}</b><a class="btn" href="#homework">${L('Back to today’s tasks', 'عودة إلى مهام اليوم')}</a>` : `<span>${L(`${n} of 5 answered`, `أجبت عن ${n} من 5`)}</span>`;
    $$('.opt').forEach(b => b.onclick = () => { const i = +b.dataset.q; G.rev.pick[i] = +b.dataset.k; if (!+b.dataset.k) award(`v-${d}-${i}`, 2, L('Correct.', 'إجابة صحيحة.')); draw(); $(`[data-q="${i}"][data-k="${b.dataset.k}"]`)?.focus(); });
  };
  draw();
}
const PAPER = `<path d="M56 14h120v126H56z" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M80 14v126" stroke="#e0245e" stroke-width="3"/><path d="M92 44h68M92 70h68M92 96h46" stroke="#8ed0f7" stroke-width="6" stroke-linecap="round"/>`;
ART.homework = art('0 0 260 150', `${PAPER}<path d="M96 108l12 13 24-28" stroke="#0b8f73" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(196 74) rotate(24)"><path d="M-11-58h22v88L0 54-11 30z" fill="#ffd21f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-11-58h22v16h-22z" fill="#f7a8c4" stroke="${K}" stroke-width="5"/><path d="M-4 44L0 54l4-10z" fill="${K}"/></g>`);
ART.review = art('0 0 260 150', [['#f26a1b', -16, 82], ['#1787d1', 12, 176], ['#fff', -3, 130]].map(([c, r, x]) => `<g transform="translate(${x} 78) rotate(${r})"><rect x="-42" y="-54" width="84" height="108" rx="10" fill="${c}" stroke="${K}" stroke-width="5"/></g>`).join('') + `<path d="M116 62a15 15 0 1 1 21 14q-7 4-7 14" fill="none" stroke="#8a1258" stroke-width="10" stroke-linecap="round"/><circle cx="130" cy="107" r="6.500" fill="#8a1258"/>`);
ART.progress = art('0 0 260 150', `<path d="M92 20h76v34a38 38 0 0 1-76 0z" fill="#ffd21f" stroke="${K}" stroke-width="5"/><path d="M92 30H68q0 34 28 36M168 30h24q0 34-28 36" fill="none" stroke="${K}" stroke-width="7"/><path d="M122 92h16v22h-16z" fill="#e8a400" stroke="${K}" stroke-width="5"/><path d="M96 114h68v20H96z" fill="#8a1258" stroke="${K}" stroke-width="5"/><path d="M130 30l6 13 14 1.500-10.500 9 3 14-12.500-7.500-12.500 7.500 3-14-10.500-9 14-1.500z" fill="#fff"/>`);
