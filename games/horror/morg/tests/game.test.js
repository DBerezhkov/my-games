const t = require('node:test'), A = require('node:assert'), { createGame } = require('../game.js');
// Играет ночь: open(v, g) решает про дверь, seal(g) выбирает ящик.
const play = (open, seal) => { const g = createGame(); let v; while ((v = g.next())) { g.decide(open(v, g)); if (g.phase === 'room') g.seal(seal(g)); if (g.ending) break; } if (!g.ending) g.next(); return g; };
const right = g => g.change ? g.change.n : null;
// Что видно игроку у двери.
const doorTells = (v, g) => { const onDuty = [g.duty.doctor, ...g.duty.orderly, g.duty.police];
  return { corpse: !!v.corpse, smile: v.tell === 'smile', eyes: v.tell === 'eyes', nobreath: !v.breath,
    offduty: v.role !== 'relative' && !onDuty.includes(v.name), dupe: v.role === 'orderly' && g.registry.some(b => b.name === v.bring.name),
    unknown: v.role === 'relative' && !v.target.told }; };
// Что видно в холодильной: аномалии против журнала и привычного вида.
const roomOdd = g => { const r = []; if (g.extra) r.push(10);
  for (let n = 1; n <= 9; n++) { const d = g.drawers[n]; if (d.risen || !d.body) continue; const reg = g.registry.find(b => b.n === n);
    if (d.change === 'ajar' || d.change === 'foot' || d.change === 'frost' || (d.change === 'tag' && d.fakeTag !== reg.short)) r.push(n); } return r; };
t('расклад ночи честный: у двери', () => { for (let n = 0; n < 4000; n++) { const g = createGame(), v = g.visits;
  A.equal(v.length, 9); A.equal(v.filter(x => x.fake).length, 4); A.ok(!v[0].fake && v[1].fake && ['corpse', 'smile', 'eyes'].includes(v[1].tell));
  let x; while ((x = g.next())) { const s = doorTells(x, g), on = Object.keys(s).filter(k => s[k]);
    if (x.fake) A.deepEqual(on, [x.tell]); else A.deepEqual(on, []);
    if (x.corpse) A.ok(g.registry.includes(x.corpse)); g.decide(!x.fake); g.seal(right(g)); } } });
t('расклад ночи честный: в холодильной ровно одна видимая перемена или ни одной', () => { for (let n = 0; n < 4000; n++) { const g = createGame();
  A.ok(['ajar', 'foot'].includes(g.plan[0])); A.equal(g.plan.filter(Boolean).length, 6);
  let v; while ((v = g.next())) { g.decide(Math.random() < .5); if (g.ending) break; const odd = roomOdd(g);
    if (g.change) A.deepEqual(odd, [g.change.n]); else A.deepEqual(odd, []); g.seal(Math.random() < .7 ? right(g) : null); if (g.ending) break; } } });
t('бирки и журнал совпадают без перемен', () => { for (let n = 0; n < 500; n++) { const g = createGame(); g.registry.forEach(b => A.equal(g.drawers[b.n].body, b)); A.equal(g.registry.length, 6); A.ok(g.registry.some(b => !b.told)); } });
t('концовки', () => { A.equal(play(v => !v.fake, right).ending, 'dawn'); A.equal(play(() => false, right).ending, 'shut');
  A.equal(play(() => true, right).ending, 'tenant'); A.equal(play(v => !v.fake, () => null).ending, 'tenant');
  let one = 0; A.equal(play(v => !v.fake || !one++, right).ending, 'empty'); });
t('правильная пломба снимает угрозу, неправильная тратится', () => { for (let n = 0; n < 500; n++) { const g = createGame(); g.next(); g.decide(true);
  const c = g.change; A.ok(c); const wrong = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(k => k !== c.n); const r = g.seal(wrong); A.equal(r.ok, false); A.equal(g.risen, 1); A.ok(g.drawers[c.n].risen); } });
t('санитар кладёт новое тело в свободный ящик и пишет в журнал', () => { for (let n = 0; n < 500; n++) { const g = createGame(); const v = g.next(); A.equal(v.role, 'orderly'); g.decide(true);
  A.equal(g.registry.length, 7); A.equal(g.drawers[v.bring.n].body, v.bring); A.equal(v.bring.time, v.time); } });
t('опечатанный ящик сам не открывается', () => { for (let n = 0; n < 1000; n++) { const g = createGame(), sealed = new Set(); let v; while ((v = g.next())) { g.decide(!v.fake); if (g.change && g.change.n !== 10) A.ok(!sealed.has(g.change.n)); const s = 1 + Math.floor(Math.random() * 9); g.seal(s); sealed.add(s); if (g.ending) break; } } });
t('фразы не повторяются, пол в репликах верный', () => { for (let n = 0; n < 500; n++) { const g = createGame(), seen = []; g.visits.forEach(v => A.ok(!/[{}]/.test(v.line))); while (g.next()) { seen.push(g.decide(false).text); g.seal(g.change ? g.change.n : null); } A.equal(new Set(seen).size, seen.length); } });
t('нельзя решать дважды', () => { const g = createGame(); g.next(); A.ok(g.decide(true)); A.equal(g.decide(true), null); A.ok(g.seal(null)); A.equal(g.seal(null), null); });
