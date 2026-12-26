// The rooms: every section has its own colour, pinned poster and dripping title. The reaction behind them is in reaction.js.
let uid = 0;
const DRIP = [[604, 36], [566, 10], [538, 24], [496, 8], [460, 52], [410, 8], [380, 30], [330, 10], [294, 42], [240, 9], [212, 22], [170, 8], [134, 48], [80, 10], [48, 28], [0, 10]].reduce(([d, px, py], [x, y]) => [`${d}C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`, x, y], ['M0-1H640V10', 640, 10])[0] + 'z';
const drip = () => { const id = 'dr' + uid++; return `<svg class="drip" aria-hidden="true"><defs><pattern id="${id}" width="640" height="54" patternUnits="userSpaceOnUse"><path d="${DRIP}" fill="currentColor"/></pattern></defs><rect width="100%" height="54" fill="url(#${id})"/></svg>`; };
const MOLS = (() => { const b = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="4"/><path d="M${x - r * .5} ${y - r * .3}a${r * .6} ${r * .6} 0 0 1 ${r * .45}-${r * .35}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`, s = d => `<path d="${d}" stroke="${K}" stroke-width="10"/>`;
  return [`${s('M60 56L28 84M60 56l32 28')}${b(28, 86, 14, '#fff')}${b(92, 86, 14, '#fff')}${b(60, 52, 25, '#e0245e')}`, `${s('M20 60h80')}${b(20, 60, 17, '#e0245e')}${b(100, 60, 17, '#e0245e')}${b(60, 60, 22, '#5e6870')}`, `${s('M60 60V20M60 60L24 84M60 60l36 24M60 60l8 40')}${b(60, 20, 12, '#fff')}${b(24, 84, 12, '#fff')}${b(96, 84, 12, '#fff')}${b(60, 60, 23, '#8ac926')}${b(68, 100, 13, '#fff')}`, `${b(46, 60, 26, '#8ed0f7')}${b(78, 60, 26, '#8ed0f7')}`, `${b(60, 60, 34, '#ffd21f')}`]; })();
const drifters = () => [[0, 5, 0], [3, 24, 0], [2, 44, 0], [4, 63, 0], [1, 82, 0], [2, 13, 1], [4, 33, 1], [0, 53, 1], [1, 72, 1], [3, 90, 1]].map(([m, y, side], i) => `<i class="drift ${side ? 'r' : ''}" style="top:${y}%;--d:${8 + i * 7 % 18};--t:${5 + i % 4}s"><svg viewBox="0 0 120 120">${MOLS[m]}</svg></i>`).join('');

// The reaction changes with the route. Titles are dressed whenever a page (or a game, on each move) is redrawn.
function enterRoom(a) {
  const room = { course: 'courses', lesson: 'courses', words: 'courses', teach: 'courses', game: 'games' }[a] || (RX.ROOM[a] ? a : 'home');
  $('.page').dataset.room = room; RX.enter(room); rebuild();
}
function dress() {
  const [a, b] = location.hash.slice(1).split('-');
  if ($('.deco,.dressed', main)) return;
  $$('.band.blue', main).forEach(x => { x.insertAdjacentHTML('afterbegin', wallpaper(x)); x.insertAdjacentHTML('beforeend', drip()); });
  $$('.band.pinkb', main).forEach(x => { x.insertAdjacentHTML('afterbegin', wallpaper(x)); x.insertAdjacentHTML('beforeend', drip()); });
  const hero = $('.hero', main); if (hero) { hero.classList.add('dressed'); hero.insertAdjacentHTML('afterbegin', wallpaper(hero)); }
  const t = $('.title', main); if (!t || b === 'facts') return;
  const id = b || a, own = [...GAMES, ...LABS].find(x => x[0] === id && (a === 'game' || a === 'lab')), c = (a === 'course' || a === 'lesson' || a === 'homework') && COURSES.find(c => c.id === b);
  const [pic, col] = b === 'book' ? [BOOK.spine, '#1787d1'] : own ? [ART[id], own[3]] : c ? [ART[c.id], c.color] : { courses: [ART.atoms, '#8a1258'], words: [ART.start, '#8a1258'], teach: [TEACH.art(), '#ffd21f'], games: [ART.hunt, '#1787d1'], lab: [ART.experiment, '#1787d1'], elements: [ART.table, '#3d0a2b'], life: [ART[b] || ART.life, '#8ed0f7'], class: [ART.class, '#8ed0f7'], teacher: [ART.teacher, '#ffd21f'], homework: b === 'review' ? [ART.review, '#d9a6ee'] : [ART.homework, '#ffd21f'], progress: [ART.progress, '#8ed0f7'] }[a] || [ART.atoms, '#8a1258'];
  t.classList.add('deco'); t.insertAdjacentHTML('afterbegin', wallpaper(t)); t.insertAdjacentHTML('beforeend', `${drip()}<div class="poster ${c || a === 'teach' || pic === ART.start || pic === BOOK.spine || pic === ART.atoms || pic === ART.table ? 'sq' : ''}" style="--p:${col}" aria-hidden="true">${pic}</div>`);
}
new MutationObserver(dress).observe(main, { childList: true });
// Molecules lean gently away from the pointer.
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const s = $('.page').style; s.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); s.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); } }, { passive: true });
