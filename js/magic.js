// Magic photos: real photographs on which real chemistry is worked out, spot by spot, wherever the student rubs the wand.
// Each photo has a grid of small squares laid over it. A square remembers four amounts (f[0] to f[3]); step() changes them the way the chemistry would,
// and a little program on the graphics card (look) turns the amounts into new colours for the photo. The photo file itself is never changed.
const PHOTO = {}; const photo = (id, d) => { PHOTO[id] = d; };   // js/photos/*.js hand their pictures over here, so the page also works when it is opened straight from a folder
const MAGIC = (() => {
  const GW = 180, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lum = (r, g, b) => (.3 * r + .59 * g + .11 * b) / 255;

  // ---------- the eight photos ----------
  // mask: how much each point of the photo can react (0 to 1). tools: [name, what it adds to, colour, icon]. goals: [what to do, is it done?, where the wand should go next, tool or time].
  const SPELL = [
    { id: 'apple', c: '#d92b4b', n: ['Stop the apple turning brown', 'أوقف اسمرار التفاحة'], p: ['Rub on lemon juice, then let an hour pass.', 'ادهن عصير الليمون ثم دع ساعة تمر.'],
      say: ['Air turns a cut apple brown. Can you protect part of it?', 'يحوّل الهواء التفاحة المقطوعة إلى اللون البني. هل تستطيع حماية جزء منها؟'],
      tools: [[['Lemon juice', 'عصير الليمون'], 0, '#ffd21f', 'lemon']], time: [['Let one hour pass', 'دع ساعة تمر'], 60, t => L(`${Math.round(t)} min`, `${Math.round(t)} دقيقة`)],
      goals: [[['Rub lemon juice on part of the apple', 'ادهن جزءًا من التفاحة بعصير الليمون'], s => s.share(0, .5) > .18, (s, i) => s.f[0][i] < .5 && i % GW < GW * s.mid, 0], [['Let one hour pass', 'دع ساعة تمر'], s => s.clock >= 60, null, 'time'], [['Keep that part pale while the rest goes brown', 'حافظ على ذلك الجزء فاتحًا بينما يسمرّ الباقي'], s => s.clock >= 60 && s.share(0, .5) > .12 && s.share(2, .5) > .12]],
      step(s, dt, run) { const [a, , p] = s.f; if (run) for (let i = 0; i < s.n; i++) p[i] += dt * .62 * (1 - .95 * Math.min(1, a[i] * 1.6)) * (.55 + .9 * s.noise[i]) * (1 - p[i]); },
      stuck: s => s.clock >= 60 && s.share(0, .5) <= .12 ? ['It all went brown. Start again and rub the lemon on first.', 'اسمرّت كلها. ابدأ من جديد وادهن الليمون أولًا.'] : null,
      why: ['Cutting lets oxygen from the air reach the juices. An enzyme uses the oxygen to make a brown pigment. The acid in lemon juice slows the enzyme down.', 'يسمح التقطيع لأكسجين الهواء بالوصول إلى العصارة، فيستخدمه إنزيم لصنع صبغة بنية. وحمض الليمون يبطئ عمل الإنزيم.'], mol: ['O2', 'melan'],
      real: [1, ['Try it at home: put lemon juice on one slice of apple and leave another plain.', 'جرّب في البيت: ضع عصير الليمون على شريحة تفاح واترك أخرى دون شيء.']],
      look: 'float b=smoothstep(.0,1.,f.b)*m;c*=mix(vec3(1.),vec3(.74,.52,.29),b);c=mix(c,c*1.06+vec3(.02,.02,0.),f.r*m*.7);' },
    { id: 'bread', c: '#f26a1b', n: ['Toast the bread', 'حمّص الخبز'], p: ['Heat it until it is golden, but do not burn it.', 'سخّنه حتى يصبح ذهبيًا دون أن تحرقه.'],
      say: ['Move the heat over the bread. Keep moving, or it will burn!', 'حرّك الحرارة فوق الخبز. واصل التحريك وإلا احترق!'],
      tools: [[['Heat', 'حرارة'], 0, '#ff7a1a', 'heat', .12, 2.2], [['Cool air', 'هواء بارد'], 1, '#8ed0f7', 'cold']],
      goals: [[['Heat a spot above 140 °C', 'سخّن بقعة إلى أكثر من 140 °C'], s => s.best > 140, () => true, 0], [['Turn half of the bread golden', 'اجعل نصف الخبز ذهبيًا'], s => s.share(2, .28) - s.share(3, .4) > .5, (s, i) => s.f[2][i] < .32 && s.f[0][i] < .52, 0]],
      step(s, dt) { const [t, c, p, k] = s.f; s.blur(t, .24); let hot = 0; for (let i = 0; i < s.n; i++) { if (c[i] > 0) { t[i] *= 1 - c[i] * .3; c[i] *= .8; } t[i] *= 1 - dt * .45; const C = 20 + 300 * t[i]; if (s.m[i] > .4 && C > hot) hot = C; p[i] = Math.min(1, p[i] + dt * .2 * (1 - .85 * p[i]) * Math.exp((Math.min(C, 230) - 175) / 32)); if (p[i] > .8) k[i] = Math.min(1, k[i] + dt * .14 * Math.exp((Math.min(C, 250) - 185) / 30)); } s.hot = hot; s.best = Math.max(s.best || 0, hot); },
      rest: s => s.hot > 235, stuck: s => s.share(3, .4) > .25 ? ['That is burnt: only black carbon is left. Start again and keep the heat moving.', 'لقد احترق ولم يبق إلا الكربون الأسود. ابدأ من جديد وواصل تحريك الحرارة.'] : null, read: s => [L('Hottest spot', 'أسخن بقعة'), ltr(`${Math.round(s.hot || 20)} °C`)],
      why: ['Above about 140 °C, sugars and proteins in the bread react and make hundreds of brown, tasty chemicals. This is the Maillard reaction. Too much heat leaves black carbon.', 'فوق نحو 140 °C تتفاعل السكريات والبروتينات في الخبز فتنتج مئات المواد البنية اللذيذة. هذا هو تفاعل ميلارد. أما الحرارة الزائدة فتترك كربونًا أسود.'], mol: ['sugar', 'protein', 'melan'],
      real: [0, ['A toaster does the same. Stop it early, and look at the pale and the dark parts.', 'هذا ما تفعله محمصة الخبز. أوقفها مبكرًا وانظر إلى الأجزاء الفاتحة والداكنة.']],
      look: 'float g=pow(max(l,.0),.7)*1.12;vec3 t=mix(c,vec3(.93,.70,.38)*g,smoothstep(.05,.35,f.b));t=mix(t,vec3(.68,.38,.15)*g,smoothstep(.35,.75,f.b));t=mix(t,vec3(.36,.18,.08)*g,smoothstep(.75,1.,f.b));t=mix(t,vec3(.09,.075,.07)*(g+.3),smoothstep(.05,.8,f.a));c=mix(c,t,m);c+=vec3(.55,.13,.0)*smoothstep(.3,1.,f.r)*m*.55;' },
    { id: 'cabbage', c: '#8a4bbd', n: ['Paint with red cabbage', 'لوّن بالملفوف الأحمر'], p: ['Vinegar and baking soda change its colour.', 'يغيّر الخل وصودا الخبز لونه.'],
      say: ['The purple in this cabbage changes colour with acids and bases. Paint with it!', 'يتغير لون هذا الملفوف البنفسجي مع الأحماض والقواعد. لوّن به!'],
      tools: [[['Vinegar', 'خل'], 0, '#ff5d8f', 'drop', .5], [['Baking soda', 'صودا الخبز'], 1, '#2f7bff', 'powder', .5]],
      goals: [[['Turn part of it pink with vinegar', 'اجعل جزءًا منه ورديًا بالخل'], s => s.pink > .12, (s, i) => s.f[0][i] < .4 && i % GW < GW * s.mid, 0], [['Turn another part blue with baking soda', 'اجعل جزءًا آخر أزرق بصودا الخبز'], s => s.blue > .12, (s, i) => s.f[1][i] < .4 && i % GW > GW * s.mid, 1], [['Rub baking soda on a pink part until it is purple again', 'ادهن صودا الخبز على جزء وردي حتى يعود بنفسجيًا'], s => s.even > .03, (s, i) => s.f[0][i] > .1, 1]],
      // acid and base that meet use each other up; where that happens carbon dioxide fizzes
      step(s, dt) { const [a, b, z, was] = s.f; s.blur(a, .04); s.blur(b, .04); let pk = 0, bl = 0, ev = 0, w = 0; for (let i = 0; i < s.n; i++) { const q = Math.min(a[i], b[i]); if (q > .004) { const d = q * .3; a[i] -= d; b[i] -= d; z[i] = Math.min(1, z[i] + d * 5); } z[i] *= .95; if (a[i] > .45) was[i] = 1; const M = s.m[i]; if (M > .5) { w++; if (a[i] > .35) pk++; if (b[i] > .35) bl++; if (was[i] > .5 && a[i] < .14) ev++; } } s.pink = Math.max(s.pink || 0, pk / w); s.blue = Math.max(s.blue || 0, bl / w); s.even = Math.max(s.even || 0, ev / w); },
      why: ['Red cabbage holds a dye that is an indicator: pink in acid, purple near neutral, blue in a base. When acid and base meet they cancel out and fizz with carbon dioxide.', 'في الملفوف الأحمر صبغة تعمل كاشفًا: وردية في الحمض، وبنفسجية قرب التعادل، وزرقاء في القاعدة. وعندما يلتقي الحمض والقاعدة يعادل أحدهما الآخر ويفور ثاني أكسيد الكربون.'], eq: 'CH3COOH + NaHCO3 -> CH3COONa + H2O + CO2', mol: ['H2O', 'CO2'],
      real: [1, ['Try it at home with an adult: drip vinegar on one leaf and soda water on another.', 'جرّب في البيت مع شخص بالغ: قطّر الخل على ورقة ومحلول صودا الخبز على أخرى.']],
      look: 'float q=pow(clamp(l*1.35,0.,1.),.9),d=smoothstep(.55,1.,m);vec3 a=mix(vec3(1.,.62,.72),vec3(1.,.13,.38),d)*q+vec3(.05,.0,.02),b=mix(vec3(.60,.74,1.),vec3(.12,.36,1.),d)*q+vec3(.0,.02,.06);float e=smoothstep(0.,.5,m);c=mix(c,a,smoothstep(.04,.55,f.r)*e*.94);c=mix(c,b,smoothstep(.04,.55,f.g)*e*.94);float n=step(.62,hash(floor(uv*vec2(260.,180.))+floor(t*9.)));c=mix(c,vec3(1.),n*f.b*m*.8);' },
    { id: 'leaf', c: '#58b947', n: ['Turn summer into autumn', 'حوّل الصيف إلى خريف'], p: ['Take the green away and see what was hiding.', 'أزل اللون الأخضر وشاهد ما كان مختبئًا.'],
      say: ['These leaves are green. The yellow is already inside them. Let us find it.', 'هذه الأوراق خضراء، لكن الأصفر موجود داخلها. لنكتشفه.'],
      tools: [[['Short days', 'أيام قصيرة'], 0, '#ffd21f', 'moon', .5], [['Cold, sunny days', 'أيام باردة مشمسة'], 1, '#ff5a3c', 'cold', .5]],
      goals: [[['Take the green away until yellow shows', 'أزل الأخضر حتى يظهر الأصفر'], s => s.share(2, .6) > .4, (s, i) => s.f[2][i] < .3, 0], [['Make some of it red with cold, sunny days', 'اجعل جزءًا منه أحمر بالأيام الباردة المشمسة'], s => s.share(3, .5) > .2, (s, i) => s.f[3][i] < .3 && s.f[2][i] > .5, 1]],
      step(s, dt) { const [a, b, g, r] = s.f; s.blur(g, .06); for (let i = 0; i < s.n; i++) { g[i] = clamp(g[i] + dt * (a[i] * .7 + .22 * g[i] * (1 - g[i])) * (.5 + s.noise[i])); r[i] = clamp(r[i] + dt * .6 * b[i] * ramp(.25, .7, g[i]) * (.4 + 1.2 * s.noise[i])); a[i] *= 1 - dt * .5; b[i] *= 1 - dt * .35; } },
      why: ['Leaves are green because of chlorophyll. When days get short, the tree stops making it and it breaks down. Yellow carotenoids were there all along. In cold, sunny weather some leaves also make a new red pigment.', 'الأوراق خضراء بسبب الكلوروفيل. عندما يقصر النهار تتوقف الشجرة عن صنعه فيتفكك. أما الكاروتينات الصفراء فكانت موجودة طوال الوقت. وفي الطقس البارد المشمس تصنع بعض الأوراق صبغة حمراء جديدة.'], mol: ['light', 'CO2', 'sugar'],
      real: [0, ['In autumn, look for one leaf that is still part green and part yellow.', 'في الخريف ابحث عن ورقة ما زال جزء منها أخضر وجزء أصفر.']],
      look: 'float q=clamp(l*1.55+.05,0.,1.15);vec3 y=vec3(1.,.80,.12)*q,r=mix(vec3(.95,.38,.08),vec3(.78,.13,.08),f.a*(.6+.5*fbm(uv*14.)))*q*(.72+l*.75);c=mix(c,mix(y,r,smoothstep(.05,.7,f.a)),smoothstep(.1,.85,f.b)*m);' },
    { id: 'iron', c: '#c8692f', n: ['Make iron rust', 'اجعل الحديد يصدأ'], p: ['Oil one part, wet another with salt water, and wait a month.', 'ادهن جزءًا بالزيت وبلل آخر بماء مالح وانتظر شهرًا.'],
      say: ['Clean iron, for now. Which part will rust first?', 'حديد نظيف حتى الآن. أي جزء سيصدأ أولًا؟'],
      tools: [[['Oil', 'زيت'], 1, '#ffd21f', 'oil'], [['Salt water', 'ماء مالح'], 0, '#5bb8ff', 'drop']], time: [['Let a month pass', 'دع شهرًا يمر'], 30, t => L(`Day ${Math.round(t)}`, `اليوم ${Math.round(t)}`)],
      goals: [[['Rub oil on one part', 'ادهن جزءًا بالزيت'], s => s.share(1, .5) > .13, (s, i) => s.f[1][i] < .5 && i % GW < GW * s.mid, 0], [['Rub salt water on another part', 'ادهن جزءًا آخر بالماء المالح'], s => s.share(0, .5) > .13, (s, i) => s.f[0][i] < .5 && i % GW > GW * s.mid, 1], [['Let a month pass', 'دع شهرًا يمر'], s => s.clock >= 30, null, 'time']],
      step(s, dt, run) { const [w, o, p] = s.f; if (!run) return; s.blur(p, .05); for (let i = 0; i < s.n; i++) p[i] = Math.min(1, p[i] + dt * (.05 + .95 * w[i]) * (1 - .97 * Math.min(1, o[i] * 1.6)) * (.15 + p[i]) * (.4 + 2.2 * s.noise[i]) * (1 - p[i] * .8)); },
      why: ['Iron needs both water and oxygen to rust. Salt helps the reaction go faster. Oil keeps the water and the air away.', 'يحتاج الحديد إلى الماء والأكسجين معًا ليصدأ. ويسرّع الملح التفاعل، أما الزيت فيمنع الماء والهواء من الوصول إليه.'], eq: '4Fe + 3O2 + 2xH2O -> 2Fe2O3*xH2O', mol: ['Fe', 'O2', 'H2O'],
      real: [1, ['Try it at home: leave one iron nail in salt water and a nail rubbed with oil on a dry plate for a week.', 'جرّب في البيت: اترك مسمارًا في ماء مالح ومسمارًا مدهونًا بالزيت على طبق جاف مدة أسبوع.']],
      look: 'float n=fbm(uv*vec2(38.,28.)),r=smoothstep(.12,.75,f.b*(.55+.9*n))*m;vec3 k=mix(vec3(.80,.40,.14),vec3(.42,.17,.07),smoothstep(.35,.7,fbm(uv*70.)));c=mix(c,k*(.35+l*1.15),r*.94);c+=f.g*m*(1.-r)*vec3(.10,.085,.03);c=mix(c,c*vec3(.86,.95,1.06)+vec3(0.,.01,.03),f.r*m*(1.-r)*.8);' },
    { id: 'coin', c: '#e58a4f', n: ['Clean an old coin', 'نظّف عملة قديمة'], p: ['Vinegar and salt bring the copper back.', 'يعيد الخل والملح بريق النحاس.'],
      say: ['This copper coin is more than a hundred years old, and very dull. Rub it!', 'عمر هذه العملة النحاسية أكثر من مئة عام، وهي باهتة جدًا. افركها!'],
      tools: [[['Vinegar and salt', 'خل وملح'], 0, '#ffb27a', 'drop', .4], [['Damp, salty air', 'هواء رطب مالح'], 1, '#3fbf9b', 'cold', .5]],
      goals: [[['Clean half of the coin', 'نظّف نصف العملة'], s => s.share(2, .55) > .5, (s, i) => s.f[2][i] < .6, 0], [['Let damp, salty air turn some of it green', 'دع الهواء الرطب المالح يخضّر جزءًا منها'], s => s.share(3, .45) > .15, (s, i) => s.f[3][i] < .5 && i % GW > GW * s.mid, 1]],
      step(s, dt) { const [a, b, k, g] = s.f; for (let i = 0; i < s.n; i++) { k[i] = clamp(k[i] + dt * (a[i] * 1.5 - b[i] * .6)); g[i] = clamp(g[i] + dt * (b[i] * .95 * (.35 + 1.1 * s.noise[i]) - a[i] * 2)); a[i] *= 1 - dt * .9; b[i] *= 1 - dt * .45; } },
      why: ['Copper slowly joins with oxygen and goes dull and dark. The acid takes that copper oxide away, so bright copper shows. Over years, damp salty air makes a green layer instead.', 'يتحد النحاس ببطء مع الأكسجين فيصبح باهتًا وداكنًا. يزيل الحمض أكسيد النحاس فيظهر النحاس اللامع. ومع السنين يكوّن الهواء الرطب المالح طبقة خضراء.'], eq: 'CuO + 2CH3COOH -> Cu(CH3COO)2 + H2O', mol: ['Cu', 'O2', 'H2O'],
      real: [1, ['Try it with an adult on a modern dull copper coin. Never clean a coin that may be valuable.', 'جرّب مع شخص بالغ على عملة نحاسية حديثة باهتة. ولا تنظّف أبدًا عملة قد تكون ثمينة.']],
      look: 'float q=clamp((l-.06)*2.7,0.,1.4),z=(l-dot(textureLod(P,uv,3.5).rgb,vec3(.3,.59,.11)))*5.5;vec3 k=mix(vec3(.20,.055,.02),vec3(.93,.50,.30),clamp(q*q*.75+.18+z,0.,1.))+vec3(1.,.82,.66)*max(z+q*.35-.42,0.)*.9;c=mix(c,k,smoothstep(.05,.95,f.b)*m);float n=fbm(uv*46.);c=mix(c,vec3(.27,.68,.56)*(.42+l*2.1),smoothstep(.12,.7,f.a*(.5+n))*m*.9);' },
    { id: 'fire', c: '#0b6b57', n: ['Colour the fire', 'لوّن النار'], p: ['Sprinkle in metal salts, like a firework maker.', 'انثر أملاح الفلزات مثل صانع الألعاب النارية.'],
      say: ['Each metal gives fire its own colour. Sprinkle one into the flames.', 'يعطي كل فلز النار لونًا خاصًا به. انثر أحدها في اللهب.'],
      tools: [[['Copper salt', 'ملح النحاس'], 0, '#27d98a', 'powder', .7], [['Strontium salt', 'ملح السترونتيوم'], 1, '#ff2f4f', 'powder', .7], [['Potassium salt', 'ملح البوتاسيوم'], 2, '#b48cff', 'powder', .7]],
      goals: [[['Make green flames with copper', 'اصنع لهبًا أخضر بالنحاس'], s => (s.top0 || 0) > .3, (s, i) => s.f[0][i] < .5 && i > s.n * .45, 0], [['Make red flames with strontium', 'اصنع لهبًا أحمر بالسترونتيوم'], s => (s.top1 || 0) > .3, (s, i) => s.f[1][i] < .5 && i > s.n * .45, 1], [['Make lilac flames with potassium', 'اصنع لهبًا بنفسجيًا بالبوتاسيوم'], s => (s.top2 || 0) > .3, (s, i) => s.f[2][i] < .5 && i > s.n * .45, 2]],
      // the hot gas carries the metal upwards, where it fades
      step(s, dt) { for (let k = 0; k < 3; k++) { const f = s.f[k], w = GW; for (let i = 0; i < s.n - w; i++) f[i] = f[i] * .45 + f[i + w] * .55; for (let i = s.n - w; i < s.n; i++) f[i] *= .9; s.blur(f, .12); for (let i = 0; i < s.n; i++) f[i] *= 1 - dt * .3; s['top' + k] = Math.max(s['top' + k] || 0, s.share(k, .22)); } },
      why: ['Heat gives the metal’s electrons extra energy. When they fall back, they give it out as light. Each metal gives its own colour, and that is how fireworks are made.', 'تعطي الحرارة إلكترونات الفلز طاقة إضافية، وعندما تعود إلى مكانها تطلقها ضوءًا. ولكل فلز لونه الخاص، وهكذا تُصنع الألعاب النارية.'], mol: ['Cu', 'Sr', 'light'],
      real: [0, ['Only here! Never put anything into a real fire. You can do it safely in the flame test.', 'هنا فقط! لا تضع أي شيء في نار حقيقية أبدًا. يمكنك تجربته بأمان في اختبار اللهب.'], 'lab-flame'],
      warp: 'float a0=texture(P,uv).a;vec2 w=vec2(fbm(vec2(uv.x*9.,uv.y*7.+t*1.5))-.5,fbm(vec2(uv.x*8.+4.,uv.y*6.+t*1.9))-.5);p+=w*vec2(.05,.075)*smoothstep(.02,.5,a0)*mv;',
      look: 'float q=pow(l,.8)*1.35,s=f.r+f.g+f.b;vec3 k=(vec3(.08,.95,.50)*f.r+vec3(1.,.07,.16)*f.g+vec3(.66,.42,1.)*f.b)/max(s,.001);c=mix(c,k*q+vec3(1.)*smoothstep(.72,1.,l)*.55,smoothstep(.02,.4,s)*smoothstep(.03,.35,m)*.95);' },
    { id: 'frost', c: '#1787d1', n: ['Melt the frost', 'أذب الصقيع'], p: ['Breathe on an icy window, then freeze it again.', 'انفخ على نافذة متجمدة ثم جمّدها من جديد.'],
      say: ['Ice crystals grew on this window. Breathe on them!', 'نمت بلورات الجليد على هذه النافذة. انفخ عليها!'],
      tools: [[['Warm breath', 'نفَس دافئ'], 0, '#ffb27a', 'heat', .7], [['Freezing air', 'هواء متجمد'], 1, '#8ed0f7', 'cold', .8]],
      goals: [[['Melt a hole in the ice', 'أذب فتحة في الجليد'], s => s.share(2, .6) > .16, (s, i) => s.f[2][i] < .7 && Math.hypot(i % GW / GW - .5, (i / GW | 0) / s.h - .5) < .3, 0], [['Freeze it again', 'جمّده من جديد'], s => s.done[0] && s.share(2, .35) < .03, (s, i) => s.f[2][i] > .2, 1]],
      // f[2] is how much has melted. New ice only grows from the edge of old ice, along its own uneven paths.
      step(s, dt) { const [t, c, w] = s.f, W = GW, o = s.old; o.set(w); for (let i = 0; i < s.n; i++) { if (t[i] > .05) w[i] = Math.min(1, w[i] + dt * t[i] * 1.6); t[i] *= 1 - dt * 1.1; if (c[i] > .03 && w[i] > 0) { const l = i % W ? o[i - 1] : 1, r = i % W < W - 1 ? o[i + 1] : 1, u = i >= W ? o[i - W] : 1, d = i < s.n - W ? o[i + W] : 1, near = 1 - Math.min(l, r, u, d); if (near > .3) w[i] = Math.max(0, w[i] - dt * c[i] * near * (s.noise[i] > .5 ? 9 : 2.2)); } c[i] *= 1 - dt * .4; } },
      why: ['Warmth makes the water particles move faster until they leave the ice pattern and flow. In the cold they slow down and join the crystal again. This is a change of state: it is still water.', 'يجعل الدفء جسيمات الماء تتحرك أسرع حتى تترك نمط الجليد وتنساب. وفي البرد تتباطأ وتنضم إلى البلورة من جديد. هذا تغيّر في الحالة: فهو ماء في الحالتين.'], mol: ['H2O'],
      real: [1, ['Try it at home: breathe on a mirror and watch your breath turn into tiny drops.', 'جرّب في البيت: انفخ على مرآة وشاهد نفَسك يتحول إلى قطرات صغيرة.']],
      look: 'float n=fbm(uv*vec2(60.,42.)),w=smoothstep(.28,.62,f.b+(.5-l)*.22+(n-.5)*.25);vec3 b=vec3(0.);for(int i=0;i<4;i++){float an=float(i)*1.57+.4;b+=textureLod(P,uv+vec2(cos(an),sin(an))*.035,6.).rgb;}b*=.25;b=b*vec3(1.05,.98,.86)*.8+vec3(.05,.03,0.);float e=w*(1.-w)*4.;c=mix(c,b,w)+vec3(.9,.97,1.)*e*.16;' }
  ];

  // Which points of each photo take part. Worked out from the photo's own colours.
  const MASK = {
    apple: (r, g, b) => ramp(.42, .62, lum(r, g, b)) * ramp(-6, 14, r - b) * (1 - ramp(70, 120, r - g)), bread: () => 1,
    cabbage: (r, g, b) => .55 + .45 * ramp(-4, 14, Math.min(r, b) - g), leaf: (r, g, b) => ramp(6, 34, g - b) * ramp(-14, 4, g - r), iron: () => 1, coin: () => 1,
    fire: (r, g, b) => ramp(.1, .5, lum(r, g, b)) * ramp(10, 60, r - b), frost: () => 1
  };

  // Where the colours alone cannot tell the subject from what is behind it, its outline helps: a circle [x, y, radius across, radius down] or corners, as parts of the photo.
  const SHAPE = { apple: [[.454, .5, .365, .41]], coin: [[.5, .5, .467, .467]], cabbage: [[.5, .5, .415, .45]],
    bread: [[[0.042,0],[0.05,0.083],[0.121,0.311],[0.102,0.528],[0.085,0.8],[0.15,0.925],[0.317,0.939],[0.608,0.772],[0.979,0.639],[1,0.617],[1,0.2],[0.865,0]]],
    iron: [[[0.108,0.314],[0.208,0.309],[0.223,0.237],[0.344,0.246],[0.362,0.311],[0.696,0.306],[0.719,0.237],[0.806,0.254],[0.81,0.526],[0.696,0.551],[0.685,0.489],[0.362,0.489],[0.342,0.554],[0.221,0.554],[0.208,0.48],[0.113,0.469]], [[0.104,0.771],[0.171,0.76],[0.8,0.126],[0.827,0.126],[0.817,0.166],[0.196,0.811],[0.171,0.891],[0.15,0.886]]] };

  // ---------- the engine ----------
  const HEAD = `#version 300 es
precision highp float;precision highp int;uniform sampler2D P,F;uniform float t,mv,only;in vec2 uv;out vec4 o;
float hash(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)*(1./16777216.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
void main(){vec2 p=uv;`, TAIL = l => `vec4 pq=texture(P,clamp(p,.002,.998));vec3 c=pq.rgb,raw=texture(P,uv).rgb;float m=pq.a,l=dot(c,vec3(.3,.59,.11));vec4 f=texture(F,uv);${l}o=vec4(mix(clamp(c,0.,1.),raw,only),1.);}`;
  const load = id => new Promise((yes, no) => {   // the big picture arrives only when its page is opened
    const go = () => { const im = new Image(); im.onload = () => yes(im); im.onerror = no; im.src = PHOTO[id]; };
    if (PHOTO[id]) return go(); const s = document.createElement('script'); s.src = `js/photos/${id}.js`; s.onload = go; s.onerror = no; document.head.append(s);
  });
  function make(sp, im, cv) {
    const w = im.naturalWidth, h = im.naturalHeight, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const px = x.getImageData(0, 0, w, h), d = px.data; let cut = null;
    if (SHAPE[sp.id]) { x.clearRect(0, 0, w, h); x.filter = 'blur(2px)'; for (const q of SHAPE[sp.id]) { x.beginPath(); if (q[0].length) q.forEach(([a, b]) => x.lineTo(a * w, b * h)); else x.ellipse(q[0] * w, q[1] * h, q[2] * w, q[3] * h, 0, 0, 7); x.fill(); } cut = x.getImageData(0, 0, w, h).data; }
    const M = MASK[sp.id], GH = Math.round(GW * h / w), n = GW * GH, m = new Float32Array(n), cnt = new Uint16Array(n);
    for (let j = 0, i = 0; j < h; j++) { const gy = Math.min(GH - 1, j * GH / h | 0) * GW; for (let k = 0; k < w; k++, i += 4) { const a = M(d[i], d[i + 1], d[i + 2]) * (cut ? cut[i + 3] / 255 : 1), g = gy + (k * GW / w | 0); d[i + 3] = a * 255; m[g] += a; cnt[g]++; } }
    for (let i = 0; i < n; i++) m[i] /= cnt[i] || 1;
    const rnd = dice(sp.id), noise = new Float32Array(n), old = new Float32Array(n), s = { sp, n, h: GH, m, old, noise, f: [0, 1, 2, 3].map(() => new Float32Array(n)), clock: 0, done: sp.goals.map(() => false), px: new Uint8Array(n * 4) };
    for (let i = 0; i < n; i++) noise[i] = rnd(); const blur = (f, k) => { old.set(f); for (let y = 0, i = 0; y < GH; y++) for (let q = 0; q < GW; q++, i++) f[i] += k * ((q ? old[i - 1] : old[i]) + (q < GW - 1 ? old[i + 1] : old[i]) + (y ? old[i - GW] : old[i]) + (y < GH - 1 ? old[i + GW] : old[i]) - 4 * old[i]); };
    blur(noise, .2); blur(noise, .15); let lo = 1, hi = 0; for (const v of noise) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < n; i++) noise[i] = (noise[i] - lo) / (hi - lo);
    let all = 0, sx = 0; for (let i = 0; i < n; i++) if (m[i] > .5) { all++; sx += i % GW; } s.mid = sx / all / GW;   // the middle of the part that reacts
    s.blur = blur; s.share = (k, over) => { let c = 0; const f = s.f[k]; for (let i = 0; i < n; i++) if (m[i] > .5 && f[i] > over) c++; return c / all; };
    s.reset = () => { s.f.forEach(f => f.fill(0)); s.clock = 0; s.run = false; s.done.fill(false); ['best', 'hot', 'pink', 'blue', 'even', 'top0', 'top1', 'top2'].forEach(k => delete s[k]); };
    // rubbing: more in the middle of the wand than at its edge
    s.rub = (k, u, v, dt, rate = 1, size = 1) => { const f = s.f[k], R = GW * .075 * size, X = u * GW, Y = v * GH; for (let y = Math.max(0, Y - R | 0); y < Math.min(GH, Y + R); y++) for (let q = Math.max(0, X - R | 0); q < Math.min(GW, X + R); q++) { const e = 1 - Math.hypot(q - X, y - Y) / R, i = y * GW + q; if (e > 0) f[i] = Math.min(1, f[i] + dt * 9 * rate * Math.min(1, e * 1.8) * (.15 + .85 * m[i])); } };
    cv.width = w; cv.height = h; const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return s; s.gl = gl;
    const pr = gl.createProgram(), sh = (k, t) => { const q = gl.createShader(k); gl.shaderSource(q, t); gl.compileShader(q); gl.attachShader(pr, q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(sp.id, gl.getShaderInfoLog(q)); };
    sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}'); sh(gl.FRAGMENT_SHADER, HEAD + (sp.warp || '') + TAIL(sp.look)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const tex = (u, min) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
    tex(0, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(d.buffer)); gl.generateMipmap(gl.TEXTURE_2D); tex(1, gl.LINEAR);
    const U = n => gl.getUniformLocation(pr, n), [uP, uF, ut, um, uo] = ['P', 'F', 't', 'mv', 'only'].map(U); gl.uniform1i(uP, 0); gl.uniform1i(uF, 1); gl.viewport(0, 0, w, h);
    s.draw = (t, only) => { const p = s.px, [A, B, C, D] = s.f; for (let i = 0, j = 0; i < n; i++, j += 4) { p[j] = A[i] * 255; p[j + 1] = B[i] * 255; p[j + 2] = C[i] * 255; p[j + 3] = D[i] * 255; } gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, p); gl.uniform1f(ut, t); gl.uniform1f(um, still() ? 0 : 1); gl.uniform1f(uo, only); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    s.free = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
    return s;
  }

  // ---------- pictures of the tools ----------
  const ICON = { lemon: '<circle cx="20" cy="20" r="14" fill="#ffd21f"/><circle cx="20" cy="20" r="10" fill="#fff3b0"/><path d="M20 11v18M11 20h18M14 14l12 12M26 14L14 26" stroke="#ffd21f" stroke-width="2.500"/>', heat: '<path d="M20 4c2 8 11 11 11 20a11 11 0 0 1-22 0c0-6 4-7 5-12 3 2 5 1 6-8z" fill="#f26a1b"/><path d="M20 19c1 4 5 5 5 9a5 5 0 0 1-10 0c0-4 4-5 5-9z" fill="#ffd21f"/>', cold: '<path d="M20 4v32M6 12l28 16M34 12L6 28M20 10l-5-4M20 10l5-4M20 30l-5 4M20 30l5 4" stroke="#1787d1" stroke-width="3.500" fill="none" stroke-linecap="round"/>', drop: '<path d="M20 4c8 11 12 15 12 21a12 12 0 0 1-24 0c0-6 4-10 12-21z" fill="var(--c)"/><path d="M14 25a6 6 0 0 0 5 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>', powder: '<path d="M6 30c4-14 10-18 14-18s10 4 14 18q-14 6-28 0z" fill="var(--c)"/><path d="M12 10h0M20 5h0M28 10h0" stroke="var(--c)" stroke-width="5" stroke-linecap="round"/>', moon: '<path d="M26 6a15 15 0 1 0 8 20A13 13 0 0 1 26 6z" fill="#f3b900"/>', oil: '<path d="M10 14h16l6 5v15H10z" fill="#5e6870"/><path d="M26 14l8-6" stroke="#5e6870" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="25" r="5" fill="#ffd21f"/>' };
  const icon = (t, c) => `<svg viewBox="0 0 40 40" aria-hidden="true" style="--c:${c}">${ICON[t]}</svg>`;
  const WAND = '<svg viewBox="0 0 90 90" aria-hidden="true"><path d="M20 20L78 78" stroke="#2b0a1d" stroke-width="13" stroke-linecap="round"/><path d="M20 20L78 78" stroke="#6b2a50" stroke-width="7" stroke-linecap="round"/><path d="M66 66l12 12" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M18-2l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#ffd21f" stroke="#2b0a1d" stroke-width="3" stroke-linejoin="round"/></svg>';
  const thumb = id => `img/life/${id}.jpg`, isDone = id => !!S.done[`z-${id}`], count = () => SPELL.filter(s => isDone(s.id)).length;

  const cards = () => `<div class="mgs">${SPELL.map(s => `<a class="mgc" href="#life-magic-${s.id}"><img src="${thumb(s.id)}" alt="" loading="lazy" width="480" height="320"><span class="mgw">${WAND}</span><div><h3>${T(s.n)}</h3><p>${T(s.p)}</p><b>${isDone(s.id) ? L('Done', 'أنجزته') : L('25 XP', '25 نقطة')}</b></div></a>`).join('')}</div>`;

  function open(id) {
    const at = SPELL.findIndex(s => s.id === id), sp = SPELL[at]; if (!sp) { location.hash = 'life'; return; } const next = SPELL[(at + 1) % SPELL.length];
    main.innerHTML = `<section class="title slim" style="--c:#0b6b57"><a class="back" href="#life">${L('← Chemistry in life', '→ الكيمياء في الحياة')}</a><h1>${T(sp.n)}</h1></section><section class="band"><div class="wrap mg"><div class="mgl"><div class="mgstage" id="mgs"><canvas id="mgc" role="img" aria-label="${T(SHOTS[id][0])}"></canvas><canvas id="mgx" aria-hidden="true"></canvas><div id="mgwand" aria-hidden="true">${WAND}</div><p id="mgread" hidden></p><p id="mgload">${L('The photo is coming…', 'الصورة قادمة…')}</p></div>
      <div class="mgtools" id="mgt" role="group" aria-label="${L('Choose what to rub on', 'اختر ما تدهن به')}">${sp.tools.map((t, i) => `<button type="button" class="w" data-mt="${i}" aria-pressed="${!i}">${icon(t[3], t[2])}${T(t[0])}</button>`).join('')}${sp.time ? `<button type="button" id="mgtime"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#fff"/><path d="M20 11v9l7 4" stroke="#2b0a1d" stroke-width="3.500" fill="none" stroke-linecap="round"/></svg>${T(sp.time[0])}</button>` : ''}</div>
      <div class="row mgmore"><button type="button" class="w" id="mgauto">${L('Show me', 'أرني')}</button><button type="button" class="w" id="mgreal" aria-pressed="false">${L('See the real photo', 'شاهد الصورة الحقيقية')}</button><button type="button" class="w" id="mgnew">${L('Start again', 'ابدأ من جديد')}</button></div></div>
      <aside class="lifecard" id="mgcard"><div class="buddy">${bust('happy')}<p class="bubble" id="mgsay" role="status">${T(sp.say)}</p></div><ol class="mggoals">${sp.goals.map((g, i) => `<li data-g="${i}">${pair(g[0])}</li>`).join('')}</ol><div id="mgwhy"></div><p class="mgtrue"><b>${L('Real or not?', 'حقيقي أم لا؟')}</b> ${L('The photo is real. The change is worked out by a simple model of the chemistry.', 'الصورة حقيقية، أما التغيّر فيحسبه نموذج كيميائي مبسّط.')} <a href="#life-photos">${L('Who took the photos?', 'من التقط الصور؟')}</a></p></aside></div></section>`;
    let s = null, from = null, tool = 0, raf = 0, last = 0, simT = 0, down = null, auto = null, real = 0, won = isDone(id), closed = false, sparks = [], tick = 0; const st = $('#mgs'), ov = $('#mgx'), g = ov.getContext('2d'), wand = $('#mgwand');
    const say = (t, k = '') => { const b = $('#mgsay'); if (b.innerHTML === t) return; b.innerHTML = t; b.className = 'bubble ' + k; };
    const pick = i => { tool = i; $$('[data-mt]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.mt === i)); };
    const goal = () => s.done.findIndex(x => !x);
    const why = () => { $('#mgwhy').innerHTML = `<div class="zoom">${lens(sp.mol)}<p><b>${L('What happened?', 'ماذا حدث؟')}</b>${[...new Set(sp.mol)].map(m => T(MOL[m][0])).join(L(', ', '، '))}</p></div><p>${pair(sp.why)}</p>${sp.eq ? `<div class="eqn">${chem(sp.eq.replace('*', '·'))}</div>` : ''}<p class="tip ${sp.real[2] ? 'warn' : ''}"><b>${sp.real[2] ? L('Stay safe', 'انتبه لسلامتك') : L('In real life', 'في الواقع')}</b>${pair(sp.real[1])}</p><div class="row">${sp.real[2] ? `<a class="btn" href="#${sp.real[2]}">${L('Open the flame test', 'افتح اختبار اللهب')}</a>` : ''}<a class="btn ${sp.real[2] ? 'w' : ''}" href="#life-magic-${next.id}">${L('Next photo', 'الصورة التالية')}</a></div>`; };
    const paint = () => $$('.mggoals li').forEach((li, i) => { li.className = s.done[i] ? 'ok' : ''; i === goal() ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
    function check() {
      let news = false; sp.goals.forEach((q, i) => { if (!s.done[i] && s.done.slice(0, i).every(Boolean) && q[1](s)) { s.done[i] = true; news = true; burst(i === sp.goals.length - 1 ? 70 : 24); } });
      const bad = sp.stuck?.(s); if (bad && !s.done.every(Boolean)) { say(T(bad), 'bad'); auto = null; return; }
      if (!news) return; paint(); const k = goal(); auto = null; if (k >= 0) { say(`<b>${L('Yes!', 'أحسنت!')}</b> ${pair(sp.goals[k][0])}.`, 'good'); if (sp.goals[k][3] !== 'time' && sp.goals[k][3] != null) pick(sp.goals[k][3]); return; }
      say(L('You did it! Read what happened below.', 'أحسنت! اقرأ ما حدث في الأسفل.'), 'good'); why(); if (!won) { won = true; award(`z-${id}`, 25, L('Real magic is chemistry.', 'السحر الحقيقي هو الكيمياء.')); }
    }
    // sparkles: small stars that fly off the wand
    const star = (x, y, c, v = 1) => { if (sparks.length < 160) sparks.push({ x, y, vx: (Math.random() - .5) * 150 * v, vy: (Math.random() - .7) * 150 * v, a: 1, r: 3 + Math.random() * 6, c, t: Math.random() * 6 }); };
    const burst = n => { if (still()) return; const C = ['#ffd21f', '#ff7ab5', '#8ed0f7', '#7ed957', '#fff']; for (let i = 0; i < n; i++) star(Math.random() * ov.width, Math.random() * ov.height * .8, C[i % 5], 1.6); };
    const uv = e => { const r = st.getBoundingClientRect(); return [(e.clientX - r.left - st.clientLeft) / st.clientWidth, (e.clientY - r.top - st.clientTop) / st.clientHeight]; };
    const move = (u, v) => { wand.style.transform = `translate(${u * st.clientWidth}px,${v * st.clientHeight}px)`; };
    function frame(t) {
      raf = 0; if (closed) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      if (auto) guide(dt); if (!down) from = null; if (down) { const k = sp.tools[tool]; const a = from || down, c = Math.min(8, 1 + Math.hypot(down[0] - a[0], down[1] - a[1]) * 25 | 0); for (let i = 1; i <= c; i++) s.rub(k[1], a[0] + (down[0] - a[0]) * i / c, a[1] + (down[1] - a[1]) * i / c, dt / c, k[4], k[5]);   // rub all along the path, also when frames are slow
        if (!still()) for (let i = 0; i < 2; i++) star(down[0] * ov.width + (Math.random() - .5) * 26, down[1] * ov.height + (Math.random() - .5) * 26, i ? k[2] : '#fff'); }
      from = down; simT += dt; if (simT >= 1 / 32) { const h = Math.min(.06, simT); simT = 0; let run = 0; if (s.run) { s.clock = Math.min(sp.time[1], s.clock + h * sp.time[1] / 7); run = 1; if (s.clock >= sp.time[1]) { s.run = false; $('#mgtime').disabled = true; } } sp.step(s, h, run); if (++tick % 5 === 0) { check(); const r = sp.time ? s.clock ? [L('Time', 'الزمن'), sp.time[2](s.clock)] : null : sp.read?.(s); const b = $('#mgread'); b.hidden = !r; if (r) b.innerHTML = `${r[0]} <b>${r[1]}</b>`; } }
      s.draw?.(t / 1000, real); g.clearRect(0, 0, ov.width, ov.height);
      sparks = sparks.filter(p => (p.a -= dt * 1.5) > 0); for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.t += dt * 4; g.save(); g.translate(p.x, p.y); g.rotate(p.t); g.globalAlpha = Math.min(1, p.a * 1.6); g.fillStyle = p.c; g.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? p.r * .36 : p.r, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.fill(); g.restore(); }
      raf = requestAnimationFrame(frame);
    }
    // "Show me": the wand looks for the nearest spot that still needs rubbing and glides there
    function guide(dt) {
      const q = sp.goals[goal()]; if (!q || !q[2]) { auto = null; down = null; return; } const n = auto; n.wait -= dt;
      if (n.wait <= 0) { n.wait = .12; let best = 1e9, to = null; for (let k = 0; k < 260; k++) { const i = Math.random() * s.n | 0; if (s.m[i] < .6 || !q[2](s, i)) continue; const x = i % GW / GW, y = (i / GW | 0) / s.h, e = Math.hypot(x - n.x, y - n.y); const w = e < .05 ? 1 + e : e; if (w < best) { best = w; to = [x, y]; } } if (to) n.to = to; n.up = !to; }
      const k = Math.min(1, dt * 7); n.x += (n.to[0] - n.x) * k; n.y += (n.to[1] - n.y) * k; down = n.up || sp.rest?.(s) ? null : [n.x, n.y]; move(n.x, n.y); wand.className = 'on'; n.left -= dt; if (n.left < 0) { auto = null; down = null; }
    }
    const pass = () => { s.run = true; say(L('Watch closely…', 'راقب جيدًا…')); };
    const show = () => { const q = sp.goals[goal()]; if (!q) return; if (q[3] === 'time') return pass(); if (q[3] == null) return; pick(q[3]); auto = { x: .5, y: .5, to: [.5, .5], wait: 0, left: 25 }; };
    $$('[data-mt]').forEach(b => b.onclick = () => pick(+b.dataset.mt));
    load(id).then(im => {
      if (closed) return; st.style.aspectRatio = `${im.naturalWidth}/${im.naturalHeight}`; st.style.maxWidth = `calc(max(300px, 100vh - 390px) * ${(im.naturalWidth / im.naturalHeight).toFixed(3)})`;   // the tools under the photo stay on the screen
      s = make(sp, im, $('#mgc'));
      if (!s.gl) { $('#mgload').textContent = L('This browser cannot draw the magic. Try another browser.', 'لا يستطيع هذا المتصفح رسم السحر. جرّب متصفحًا آخر.'); $('#mgc').replaceWith(Object.assign(im, { alt: T(SHOTS[id][0]) })); $$('#mgt button,.mgmore button').forEach(b => { b.disabled = true; }); why(); return; }
      $('#mgload').remove(); paint(); if (won) why(); const fit = () => { ov.width = st.clientWidth; ov.height = st.clientHeight; }; fit(); const ro = new ResizeObserver(fit); ro.observe(st);
      st.onpointerdown = e => { auto = null; st.setPointerCapture(e.pointerId); down = uv(e); move(...down); wand.className = 'on'; };
      st.onpointermove = e => { if (auto) return; const p = uv(e); move(...p); wand.className = 'on'; if (down) down = p; };
      const up = () => { if (!auto) down = null; }; st.onpointerup = up; st.onpointercancel = up; st.onpointerleave = () => { if (!auto && !down) wand.className = ''; };
      $('#mgauto').onclick = show; if (sp.time) $('#mgtime').onclick = pass;
      $('#mgreal').onclick = e => { real = real ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!real); e.currentTarget.textContent = real ? L('Back to the magic', 'عد إلى السحر') : L('See the real photo', 'شاهد الصورة الحقيقية'); };
      $('#mgnew').onclick = () => { s.reset(); auto = down = null; pick(0); if (sp.time) $('#mgtime').disabled = false; paint(); say(T(sp.say)); };
      MAGIC.s = s; G.hint = () => { if (!s || s.done.every(Boolean)) return null; if (sp.stuck?.(s)) return $('#mgnew'); return auto || s.run ? null : goal() >= 0 && sp.goals[goal()][3] === 'time' ? $('#mgtime') : $('#mgauto'); };
      raf = requestAnimationFrame(frame); const l = leave; leave = () => { l?.(); ro.disconnect(); };
    }).catch(() => { if (!closed) $('#mgload').textContent = L('The photo could not be loaded.', 'تعذّر تحميل الصورة.'); });
    leave = () => { closed = true; cancelAnimationFrame(raf); s?.free?.(); G.hint = null; MAGIC.s = null; };
  }

  // ---------- who took the photos ----------
  function credits() {
    main.innerHTML = `<section class="title" style="--c:#0b6b57"><a class="back" href="#life">${L('← Chemistry in life', '→ الكيمياء في الحياة')}</a><h1>${L('The photographs', 'الصور الفوتوغرافية')}</h1><p>${L('Real photos, shared freely by the people who took them. We made them smaller and cropped some.', 'صور حقيقية شاركها أصحابها مجانًا. صغّرناها وقصصنا بعضها.')}</p></section><section class="band"><div class="wrap"><ul class="shots">${Object.entries(SHOTS).map(([id, [n, by, lic, url]]) => `<li><img src="${thumb(id)}" alt="" loading="lazy" width="480" height="320"><div><b>${T(n)}</b><span dir="ltr">${esc(by)}</span><span dir="ltr">${LICENCE[lic] ? `<a href="${LICENCE[lic]}">${lic}</a>` : lic}</span><a href="${url}">${L('Original photo', 'الصورة الأصلية')}</a></div></li>`).join('')}</ul></div></section>`;
  }
  const LICENCE = { 'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/', ...Object.fromEntries(['CC BY 2.0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 2.5', 'CC BY-SA 3.0', 'CC BY-SA 4.0'].map(l => [l, `https://creativecommons.org/licenses/${l.slice(3, -4).toLowerCase()}/${l.slice(-3)}/`])) };
  const real = (id, alt) => SHOTS[id] ? `<figure class="shot"><img src="${thumb(id)}" alt="${alt}" width="480" height="320"><figcaption>${L('A real photo', 'صورة حقيقية')}</figcaption></figure>` : '';
  return { SPELL, open, credits, cards, count, real, s: null, make, load };
})();
