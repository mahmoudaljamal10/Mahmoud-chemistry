// The background: a chemical reaction worked out live, behind every page. Nothing here is a drawing or a video.
// Two models are used. "wave" is Barkley's model of the Belousov-Zhabotinsky (BZ) reaction, the dish of liquid that makes moving rings and spirals.
// "grow" is the Gray-Scott model: one chemical makes more of itself while it spreads and is used up, which gives mazes, cells, coral and bubbles.
// Each student's pattern grows from their own number (S.bg). A tap on empty background drops in more chemical, and points earned do the same.
const RX = (() => {
  // name, model, settings, the thresholds where the two flat colours begin, and what to say about it
  const RECIPE = {
    spirals: { m: 'wave', n: 1, at: [.2, .5], t: ['Spirals', 'لوالب'], p: ['Waves that curl round and round, like in a dish of the Belousov–Zhabotinsky (BZ) reaction.', 'أمواج تلتف حول نفسها، كما في طبق تفاعل بيلوسوف–جابوتنسكي.'] },
    rings: { m: 'wave', n: 0, at: [.2, .5], t: ['Rings', 'حلقات'], p: ['Rings that spread from a few points, like in a dish of the Belousov–Zhabotinsky (BZ) reaction.', 'حلقات تنتشر من نقاط قليلة، كما في طبق تفاعل بيلوسوف–جابوتنسكي.'] },
    maze: { m: 'grow', F: .029, k: .057, n: 1, at: [.3, .62], t: ['Maze', 'متاهة'], p: ['One chemical copies itself, another runs out, and together they draw a maze.', 'مادة تنسخ نفسها وأخرى تنفد، فترسمان معًا متاهة.'] },
    cells: { m: 'grow', F: .0367, k: .0649, n: 1.5, at: [.2, .55], t: ['Cells', 'خلايا'], p: ['Spots of chemical that grow, then split in two like living cells.', 'بقع من مادة كيميائية تكبر ثم تنقسم إلى اثنتين كالخلايا الحية.'] },
    coral: { m: 'grow', F: .0545, k: .062, n: 1.5, at: [.24, .66], t: ['Coral', 'مرجان'], p: ['A chemical that creeps outwards from its tips, like coral growing.', 'مادة كيميائية تزحف من أطرافها إلى الخارج كما ينمو المرجان.'] },
    bubbles: { m: 'grow', F: .039, k: .058, n: 1, at: [.34, .56], t: ['Bubbles', 'فقاعات'], p: ['A chemical that fills the dish and leaves round holes where its food runs out.', 'مادة كيميائية تملأ الطبق وتترك ثقوبًا مستديرة حيث ينفد غذاؤها.'] }
  };
  const ROOM = { home: 'spirals', courses: 'rings', games: 'maze', lab: 'spirals', life: 'cells', homework: 'coral', elements: 'bubbles', class: 'coral', teacher: 'maze', progress: 'rings' };
  const A = .75, B = .02, EPS = .02, DT = .025, WAVE = DT / .64;   // Barkley's numbers, with squares .8 wide
  let sims = {}, now = null, room = '', cv, gl, prog, tex, U, flat, W = 0, H = 0, k = 1, cols = null, goal = null, last = 0, seenY = -1, raf = 0, hand = null, slow = 0, dirty = true, drawn = null, was = 0, pace = 16;

  // ---------- the chemistry ----------
  function brew(name) {
    const r = RECIPE[name], wave = r.m === 'wave', small = W < 700, cell = Math.max(wave ? small ? 4.6 : 7 : small ? 7 : 10, Math.sqrt(W * H / 32000)), w = Math.ceil(W / cell), h = Math.ceil(H / cell), n = w * h;
    const s = { name, r, wave, cell, w, h, u: new Float32Array(n), v: new Float32Array(n), a: new Float32Array(n), b: new Float32Array(n), px: new Uint8Array(n * 4), age: 0, born: `${W}x${H}`, rnd: dice(S.bg + name), pace: [] };
    if (!wave) s.u.fill(1);
    const area = n / 1000;
    if (name === 'spirals') for (let i = 0, m = Math.max(3, Math.round(area / 4)); i < m; i++) curl(s);
    if (name === 'rings') s.pace = Array.from({ length: Math.max(3, Math.round(area / 5)) }, () => ({ x: s.rnd(w), y: s.rnd(h), every: Math.round(s.rnd(330, 190)), from: Math.round(s.rnd(150)) }));
    if (!wave) for (let i = 0, m = area * 3 * r.n + 4; i < m; i++) dab(s, s.rnd(w), s.rnd(h), s.rnd(3.6, 2));
    return s;
  }
  function curl(s) {   // a broken wave: each loose end curls up into a spiral
    const cx = s.rnd(s.w), cy = s.rnd(s.h), g = s.rnd(6.283), c = Math.cos(g), d = Math.sin(g), L = s.rnd(26, 12);
    for (let p = -L; p <= L; p += .5) for (let q = 0; q < 20; q += .5) { const j = at(s, cx + p * c - q * d, cy + p * d + q * c); s.u[j] = q < 5 ? 1 : 0; s.v[j] = q < 5 ? 0 : A / 2; }
  }
  const at = (s, x, y) => ((Math.floor(y) % s.h + s.h) % s.h) * s.w + (Math.floor(x) % s.w + s.w) % s.w;
  const disc = (s, x, y, r, f) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) f(at(s, x + i, y + j)); };
  const dab = (s, x, y, r) => disc(s, x, y, r, i => { if (s.wave) { s.u[i] = 1; s.v[i] = 0; } else { s.u[i] = .5; s.v[i] = .3; } });
  // a drop clears a little space, then starts a new pattern in the middle of it
  const splash = (s, x, y) => { disc(s, x, y, s.wave ? 17 : 8, i => { s.u[i] = s.wave ? 0 : 1; s.v[i] = 0; }); dab(s, x, y, s.wave ? 3 : 2.4); s.age = Math.min(s.age, 9000); };

  function wave(s) {
    const { w, h, u, v, a } = s, q = DT / EPS;
    for (const p of s.pace) if (s.age % p.every === p.from) dab(s, p.x, p.y, 2.5);
    for (let y = 0; y < h; y++) {
      const o = y * w, up = (y ? y - 1 : h - 1) * w, dn = (y < h - 1 ? y + 1 : 0) * w;
      for (let x = 0; x < w; x++) {
        const l = x ? x - 1 : w - 1, r = x < w - 1 ? x + 1 : 0, i = o + x, m = u[i], c = v[i], t = m - (c + B) / A;
        const lap = (u[o + l] + u[o + r] + u[up + x] + u[dn + x]) * .6666667 + (u[up + l] + u[up + r] + u[dn + l] + u[dn + r]) * .1666667 - m * 3.3333333;
        a[i] = (t < 0 ? m / (1 - q * (1 - m) * t) : (m + q * m * t) / (1 + q * m * t)) + WAVE * lap; v[i] = c + DT * (m - c);
      }
    }
    s.u = a; s.a = u; s.age++;
    if (s.name === 'spirals' && s.age % 300 === 0 && !s.u.some(x => x > .5)) { curl(s); curl(s); }   // waves that meet cancel out: never let the dish go blank
  }
  function grow(s) {
    const { w, h, u, v, a, b } = s, { F, k: K } = s.r, FK = F + K;
    for (let y = 0; y < h; y++) {
      const o = y * w, up = (y ? y - 1 : h - 1) * w, dn = (y < h - 1 ? y + 1 : 0) * w;
      for (let x = 0; x < w; x++) {
        const l = x ? x - 1 : w - 1, r = x < w - 1 ? x + 1 : 0, i = o + x, m = u[i], c = v[i], z = m * c * c;
        a[i] = m + .2 * ((u[o + l] + u[o + r] + u[up + x] + u[dn + x]) * .2 + (u[up + l] + u[up + r] + u[dn + l] + u[dn + r]) * .05 - m) - z + F * (1 - m);
        b[i] = c + .1 * ((v[o + l] + v[o + r] + v[up + x] + v[dn + x]) * .2 + (v[up + l] + v[up + r] + v[dn + l] + v[dn + r]) * .05 - c) + z - FK * c;
      }
    }
    s.u = a; s.a = u; s.v = b; s.b = v; s.age++;
  }
  const RIPE = { wave: 520, grow: 2600 };   // steps until the dish is full
  // A new dish blooms quickly, then slows to a calm pace. Never more than a few milliseconds at a time.
  function advance(s) {
    const step = s.wave ? wave : grow, ripe = RIPE[s.r.m], young = s.age < ripe, t = performance.now(), n = young ? 60 : s.wave ? 1 : 3;
    for (let i = 0; i < n && (i < 1 || performance.now() - t < (young ? 7 : 5)); i++) step(s);
    if (!s.wave && !young && s.age % 900 < 3) splash(s, s.rnd(s.w), s.rnd(s.h));   // a settled pattern would stand still, so a drop falls now and then
  }
  function load(s) { const { u, v, px, wave } = s; for (let i = 0, j = 0; i < u.length; i++, j += 4) { px[j] = wave ? u[i] * 255 : Math.min(255, v[i] * 637); px[j + 1] = wave ? Math.min(255, v[i] * 320) : px[j]; px[j + 3] = 255; } }

  // ---------- the picture ----------
  // The dish is a small grid. Smooth cubic sampling and sharp thresholds turn it into clean flat shapes at any size.
  const VERT = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 g,o;uniform float c,hh,ink;uniform vec2 th;uniform vec3 w1,w2,w3,w4;out vec4 f;
vec2 cub(vec2 p){vec2 q=p-.5,i=floor(q),x=q-i,x2=x*x,x3=x2*x,a=(1.-3.*x+3.*x2-x3)/6.,b=(4.-6.*x2+3.*x3)/6.,d=(1.+3.*x+3.*x2-3.*x3)/6.,e=x3/6.,s=a+b,r=d+e,m=i-.5+b/s,n=i+1.5+e/r;
return s.y*(s.x*texture(t,m/g).rg+r.x*texture(t,vec2(n.x,m.y)/g).rg)+r.y*(s.x*texture(t,vec2(m.x,n.y)/g).rg+r.x*texture(t,n/g).rg);}
float ed(float v,float at){float w=max(fwidth(v),.002)*.8;return smoothstep(at-w,at+w,v);}
void main(){vec2 v=cub(vec2(gl_FragCoord.x,hh-gl_FragCoord.y)/c+o);float a=ed(v.g,th.x),b=ed(v.r,th.y),d=ed(v.r,.86);
if(ink>.5){float k=max(a*.10,b*.2);f=vec4(0.,0.,0.,k);}else f=vec4(mix(mix(mix(w1,w2,a),w3,b),w4,d),1.);}`;
  function lens() {   // sets up the graphics card; false when the browser has none to offer
    gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return false;
    prog = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog); U = Object.fromEntries(['g', 'o', 'c', 'hh', 'ink', 'th', 'w1', 'w2', 'w3', 'w4'].map(n => [n, gl.getUniformLocation(prog, n)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    return true;
  }
  const shift = () => scrollY * .18;   // the dish drifts a little slower than the page
  // Coloured bands show the same dish through their own window, as a shade of their own colour.
  const windows = () => [...document.getElementsByClassName('ink')].map(e => [e.firstChild, e.getBoundingClientRect()]).filter(([, r]) => r.bottom > 0 && r.top < H && r.height);
  function copy(src, list) { for (const [c, r] of list) { if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } const y = Math.max(0, Math.floor(r.top * k)), h = Math.min(cv.height, Math.ceil(r.bottom * k)) - y, x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); if (h > 0) x.drawImage(src, 0, y, cv.width, h, 0, y, cv.width, h); } }
  function draw(s) {
    const fresh = drawn !== s || s.seen !== s.age || dirty; if (fresh) load(s); drawn = s; s.seen = s.age;   // scrolling alone only moves the picture
    if (gl) {
      gl.viewport(0, 0, cv.width, cv.height); if (fresh) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, s.w, s.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, s.px);
      gl.uniform2f(U.g, s.w, s.h); gl.uniform2f(U.o, 0, shift() / s.cell); gl.uniform1f(U.c, s.cell * k); gl.uniform1f(U.hh, cv.height); gl.uniform2f(U.th, ...s.r.at); cols.forEach((c, i) => gl.uniform3f(U[`w${i + 1}`], c[0] / 255, c[1] / 255, c[2] / 255));
      const W2 = windows(); if (W2.length) { gl.uniform1f(U.ink, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); copy(cv, W2); }
      gl.uniform1f(U.ink, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return;
    }
    // no graphics card: the same shapes, softer at the edges
    flat ||= [document.createElement('canvas'), document.createElement('canvas')]; const x = cv.getContext('2d'), out = flat[0], full = flat[1], c = Object.assign(out, { width: s.w, height: s.h }).getContext('2d'), im = c.createImageData(s.w, s.h);
    const lay = (to, ink) => { for (let j = 0; j < s.px.length; j += 4) { const a = s.px[j + 1] / 255 > s.r.at[0], b = s.px[j] / 255 > s.r.at[1], w = cols[b ? 2 : a ? 1 : 0]; im.data[j] = ink ? 0 : w[0]; im.data[j + 1] = ink ? 0 : w[1]; im.data[j + 2] = ink ? 0 : w[2]; im.data[j + 3] = ink ? b ? 51 : a ? 25 : 0 : 255; } c.putImageData(im, 0, 0); const q = s.cell * k, y0 = -(shift() * k) % (s.h * q); to.clearRect(0, 0, cv.width, cv.height); for (let y = y0; y < cv.height; y += s.h * q) to.drawImage(out, 0, y, s.w * q, s.h * q); };
    lay(x, false); if (windows().length) { full.width = cv.width; full.height = cv.height; lay(full.getContext('2d'), true); copy(full, windows()); }
  }
  function readColours() {   // the room's four colours, as the browser works them out for light or dark
    const p = document.createElement('i'); $('.page').append(p); goal = [1, 2, 3, 4].map(i => { p.style.color = `var(--w${i})`; return getComputedStyle(p).color.match(/[\d.]+/g).slice(0, 3).map(Number); }); p.remove(); cols ||= goal.map(c => [...c]); dirty = true;
  }

  // ---------- running ----------
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; k = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(w * k); cv.height = Math.round(h * k); sims = {}; if (room) pick();
  }
  function pick() { const n = ROOM[room]; now = sims[n] ||= brew(n); dirty = true; if (stopped()) settle(); wake(); }
  const stopped = () => still() || S.bgStop;
  // For anyone who prefers no movement: work the pattern out unseen, a slice at a time, then show it once.
  function settle() { const s = now, go = () => { if (s !== now || !stopped()) return; if (s.age >= RIPE[s.r.m] * .8) { dirty = true; wake(); return; } const t = performance.now(), step = s.wave ? wave : grow; while (performance.now() - t < 12) step(s); setTimeout(go, 4); }; go(); }
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  function tick(t) {
    raf = 0; if (!now || !cols) return; const move = !stopped(), due = t - last >= 31 * (1 + slow), rolled = scrollY !== seenY && (slow < 1 || due || !move); let fade = false;
    // the lesson or the bench in front always comes first: when frames arrive late, the dish works less often
    const gap = t - was; was = t; if (gap < 200 && now.age > RIPE[now.r.m]) { pace += (gap - pace) * .05; slow = Math.max(0, Math.min(4, slow + (pace > 20 ? .04 : pace < 17.6 ? -.002 : 0))); }
    if (move && due) { advance(now); last = t; }
    cols.forEach((c, i) => c.forEach((v, j) => { const d = goal[i][j] - v; if (d) { fade = true; c[j] = move && Math.abs(d) > .6 ? v + d * .12 : goal[i][j]; } }));
    if ((move && due) || rolled || fade || dirty) { seenY = scrollY; if (move || now.age >= RIPE[now.r.m] * .8 || fade) draw(now); dirty = false; }
    if (move || fade) wake();
  }
  function drop(x, y) {
    if (!now) return; if (x == null) [x, y] = hand || [W / 2, H / 2]; splash(now, x / now.cell, (y + shift()) / now.cell);
    if (stopped()) { for (let i = 0; i < (now.wave ? 60 : 300); i++) (now.wave ? wave : grow)(now); dirty = true; wake(); }   // with movement off, show the finished result
  }
  // ---------- the note in the footer ----------
  function note() {
    const n = $('#fdish'); if (!n || !room) return; const r = RECIPE[ROOM[room]];
    n.innerHTML = `<canvas width="180" height="180" aria-hidden="true"></canvas><div><b>${L(`Behind this page: ${r.t[0].toLowerCase()}`, `خلف هذه الصفحة: ${r.t[1]}`)}</b><p>${T(r.p)} ${L('The site works it out live from a simple model. Tap an empty place on a page to drop in more chemical.', 'يحسبها الموقع مباشرة بنموذج مبسّط. المس مكانًا فارغًا في الصفحة لتضيف قطرة.')}</p></div><div class="row"><button type="button" id="bgnew">${L('Grow a new pattern', 'أنبت نمطًا جديدًا')}</button>${matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : `<button type="button" id="bgstop">${S.bgStop ? L('Start moving', 'شغّل الحركة') : L('Stop moving', 'أوقف الحركة')}</button>`}</div>`;
    $('#bgnew').onclick = () => { S.bg = newNumber(); save(); sims = {}; pick(); };
    $('#bgstop')?.addEventListener('click', () => { S.bgStop = S.bgStop ? 0 : 1; save(); note(); $('#bgstop').focus(); if (S.bgStop) settle(); wake(); });
    dish();
  }
  function dish() {   // a close look in strong colours, redrawn while the footer is on the screen
    const c = $('#fdish canvas'); if (!c || !now) return; const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const s = now, x = c.getContext('2d'), n = Math.min(60, s.w, s.h), im = x.createImageData(180, 180), P = [[61, 10, 43], [165, 28, 107], [255, 210, 31]];
    for (let j = 0; j < 180; j++) for (let i = 0; i < 180; i++) {
      const X = i * n / 180, Y = j * n / 180, x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, g = f => { const a = f[at(s, x0, y0)], b = f[at(s, x0 + 1, y0)], d = f[at(s, x0, y0 + 1)], e = f[at(s, x0 + 1, y0 + 1)]; return (a + (b - a) * fx) * (1 - fy) + (d + (e - d) * fx) * fy; };
      const hi = s.wave ? g(s.u) : g(s.v) * 2.5, lo = s.wave ? g(s.v) * 1.25 : hi, q = P[hi > s.r.at[1] ? 2 : lo > s.r.at[0] ? 1 : 0], o = (j * 180 + i) * 4; im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  }
  const newNumber = () => 10000 + Math.floor(Math.random() * 90000);

  function enter(r) { room = r; pace = 16; slow = Math.min(slow, 1); if (!S.bg) { S.bg = newNumber(); save(); } readColours(); size(); if (W) pick(); note(); }
  function start() {
    cv = $('#rx'); if (!lens()) { gl = null; const c = cv.cloneNode(); cv.replaceWith(c); cv = c; }
    cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { lens(); drawn = null; dirty = true; wake(); });
    let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(size, W ? 180 : 0); }).observe(cv);
    addEventListener('scroll', wake, { passive: true }); addEventListener('pointerdown', e => { hand = [e.clientX, e.clientY]; }, { passive: true });
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { readColours(); wake(); }); matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', () => { if (now) { if (stopped()) settle(); note(); wake(); } });
    setInterval(() => { if (!document.hidden) dish(); }, 120);
  }
  return { RECIPE, ROOM, brew, step: s => (s.wave ? wave : grow)(s), enter, start, drop, note, get now() { return now; }, get gl() { return !!gl; }, get slow() { return slow; } };
})();
// The window a coloured band looks through. Dark bands get darker shapes and pale bands get lighter ones, so words only ever get easier to read.
function wallpaper(el) { const [r, g, b] = el ? getComputedStyle(el).color.match(/[\d.]+/g).map(Number) : [255, 255, 255]; return `<div class="ink${r + g + b > 380 ? '' : ' pale'}" aria-hidden="true"><canvas></canvas></div>`; }
RX.start();
