const t = require('node:test'), A = require('node:assert'), { createGame, WEIRD, TELLS } = require('../game.js');
const play = choose => { const g = createGame(); let v; while ((v = g.next())) { g.decide(choose(v, g)); if (g.ending) break; } if (!g.ending) g.next(); return g; };
const weird = v => v.items.every(i => i === v.items[0]) && Object.values(WEIRD).some(w => w[0] === v.items[0]);
// Что видно игроку, по чему можно отличить чужого.
const tells = (v, g) => ({ smile: v.tell === 'smile', eyes: v.tell === 'eyes', tall: v.tell === 'tall', nocam: v.cam === 'none', facing: v.cam === 'face',
  notracks: !!v.car && !v.tracks, basket: weird(v), money: v.pay.year === 1961, card: v.pay.kind === 'card' && g.missing.some(m => m[1] === v.pay.name) });
t('расклад ночи честный', () => { for (let n = 0; n < 5000; n++) { const g = createGame(), v = g.visits;
  A.equal(v.length, 10); A.equal(v.filter(x => x.fake).length, 4); A.ok(!v[0].fake && v[1].fake && ['smile', 'eyes', 'tall'].includes(v[1].tell));
  A.ok(!v[0].odd); A.equal(new Set(v.filter(x => x.fake).map(x => x.tell)).size, 4);
  v.forEach(x => { const s = tells(x, g), on = Object.keys(s).filter(k => s[k]);
    if (x.fake) A.deepEqual(on, [x.tell]); else A.deepEqual(on, []); A.ok(x.line && x.items.length && x.pay.kind); A.ok(x.fake ? TELLS[x.tell] : !x.tell); }); } });
t('пропавших объявили по радио до начала смены', () => { for (let n = 0; n < 500; n++) { const g = createGame(); g.missing.forEach(m => A.ok(g.radio[1].text.includes(m[0]))); A.ok(/1961/.test(g.radio[2].text)); } });
t('фразы за ночь не повторяются', () => { for (let n = 0; n < 500; n++) { const g = createGame(), seen = []; while (g.next()) seen.push(g.decide(false).text); A.equal(new Set(seen).size, seen.length); const l = createGame().visits.filter(v => !v.odd && v.tell !== 'basket').map(v => v.line); A.equal(new Set(l).size, l.length); A.ok(!/\(а\)/.test(l.join())); } });
t('концовки', () => { A.equal(play(v => !v.fake).ending, 'dawn'); A.equal(play(() => false).ending, 'empty'); A.equal(play(() => true).ending, 'cashier');
  let one = 0; A.equal(play(v => !v.fake || !one++).ending, 'closed'); });
t('три погасших ряда заканчивают ночь сразу', () => { const g = play(() => true); A.equal(g.dark, 3); A.ok(g.log.length < 10); A.equal(g.next(), null); });
t('прогнанного живого потом ищут по радио', () => { for (let n = 0; n < 300; n++) { const g = createGame(); let v; while ((v = g.next())) { const was = g.radio.length; g.decide(v.fake);
  if (!v.fake && g.i < 9) A.ok(g.radio.slice(was).some(m => m.text.includes(v.label.toLowerCase()))); } } });
t('нельзя решать дважды', () => { const g = createGame(); g.next(); A.ok(g.decide(true)); A.equal(g.decide(true), null); });
