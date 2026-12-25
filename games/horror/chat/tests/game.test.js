const t = require('node:test'), A = require('node:assert'), { createGame, PEOPLE, PRESETS, SHELTER, ME, rev } = require('../game.js');
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Играет ночь целиком: pick выбирает заготовку, choose решает, отправлять ли адрес.
const play = (choose, rng, pick = () => Math.floor(rng() * 3)) => { const g = createGame(rng); let c; while ((c = g.next())) { g.reply(pick()); g.reply(pick()); g.decide(choose(c, g)); if (g.ending) break; } if (!g.ending) g.next(); return g; };
const all = PRESETS.flat().concat(SHELTER);

t('расклад ночи честный', () => { for (let n = 1; n < 5001; n++) { const g = createGame(seeded(n)), v = g.chats;
  A.equal(v.length, 10); A.equal(v.filter(x => x.fake).length, 5); A.ok(!v[0].fake && v[1].fake && ['reverse', 'myname'].includes(v[1].tell));
  v.forEach(x => { if (x.fake) A.ok(x.tell); else A.ok(!x.tell && x.name !== ME); A.equal(g.map[x.dist[0]] === 'evac', x.tell === 'evac'); });
  A.ok(v.some(x => !x.fake && x.p.odd)); A.equal(new Set(v.map(x => x.name)).size, 10); } });

t('каждая примета видна в самой переписке', () => { for (let n = 1; n < 3001; n++) { const rng = seeded(n), g = play(c => !c.fake, rng);
  A.equal(g.ending, 'dawn');
  g.chats.forEach(c => { const them = c.msgs.filter(m => !m.me), mineBefore = g.sent.filter(s => s.chat < c.n).map(s => s.text);
    // У людей: печатают, время по порядку, ни одной твоей фразы, своя подробность.
    if (!c.fake) { A.ok(them.every(m => m.delay > 0)); A.ok(c.msgs.every((m, k) => !k || m.min >= c.msgs[k - 1].min)); A.ok(them.every(m => !all.includes(m.text) && !all.map(rev).includes(m.text))); }
    if (c.tell === 'instant') A.ok(them.every(m => m.delay === 0)); else A.ok(them.every(m => m.delay > 0));
    if (c.tell === 'time') A.ok(c.msgs.some((m, k) => k && m.min < c.msgs[k - 1].min));
    if (c.tell === 'echo') A.ok(mineBefore.includes(them[0].text));
    if (c.tell === 'reverse') A.ok(them.every(m => mineBefore.map(rev).includes(m.text)));
    if (c.tell === 'myname') A.equal(c.name, ME);
    if (c.tell === 'leak') { const src = g.chats[c.leakFrom]; A.ok(c.leakFrom < c.n && !src.fake); A.ok(src.msgs.some(m => m.text.toLowerCase() === them[2].text.toLowerCase())); }
    // Подробность человека нигде больше не встречается, кроме как у чужого с приметой «leak».
    if (!c.fake) g.chats.forEach(o => { if (o !== c && o.tell !== 'leak') A.ok(!o.msgs.some(m => m.text.toLowerCase() === c.p.detail.toLowerCase())); });
  }); } });

t('опечатки оператора возвращаются от чужих', () => { let typo = 0; for (let n = 1; n < 2001; n++) { const g = play(c => !c.fake, seeded(n), () => 1);
  g.chats.filter(c => c.tell === 'echo').forEach(c => { A.ok(/Здраствуйте|помошь|Приют открыт/.test(c.msgs[0].text)); if (/Здраствуйте|помошь/.test(c.msgs[0].text)) typo++; }); } A.ok(typo > 100); });

t('концовки', () => { A.equal(play(c => !c.fake, seeded(7)).ending, 'dawn'); A.equal(play(() => true, seeded(7)).ending, 'full'); A.equal(play(() => false, seeded(7)).ending, 'operator');
  let one = 0; A.equal(play(c => !c.fake || !one++, seeded(7)).ending, 'webcam'); });

t('последствия: камера и новости', () => { const g = createGame(seeded(3)); let c;
  while ((c = g.next())) { g.reply(0); g.reply(0); const was = g.blocked; g.decide(c.fake ? c.n === 1 : c.n === 0); if (!c.fake && c.n) A.equal(g.blocked, was + 1); if (g.ending) break; }
  A.equal(g.dark, 1); A.ok(g.news.some(x => /Имя:/.test(x.text))); A.equal(g.ending, 'operator'); });

t('нельзя ответить дважды или решить раньше времени', () => { const g = createGame(seeded(5)); A.equal(g.reply(0), null); g.next(); A.equal(g.decide(true), null); g.reply(2); g.reply(1); A.equal(g.reply(0), null); A.ok(g.decide(true)); A.equal(g.decide(true), null); });
t('в ответе назван тот, с кем говорили', () => { const src = require('fs').readFileSync(__dirname + '/../game.js', 'utf8'); A.ok(!/fresh\([^\n]*\[[^\]]*c\.name/.test(src)); });
