const t = require('node:test'), A = require('node:assert'), { createGame, problems, late, pal, OK } = require('../game.js');
const play = choose => { const g = createGame(); let v; while ((v = g.next())) { g.decide(choose(v)); if (g.ending) break; } return g; };
t('расклад ночи честный: чужого видно по документам и монитору, человека не за что развернуть', () => { for (let n = 0; n < 5000; n++) { const { visits: v, wires } = createGame();
  A.equal(v.length, 10); A.equal(v.filter(x => x.fake).length, 5); A.ok(!v[0].fake && v[1].fake); A.ok(['melt', 'noeyes'].includes(v[1].tell));
  A.equal(new Set(v.map(x => x.look)).size, 10);
  v.forEach(x => { const p = problems(x, wires); if (x.fake) A.ok(p.includes(x.tell), x.tell + ' не виден'); else A.deepEqual(p, []); }); } });
t('странности людей: просрочка на 1-3 дня, ребёнок, старик', () => { const seen = {}; for (let n = 0; n < 2000; n++) createGame().visits.forEach(x => {
  if (x.odd) seen[x.odd] = 1; if (x.odd === 'late') A.ok(late(x.expiry) >= 1 && late(x.expiry) <= 3); if (x.odd === 'child') A.ok(x.child); if (x.odd === 'old') A.ok(x.birth.y < 1927);
  if (!x.fake) A.ok(!pal(x.expiry)); if (x.tell === 'plate') A.ok(/[^ 0-9]/.test(x.plate.replace(new RegExp('[' + OK + ']', 'g'), ''))); }); A.deepEqual(Object.keys(seen).sort(), ['child', 'late', 'old']); });
t('телеграммы: приходят раньше чужого, людей не задевают, хоть одна пригодится', () => { const seen = {}; let spread = new Set(); for (let n = 0; n < 5000; n++) { const g = createGame(), t = g.visits.map(x => x.tell); A.ok(t.includes('gone') || t.includes('stolen'));
  A.notEqual(g.wires[0].i, g.wires[1].i); g.wires.forEach(w => A.ok(w.i >= 2 && w.i <= 9)); g.visits.forEach(x => { if (['gone', 'stolen'].includes(x.tell)) { seen[x.tell] = 1; spread.add(x.i); A.ok(g.wires[x.tell === 'gone' ? 0 : 1].i <= x.i); } });
  A.equal(new Set(t.filter(Boolean)).size, 5); A.ok(!/[#{}]/.test(g.visits.map(x => x.line).join())); } A.equal(Object.keys(seen).length, 2); A.ok(spread.size > 4); });
t('фразы не повторяются, посёлок в ответе верный', () => { for (let n = 0; n < 1000; n++) { const g = createGame(), seen = []; let v; while ((v = g.next())) { const x = g.decide(!v.fake).text; if (!v.fake) A.ok(x.includes(v.dest)); A.ok(!/#/.test(x)); seen.push(x); } A.equal(new Set(seen).size, seen.length); } });
t('род в репликах', () => { let k = 0; for (let n = 0; n < 1000; n++) createGame().visits.forEach(v => { if (/Замёрз/.test(v.line)) { k++; A.equal(/Замёрзла/.test(v.line), v.sex === 'f'); } }); A.ok(k > 100); });
t('концовки', () => { A.equal(play(v => !v.fake).ending, 'morning'); A.equal(play(() => false).ending, 'closed'); A.equal(play(() => true).ending, 'guard');
  let one = 0; A.equal(play(v => !v.fake || !one++).ending, 'dark'); });
t('третий пропущенный чужой заканчивает ночь сразу', () => { for (let n = 0; n < 500; n++) { const g = play(() => true); A.equal(g.dark, 3); A.ok(g.log.length < 10); } });
t('нельзя решить дважды', () => { const g = createGame(); g.next(); A.ok(g.decide(true)); A.equal(g.decide(false), null); });
