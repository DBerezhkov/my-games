const t = require('node:test'), A = require('node:assert'), { createGame, ROOMS, STAFF } = require('../game.js');
const play = choose => { const g = createGame(); let v; while ((v = g.next())) { g.decide(choose(v, g)); if (g.ending) break; } return g; };
t('расклад ночи честный: чужого видно на столе, человека не за что прогнать', () => { for (let n = 0; n < 5000; n++) { const g = createGame(), v = g.visits;
  A.equal(v.length, 10); A.equal(v.filter(x => x.fake).length, 5); A.ok(!v[0].fake && v[1].fake && v[0].kind === 'resident'); A.ok(['neck', 'fingers'].includes(v[1].tell));
  A.equal(Object.keys(g.people).length, 16); A.ok(Object.values(g.people).some(r => r.status === 'moved') && Object.values(g.people).some(r => r.status === 'away'));
  A.equal(new Set(v.filter(x => x.room).map(x => x.room)).size, v.filter(x => x.room).length);
  let x; while ((x = g.next())) { const p = g.problems(); if (x.fake) A.ok(p.includes(x.tell), x.tell + ' не виден'); else A.deepEqual(p, []); g.decide(!x.fake); } } });
t('странности людей: пьяный без пропуска, уборщица без карточки, гость', () => { const seen = {}; for (let n = 0; n < 1000; n++) createGame().visits.forEach(x => { if (!x.fake) seen[x.kind] = 1; if (x.kind === 'cleaner') { A.deepEqual(x.name, STAFF); A.ok(!x.fake); } });
  A.deepEqual(Object.keys(seen).sort(), ['cleaner', 'drunk', 'guest', 'resident']); });
t('ключи: у вернувшихся жильцов ключ висит, у дома - нет', () => { for (let n = 0; n < 1000; n++) { const g = createGame(); Object.values(g.people).forEach(r => A.ok(r.name && r.look) || A.equal(g.keys.has(r.room), !['home', 'back'].includes(r.status))); A.ok(ROOMS.every(r => g.people[r])); } });
t('телефон: три звонка, живых не подставляет', () => { let caught = 0; for (let n = 0; n < 3000; n++) { const g = createGame(); let v, used = 0; while ((v = g.next())) { const r = g.ring(); if (r) { used++; A.equal(g.ring(), null);
    if (v.kind === 'guest') A.equal(/Не пускайте|выбыл/.test(r.text), v.fake); else A.equal(r.kind === 'home', v.tell === 'key', v.tell); if (v.fake && (v.kind === 'guest' || r.kind === 'home')) caught++; }
    if (v.kind === 'cleaner') A.equal(r, null); g.decide(!v.fake); } A.equal(used, 3); A.equal(g.calls, 0); } A.ok(caught > 500); });
t('реплики и исходы: верный род, без повторов', () => { for (let n = 0; n < 1000; n++) { const g = createGame(), seen = []; g.log.forEach(l => A.ok(!/дошл(ёл)/.test(l.text))); let v; while ((v = g.next())) { A.ok(!/NN|XX|undefined|[{}]/.test(v.line), v.line); if (v.kind === 'resident' || v.kind === 'drunk') { if (v.sex === 'f') A.ok(!/Замёрз |дошёл|забыл\./.test(v.line), v.line); else A.ok(!/Замёрзла|дошла|забыла/.test(v.line), v.line); } if (v.kind === 'resident' && !v.neck) A.ok(v.line.includes(v.room) && v.line.includes(v.name[0])); seen.push(g.decide(!v.fake).text.replace(/\d+/, '')); } A.equal(new Set(seen).size, seen.length); } });
t('концовки', () => { A.equal(play(v => !v.fake).ending, 'morning'); A.equal(play(() => false).ending, 'empty'); A.equal(play(() => true).ending, 'newduty');
  let one = 0; A.equal(play(v => !v.fake || !one++).ending, 'red'); });
t('чужому дали ключ: окно краснеет, третье заканчивает ночь', () => { for (let n = 0; n < 500; n++) { const g = play(() => true); A.equal(g.red.length, 3); g.red.forEach(r => A.ok(!g.lit.has(r))); A.ok(g.done.length < 10); } });
t('нельзя решить дважды', () => { const g = createGame(); g.next(); A.ok(g.decide(true)); A.equal(g.decide(false), null); });
