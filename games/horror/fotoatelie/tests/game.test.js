const t = require('node:test'), A = require('node:assert'), { TELLS, createGame } = require('../game.js');
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function play(give, rng) { const g = createGame(rng); let c; while ((c = g.next())) { A.ok(g.develop()); g.decide(give(c, g)); if (g.ending) break; } A.ok(g.ending); return g; }
const key = l => l.top + l.coat;
t('расклад ночи честный', () => { for (let n = 1; n < 5001; n++) { const { customers: cs } = createGame(seeded(n));
  A.equal(cs.length, 9); A.equal(cs.filter(c => c.fake).length, 4); A.ok(!cs[0].fake && cs[1].fake); A.ok(['glow', 'smear'].includes(cs[1].tell));
  A.equal(new Set(cs.map(c => c.name)).size, 9);
  cs.forEach(c => {
    A.equal(!!c.tell, c.fake); if (c.fake) { A.ok(TELLS[c.tell]); A.ok(!c.odd); }
    // Каждый признак виден в данных, и только у своего чужого.
    A.equal(c.signs !== c.name, c.tell === 'sign'); if (c.tell === 'sign') A.ok(cs.slice(0, c.i).some(p => p.name === c.signs));
    A.equal(!['85', '86'].includes(c.year), c.tell === 'date');
    A.equal(c.story === 'mirror' && c.frames.every(f => !f.self), c.tell === 'selfie');
    A.equal(c.frames.some(f => f.dark), c.tell === 'approach'); if (c.tell === 'approach') A.ok(c.frames[0].dark < c.frames[1].dark && c.frames[1].dark < c.frames[2].dark);
    if (c.fake && c.tell !== 'stranger') A.ok(c.frames.every(f => !f.passer));
    if (c.tell === 'stranger') A.ok(cs.slice(0, c.i).some(p => p.frames.some(f => f.passer && key(f.passer) === key(c.frames[0].passer))));
    if (c.odd === 'double') A.ok(/два раза/.test(c.line));
  });
  // Все внешности (клиенты и прохожие) уникальны, кроме украденного прохожего.
  const looks = cs.flatMap(c => [key(c.look), ...c.frames.map(f => f.passer && c.tell !== 'stranger' ? key(f.passer) : null).filter(Boolean)]);
  A.equal(new Set(looks).size, looks.length);
  A.ok(cs[0].frames.some(f => f.passer)); } });
t('смазанный и двойной кадр не прячут людей, реплики без повторов', () => { for (let n = 1; n < 3000; n++) { const { customers: cs } = createGame(seeded(n)); cs.forEach(c => { c.frames.forEach(f => { if (f.blur || f.double) A.ok(!f.passer && !f.self); }); A.ok(!/[{}]/.test(c.line)); if (c.odd === 'double') A.equal(/щёлкнула/.test(c.line), c.sex === 'f'); }); } });
t('в ответе назван тот, кто стоит у прилавка', () => { for (let n = 1; n < 500; n++) { const g = createGame(seeded(n)); let c; while ((c = g.next())) { g.develop(); const x = g.decide(!c.fake).text; g.customers.forEach(o => { if (o.name !== c.name) A.ok(!new RegExp('(^|[^а-яё])' + o.name + '([^а-яё]|$)', 'i').test(x), x); }); A.ok(!/NN/.test(x)); } } });
t('верная игра приводит к утру', () => { for (let n = 1; n < 1000; n++) { const g = play(c => !c.fake, seeded(n)); A.equal(g.ending, 'morning'); A.equal(g.saved, 5); A.equal(g.burned, 0); } });
t('все концовки достижимы', () => {
  A.equal(play(() => true).ending, 'you'); A.equal(play(() => false).ending, 'empty');
  let one = 0; A.equal(play(c => !c.fake || !one++).ending, 'extra'); });
t('порядок фаз: без проявки решать нельзя', () => { const g = createGame(seeded(4)); A.equal(g.decide(true), null); g.next(); A.equal(g.decide(true), null); A.ok(g.develop()); A.ok(!g.develop()); A.ok(g.decide(false)); A.equal(g.decide(false), null); A.equal(g.burned, 1); });
t('встречаются все признаки и странности', () => { const seen = new Set(); for (let n = 1; n < 400; n++) createGame(seeded(n)).customers.forEach(c => { if (c.tell) seen.add(c.tell); if (c.odd) seen.add(c.odd); });
  A.deepEqual([...seen].sort(), [...Object.keys(TELLS), 'blur', 'double'].sort()); });
