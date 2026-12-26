// What the jars on the Elements page can do: pairs that join (the recipe book), general rules for other pairs,
// and three tests (lamp, magnet, water) whose answers depend on the temperature.
const ACT = (() => {
  // element, element, formula ('' = a mixture of metals), name, what happens and where you meet it, equation, effect
  const BOOK = [
    ['H', 'O', 'H2O', ['Water', 'ماء'], ['One spark and they burn with a loud pop. What is left is water.', 'شرارة واحدة فيحترقان بفرقعة عالية، ولا يبقى إلا الماء.'], '2H2 + O2 -> 2H2O', 'fire'],
    ['Na', 'Cl', 'NaCl', ['Table salt', 'ملح الطعام'], ['A metal that explodes in water and a poisonous gas join to make something you eat.', 'فلز ينفجر في الماء وغاز سام يتحدان ليصنعا شيئًا تأكله.'], '2Na + Cl2 -> 2NaCl', 'fire'],
    ['C', 'O', 'CO2', ['Carbon dioxide', 'ثاني أكسيد الكربون'], ['This is what burning charcoal makes. You breathe it out too.', 'هذا ما ينتج عن احتراق الفحم، وأنت تُخرجه أيضًا مع الزفير.'], 'C + O2 -> CO2', 'fire'],
    ['Fe', 'O', 'Fe2O3', ['Iron oxide, the main part of rust', 'أكسيد الحديد، المكوّن الرئيس للصدأ'], ['Slow with damp air, but iron wool burns with bright sparks.', 'يحدث ببطء في الهواء الرطب، أما صوف الحديد فيحترق بشرر ساطع.'], '4Fe + 3O2 -> 2Fe2O3', 'slow'],
    ['Mg', 'O', 'MgO', ['Magnesium oxide', 'أكسيد المغنيسيوم'], ['It burns with a white light too bright to look at. Old camera flashes used it.', 'يحترق بضوء أبيض شديد السطوع، وقد استُخدم في ومضات آلات التصوير القديمة.'], '2Mg + O2 -> 2MgO', 'fire'],
    ['H', 'N', 'NH3', ['Ammonia', 'أمونيا'], ['Factories join them with heat, pressure and iron to make fertiliser.', 'تجمعهما المصانع بالحرارة والضغط وبمساعدة الحديد لصنع الأسمدة.'], 'N2 + 3H2 -> 2NH3', 'slow'],
    ['H', 'C', 'CH4', ['Methane', 'ميثان'], ['The main part of natural gas, the fuel in many kitchens.', 'المكوّن الرئيس للغاز الطبيعي، وهو وقود كثير من المطابخ.'], 'C + 2H2 -> CH4', 'slow'],
    ['H', 'Cl', 'HCl', ['Hydrogen chloride', 'كلوريد الهيدروجين'], ['Dissolved in water it is hydrochloric acid, the acid in your stomach.', 'عند ذوبانه في الماء يصبح حمض الهيدروكلوريك، وهو حمض معدتك.'], 'H2 + Cl2 -> 2HCl', 'fire'],
    ['H', 'S', 'H2S', ['Hydrogen sulfide', 'كبريتيد الهيدروجين'], ['The smell of rotten eggs. It is poisonous.', 'رائحة البيض الفاسد، وهو سام.'], 'H2 + S -> H2S', 'slow'],
    ['H', 'F', 'HF', ['Hydrogen fluoride', 'فلوريد الهيدروجين'], ['They explode even in the dark. The acid it makes can eat into glass.', 'ينفجران حتى في الظلام. والحمض الناتج يأكل الزجاج.'], 'H2 + F2 -> 2HF', 'fire'],
    ['S', 'O', 'SO2', ['Sulfur dioxide', 'ثاني أكسيد الكبريت'], ['Sulfur burns with a blue flame. In the air this gas helps to make acid rain.', 'يحترق الكبريت بلهب أزرق. ويساهم هذا الغاز في تكوّن المطر الحمضي.'], 'S + O2 -> SO2', 'fire'],
    ['Fe', 'S', 'FeS', ['Iron sulfide', 'كبريتيد الحديد'], ['Heat them together and the magnet no longer pulls the iron out.', 'سخّنهما معًا فلا يعود المغناطيس قادرًا على سحب الحديد.'], 'Fe + S -> FeS', 'fire'],
    ['Cu', 'O', 'CuO', ['Copper oxide', 'أكسيد النحاس'], ['The dark layer on an old coin.', 'الطبقة الداكنة على العملة القديمة.'], '2Cu + O2 -> 2CuO', 'slow'],
    ['Al', 'O', 'Al2O3', ['Aluminium oxide', 'أكسيد الألومنيوم'], ['A thin clear skin that protects every can. With a trace of colour it is a ruby or a sapphire.', 'طبقة رقيقة شفافة تحمي كل علبة. ومع أثر من اللون تصبح ياقوتًا.'], '4Al + 3O2 -> 2Al2O3', 'slow'],
    ['Si', 'O', 'SiO2', ['Silicon dioxide', 'ثاني أكسيد السيليكون'], ['Sand and quartz. Melt it and you can make glass.', 'الرمل والكوارتز. اصهره فتصنع منه الزجاج.'], 'Si + O2 -> SiO2', 'slow'],
    ['Ca', 'O', 'CaO', ['Quicklime', 'الجير الحي'], ['Builders use it to make cement.', 'يستخدمه البناؤون في صنع الإسمنت.'], '2Ca + O2 -> 2CaO', 'fire'],
    ['Ti', 'O', 'TiO2', ['Titanium dioxide', 'ثاني أكسيد التيتانيوم'], ['The white in white paint.', 'سر البياض في الدهان الأبيض.'], 'Ti + O2 -> TiO2', 'fire'],
    ['Zn', 'O', 'ZnO', ['Zinc oxide', 'أكسيد الزنك'], ['A white powder used in sunscreen.', 'مسحوق أبيض يُستخدم في واقي الشمس.'], '2Zn + O2 -> 2ZnO', 'fire'],
    ['N', 'O', 'NO', ['Nitrogen monoxide', 'أول أكسيد النيتروجين'], ['Both are in the air around you. They only join in great heat, such as lightning or a car engine.', 'كلاهما في الهواء حولك، ولا يتحدان إلا في حرارة عالية كالبرق أو محرك السيارة.'], 'N2 + O2 -> 2NO', 'fire'],
    ['P', 'O', 'P4O10', ['Phosphorus oxide', 'أكسيد الفوسفور'], ['Phosphorus burns fiercely. A little of it helps a match to light.', 'يحترق الفوسفور بشدة، والقليل منه يساعد على إشعال عود الثقاب.'], 'P4 + 5O2 -> P4O10', 'fire'],
    ['Na', 'F', 'NaF', ['Sodium fluoride', 'فلوريد الصوديوم'], ['Found in many toothpastes. It makes teeth stronger.', 'يوجد في كثير من معاجين الأسنان ويقوي الأسنان.'], '2Na + F2 -> 2NaF', 'fire'],
    ['Ca', 'F', 'CaF2', ['Fluorite', 'الفلوريت'], ['A crystal that can glow under ultraviolet light.', 'بلورة قد تتوهج تحت الأشعة فوق البنفسجية.'], 'Ca + F2 -> CaF2', 'fire'],
    ['K', 'I', 'KI', ['Potassium iodide', 'يوديد البوتاسيوم'], ['A tiny amount is added to some table salt to keep people healthy.', 'تُضاف كمية ضئيلة منه إلى بعض ملح الطعام حفاظًا على الصحة.'], '2K + I2 -> 2KI', 'fire'],
    ['K', 'Cl', 'KCl', ['Potassium chloride', 'كلوريد البوتاسيوم'], ['A salt used to feed plants.', 'ملح يُستخدم لتغذية النباتات.'], '2K + Cl2 -> 2KCl', 'fire'],
    ['Ca', 'Cl', 'CaCl2', ['Calcium chloride', 'كلوريد الكالسيوم'], ['Spread on roads to melt ice.', 'يُنثر على الطرق لإذابة الجليد.'], 'Ca + Cl2 -> CaCl2', 'fire'],
    ['Ag', 'S', 'Ag2S', ['Silver tarnish', 'سواد الفضة'], ['The black that grows on silver spoons and rings.', 'السواد الذي يظهر على الملاعق والخواتم الفضية.'], '2Ag + S -> Ag2S', 'slow'],
    ['Ag', 'Br', 'AgBr', ['Silver bromide', 'بروميد الفضة'], ['Light turns it dark. That is how photographic film works.', 'يجعله الضوء داكنًا، وهكذا يعمل فيلم التصوير.'], '2Ag + Br2 -> 2AgBr', 'slow'],
    ['Hg', 'S', 'HgS', ['Cinnabar', 'الزنجفر'], ['A bright red mineral, once used as paint. It is poisonous.', 'معدن أحمر زاهٍ استُخدم قديمًا طلاءً، وهو سام.'], 'Hg + S -> HgS', 'slow'],
    ['Zn', 'S', 'ZnS', ['Zinc sulfide', 'كبريتيد الزنك'], ['With a trace of copper it glows in the dark.', 'مع أثر من النحاس يتوهج في الظلام.'], 'Zn + S -> ZnS', 'fire'],
    ['Si', 'C', 'SiC', ['Silicon carbide', 'كربيد السيليكون'], ['Nearly as hard as diamond. It is the grit on some sandpaper.', 'صلادته قريبة من الألماس، وهو الحبيبات على بعض ورق الصنفرة.'], 'Si + C -> SiC', 'slow'],
    ['W', 'C', 'WC', ['Tungsten carbide', 'كربيد التنغستن'], ['Drill tips are made of it because it hardly wears away.', 'تُصنع منه رؤوس المثاقب لأنه لا يكاد يتآكل.'], 'W + C -> WC', 'slow'],
    ['Ti', 'N', 'TiN', ['Titanium nitride', 'نتريد التيتانيوم'], ['A hard, gold-coloured coat on tools.', 'طبقة صلدة ذهبية اللون تغطي الأدوات.'], '2Ti + N2 -> 2TiN', 'slow'],
    ['B', 'N', 'BN', ['Boron nitride', 'نتريد البورون'], ['One form of it is second only to diamond among common cutting materials.', 'أحد أشكاله لا يفوقه في مواد القطع الشائعة إلا الألماس.'], '2B + N2 -> 2BN', 'slow'],
    ['Ga', 'N', 'GaN', ['Gallium nitride', 'نتريد الغاليوم'], ['It makes the light in blue and white LED lamps.', 'يصنع الضوء في مصابيح {LED} الزرقاء والبيضاء.'], '', 'glow'],
    ['Ga', 'As', 'GaAs', ['Gallium arsenide', 'زرنيخيد الغاليوم'], ['Used in fast chips and in solar panels on satellites.', 'يُستخدم في الرقائق السريعة وفي ألواح الأقمار الصناعية الشمسية.'], 'Ga + As -> GaAs', 'glow'],
    ['Cd', 'Te', 'CdTe', ['Cadmium telluride', 'تيلوريد الكادميوم'], ['A thin film of it turns sunlight into electricity.', 'طبقة رقيقة منه تحوّل ضوء الشمس إلى كهرباء.'], 'Cd + Te -> CdTe', 'glow'],
    ['Xe', 'F', 'XeF2', ['Xenon difluoride', 'ثنائي فلوريد الزينون'], ['A surprise! Until 1962 people thought noble gases never joined with anything.', 'مفاجأة! حتى عام {1962} ظن الناس أن الغازات النبيلة لا تتحد مع شيء.'], 'Xe + F2 -> XeF2', 'glow'],
    ['Cu', 'Zn', '', ['Brass', 'النحاس الأصفر'], ['Melted together they make trumpets, taps and door handles.', 'يُصهران معًا لصنع الأبواق والصنابير ومقابض الأبواب.'], '', 'alloy'],
    ['Cu', 'Sn', '', ['Bronze', 'البرونز'], ['So important that a whole age of history is named after it.', 'مهم جدًا حتى سُمّي باسمه عصر كامل من التاريخ.'], '', 'alloy'],
    ['Fe', 'C', '', ['Steel', 'الفولاذ'], ['Just a little carbon makes iron much stronger.', 'قليل من الكربون يجعل الحديد أقوى بكثير.'], '', 'alloy'],
    ['Fe', 'Cr', '', ['Stainless steel', 'الفولاذ المقاوم للصدأ'], ['Chromium grows a clear skin that keeps rust away from spoons and sinks.', 'يكوّن الكروم طبقة شفافة تبعد الصدأ عن الملاعق والأحواض.'], '', 'alloy'],
    ['Pb', 'Sn', '', ['Solder', 'سبيكة اللحام'], ['It melts easily and joins wires. New solder often leaves out the poisonous lead.', 'تنصهر بسهولة وتصل الأسلاك. وكثير من السبائك الجديدة تخلو من الرصاص السام.'], '', 'alloy'],
    ['Cu', 'Ni', '', ['Coin metal', 'فلز العملات'], ['Many silver-coloured coins are copper and nickel.', 'كثير من العملات الفضية اللون مصنوعة من النحاس والنيكل.'], '', 'alloy'],
    ['Ni', 'Cr', '', ['Nichrome', 'النيكروم'], ['The wire that glows inside a toaster.', 'السلك الذي يتوهج داخل محمصة الخبز.'], '', 'alloy'],
    ['Ni', 'Ti', '', ['Memory metal', 'الفلز ذو الذاكرة'], ['Bend it, warm it, and it goes back to its old shape.', 'اثنِه ثم سخّنه فيعود إلى شكله الأول.'], '', 'alloy'],
    ['Nb', 'Ti', '', ['Superconducting wire', 'سلك فائق التوصيل'], ['Very cold, it carries electricity with no loss. It is in hospital MRI scanners.', 'عند تبريده بشدة ينقل الكهرباء دون أي فقد، وهو في أجهزة الرنين المغناطيسي بالمستشفيات.'], '', 'alloy'],
    ['Nd', 'Fe', '', ['Super magnet', 'المغناطيس الخارق'], ['With a little boron it makes the strongest magnets you can buy, as in headphones.', 'مع قليل من البورون يصنع أقوى مغناطيس يُباع، كالذي في سماعات الرأس.'], '', 'alloy'],
    ['Au', 'Cu', '', ['Rose gold', 'الذهب الوردي'], ['Copper makes gold pinker and harder, so rings last longer.', 'يجعل النحاس الذهب ورديًا وأصلد، فتدوم الخواتم أطول.'], '', 'alloy'],
    ['Al', 'Cu', '', ['Aircraft metal', 'فلز الطائرات'], ['A little copper makes light aluminium strong enough for aircraft.', 'قليل من النحاس يجعل الألومنيوم الخفيف قويًا بما يكفي للطائرات.'], '', 'alloy'],
    ['Ag', 'Hg', '', ['Amalgam', 'الملغم'], ['Silver dissolves in liquid mercury. Dentists used it to fill teeth.', 'تذوب الفضة في الزئبق السائل، وقد استخدمه أطباء الأسنان في الحشوات.'], '', 'alloy']
  ];
  const el = z => ELEMENTS[z - 1], id = (a, b) => [a, b].sort().join('+'), find = Object.fromEntries(BOOK.map(r => [id(r[0], r[1]), r])), metal = k => 'abtplc'.includes(k);
  const few = z => z === 85 || z === 87 || z > 99;
  // what two jars make. book: a recipe worth collecting; other answers follow general rules
  function mix(a, b) {
    const A = el(a), B = el(b), r = find[id(A.sym, B.sym)], out = (n, t, x = {}) => ({ n, t, f: '', eq: '', fx: 'none', ...x });
    if (a === b) return out(['The same element', 'العنصر نفسه'], ['More of the same. Choose two different jars.', 'مزيد من الشيء نفسه. اختر مرطبانين مختلفين.']);
    if (few(a) || few(b)) return out(['Nobody knows', 'لا أحد يعرف'], ['Only a few atoms of one of these were ever seen, far too few to mix.', 'لم تُشاهد من أحدهما إلا ذرات قليلة لا تكفي للخلط.']);
    if (r) return { key: id(A.sym, B.sym), f: r[2], n: r[3], t: r[4], eq: r[5], fx: r[6] };
    const [M, X] = A.kind === 'h' ? [B, A] : [A, B];
    if (X.kind === 'h' && M.sym === 'H') return out([`Hydrogen ${ION[X.sym][0]}`, `${ION[X.sym][1]} الهيدروجين`], ['A gas that makes a strong acid in water.', 'غاز يكوّن في الماء حمضًا قويًا.'], { f: `H${X.sym}`, eq: `H2 + ${X.sym}2 -> 2H${X.sym}`, fx: 'fire' });
    if (X.kind === 'h' && (M.kind === 'a' || M.kind === 'b')) { const two = M.kind === 'b' ? 2 : ''; return out([`${M.en} ${ION[X.sym][0]}`, `${ION[X.sym][1]} ال${M.ar}`], ['A salt. The metal gives electrons away and the halogen takes them.', 'ملح: يمنح الفلز إلكترونات ويأخذها الهالوجين.'], { f: M.sym + X.sym + two, eq: two ? `${M.sym} + ${X.sym}2 -> ${M.sym}${X.sym}2` : `2${M.sym} + ${X.sym}2 -> 2${M.sym}${X.sym}`, fx: 'fire' }); }
    if (A.kind === 'g' || B.kind === 'g') return out(['Nothing happens', 'لا يحدث شيء'], ['A noble gas already has a full outer shell, so it almost never joins with anything.', 'غلاف الغاز النبيل الخارجي ممتلئ، لذلك لا يكاد يتحد مع أي شيء.']);
    if (metal(A.kind) && metal(B.kind)) return out(['Two metals', 'فلزان'], ['Melted together, many metals mix into an alloy. This pair has no famous one in our book.', 'عند صهرها معًا تختلط فلزات كثيرة في سبيكة. ليس لهذا الزوج سبيكة مشهورة في كتابنا.'], { fx: 'alloy' });
    return out(['Not in our book', 'ليس في كتابنا'], ['This pair may react, but it has no page here. Jars with a yellow ring have one.', 'قد يتفاعل هذا الزوج، لكن لا صفحة له هنا. للمرطبانات ذات الحلقة الصفراء صفحات.']);
  }
  const ION = { F: ['fluoride', 'فلوريد'], Cl: ['chloride', 'كلوريد'], Br: ['bromide', 'بروميد'], I: ['iodide', 'يوديد'] };
  const partners = z => BOOK.flatMap(r => r[0] === el(z).sym ? [r[1]] : r[1] === el(z).sym ? [r[0]] : []);

  // ---------- tests. s: state ('s','l','g'), c: °C. Answer: v 0 to 1 (null = cannot be tested), t: what to say ----------
  const NEON = { H: '#ff5f9e', He: '#ffb07a', N: '#b06bff', Ne: '#ff4316', Ar: '#9a6bff', Kr: '#dfe8ff', Xe: '#6fa3ff', Na: '#ffbe12', Hg: '#8fd0ff' };
  const CURIE = { Fe: 770, Co: 1115, Ni: 358, Gd: 20, Tb: -54, Dy: -185 };   // above this the pull is gone
  const WET = { Li: [1, ['It floats and fizzes gently.', 'يطفو ويفور بلطف.']], Na: [2, ['It melts into a ball and races around, fizzing.', 'ينصهر كرةً ويدور على السطح وهو يفور.']], K: [3, ['It catches fire at once, with a lilac flame.', 'يشتعل فورًا بلهب بنفسجي فاتح.']], Rb: [4, ['It explodes!', 'ينفجر!']], Cs: [5, ['The most violent of all. It shatters the glass!', 'الأعنف على الإطلاق. إنه يحطم الزجاج!']], Ca: [1, ['It sinks and fizzes. The water turns cloudy.', 'يغوص ويفور ويتعكر الماء.']], Sr: [1, ['It fizzes, faster than calcium.', 'يفور أسرع من الكالسيوم.']], Ba: [2, ['It fizzes fast.', 'يفور بسرعة.']], Eu: [1, ['It fizzes. Few people know this metal does that.', 'يفور، وقليلون يعرفون ذلك عن هذا الفلز.']], F: [4, ['It tears water apart and makes a dangerous acid.', 'يمزّق الماء ويكوّن حمضًا خطيرًا.']], Mg: [.3, ['Only a few tiny bubbles in cold water.', 'فقاعات صغيرة قليلة في الماء البارد.']], Cl: [.2, ['Some of it dissolves. A little chlorine keeps swimming pools clean.', 'يذوب بعضه. وقليل من الكلور يبقي أحواض السباحة نظيفة.']], Br: [.2, ['A little dissolves and turns the water orange.', 'يذوب قليل منه ويصبح الماء برتقاليًا.']], P: [0, ['Nothing. White phosphorus is stored under water to keep air away.', 'لا شيء. يُحفظ الفوسفور الأبيض تحت الماء لإبعاد الهواء عنه.']], Fe: [0, ['Nothing yet. Leave it wet in the air for days and it rusts.', 'لا شيء الآن. اتركه رطبًا في الهواء أيامًا فيصدأ.']], Au: [0, ['Nothing. Gold from a shipwreck still shines.', 'لا شيء. ذهب السفن الغارقة ما زال يلمع.']] };
  const GAS_NO = ['A gas like this does not light the lamp.', 'غاز كهذا لا يضيء المصباح.'];
  function test(tool, z, s, c) {
    const e = el(z); if (s === '-') return { v: null, t: ['The jar is empty: nobody had found this element yet.', 'المرطبان فارغ: لم يكن أحد قد اكتشف هذا العنصر.'] }; if (s === '?') return { v: null, t: ['There is nothing here to test.', 'لا يوجد هنا ما يمكن اختباره.'] };
    if (tool === 'lamp') {
      if (s === 'g') return NEON[e.sym] ? { v: 1, glow: NEON[e.sym], t: ['The gas glows! High voltage does this in thin gas, as in a neon sign.', 'الغاز يتوهج! يفعل الجهد العالي ذلك في الغاز المخلخل، كما في لافتات النيون.'] } : { v: 0, t: GAS_NO };
      if (e.sym === 'C') return { v: 1, t: ['The lamp is on! Graphite, as in a pencil, is a nonmetal that carries electricity.', 'أضاء المصباح! الغرافيت، كالذي في القلم الرصاص، لا فلز ينقل الكهرباء.'] };
      if (metal(e.kind)) return { v: 1, t: ['The lamp is on. In a metal, some electrons are free to move.', 'أضاء المصباح. في الفلز إلكترونات حرة الحركة.'] };
      if (e.kind === 'm' || e.sym === 'Se') return { v: .45, t: ['A weak glow. It carries electricity a little, between metals and nonmetals.', 'ضوء خافت. ينقل الكهرباء قليلًا، بين الفلزات واللافلزات.'] };
      return { v: 0, t: ['The lamp stays off. No electrons are free to move.', 'بقي المصباح مطفأً. لا إلكترونات حرة الحركة.'] };
    }
    if (tool === 'magnet') {
      const k = CURIE[e.sym]; if (k !== undefined) return s === 's' && c < k ? { v: 1, t: [`It jumps to the magnet! Above about ${k} °C it would let go.`.replace(/-(\d)/, '−$1'), `قفز نحو المغناطيس! وفوق نحو {${String(k).replace('-', '−')} °C} يفلت منه.`] } : { v: 0, t: ['Too hot. The tiny magnets inside point every way, so the pull is gone.', 'الحرارة عالية. المغانط الصغيرة في داخله تتجه في كل اتجاه فيختفي الجذب.'] };
      if (e.sym === 'O' && s === 'l') return { v: .5, t: ['Liquid oxygen really is pulled by a strong magnet.', 'الأكسجين السائل ينجذب فعلًا إلى المغناطيس القوي.'] };
      return { v: 0, t: metal(e.kind) ? ['Nothing you would notice. Most metals do not stick to a magnet.', 'لا شيء تلاحظه. معظم الفلزات لا تنجذب إلى المغناطيس.'] : ['Nothing you would notice.', 'لا شيء تلاحظه.'] };
    }
    if (c <= 0) return { v: null, t: ['It is too cold: the water freezes. Water needs 0 to 100 °C.', 'الجو بارد جدًا فيتجمد الماء. يحتاج الماء السائل إلى ما بين {0} و{100 °C}.'] }; if (c >= 100) return { v: null, t: ['It is too hot: the water boils away. Water needs 0 to 100 °C.', 'الحرارة عالية فيتبخر الماء. يحتاج الماء السائل إلى ما بين {0} و{100 °C}.'] };
    const w = WET[e.sym]; if (w) return { v: Math.min(1, w[0] / 3), lv: w[0], t: w[1], eq: e.kind === 'a' ? `2${e.sym} + 2H2O -> 2${e.sym}OH + H2` : 'CaSrBa'.includes(e.sym) ? `${e.sym} + 2H2O -> ${e.sym}(OH)2 + H2` : '' };
    if (e.sym === 'Ra' || e.kind === 'c') return { v: null, t: ['It is radioactive, so nobody tries this in a classroom.', 'إنه مشع، لذلك لا يجرّب أحد هذا في الصف.'] };
    if (e.kind === 'l') return { v: .2, lv: .3, t: ['Slow. A few bubbles at most.', 'بطيء. فقاعات قليلة على الأكثر.'] };
    return { v: 0, lv: 0, t: ['Nothing happens.', 'لا يحدث شيء.'] };
  }
  return { BOOK, mix, partners, test, CURIE, WET };
})();
