// Teach Mahmoud: one method that joins the courses and the laboratory.
// Each course has a question Mahmoud gets wrong. The learner makes a guess, tests it with two jars side by side, zooms in to the atoms,
// and then teaches Mahmoud. He goes away and does exactly what he was taught, so a wrong explanation fails in front of you.
// Text pairs are [English, Arabic] and go through tx(), as in the lessons.
const TEACH = (() => {
  // ---------- drawing help: every bench picture fits 240 x 230 ----------
  const shell = (d, w = 5) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const box = (x, y, w, h, c, r = 0, s = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${K}" stroke-width="${s}"/>`;
  const disc = (x, y, r, c, s = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="${s}"/>`;
  const say = (x, y, t, z = 18, c = K) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${c}">${t}</text>`;
  const table = '<path d="M0 206h240v24H0z" fill="#ffd21f"/><path d="M0 206h240v6H0z" fill="#fff0a3"/>';
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const blend = (a, b, t) => `rgb(${[0, 1, 2].map(i => Math.round(parseInt(a.substr(1 + i * 2, 2), 16) * (1 - t) + parseInt(b.substr(1 + i * 2, 2), 16) * t)).join()})`;
  const pot = (h, c, inside = '') => `<path d="M52 ${200 - h}h136v${h - 12}a12 12 0 0 1-12 12H64a12 12 0 0 1-12-12z" fill="${c}"/>${inside}${shell('M44 62q8 0 8 10v116a12 12 0 0 0 12 12h112a12 12 0 0 0 12-12V72q0-10 8-10')}`;

  // ---------- close-up drawings, inside a round lens of radius 100 ----------
  const jigs = (list, f) => list.map(([x, y, r = 0], i) => `<g class="jig" style="--t:${1.3 + i % 4 * .35}s"><g transform="translate(${x} ${y}) rotate(${r})">${f(i)}</g></g>`).join('');
  const waters = (list, s = .5) => jigs(list, () => molAt('H2O', 0, 0, s, 0));
  const WET = [[-66, -44, 20], [-8, -74, 200], [58, -50, 100], [78, 12, 300], [-80, 18, 140], [-40, 66, 40], [22, 74, 250], [66, 60, 10]];
  const crumb = c => `<path d="M0-15L13-7V8L0 16-13 8V-7z" fill="${c}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const grid = (cols, rows, d, f) => many(cols * rows, i => { const c = i % cols, r = Math.floor(i / cols); return `<g transform="translate(${(c - (cols - 1) / 2) * d} ${(r - (rows - 1) / 2) * d})">${f(c, r)}</g>`; });
  const ion = (e, s, r) => atomAt(0, 0, r, e, s);
  const thing = p => `<g transform="translate(-78 -78) scale(1.56)">${PIC[p]()}</g>`;
  const rings = (n, r0, d, cnt) => many(n, i => { const r = r0 + i * d; return `<circle r="${r}" fill="none" stroke="${K}" stroke-opacity=".45" stroke-width="2.5"/>${many(cnt[i], k => { const a = k / cnt[i] * 6.283 + i; return disc((r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1), 4.5, '#1787d1', 2); })}`; });

  // ---------- numbers behind the benches ----------
  const sugarTime = s => Math.round(240 * (s[0] ? .25 : 1) * (s[1] ? .2 : 1) * (s[2] ? .4 : 1));
  const PNE = s => [[6, 7, 8][s[0]], [7, 8][s[1]], [6, 7, 8][s[2]]];
  const SIZE = [[[3, 128], [9, 57]], [[11, 166], [17, 102]], [[19, 203], [35, 120]]];   // covalent radii in pm
  const el = z => ELEMENTS[z - 1];
  const strength = s => [1, 2, 4][s[0]] / [1, 2][s[1]];
  const lemonPh = s => [[2.8, 3.4], [4.5, 8]][s[0]][s[1]];

  // ---------- the seven questions ----------
  // f: what can be changed [name, options]; i: how the two jars start; r: result of a setting {v: compared, t: shown}; pic(setting, 0 to 1)
  const Q = [
    { id: 'start', lab: ['lab-experiment', ['Do an experiment', 'نفّذ تجربة']], c: '#58d9b3',
      q: ['How do you make sugar disappear into tea faster?', 'كيف تجعل السكر يذوب في الشاي أسرع؟'],
      idea: ['Use one big lump and wait. Big things are fast!', 'ضع قطعة كبيرة وانتظر. الأشياء الكبيرة سريعة!'],
      g: [['Hot tea, stirred, with loose sugar', 'شاي ساخن مع التحريك وسكر ناعم'], ['A big lump in cold tea', 'قطعة كبيرة في شاي بارد'], ['It always takes the same time', 'يستغرق الوقت نفسه دائمًا']],
      f: [[['Tea', 'الشاي'], [['Cold', 'بارد'], ['Hot', 'ساخن']]], [['Spoon', 'الملعقة'], [['Leave it', 'بلا تحريك'], ['Stir', 'حرّك']]], [['Sugar', 'السكر'], [['Lumps', 'مكعبات'], ['Loose', 'ناعم']]]],
      i: [[0, 0, 0], [0, 0, 0]], go: ['Drop the sugar in', 'أسقط السكر'], dur: sugarTime,
      r: s => ({ v: sugarTime(s), t: [`{${sugarTime(s)}} seconds`, `{${sugarTime(s)}} ${sugarTime(s) < 11 ? 'ثوانٍ' : 'ثانية'}`] }),
      pic: ([hot, stir, loose], p) => `${table}${pot(118, blend('#d98a3a', '#c06f22', hot))}${hot ? many(3, i => `<path class="bub" style="animation-delay:-${i * .5}s" d="M${86 + i * 34} 70q-8-10 0-20t0-20" stroke="#a88d9b" stroke-width="6" fill="none" stroke-linecap="round"/>`) : `${box(66, 84, 30, 28, '#e6f6ff', 5, 3)}${box(140, 88, 28, 26, '#e6f6ff', 5, 3)}`}
        ${loose ? many(26, i => i / 26 < 1 - p ? `<circle cx="${84 + i * 17 % 72}" cy="${194 - Math.floor(i / 9) * 8 - i % 2 * 3}" r="4.5" fill="#fff" stroke="#c3ced8"/>` : '') : p < 1 ? [[78, 0], [108, 0], [138, 0]].map(([x]) => { const z = 26 * (1 - p) ** .5; return box(x + 13 - z / 2, 197 - z, z, z, '#fff', 3, 2.5); }).join('') : ''}
        ${many(14, i => p > i / 14 * .9 ? `<circle cx="${66 + i * 41 % 110}" cy="${98 + i * 29 % 90}" r="2.6" fill="#fff" opacity=".85"/>` : '')}${stir ? `<g transform="rotate(${(p > 0 && p < 1 ? Math.sin(p * 40) * 13 : 9).toFixed(1)} 120 40)"><path d="M120 18v130" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M120 18v130" stroke="#cfd8dc" stroke-width="5" stroke-linecap="round"/><ellipse cx="120" cy="158" rx="12" ry="17" fill="#cfd8dc" stroke="${K}" stroke-width="3"/></g>` : ''}`,
      z: [[['10 cm', '10 سم'], ['The sugar seems to be gone.', 'يبدو أن السكر قد اختفى.']], [['1 mm', '1 مم'], ['One grain. It is packed with sugar pieces.', 'حبة واحدة. إنها مليئة بقطع السكر المتراصة.']], [['0.000001 mm', '0.000001 مم'], ['Water pieces bump the sugar pieces and carry them away.', 'تصدم قطع الماء قطع السكر وتحملها بعيدًا.']]],
      zs: [1, 0, 1], zp: .75, zoom: [() => grid(7, 7, 27, () => crumb('#f7a8c4')), () => waters(WET) + jigs([[-30, -26, 0], [34, -14, 20], [-12, 26, 50], [34, 32, 10]], () => crumb('#f7a8c4'))],
      ask: ['The pink ones are sugar. What happened to them?', 'القطع الوردية هي السكر. ماذا حدث لها؟'], a: [[['They spread out', 'انتشرت'], ['Yes. Still there, only too small and spread out to see.', 'نعم. ما زالت موجودة، لكنها صغيرة ومتباعدة فلا نراها.']], [['They are gone', 'اختفت'], ['Look again. Can you see pink pieces?', 'انظر مرة أخرى. هل ترى قطعًا وردية؟']], [['They became water', 'صارت ماء'], ['Look again. The pink ones look different from water.', 'انظر مرة أخرى. القطع الوردية تختلف عن الماء.']]],
      s: ['Sugar [[solution|dissolves]] faster when the tea is _0_, because hot water pieces _1_.', '[[solution|يذوب]] السكر أسرع عندما يكون الشاي _0_، لأن قطع الماء الساخن _1_.'],
      o: [[['hot', 'ساخنًا'], ['cold', 'باردًا'], ['very still', 'ساكنًا تمامًا']], [['hit the sugar harder and more often', 'تصدم السكر بقوة أكبر ومرات أكثر'], ['burn the sugar away', 'تحرق السكر'], ['are bigger', 'أكبر حجمًا']]],
      job: ['Grandma wants sweet tea before her bus leaves!', 'تريد الجدة شايًا محلّى قبل أن تنطلق حافلتها!'], act: p => p[0] === 0 ? [1, 1, 1] : p[0] === 1 ? [0, 1, 0] : [0, 0, 0],
      bad: [[0, ['I made it cold. She is still waiting for the lumps!', 'أعددته باردًا. ما زالت تنتظر ذوبان المكعبات!'], ['I did not touch it. The bus has left!', 'لم ألمسه. غادرت الحافلة!']], [0, ['It is fast, but I told Grandma her sugar was burned. She tasted it: still sweet!', 'كان سريعًا، لكنني قلت للجدة إن السكر احترق. ذاقته فوجدته حلوًا!'], ['It is fast, but I looked for bigger water pieces. Hot or cold, they are the same size!', 'كان سريعًا، لكنني بحثت عن قطع ماء أكبر. ساخنة أو باردة، حجمها واحد!']]],
      win: ['Hot, stirred and loose: ready in seconds. Grandma caught her bus!', 'ساخن مع التحريك وسكر ناعم: جاهز في ثوانٍ. لحقت الجدة بحافلتها!'] },

    { id: 'atoms', lab: ['game-atom', ['Play Atom builder', 'العب بنّاء الذرة']], c: '#ea5f9c',
      q: ['What turns one element into another?', 'ما الذي يحوّل عنصرًا إلى عنصر آخر؟'],
      idea: ['Add anything to an atom and you get a new element!', 'أضف أي شيء إلى الذرة وستحصل على عنصر جديد!'],
      g: [['Changing the protons', 'تغيير البروتونات'], ['Changing the neutrons', 'تغيير النيوترونات'], ['Changing the electrons', 'تغيير الإلكترونات']],
      f: [[['Protons', 'البروتونات'], [['{6}', '{6}'], ['{7}', '{7}'], ['{8}', '{8}']]], [['Neutrons', 'النيوترونات'], [['{7}', '{7}'], ['{8}', '{8}']]], [['Electrons', 'الإلكترونات'], [['{6}', '{6}'], ['{7}', '{7}'], ['{8}', '{8}']]]],
      i: [[0, 0, 0], [0, 0, 0]], go: ['Build both atoms', 'ابنِ الذرتين'],
      r: s => { const [p, n, e] = PNE(s), q = p - e; return { v: p, t: [`${el(p).en}, mass {${p + n}}, charge {${q > 0 ? '+' : ''}${q}}`.replace('-', '−'), `${el(p).ar}، الكتلة {${p + n}}، الشحنة {${q > 0 ? '+' : ''}${q}}`.replace('-', '−')] }; },
      pic: (s, t) => { const [p, n, e] = PNE(s), all = p + n; return `<g transform="translate(120 112)"><circle r="54" fill="none" stroke="#a88d9b" stroke-width="2.5"/><circle r="92" fill="none" stroke="#a88d9b" stroke-width="2.5"/>${many(e, k => { const o = k < 2, a = (o ? k / 2 : (k - 2) / (e - 2)) * 6.283 + t * (o ? 6 : 3); return disc(((o ? 54 : 92) * Math.cos(a)).toFixed(1), ((o ? 54 : 92) * Math.sin(a)).toFixed(1), 8, '#1787d1'); })}
        ${many(all, k => { if (t && k / all > t * 1.4) return ''; const d = 9.6 * Math.sqrt(k), a = k * 2.4, pr = Math.floor((k + 1) * p / all) > Math.floor(k * p / all); return `<g transform="translate(${(d * Math.cos(a)).toFixed(1)} ${(d * Math.sin(a)).toFixed(1)})">${disc(0, 0, 9.5, pr ? '#f26a1b' : '#cbb9c4', 2)}${pr ? '<path d="M-4 0h8M0-4v8" stroke="#fff" stroke-width="2.6"/>' : ''}</g>`; })}</g>${t >= 1 ? `${box(8, 8, 52, 46, KINDS[el(p).kind][1], 8, 3)}${say(34, 41, el(p).sym, 28)}` : ''}`; },
      z: [[['10 cm', '10 سم'], ['A pencil. The dark part is carbon.', 'قلم رصاص. الجزء الداكن من الكربون.']], [['0.000001 mm', '0.000001 مم'], ['The carbon atoms sit side by side like honeycomb.', 'تصطف ذرات الكربون كخلية النحل.']], [['0.0000003 mm', '0.0000003 مم'], ['One carbon atom: a tiny middle with rings around it.', 'ذرة كربون واحدة: مركز صغير جدًا حوله أغلفة.']]],
      zoom0: () => thing('pencil'), zoom: [() => many(24, i => { const r = Math.floor(i / 6) - 1.5, c = i % 6 - 2.5; return `<g transform="translate(${c * 34 + (i % 2 ? 4 : -4)} ${r * 52 + (i % 2 ? 11 : -11)})">${atomAt(0, 0, 13, 'C')}</g>`; }), () => `<g class="twirl">${rings(2, 52, 36, [2, 4])}</g>${many(12, k => { const d = 9 * Math.sqrt(k), a = k * 2.4; return `<g transform="translate(${(d * Math.cos(a)).toFixed(1)} ${(d * Math.sin(a)).toFixed(1)})">${disc(0, 0, 8.5, k % 2 ? '#f26a1b' : '#cbb9c4', 2)}${k % 2 ? '<path d="M-4 0h8M0-4v8" stroke="#fff" stroke-width="2.4"/>' : ''}</g>`; })}`],
      ask: ['The orange ones are protons. Where are they?', 'البرتقالية هي البروتونات. أين تقع؟'], a: [[['In the middle', 'في المركز'], ['Yes. The middle is the nucleus, and it decides the element.', 'نعم. المركز هو النواة، وهي التي تحدد العنصر.']], [['On the rings', 'على الأغلفة'], ['Look again. The blue ones on the rings are electrons.', 'انظر مرة أخرى. الزرقاء على الأغلفة هي الإلكترونات.']], [['Between the atoms', 'بين الذرات'], ['Look again. This picture shows just one atom.', 'انظر مرة أخرى. هذه الصورة لذرة واحدة فقط.']]],
      s: ['An atom gets its name from its number of _0_. Change only the neutrons and you get _1_.', 'تأخذ الذرة اسمها من عدد _0_. وإذا غيّرت النيوترونات فقط حصلت على _1_.'],
      o: [[['protons', 'البروتونات'], ['neutrons', 'النيوترونات'], ['electrons', 'الإلكترونات']], [['the same element, but with a different mass', 'العنصر نفسه بكتلة مختلفة'], ['a new element', 'عنصر جديد'], ['an atom with a charge', 'ذرة مشحونة']]],
      job: ['Someone asks him to turn carbon into oxygen.', 'طلب منه أحدهم أن يحوّل الكربون إلى أكسجين.'], act: p => p[0] === 0 ? [2, 1, 2] : p[0] === 1 ? [0, 1, 0] : [0, 0, 2],
      bad: [[0, ['I added neutrons. It is heavier, but it is still carbon!', 'أضفت نيوترونات. صارت أثقل، لكنها ما زالت كربونًا!'], ['I added electrons. Now it has a charge, but it is still carbon!', 'أضفت إلكترونات. صارت مشحونة، لكنها ما زالت كربونًا!']], [0, ['I made oxygen! Then I added a neutron to carbon and shouted “new element!” Everyone laughed.', 'صنعت الأكسجين! ثم أضفت نيوترونًا إلى الكربون وصرخت «عنصر جديد!» فضحك الجميع.'], ['I made oxygen! But the neutron gave my carbon no charge at all. Neutrons are neutral.', 'صنعت الأكسجين! لكن النيوترون لم يعطِ الكربون أي شحنة. فالنيوترونات متعادلة.']]],
      win: ['Eight protons, so it is oxygen. It worked!', 'ثمانية بروتونات، إذن هو أكسجين. لقد نجحت!'] },

    { id: 'table', lab: ['elements', ['Open the periodic table', 'افتح الجدول الدوري']], c: '#8ed0f7',
      q: ['Which atoms are the biggest?', 'أي الذرات هي الأكبر؟'],
      idea: ['More protons means a bigger atom. Always!', 'بروتونات أكثر تعني ذرة أكبر. دائمًا!'],
      g: [['The ones low down on the left of the table', 'الموجودة أسفل يسار الجدول'], ['The ones with the most protons', 'التي فيها أكثر البروتونات'], ['All atoms are the same size', 'كل الذرات بالحجم نفسه']],
      f: [[['Row', 'الصف'], [['{2}', '{2}'], ['{3}', '{3}'], ['{4}', '{4}']]], [['Side of the table', 'جهة الجدول'], [['Left', 'اليسار'], ['Right', 'اليمين']]]],
      i: [[0, 0], [0, 0]], go: ['Measure both atoms', 'قِس الذرتين'],
      r: s => { const [z, r] = SIZE[s[0]][s[1]]; return { v: r, t: [`${el(z).en}, {${z}} protons, size {${r}}`, `${el(z).ar}، البروتونات {${z}}، الحجم {${r}}`] }; },
      pic: (s, t) => { const [z, pm] = SIZE[s[0]][s[1]], r = Math.max(10, pm * .5 * (t || .2)), n = s[0] + 2; return `<g transform="translate(120 114)"><circle r="${r}" fill="${KINDS[el(z).kind][1]}" stroke="${K}" stroke-width="4"/>${t >= 1 ? many(n - 1, i => `<circle r="${r * (i + 1) / n}" fill="none" stroke="${K}" stroke-opacity=".35" stroke-width="2.5"/>`) : ''}${t >= 1 ? say(0, 9, el(z).sym, 26) : say(0, 7, '?', 18)}</g>${t >= 1 ? `<path d="M${120 - r} 222h${r * 2}M${120 - r} 216v12M${120 + r} 216v12" stroke="${K}" stroke-width="3"/>` : ''}`; },
      z: [[['1 cm', '1 سم'], ['A lump of sodium. It is a soft metal.', 'قطعة من الصوديوم. إنه فلز لين.']], [['0.000001 mm', '0.000001 مم'], ['Rows of sodium atoms.', 'صفوف من ذرات الصوديوم.']], [['0.0000003 mm', '0.0000003 مم'], ['Sodium next to chlorine. They are from the same row, with three shells each.', 'الصوديوم بجانب الكلور. هما من الصف نفسه، ولكل منهما ثلاثة أغلفة.']]],
      zoom0: () => thing('metal'), zoom: [() => grid(5, 5, 42, () => atomAt(0, 0, 20, 'Na')), () => [[-44, 'Na', 11, 17, [2, 8, 1]], [48, 'Cl', 17, 10, [2, 8, 7]]].map(([x, e, z, d, c]) => `<g transform="translate(${x} 0)">${rings(3, 15, d - 1, c)}${atomAt(0, 0, 11, e)}${say(0, 66, z + '+', 17)}</g>`).join('')],
      ask: ['Three shells each. Which one pulls its shells in closer?', 'لكل منهما ثلاثة أغلفة. أيهما يشدّ أغلفته أقرب؟'], a: [[['Chlorine, {17} protons', 'الكلور، {17} بروتونًا'], ['Yes. More protons pull harder, so the atom shrinks.', 'نعم. البروتونات الأكثر تشدّ أقوى، فتصغر الذرة.']], [['Sodium, {11} protons', 'الصوديوم، {11} بروتونًا'], ['Look again. Which one has its rings close together?', 'انظر مرة أخرى. أيهما أغلفته متقاربة؟']]],
      s: ['Going down a column, atoms get _0_, because each row adds _1_. Going right along a row, atoms get _2_.', 'كلما نزلنا في العمود صارت الذرات _0_، لأن كل صف يضيف _1_. وكلما اتجهنا يمينًا في الصف صارت الذرات _2_.'],
      o: [[['bigger', 'أكبر'], ['smaller', 'أصغر']], [['one more shell', 'غلافًا جديدًا'], ['more air', 'مزيدًا من الهواء'], ['one more nucleus', 'نواة جديدة']], [['smaller', 'أصغر'], ['bigger', 'أكبر']]],
      job: ['He must bring the bigger one: sodium ({11}) or chlorine ({17}).', 'عليه أن يحضر الأكبر: الصوديوم ({11}) أم الكلور ({17}).'], act: p => p[2] === 0 ? [1, 0] : [1, 1],
      bad: [[0, ['Sodium was right! But then I said potassium, just below it, is smaller. It is huge!', 'كان الصوديوم صحيحًا! لكنني قلت إن البوتاسيوم تحته أصغر. إنه ضخم!']], [0, ['Sodium was right! But there is no air in an atom. I looked everywhere!', 'كان الصوديوم صحيحًا! لكن لا هواء في الذرة. بحثت في كل مكان!'], ['Sodium was right! But an atom only ever has one nucleus. I counted!', 'كان الصوديوم صحيحًا! لكن للذرة نواة واحدة فقط. لقد عددتها!']], [0, ['I brought chlorine because it is further right. It is the small one!', 'أحضرت الكلور لأنه أبعد إلى اليمين. إنه الأصغر!']]],
      win: ['Sodium! Fewer protons, and still bigger. Correct!', 'الصوديوم! بروتوناته أقل، ومع ذلك هو الأكبر. صحيح!'] },

    { id: 'bonds', lab: ['lab-tools', ['Try the real lab tools', 'جرّب أدوات المختبر']], c: '#ffd21f',
      q: ['What lets electricity through?', 'ما الذي يسمح بمرور الكهرباء؟'],
      idea: ['Water lights the bulb, so anything wet will work!', 'الماء يضيء المصباح، إذن أي شيء مبلل ينفع!'],
      g: [['Salt in water', 'ملح في الماء'], ['Sugar in water', 'سكر في الماء'], ['Dry salt', 'ملح جاف']],
      f: [[['In the glass', 'في الكأس'], [['None', 'فارغ'], ['Sugar', 'سكر'], ['Salt', 'ملح']]], [['Pure water', 'ماء نقي'], [['No', 'لا'], ['Yes', 'نعم']]]],
      i: [[1, 0], [1, 0]], go: ['Switch it on', 'شغّل الدارة'],
      r: s => { const on = s[0] === 2 && s[1]; return { v: +!!on, t: on ? ['The bulb is bright', 'المصباح مضيء'] : ['The bulb stays dark', 'المصباح مطفأ'] }; },
      pic: ([k, wet], t) => { const on = k === 2 && wet ? t : 0; return `${table}<g>${on ? `<circle cx="120" cy="34" r="${30 + 14 * on}" fill="#ffe97a" opacity="${.8 * on}"/>` : ''}<circle cx="120" cy="32" r="21" fill="${on ? '#fff6b8' : '#e9e2e6'}" stroke="${K}" stroke-width="4"/><path d="M111 36l5-9 4 9 4-9 5 9" fill="none" stroke="${on ? '#f26a1b' : K}" stroke-width="3"/>${box(110, 52, 20, 12, '#a88d9b', 3, 3)}</g>
        ${shell('M110 58H30v36H92v52', 4)}${shell('M130 58h80v36h-62v52', 4)}${box(16, 66, 28, 42, '#f26a1b', 5, 3)}${say(30, 84, '+', 18, '#fff')}${say(30, 102, '−', 18, '#fff')}
        <g transform="translate(24 78) scale(.8 .64)">${wet ? `<path d="M52 92h136v96a12 12 0 0 1-12 12H64a12 12 0 0 1-12-12z" fill="#bfe6fa"/>` : ''}${k ? wet ? many(16, i => `<circle cx="${62 + i * 37 % 116}" cy="${108 + i * 23 % 82}" r="4.5" fill="${k === 2 ? i % 2 ? '#8a4bbd' : '#8ac926' : '#f7a8c4'}"/>`) : `<path d="M58 198q62-62 124 0z" fill="#fff" stroke="#c3ced8" stroke-width="3"/>` : ''}${shell('M44 62q8 0 8 10v116a12 12 0 0 0 12 12h112a12 12 0 0 0 12-12V72q0-10 8-10')}</g>${box(87, 140, 10, 46, '#5e6870', 2, 3)}${box(143, 140, 10, 46, '#5e6870', 2, 3)}`; },
      z: [[['10 cm', '10 سم'], ['Salt water, and the bulb is on.', 'ماء مالح والمصباح مضيء.']], [['1 mm', '1 مم'], ['A dry salt grain: plus and minus ions, all locked in rows.', 'حبة ملح جافة: أيونات موجبة وسالبة مثبتة في صفوف.']], [['0.000001 mm', '0.000001 مم'], ['Water pulls the ions apart. Now they can swim.', 'يفصل الماء الأيونات بعضها عن بعض. الآن تستطيع أن تسبح.']]],
      zs: [2, 1], zp: 1, zoom: [() => grid(6, 6, 32, (c, r) => (c + r) % 2 ? ion('Cl', '−', 15) : ion('Na', '+', 12)), () => waters(WET) + jigs([[-34, -30], [30, 34]], () => ion('Na', '+', 15)) + jigs([[34, -16], [-26, 30]], () => ion('Cl', '−', 18))],
      ask: ['What is moving between the water pieces?', 'ما الذي يتحرك بين قطع الماء؟'], a: [[['Plus and minus ions', 'أيونات موجبة وسالبة'], ['Yes. Moving charge is electricity.', 'نعم. حركة الشحنات هي الكهرباء.']], [['Whole grains of salt', 'حبات ملح كاملة'], ['Look again. The salt has come apart.', 'انظر مرة أخرى. لقد تفكك الملح.']], [['Nothing', 'لا شيء'], ['Look again. Something has a + or a − on it.', 'انظر مرة أخرى. هناك ما يحمل + أو −.']]],
      s: ['Salt water lights the bulb because the salt splits into _0_. Dry salt does not work, because its ions _1_.', 'يضيء الماء المالح المصباح لأن الملح يتفكك إلى _0_. ولا ينفع الملح الجاف لأن أيوناته _1_.'],
      o: [[['[[ion|ions]] that can move', '[[ion|أيونات]] تتحرك'], ['sweet pieces', 'قطع حلوة'], ['tiny wires', 'أسلاك صغيرة']], [['are stuck in place', 'ثابتة في أماكنها'], ['have no charge', 'بلا شحنة'], ['are too cold', 'باردة جدًا']]],
      job: ['The lighthouse lamp is out. He must pick a liquid to fix it.', 'انطفأ مصباح المنارة، وعليه أن يختار سائلًا لإصلاحه.'], act: p => p[0] === 0 ? [2, 1] : p[0] === 1 ? [1, 1] : [0, 1],
      bad: [[0, ['I poured in sugar water. Sweet, but dark!', 'صببت ماءً بالسكر. حلو، لكن بلا ضوء!'], ['I looked for tiny wires in pure water. There are none. Still dark!', 'بحثت عن أسلاك صغيرة في الماء النقي. لا يوجد شيء. ما زال مطفأ!']], [0, ['The lamp works! But dry salt has the same + and − ions. I checked with the lens.', 'المصباح يعمل! لكن في الملح الجاف أيونات + و− نفسها. تأكدت بالعدسة.'], ['The lamp works! Then I warmed some dry salt on a heater. Still dark!', 'المصباح يعمل! ثم دفّأت ملحًا جافًا على المدفأة. ما زال مطفأ!']]],
      win: ['Salt water! The lamp shines and the ships are safe.', 'ماء مالح! المصباح مضيء والسفن بأمان.'] },

    { id: 'reactions', lab: ['lab-mix', ['Go to the mixing bench', 'اذهب إلى طاولة المزج']], c: '#ff9a5a',
      q: ['Where does a fizzy tablet go?', 'أين يذهب القرص الفوّار؟'],
      idea: ['It fizzes away to nothing. It is just gone!', 'يفور حتى لا يبقى منه شيء. لقد اختفى!'],
      g: [['It turns into a gas', 'يتحول إلى غاز'], ['It is gone for good', 'يختفي إلى الأبد'], ['It hides at the bottom', 'يختبئ في القاع']],
      f: [[['Bottle', 'الزجاجة'], [['Open', 'مفتوحة'], ['Closed', 'مغلقة']]], [['Tablet', 'القرص'], [['Whole', 'كامل'], ['Crushed', 'مسحوق']]]],
      i: [[0, 0], [0, 0]], go: ['Drop the tablet in', 'أسقط القرص'], dur: s => s[1] ? 20 : 60,
      r: s => { const w = s[0] ? '200.0' : '199.0'; return { v: +w, t: [`{200.0 g} → {${w} g}`, `{200.0 g} ← {${w} g}`] }; },
      pic: ([shut, dust], p) => { const n = Math.round(p * 16); return `<path d="M0 216h240v14H0z" fill="#ffd21f"/>${box(48, 178, 144, 38, '#8a1258', 8)}${box(72, 184, 96, 26, K, 5, 0)}${say(120, 204, (200 - (shut ? 0 : p)).toFixed(1) + ' g', 20, '#8df0c8')}
        <path d="M82 104h76v58a12 12 0 0 1-12 12H94a12 12 0 0 1-12-12z" fill="#bfe6fa"/>${p < 1 ? dust ? many(12, i => i / 12 < 1 - p ? disc(92 + i * 23 % 56, 168 - i % 3 * 6, 3.5, '#fff', 1.5) : '') : box(120 - 19 * (1 - p * .8), 156, 38 * (1 - p * .8), 14, '#fff', 4, 2.5) : ''}
        ${p > 0 && p < 1 ? many(8, i => `<circle class="bub" style="animation-delay:-${i * .21}s;animation-duration:.9s" cx="${92 + i * 29 % 56}" cy="162" r="${3 + i % 3}" fill="#fff" stroke="#7fb8d6"/>`) : ''}
        ${many(n, i => shut ? disc(92 + i * 31 % 56, 60 + i * 17 % 36, 4, '#b8c4cf', 1.5) : disc(120 + (i % 2 ? 1 : -1) * (14 + i * 11 % 88), 30 - i * 7 % 24, 4, '#b8c4cf', 1.5))}
        ${shell('M106 26v14q0 8-10 14-14 8-14 22v86a12 12 0 0 0 12 12h52a12 12 0 0 0 12-12V76q0-14-14-22-10-6-10-14V26')}${shut ? box(101, 12, 38, 18, '#e0245e', 4) : ''}`; },
      note: ['Only try the closed bottle here. In real life the gas can burst it!', 'جرّب الزجاجة المغلقة هنا فقط. في الواقع قد يفجّرها الغاز!'],
      z: [[['10 cm', '10 سم'], ['The tablet is gone, but the closed bottle weighs the same.', 'اختفى القرص، لكن وزن الزجاجة المغلقة لم يتغير.']], [['1 mm', '1 مم'], ['Bubbles, full of gas.', 'فقاعات مليئة بالغاز.']], [['0.000001 mm', '0.000001 مم'], ['Inside a bubble: {CO2} pieces flying about.', 'داخل الفقاعة: قطع {CO2} تطير هنا وهناك.']]],
      zs: [1, 1], zp: 1, zoom: [() => `<circle r="120" fill="#bfe6fa"/>` + jigs([[-50, -40], [30, -60], [54, 20], [-20, 34], [-70, 56], [20, 78]], i => `<circle r="${18 + i * 7 % 16}" fill="#fff" stroke="#4aa8e0" stroke-width="4"/>`), () => jigs([[-52, -46, 20], [44, -56, 70], [0, 4, -20], [62, 30, 110], [-56, 50, 60], [16, 72, 10]], () => molAt('CO2', 0, 0, .62, 0))],
      ask: ['Where are the tablet’s atoms now?', 'أين ذرات القرص الآن؟'], a: [[['In the gas and in the water', 'في الغاز وفي الماء'], ['Yes. Every atom is still somewhere.', 'نعم. كل ذرة ما زالت في مكان ما.']], [['Nowhere', 'لا مكان'], ['Then what is flying about in the bubble?', 'إذن ما الذي يطير داخل الفقاعة؟']]],
      s: ['Part of the tablet turns into _0_. In a [[reaction|reaction]] the atoms _1_.', 'يتحول جزء من القرص إلى _0_. وفي [[reaction|التفاعل]] فإن الذرات _1_.'],
      o: [[['a gas', 'غاز'], ['nothing', 'لا شيء'], ['light', 'ضوء']], [['only change partners. None are lost', 'تغيّر شركاءها فقط ولا يضيع منها شيء'], ['disappear', 'تختفي'], ['get lighter', 'تصير أخف']]],
      job: ['The scale must still say {200.0 g} when the fizzing stops.', 'يجب أن يبقى الميزان عند {200.0 g} بعد توقف الفوران.'], act: p => p[0] ? [0, 0] : [1, 0],
      bad: [[0, ['I left it open. If it turns into nothing, why close it? The gas got out!', 'تركتها مفتوحة. إن كان يصير لا شيء فلماذا أغلقها؟ لقد خرج الغاز!'], ['I left it open and waited for a flash. No light, and the gas got out!', 'تركتها مفتوحة وانتظرت وميضًا. لا ضوء، وخرج الغاز!']], [0, ['I closed it, and nothing was lost. So the atoms did not disappear!', 'أغلقتها فلم يضع شيء. إذن الذرات لم تختفِ!'], ['I closed it, and the weight stayed the same. So the atoms did not get lighter!', 'أغلقتها فبقي الوزن كما هو. إذن الذرات لم تصبح أخف!']]],
      win: ['I kept the gas in, and the scale did not move!', 'أبقيت الغاز في الداخل، ولم يتحرك الميزان!'] },

    { id: 'moles', lab: ['lab-tools', ['Try the real lab tools', 'جرّب أدوات المختبر']], c: '#c39bfa',
      q: ['What makes a drink taste stronger?', 'ما الذي يجعل طعم الشراب أقوى؟'],
      idea: ['More powder, stronger taste. Always!', 'مسحوق أكثر يعني طعمًا أقوى. دائمًا!'],
      g: [['The powder in each litre', 'كمية المسحوق في كل لتر'], ['Only the total powder', 'كمية المسحوق كلها فقط'], ['Only the water', 'الماء فقط']],
      f: [[['Scoops of powder', 'ملاعق المسحوق'], [['{1}', '{1}'], ['{2}', '{2}'], ['{4}', '{4}']]], [['Litres of water', 'لترات الماء'], [['{1}', '{1}'], ['{2}', '{2}']]]],
      i: [[0, 0], [0, 0]], go: ['Mix both drinks', 'امزج الشرابين'],
      r: s => { const v = strength(s), n = v === .5 ? '½' : v; return { v, t: [`{${n}} scoop${v > 1 ? 's' : ''} in each litre`, `ملاعق كل لتر: {${n}}`] }; },
      pic: (s, t) => { const v = strength(s), n = [1, 2, 4][s[0]], h = s[1] ? 124 : 62; return `${table}${pot(h, blend('#e3f5fd', '#d4145a', Math.min(1, (.14 + v * .19) * t)))}${many(Math.round(v * 7), i => t > .3 ? `<circle cx="${62 + i * 43 % 116}" cy="${200 - h + 12 + i * 31 % (h - 20)}" r="4" fill="#8a1258"/>` : '')}${shell('M188 138h-14M188 76h-14', 3)}${many(n, i => { const y = 34 + t * 60; return t < .5 ? `<g transform="translate(${120 + (i - (n - 1) / 2) * 32} ${y})"><path d="M-12 0h24a12 12 0 0 1-24 0z" fill="#cfd8dc" stroke="${K}" stroke-width="3"/><path d="M-12 0q12-18 24 0z" fill="#e0245e" stroke="${K}" stroke-width="3"/></g>` : ''; })}`; },
      z: [[['10 cm', '10 سم'], ['A strong pink drink.', 'شراب وردي قوي.']], [['1 mm', '1 مم'], ['One drop. The colour is the same all through.', 'قطرة واحدة. اللون نفسه في كل مكان.']], [['0.000001 mm', '0.000001 مم'], ['Powder pieces, spread evenly between the water pieces.', 'قطع المسحوق موزعة بالتساوي بين قطع الماء.']]],
      zs: [2, 0], zp: 1, zoom: [() => `<path d="M0-80c14 40 52 60 52 100a52 52 0 0 1-104 0c0-40 38-60 52-100z" fill="#e85a90" stroke="${K}" stroke-width="5"/><path d="M-26 26q4 22 24 26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`, () => waters(WET) + jigs([[-32, -34], [30, -20], [-30, 22], [26, 34], [0, 0]], () => crumb('#e0245e'))],
      ask: ['Five powder pieces here. What would a stronger drink look like?', 'هنا خمس قطع من المسحوق. كيف يبدو الشراب الأقوى؟'], a: [[['More pink pieces in this space', 'قطع وردية أكثر في هذه المساحة'], ['Yes. More powder in the same space.', 'نعم. مسحوق أكثر في المساحة نفسها.']], [['Bigger pink pieces', 'قطع وردية أكبر'], ['No, the pieces never change size.', 'لا، حجم القطع لا يتغير أبدًا.']], [['More water pieces', 'قطع ماء أكثر'], ['That would push the pink ones further apart.', 'هذا سيباعد بين القطع الوردية.']]],
      s: ['[[concentration|Strength]] means the powder _0_. Twice the powder in twice the water tastes _1_.', '[[concentration|قوة الشراب]] هي كمية المسحوق _0_. وضِعف المسحوق في ضِعف الماء طعمه _1_.'],
      o: [[['in each litre', 'في كل لتر'], ['altogether', 'كلها معًا']], [['the same', 'كما هو'], ['twice as strong', 'أقوى مرتين'], ['weaker', 'أضعف']]],
      job: ['His {1} litre drink with {2} scoops was perfect. Now he needs {2} litres that taste the same.', 'كان شرابه مثاليًا: لتر واحد وملعقتان. الآن يحتاج إلى لترين بالطعم نفسه.'], act: p => p[0] ? [1, 1] : [2, 1],
      bad: [[0, ['I used {2} scoops again. The total is the same, so why is it so weak?', 'استخدمت ملعقتين مرة أخرى. الكمية نفسها، فلماذا طعمه ضعيف؟']], [0, ['The drink was perfect! But I warned everyone it was twice as strong. It was not!', 'كان الشراب مثاليًا! لكنني حذّرت الجميع من أنه أقوى مرتين. لم يكن كذلك!'], ['The drink was perfect! But I told everyone it was weak. It was not!', 'كان الشراب مثاليًا! لكنني قلت للجميع إنه ضعيف. لم يكن كذلك!']]],
      win: ['{4} scoops in {2} litres: {2} in each litre. It tastes the same!', '{4} ملاعق في لترين: ملعقتان في كل لتر. الطعم نفسه!'] },

    { id: 'acids', lab: ['lab-titration', ['Try a titration', 'جرّب المعايرة']], c: '#f7a8c4',
      q: ['How do you calm down sour lemon juice?', 'كيف تخفف حموضة عصير الليمون؟'],
      idea: ['Add lots of water and it turns into a base!', 'أضف كثيرًا من الماء وسيتحول إلى قاعدة!'],
      g: [['Baking soda cancels the acid', 'صودا الخبز تلغي الحمض'], ['Enough water makes it a base', 'الماء الكثير يجعله قاعدة'], ['Nothing can change it', 'لا شيء يغيّره']],
      f: [[['Add', 'أضف'], [['Water', 'ماء'], ['Baking soda', 'صودا الخبز']]], [['How much', 'الكمية'], [['A little', 'قليلة'], ['A lot', 'كثيرة']]]],
      i: [[0, 0], [0, 0]], go: ['Pour it in', 'أضفه الآن'],
      r: s => { const v = lemonPh(s); return { v, t: [`{pH ${v.toFixed(1)}}: ${v < 7 ? 'still an acid' : 'not an acid any more'}`, `{pH ${v.toFixed(1)}}: ${v < 7 ? 'ما زال حمضًا' : 'لم يعد حمضًا'}`] }; },
      pic: ([soda, lots], t) => { const v = lemonPh([soda, lots]), ph = 2.2 + (v - 2.2) * t, h = 54 + (soda ? 8 : lots ? 78 : 34) * t; return `${table}${pot(h, phCol(ph))}${soda && t > 0 && t < 1 ? many(18, i => disc(60 + i * 47 % 120, 200 - h - 4 - i % 3 * 8, 7 + i % 3 * 2, '#fff', 2)) : ''}
        ${t < 1 ? `<g transform="translate(${soda ? 150 : 158} 34) rotate(${-70 * Math.min(1, t * 6)})">${soda ? `${box(-16, -22, 32, 44, '#1787d1', 4, 3)}${disc(0, 0, 10, '#fff', 2)}` : `<path d="M-18-24h36l-5 48h-26z" fill="#bfe6fa" stroke="${K}" stroke-width="3"/>`}</g>${t > .12 ? soda ? many(lots ? 9 : 4, i => `<circle cx="${124 - i % 3 * 6}" cy="${50 + (i * 17 + t * 300) % 80}" r="4" fill="#fff" stroke="#c3ced8"/>`) : `<path d="M132 44q-10 40-10 ${156 - h}" fill="none" stroke="#8ed0f7" stroke-width="${lots ? 12 : 6}" stroke-linecap="round"/>` : ''}` : ''}
        <g transform="translate(4 220)">${many(15, i => `<path d="M${i * 15.5} 0h15.5v10h-15.5z" fill="${phCol(i)}"/>`)}<path d="M${(ph * 15.5 + 7.7).toFixed(1)} 0l-7-11h14z" fill="${K}"/></g>`; },
      note: ['The strip shows pH: red is acid, green is neutral, purple is base.', 'يبيّن الشريط الرقم الهيدروجيني: الأحمر حمض، والأخضر متعادل، والبنفسجي قاعدة.'],
      z: [[['10 cm', '10 سم'], ['Lemon juice after the baking soda.', 'عصير الليمون بعد إضافة صودا الخبز.']], [['1 mm', '1 مم'], ['It fizzes. Something is reacting.', 'إنه يفور. هناك تفاعل يحدث.']], [['0.000001 mm', '0.000001 مم'], ['The white + pieces make it sour. Blue soda pieces grab them.', 'قطع + البيضاء هي سبب الحموضة. وقطع الصودا الزرقاء تمسك بها.']]],
      zs: [1, 1], zp: 1, zoom: [() => `<circle r="120" fill="#fbd9a0"/>` + jigs([[-50, -30], [20, -58], [50, 10], [-14, 24], [-60, 50], [26, 66]], i => `<circle r="${12 + i * 5 % 13}" fill="#fff" stroke="${K}" stroke-width="3"/>`), () => waters([[-66, -50, 20], [70, -40, 100], [-74, 40, 140], [66, 62, 10]]) + jigs([[-20, -58], [38, -10], [-30, 14], [8, 60]], i => `${disc(0, 0, 19, '#1787d1')}${say(0, 6, '−', 20, '#fff')}${i === 1 ? '' : `<g transform="translate(19 -12)">${ion('H', '+', 11)}</g>`}`) + jigs([[72, 14]], () => ion('H', '+', 11))],
      ask: ['What are the blue soda pieces doing?', 'ماذا تفعل قطع الصودا الزرقاء؟'], a: [[['Holding on to the +', 'تمسك بقطع +'], ['Yes. A held + is not sour any more.', 'نعم. قطعة + الممسوكة لم تعد حامضة.']], [['Hiding the taste', 'تخفي الطعم'], ['Look again. What is stuck to them?', 'انظر مرة أخرى. ما الذي يلتصق بها؟']], [['Turning into lemon', 'تتحول إلى ليمون'], ['Look again. They are still blue.', 'انظر مرة أخرى. ما زالت زرقاء.']]],
      s: ['Water only _0_. Baking soda is a [[base|base]], so it _1_.', 'الماء _0_ فقط. أما صودا الخبز فهي [[base|قاعدة]]، لذلك _1_.'],
      o: [[['spreads the [[acid|acid]] out', 'يباعد بين قطع [[acid|الحمض]]'], ['turns the acid into a base', 'يحوّل الحمض إلى قاعدة'], ['makes the acid colder', 'يبرّد الحمض']], [['cancels the acid', 'تلغي الحمض'], ['makes it more sour', 'تزيده حموضة'], ['only adds colour', 'تضيف اللون فقط']]],
      job: ['Lemon juice was spilled on a marble table. He must stop the acid quickly.', 'انسكب عصير الليمون على طاولة رخام، وعليه أن يوقف الحمض بسرعة.'], act: p => p[1] === 0 && p[0] !== 1 ? [1, 1] : [0, 1],
      bad: [[0, ['I poured a whole jug of water to make a base. It is still an acid!', 'سكبت إبريق ماء كاملًا لأصنع قاعدة. ما زال حمضًا!'], ['The soda saved the table! But I put a thermometer in the water, and nothing got colder.', 'أنقذت الصودا الطاولة! لكنني وضعت مقياس حرارة في الماء، ولم يبرد شيء.']], [0, ['I was scared of the soda, so I used water. It is still an acid!', 'خفت من الصودا فاستخدمت الماء. ما زال حمضًا!'], ['I thought soda was only paint, so I used water. It is still an acid!', 'ظننت أن الصودا مجرد لون فاستخدمت الماء. ما زال حمضًا!']]],
      win: ['Fizz! The soda cancelled the acid and the table is safe.', 'فوران! ألغت الصودا الحمض ونجت الطاولة.'] }
  ];

  // ---------- fair tests ----------
  const combos = m => m.f.reduce((all, f) => all.flatMap(s => f[1].map((_, i) => [...s, i])), [[]]);
  const diff = (a, b) => a.flatMap((x, i) => x === b[i] ? [] : [i]);
  const matters = m => m.f.map((_, k) => combos(m).some(a => m.f[k][1].some((_, i) => { const b = [...a]; b[k] = i; return m.r(a).v !== m.r(b).v; })));
  const found = (m, a, b) => { const d = diff(a, b); return d.length === 1 && (m.r(a).v !== m.r(b).v || !matters(m)[d[0]]) ? d[0] : -1; };

  const byId = id => Q.find(m => m.id === id), courseOf = m => COURSES.find(c => c.id === m.id), taught = m => !!S.done['m-' + m.id];
  const mem = id => ((S.tm ||= {})[id] ||= { i: 0, top: 0, f: {} });
  const sentence = (m, p) => tx(m.s.map((s, k) => s.replace(/_(\d)_/g, (_, i) => `**${m.o[i][p[i]][k].replace(/\[\[.+?\|(.+?)\]\]/g, '$1')}**`)));
  const row = (o, r) => `<i>${tx(o)}</i> ${L('→', '←')} ${tx(r)}`;
  const STAGES = () => [L('Guess', 'خمّن'), L('Test', 'اختبر'), L('Zoom', 'كبّر'), L('Teach', 'علّم')];
  const bench = (m, s, t) => `<svg viewBox="0 0 240 230" aria-hidden="true">${m.pic(s, t)}</svg>`;

  // Mahmoud with one coloured layer for everything he has been taught.
  const FULL = 'M352 62h96v116l118 220q26 62-40 62H274q-66 0-40-62l118-220z';
  const body = () => `<svg class="mind" viewBox="204 26 392 446" aria-hidden="true"><defs><clipPath id="mindc"><path d="${FULL}"/></clipPath></defs><path d="${FULL}" fill="#fff"/><g clip-path="url(#mindc)">${Q.filter(taught).map((m, i) => `<rect class="layer" x="200" y="${460 - 38 * (i + 1)}" width="400" height="39" fill="${m.c}"/>`).join('')}</g>${mascot('none').replace(/<path class="liq"[^>]*\/>/, '').replace(/stroke="#fff"/g, `stroke="${K}"`)}</svg>`;

  // ---------- the page with all seven questions ----------
  function hub() {
    const n = Q.filter(taught).length;
    main.innerHTML = `<section class="title" style="--c:#8a1258"><h1>${L('Teach Mahmoud', 'علّم محمود')}</h1><p>${L('He gets seven things wrong. Find out the truth in the lab, then teach him. He will do exactly what you say!', 'يخطئ محمود في سبعة أشياء. اكتشف الحقيقة في المختبر ثم علّمه. سيفعل ما تقوله بالضبط!')}</p></section>
    <section class="band"><div class="wrap tmhub"><div class="tmind"><div class="bubble" id="mans" role="status" tabindex="-1"></div>${body()}<b>${L(`${n} of ${Q.length} things learned`, `تعلّم ${n} من ${Q.length}`)}</b></div>
    <div><ol class="tmhow">${[['Guess', 'خمّن', 'what will happen', 'ما سيحدث'], ['Test', 'اختبر', 'two jars, one change', 'إناءان وتغيير واحد'], ['Zoom', 'كبّر', 'in to the atoms', 'حتى ترى الذرات'], ['Teach', 'علّم', 'him, and see if it works', 'محمود وشاهد هل ينجح']].map(([a, b, c, d]) => `<li><b>${L(a, b)}</b> ${L(c, d)}</li>`).join('')}</ol>
    <div class="tmlist">${Q.map(m => { const c = courseOf(m), at = S.tm?.[m.id]; return `<article style="--c:${c.color};--o:${c.on}"><small>${c.name}</small><h3>${tx(m.q)}</h3><div class="row"><button type="button" class="askm" data-askm="${m.id}">${L('Ask him', 'اسأله')}</button><a class="btn go" href="#teach-${m.id}">${taught(m) ? L('Teach him again', 'علّمه مرة أخرى') : at?.top ? L('Keep going', 'تابع') : L('Teach him', 'علّمه')}</a>${taught(m) ? `<span class="tmok">${L('Learned', 'تعلّمها')}</span>` : ''}</div></article>`; }).join('')}</div></div></div></section>`;
    const talk = (m, go) => { const ok = taught(m); $('#mans').innerHTML = `<small>${tx(m.q)}</small><p>${ok ? sentence(m, m.o.map(() => 0)) : tx(m.idea)}</p>`; $('#mans').classList.toggle('sure', ok); $$('[data-askm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.askm === m.id)); if (go) { const r = $('#mans').getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) $('#mans').scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); } };
    $$('[data-askm]').forEach(b => b.onclick = () => talk(byId(b.dataset.askm), 1)); talk(Q.find(m => !taught(m)) || Q[0]);
  }

  // ---------- one question, four stages ----------
  function page(id) {
    const m = byId(id); if (!m) return hub();
    const c = courseOf(m), st = mem(id), key = 'm-' + id; let quit = null;
    main.innerHTML = `<section class="title slim" style="--c:${c.color};--o:${c.on}"><a class="back" href="#teach">${L(`← Teach Mahmoud: ${c.name}`, `→ علّم محمود: ${c.name}`)}</a><h1>${tx(m.q)}</h1><nav class="tmrail" aria-label="${L('Stages', 'المراحل')}"></nav></section><section class="band"><div class="wrap"><div class="play" id="play"></div></div></section>`;
    const move = i => { st.i = i; st.top = Math.max(st.top, i); save(); draw(); const y = $('#play').getBoundingClientRect().top; if (y < 0 || y > innerHeight * .55) $('#play').scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }); $('#gsay').focus({ preventScroll: true }); };
    const rail = () => { $('.tmrail', main).innerHTML = STAGES().map((s, i) => `<button type="button" data-go2="${i}" class="${i < st.top ? 'ok' : ''}" ${i === st.i ? 'aria-current="step"' : ''} ${i > st.top ? 'disabled' : ''}><i>${i + 1}</i>${s}</button>`).join(''); $$('[data-go2]', main).forEach(b => b.onclick = () => move(+b.dataset.go2)); };
    const talk = (html, extra = '') => `<div class="says">${guide(m.c)}<div class="bubble" id="gsay" tabindex="-1"><p>${html}</p>${extra ? `<p class="do">${extra}</p>` : ''}</div></div>`;
    const tell = (t, mood) => { const f = $('#fb'); f.innerHTML = tx(t); f.className = ['bad', 'good', 'note3'][mood] || ''; $$('.glow', main).forEach(x => x.classList.remove('glow')); };
    let hint = null;
    const frame = (says, inside, next, after = '') => {
      $('#play').innerHTML = `${says}<div class="stg" id="stg">${inside}</div><p id="fb" role="status"></p><div class="row pnav">${st.i ? `<button type="button" class="w" id="pb">${L('Back', 'رجوع')}</button>` : ''}<button type="button" class="w" id="ph">${L('Help me', 'ساعدني')}</button><span></span><button type="button" id="pn" disabled>${next}</button></div>${after}`;
      if (st.i) $('#pb').onclick = () => move(st.i - 1); $('#pn').onclick = () => move(st.i + 1);
      $('#ph').onclick = () => { const h = hint?.(); if (!h) return; const e = h.el || h; tell(h.el ? ['Move the slider.', 'حرّك المؤشر.'] : ['Try the glowing one.', 'جرّب الذي يتوهج.'], 2); e.classList.add('glow'); e.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); };
    };
    const open = quiet => { const b = $('#pn'); if (!b.disabled) return; b.disabled = false; b.classList.add('ready'); $('#ph').hidden = true; if (!quiet) { b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: still() ? 'auto' : 'smooth' }); } };

    // 1. A guess, and how sure. Nothing is marked here: the test decides.
    const guess = () => {
      const SURE = [['Not sure', 'لست متأكدًا'], ['Quite sure', 'متأكد قليلًا'], ['Very sure', 'متأكد جدًا']], order = shuffle(m.g.map((_, i) => i), id);
      frame(talk(`“${tx(m.idea)}”`, L('That is what Mahmoud thinks. What do you think?', 'هذا رأي محمود. فما رأيك أنت؟')), `<div class="opts">${order.map(i => `<button type="button" class="opt" data-gs="${i}"><span>${tx(m.g[i])}</span></button>`).join('')}</div><p class="ask tmid">${L('How sure are you?', 'ما مدى تأكدك؟')}</p><div class="row mid tmsure">${SURE.map((s, i) => `<button type="button" class="w" data-su="${i}">${T(s)}</button>`).join('')}</div>`, L('Test it', 'اختبره'));
      const show = quiet => { $$('[data-gs]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.gs === st.g)); $$('[data-su]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.su === st.u)); if (st.g >= 0 && st.u >= 0) { tell(['Your guess is locked in. Do not worry about being wrong. The lab will tell us!', 'سجّلنا تخمينك. لا تقلق إن أخطأت، فالمختبر سيخبرنا!'], 1); open(quiet); } };
      $$('[data-gs]').forEach(b => b.onclick = () => { st.g = +b.dataset.gs; save(); show(1); }); $$('[data-su]').forEach(b => b.onclick = () => { st.u = +b.dataset.su; save(); show(1); });
      hint = () => !(st.g >= 0) ? $('[data-gs]') : !(st.u >= 0) ? $('[data-su="1"]') : $('#pn'); show(1);
    };

    // 2. Two jars. A test only counts when exactly one thing is different.
    const test = () => {
      const now = G.tm?.id === id ? G.tm : G.tm = { id, s: m.i.map(x => [...x]), t: 0 }; let raf = 0, busy = false; const all = () => m.f.every((_, k) => st.f[k]);
      frame(talk(L('Now find out. You have two jars, A and B.', 'لنكتشف الآن. لديك إناءان: أ و ب.'), L('Change just one thing, then compare. Do it for each thing on the list.', 'غيّر شيئًا واحدًا فقط ثم قارن. افعل ذلك لكل شيء في القائمة.')),
        `<div class="abjar" id="ab">${[0, 1].map(j => `<figure><figcaption>${L('AB'[j], 'أب'[j])}</figcaption><div class="jpic" data-pic="${j}"></div><output data-out="${j}"></output></figure>`).join('')}</div>${m.f.map((f, k) => `<div class="fac" role="group" aria-label="${bare(f[0])}" data-fac="${k}"><h3>${tx(f[0])}</h3>${[0, 1].map(j => `<div class="seg">${f[1].map((o, v) => `<button type="button" data-set="${j}${k}${v}" aria-label="${L('AB'[j], 'أب'[j])}, ${bare(f[0])}: ${bare(o)}">${tx(o)}</button>`).join('')}</div>`).join('')}</div>`).join('')}
        <div class="row mid"><button type="button" class="y2" id="run">${tx(m.go)}</button></div>${m.note ? `<p class="tell">${tx(m.note)}</p>` : ''}`, L('Zoom in', 'كبّر الصورة'), `<h3 class="nbh">${L('Your notebook', 'دفترك')}</h3><ul class="nb" id="nb"></ul>`);
      const pics = (a, b) => [a, b].forEach((t, j) => { $(`[data-pic="${j}"]`).innerHTML = bench(m, now.s[j], t); });
      const outs = on => [0, 1].forEach(j => { $(`[data-out="${j}"]`).innerHTML = on ? tx(m.r(now.s[j]).t) : ''; });
      const marks = () => { $$('[data-set]').forEach(b => { const [j, k, v] = b.dataset.set; b.setAttribute('aria-pressed', now.s[j][k] === +v); b.disabled = busy; }); const d = diff(now.s[0], now.s[1]); $$('[data-fac]').forEach(e => { e.classList.toggle('dif', d.includes(+e.dataset.fac)); e.classList.toggle('ok', !!st.f[e.dataset.fac]); }); $('#run').disabled = busy; };
      const book = () => { const im = matters(m); $('#nb').innerHTML = m.f.map((f, k) => { const x = st.f[k]; return `<li class="${x ? 'ok' : ''}"><b>${tx(f[0])}</b> <span>${x ? `${x.map(s => row(f[1][s[k]], m.r(s).t)).join('<br>')}</span><em>${im[k] ? L('Makes a difference', 'يصنع فرقًا') : L('Makes no difference', 'لا يصنع فرقًا')}</em>` : `${L('Not tested yet', 'لم يُختبر بعد')}</span>`}</li>`; }).join(''); };
      const judge = () => {
        const [a, b] = now.s, d = diff(a, b), k = found(m, a, b), name = i => m.f[i][0];
        if (!d.length) return tell(['A and B are twins, so there is nothing to compare. Change one thing in B.', 'الإناءان متطابقان، فلا شيء نقارنه. غيّر شيئًا واحدًا في ب.'], 0);
        if (d.length > 1) return tell([`You changed ${d.length} things at once. Which one did it? I can’t tell! Change only one.`, 'غيّرت أكثر من شيء معًا. أيها السبب؟ لا أستطيع أن أعرف! غيّر شيئًا واحدًا فقط.'], 0);
        if (k < 0) return tell([`Fair test! But nothing changed this time. Keep testing “${name(d[0])[0]}”, with something else set differently in both jars.`, `اختبار عادل! لكن لم يتغير شيء هذه المرة. أعد اختبار «${name(d[0])[1]}» بعد تغيير شيء آخر في الإناءين معًا.`], 2);
        st.f[k] = now.s.map(x => [...x]); save(); book(); marks(); const im = matters(m)[k], fin = all();
        tell(im ? [`Fair test! Only “${name(k)[0]}” was different, so that made the difference.${fin ? ' You have tested everything!' : ''}`, `اختبار عادل! الاختلاف الوحيد كان «${name(k)[1]}»، إذن هو السبب.${fin ? ' اختبرت كل شيء!' : ''}`] : [`Fair test! Only “${name(k)[0]}” was different, and the answer is the same. It does not matter here.${fin ? ' You have tested everything!' : ''}`, `اختبار عادل! الاختلاف الوحيد كان «${name(k)[1]}» والنتيجة نفسها. إذن لا تأثير له هنا.${fin ? ' اختبرت كل شيء!' : ''}`], 1);
        if (fin) open();
      };
      const run = () => { if (busy) return; busy = true; marks(); outs(0); if ($('#ab').getBoundingClientRect().top < 0) $('#ab').scrollIntoView({ block: 'start' }); tell(['', ''], 2); const D = now.s.map(s => m.dur ? m.dur(s) : 1), top = Math.max(...D), len = still() ? 1 : 2400, t0 = performance.now();
        const tick = t => { const x = Math.min(1, Math.max(.001, (t - t0) / len)); pics(...D.map(d => Math.min(1, x * top / d))); if (x < 1) { raf = requestAnimationFrame(tick); return; } busy = false; now.t = 1; outs(1); marks(); $('#run').focus({ preventScroll: true }); judge(); }; raf = requestAnimationFrame(tick); };
      quit = () => cancelAnimationFrame(raf);
      $$('[data-set]').forEach(b => b.onclick = () => { const [j, k, v] = b.dataset.set; now.s[j][k] = +v; now.t = 0; pics(0, 0); outs(0); marks(); tell(['', ''], 2); }); $('#run').onclick = run;
      hint = () => { if (busy) return null; if (all()) return $('#pn'); const k = m.f.findIndex((_, i) => !st.f[i]); let best = null;
        for (const a of combos(m)) for (let v = 0; v < m.f[k][1].length; v++) { const b = [...a]; b[k] = v; if (found(m, a, b) !== k) continue; const need = [a, b].flatMap((s, j) => s.flatMap((x, i) => x === now.s[j][i] ? [] : [`${j}${i}${x}`])); if (!best || need.length < best.length) best = need; }
        return best.length ? $(`[data-set="${best[0]}"]`) : $('#run'); };
      pics(now.t, now.t); outs(now.t); marks(); book(); if (all()) open(1);
    };

    // 3. From the bench down to the atoms, with one slider.
    const zoom = () => {
      const zs = m.zs || m.i[0], art = [() => m.zoom0 ? m.zoom0() : `<svg x="-84" y="-84" width="168" height="168" viewBox="0 0 240 230">${m.pic(zs, m.zp ?? 1)}</svg>`, ...m.zoom];
      frame(talk(L('We know what happens. But why? Let’s get smaller and smaller.', 'عرفنا ماذا يحدث. لكن لماذا؟ لنصغر أكثر فأكثر.'), L('Move the slider and watch.', 'حرّك المؤشر وشاهد.')),
        `<div class="tmlens"><svg viewBox="-104 -104 208 208" role="img" aria-labelledby="zcap"><defs><clipPath id="lensc"><circle r="98"/></clipPath></defs><circle r="98" fill="#eaf7ff"/><g clip-path="url(#lensc)">${art.map((f, i) => `<g data-lay="${i}">${f()}</g>`).join('')}</g><circle r="99" fill="none" stroke="${K}" stroke-width="8"/></svg><p class="tell"><small id="zs"></small><span id="zcap"></span></p></div>
        <div class="sld"><span>${L('Our size', 'حجمنا')}</span><input type="range" id="zr" min="0" max="100" value="${st.z || 0}" aria-label="${L('Zoom', 'التكبير')}"><span>${L('Atom size', 'حجم الذرة')}</span></div><div id="zq"></div>`, L('Teach Mahmoud', 'علّم محمود'));
      let asked = false;
      const ask = () => { if (asked) return; asked = true; $('#zq').innerHTML = `<p class="ask tmid">${tx(m.ask)}</p><div class="opts">${shuffle(m.a.map((_, i) => i), id + 'z').map(i => `<button type="button" class="opt" data-za="${i}"><span>${tx(m.a[i][0])}</span></button>`).join('')}</div>`;
        $$('[data-za]').forEach(b => b.onclick = () => { const i = +b.dataset.za; tell(m.a[i][1], i ? 0 : 1); if (i) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } b.classList.add('yes'); st.zd = 1; save(); open(); }); };
      const set = () => { const v = +$('#zr').value, near = Math.round(v / 50); st.z = v; art.forEach((_, i) => { const d = v / 50 - i, e = $(`[data-lay="${i}"]`), o = Math.max(0, Math.min(1, 1.35 - Math.abs(d) * 1.7)); e.setAttribute('transform', `scale(${(3.2 ** d).toFixed(3)})`); e.style.opacity = o.toFixed(2); e.style.display = o ? '' : 'none'; });
        $('#zs').innerHTML = tx(m.z[near][0]); $('#zcap').innerHTML = tx(m.z[near][1]); $('#zr').setAttribute('aria-valuetext', bare(m.z[near][1])); if (v >= 92) ask(); };
      $('#zr').oninput = set; $('#zr').onchange = save; hint = () => st.zd ? $('#pn') : !asked ? { el: $('#zr'), v: 100 } : $('[data-za="0"]'); set(); if (st.zd) open(1);
    };

    // 4. Fill in what Mahmoud should believe, then watch him use it.
    const teach = () => {
      const p = st.p?.length === m.o.length ? st.p : st.p = m.o.map(() => -1); let at = Math.max(0, p.indexOf(-1)), raf = 0, busy = false;
      frame(talk(L('I am ready. Tell me how it works!', 'أنا مستعد. أخبرني كيف يحدث ذلك!'), L('Fill the gaps, then send me off to try it.', 'املأ الفراغات ثم أرسلني لأجرّب.')),
        `<p class="lines" id="lines"></p><div class="row mid" id="picks"></div><div class="tmjob"><div><small>${L('Mahmoud’s job', 'مهمة محمود')}</small><b>${tx(m.job)}</b><button type="button" class="y2" id="send">${L('Off you go, Mahmoud!', 'انطلق يا محمود!')}</button></div><div class="jpic" id="try"></div></div>`, L('Finish', 'إنهاء'), `<details class="deep"><summary>${L('Look in your notebook', 'انظر في دفترك')}</summary><ul class="nb">${m.f.map((f, k) => st.f[k] ? `<li class="ok"><b>${tx(f[0])}</b> <span>${st.f[k].map(s => row(f[1][s[k]], m.r(s).t)).join('<br>')}</span><em>${matters(m)[k] ? L('Makes a difference', 'يصنع فرقًا') : L('Makes no difference', 'لا يصنع فرقًا')}</em></li>` : '').join('')}</ul></details>`);
      const lines = () => { $('#lines').innerHTML = tx(m.s).replace(/_(\d)_([.,،]?)/g, (_, i, dot) => `<span class="nw"><button type="button" class="gap ${p[i] < 0 ? 'none' : ''}" data-gap="${i}" aria-pressed="${+i === at}" aria-label="${L(`Gap ${+i + 1}`, `الفراغ ${+i + 1}`)}: ${p[i] < 0 ? L('empty', 'فارغ') : bare(m.o[i][p[i]])}">${p[i] < 0 ? '?' : bare(m.o[i][p[i]])}</button>${dot}</span>`);
        $('#picks').innerHTML = shuffle(m.o[at].map((_, i) => i), id + at).map(i => `<button type="button" class="card2 tpick" data-pk="${i}" aria-pressed="${p[at] === i}">${bare(m.o[at][i])}</button>`).join(''); $('#send').disabled = busy || p.includes(-1);
        $$('[data-gap]').forEach(b => b.onclick = () => { if (busy) return; at = +b.dataset.gap; lines(); $(`[data-gap="${at}"]`).focus({ preventScroll: true }); });
        $$('[data-pk]').forEach(b => b.onclick = () => { if (busy) return; p[at] = +b.dataset.pk; save(); tell(['', ''], 2); $('#try').innerHTML = ''; const e = p.indexOf(-1); if (e >= 0) at = e; lines(); (e >= 0 ? $('[data-pk]') : $('#send')).focus({ preventScroll: true }); }); };
      const send = () => { if (busy) return; busy = true; $('#send').disabled = true; const s = m.act(p), t0 = performance.now(), len = still() ? 1 : 1800, wrong = p.findIndex(x => x); tell(['Mahmoud is trying it…', 'محمود يجرّب ذلك…'], 2); $('#try').innerHTML = bench(m, s, 0); if ($('#try').getBoundingClientRect().bottom > innerHeight - 90) $('#try').scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
        const tick = t => { const x = Math.min(1, Math.max(.001, (t - t0) / len)); $('#try').innerHTML = bench(m, s, x) + (x < 1 ? '' : `<output>${tx(m.r(s).t)}</output>`); if (x < 1) { raf = requestAnimationFrame(tick); return; } busy = false; if (wrong >= 0) { at = wrong; tell(m.bad[wrong][p[wrong]].map((x, k) => `“${x}” ${['**Teach him again: change the gap that is marked.**', '**علّمه من جديد: غيّر الفراغ المحدد.**'][k]}`), 0); } else { tell(m.win.map(x => `“${x}”`), 1); st.ok = 1; save(); open(); } lines(); };
        raf = requestAnimationFrame(tick); };
      quit = () => cancelAnimationFrame(raf); $('#send').onclick = send;
      hint = () => { if (busy) return null; if (st.ok) return $('#pn'); const k = p.findIndex(x => x); return k < 0 ? $('#send') : k !== at ? $(`[data-gap="${k}"]`) : $('[data-pk="0"]'); };
      lines(); if (st.ok) open(1);
    };

    const finish = () => {
      if (!taught(m)) award(key, 40, L('Mahmoud learned something.', 'تعلّم محمود شيئًا جديدًا.')); hint = null; const nx = Q.find(x => !taught(x)), good = st.g === 0;
      $('#play').innerHTML = `<div class="fin tmfin">${body()}<div><h2 id="gsay" tabindex="-1">${L('He understands it now!', 'لقد فهمها الآن!')}</h2><div class="bubble sure"><p>${sentence(m, m.o.map(() => 0))}</p></div><p>${st.g >= 0 ? `${L('Your guess was:', 'كان تخمينك:')} <b>${tx(m.g[st.g])}</b>. ${good ? L('The lab agrees with you!', 'المختبر يوافقك!') : L('The lab said something else, and you changed your mind. That is what scientists do.', 'أظهر المختبر شيئًا آخر فغيّرت رأيك. هذا ما يفعله العلماء.')}` : ''}</p></div></div>
      <div class="row" style="margin-top:22px">${nx ? `<a class="btn ready" href="#teach-${nx.id}">${L('Next question', 'السؤال التالي')}</a>` : ''}<a class="btn y" href="#course-${m.id}">${L(`Lessons: ${c.name}`, `دروس: ${c.name}`)}</a><a class="btn w" href="#${m.lab[0]}">${T(m.lab[1])}</a><button type="button" class="w" id="again3">${L('Do it again', 'أعد المهمة')}</button><a class="btn w" href="#teach">${L('All seven questions', 'الأسئلة السبعة')}</a></div>`;
      $('#again3').onclick = () => { S.tm[id] = { i: 0, top: 0, f: {} }; G.tm = null; save(); page(id); scrollTo(0, 0); };
    };
    const draw = () => { quit?.(); quit = null; rail(); [guess, test, zoom, teach, finish][st.i](); };
    G.hint = () => hint?.(); leave = () => { quit?.(); G.hint = null; }; draw();
  }

  // The invitation shown on Home, Courses, a course and the laboratory.
  const invite = id => { const m = byId(id) || Q.find(m => !taught(m)) || Q[0], ok = taught(m); return `<div class="tminv">${guide(m.c)}<div><small>${L('Teach Mahmoud', 'علّم محمود')}</small><h2>${tx(m.q)}</h2><p>${ok ? sentence(m, m.o.map(() => 0)) : `“${tx(m.idea)}” ${L('Is he right? Test it in the lab, then teach him.', 'هل هو محق؟ اختبر ذلك في المختبر ثم علّمه.')}`}</p><div class="row"><a class="btn y" href="#teach-${m.id}">${ok ? L('Teach him again', 'علّمه مرة أخرى') : L('Teach him', 'علّمه')}</a>${byId(id) ? '' : `<a class="btn w" href="#teach">${L('All seven questions', 'الأسئلة السبعة')}</a>`}</div></div><ol>${STAGES().map(s => `<li>${s}</li>`).join('')}</ol></div>`; };
  const open = id => id ? page(id) : hub();
  return { open, invite, Q, combos, matters, found, art: () => art('204 26 392 446', guide('#ffd21f').replace(/^<svg[^>]*>|<\/svg>$/g, '')) };
})();
