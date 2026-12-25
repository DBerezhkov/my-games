const t = require('node:test'), A = require('node:assert'), { LINE, TELLS, createGame } = require('../game.js');
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// choose(station) -> { open, mark }
function play(choose, rng) { const g = createGame(rng); let s; while ((s = g.next())) { const c = choose(s, g); if (c.mark != null) g.toggle(c.mark); g.decide(c.open); if (g.ending) break; } A.ok(g.ending); return g; }
const right = s => ({ open: !s.fake, mark: (s.people.find(p => p.fake) || {}).id });
t('расклад ночи честный', () => { for (let n = 1; n < 5001; n++) { const g = createGame(seeded(n)), st = g.stations, real = st.filter(s => !s.fake);
  A.equal(st.length, 9); A.equal(st.filter(s => s.fake).length, 1); A.deepEqual(real.map(s => s.name), LINE);
  const gi = st.findIndex(s => s.fake); A.ok(gi >= 3 && gi <= 6); A.ok(!LINE.includes(st[gi].name));
  A.ok(!real[0].people.some(p => p.fake)); A.ok(['tall', 'smile'].includes(real[1].people.find(p => p.fake).tell));
  A.equal(real.filter(s => s.people.some(p => p.fake)).length, 5);
  real.forEach((s, r) => { A.ok(s.people.length >= 3 && s.people.length <= 6); A.ok(s.people.filter(p => p.fake).length <= 1);
    s.people.forEach(p => { A.equal(!!p.tell, p.fake); if (p.fake) A.ok(TELLS[p.tell]); if (p.fake) A.ok(!p.kind); });
    const tw = s.people.find(p => p.tell === 'twin'); if (tw) A.ok(real[r - 1].people.some(q => !q.fake && q.look.top === tw.look.top && q.look.coat === tw.look.coat)); });
  // Все внешности уникальны, кроме двойника: иначе память была бы нечестной.
  const all = st.flatMap(s => s.people).filter(p => p.tell !== 'twin').map(p => p.look.top + p.look.coat); A.equal(new Set(all).size, all.length);
  A.equal(new Set(st.flatMap(s => s.people).map(p => p.id)).size, st.flatMap(s => s.people).length); } });
t('диспетчер говорит о примете не позже, чем она стоит на перроне', () => { const W = { tall: /на рост/, smile: /улыбаются/, noreflect: /отражаются/, frozen: /переминаются/, twin: /двух станциях/, wall: /лицом к стене/ };
  for (let n = 1; n < 3000; n++) { const g = createGame(seeded(n)), said = []; let s; while ((s = g.next())) { said.push(g.radio()); s.people.forEach(p => { if (W[p.tell]) A.ok(said.some(r => W[p.tell].test(r)), p.tell); }); g.decide(!s.fake); if (g.ending) break; } } });
t('верная игра приводит в депо', () => { for (let n = 1; n < 1000; n++) { const g = play(right, seeded(n)); A.equal(g.ending, 'depot'); A.equal(g.left, 0); A.equal(g.aboard, 0); A.equal(g.held, 5); } });
t('все концовки достижимы', () => {
  for (let n = 1; n < 300; n++) A.equal(play(s => ({ open: !s.fake }), seeded(n)).ending, 'car');
  A.equal(play(s => ({ open: true, mark: s.fake ? null : (s.people.find(p => p.fake) || {}).id })).ending, 'nowhere');
  A.equal(play(() => ({ open: false })).ending, 'empty');
  let one = 0; A.equal(play(s => { const r = right(s); if (r.mark != null && !one++) r.mark = null; return r; }).ending, 'rider'); });
t('проехать живую станцию - люди остаются; задержать живого - тоже', () => { for (let n = 1; n < 300; n++) {
  const g = createGame(seeded(n)), s = g.next(); g.decide(false); A.equal(g.left, s.people.length);
  const h = createGame(seeded(n)), s2 = h.next(); h.toggle(s2.people[0].id); h.decide(true); A.equal(h.left, 1); A.equal(h.saved, s2.people.length - 1); } });
t('отметка одна и снимается повторным нажатием', () => { const g = createGame(seeded(5)), s = g.next(); g.toggle(s.people[0].id); g.toggle(s.people[1].id); A.equal(g.mark, s.people[1].id); g.toggle(s.people[1].id); A.equal(g.mark, null); });
t('после решения повторно решить нельзя', () => { const g = createGame(seeded(3)); g.next(); A.ok(g.decide(true)); A.equal(g.decide(true), null); A.equal(g.toggle(0), null); });
