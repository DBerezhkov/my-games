const t = require('node:test'), A = require('node:assert'), { CAMS, matches, createGame } = require('../game.js');
// Играет ночь: choose(call, game) возвращает камеру или null.
const play = choose => { const g = createGame(); let c; while ((c = g.next())) { g.decide(choose(c, g)); if (g.ending) break; } if (!g.ending) g.next(); return g; };
const kids = g => CAMS.map(x => [x.id, g.feed[x.id].kid]).filter(([, k]) => k);
const right = (c, g) => c.fake ? null : c.realCam;
t('расклад ночи честный', () => { for (let n = 0; n < 5000; n++) { const g = createGame(), cs = g.calls;
  A.equal(cs.length, 10); A.ok(!cs[0].fake && !cs[0].tell); A.ok(['arms', 'doll'].includes(cs[1].tell));
  A.equal(cs.filter(c => c.fake).length, 2); A.equal(cs.filter(c => c.tell).length, 6); A.equal(new Set(cs.map(c => c.tell).filter(Boolean)).size, 6);
  cs.forEach(c => { A.equal(g.disconnected.includes(c.number), c.fake === 'number'); if (c.fake) A.ok(!c.tell && !c.odd); }); } });
t('на камерах всё честно', () => { for (let n = 0; n < 3000; n++) { const g = createGame(); let c;
  while ((c = g.next())) { const ks = kids(g), m = ks.filter(([, k]) => matches(k, c.k)), humans = ks.filter(([, k]) => !k.fake);
    humans.forEach(([, k]) => { A.ok(k.tracks && k.breath); });
    if (c.fake === 'nobody') A.equal(m.length, 0);
    else if (c.fake === 'number') { A.equal(m.length, 1); A.ok(m[0][1].fake && !m[0][1].tell); }
    else { const real = m.filter(([, k]) => k.real); A.equal(real.length, 1); A.equal(real[0][0], c.realCam); A.ok(!real[0][1].fake);
      // Кроме настоящего, совпадают только двойники, и у каждого есть примета.
      m.filter(([, k]) => !k.real).forEach(([id, k]) => { A.ok(k.fake && k.tell); A.ok(c.fakeCams.includes(id)); });
      A.equal(m.length, 1 + (c.tell ? (c.tell === 'twice' ? 2 : 1) : 0));
      if (c.tell === 'tracks') A.ok(!g.feed[c.fakeCams[0]].kid.tracks); if (c.tell === 'breath') A.ok(!g.feed[c.fakeCams[0]].kid.breath);
      if (c.tell === 'twice') { const [a, b] = c.fakeCams.map(id => g.feed[id].kid); A.deepEqual(a, b); A.notEqual(a.pose, real[0][1].pose); } }
    A.equal(g.frozen, c.tell === 'frozen' ? c.fakeCams[0] : null); if (g.frozen) A.ok(g.stamp);
    ks.forEach(([id]) => A.ok(!g.dark.includes(id)));
    g.decide(n % 3 ? right(c) : CAMS[n % 6].id); if (g.ending) break; } } });
t('верная игра приводит к рассвету', () => { for (let n = 0; n < 500; n++) { const g = play(right); A.equal(g.ending, 'dawn'); A.equal(g.found, 8); A.equal(g.lost, 0); } });
t('фразы за ночь не повторяются', () => { for (let n = 0; n < 500; n++) { const g = createGame(), seen = []; let c; while ((c = g.next())) seen.push(g.decide(right(c)).text); A.equal(new Set(seen).size, seen.length); A.ok(!/NN|undefined/.test(seen.join())); } });
t('остальные концовки', () => {
  A.equal(play(() => null).ending, 'empty');
  for (let n = 0; n < 200; n++) A.equal(play((c, g) => c.fake ? CAMS.find(x => !g.dark.includes(x.id)).id : c.fakeCams ? c.fakeCams[0] : c.realCam).ending, 'blind');
  let op = 0; for (let n = 0; n < 200; n++) op += play((c, g) => g.i === 1 ? c.fakeCams[0] : right(c)).ending === 'operator'; A.equal(op, 200); });
t('погасшая камера больше не работает', () => { for (let n = 0; n < 300; n++) { const g = createGame(); g.next(); g.decide(g.call().realCam); g.next();
  const cam = g.call().fakeCams[0]; g.decide(cam); A.deepEqual(g.dark, [cam]); let c; while ((c = g.next())) { A.equal(g.feed[cam].kid, null); g.decide(right(c)); } A.equal(g.ending, 'operator'); } });
t('двойное решение и решение без звонка игнорируются', () => { const g = createGame(); A.equal(g.decide('street'), null); g.next(); A.ok(g.decide(null)); A.equal(g.decide(null), null); });
