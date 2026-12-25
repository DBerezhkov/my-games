const t = require('node:test'), A = require('node:assert'), { ADDR, SPOT, createGame } = require('../game.js');
const play = f => { const g = createGame(); let c; while (!g.ending && (c = g.next())) { if (!g.decide(f(c, g))) g.decide(false); } return g; };
t('расклад честный', () => { for (let n = 0; n < 3000; n++) { const { calls: c } = createGame(); A.equal(c.length, 12); A.equal(c.filter(x => x.trap).length, 5); A.ok(!c[0].trap && c[1].trap && c[11].final);
  c.forEach(x => { A.ok(ADDR[x.addr] || SPOT[x.addr], x.addr); if (x.trap) A.ok(x.why); }); const e = c.findIndex(x => x.echo); A.ok(c.slice(0, e).some(x => !x.trap && x.text === c[e].text)); } });
t('эхо приходит с жилого адреса, которого этой ночью ещё не было', () => { for (let n = 0; n < 3000; n++) { const { calls: c } = createGame(), e = c.find(x => x.echo);
  A.equal(c.filter(x => x.addr === e.addr).length, 1); A.ok(ADDR[e.addr]); A.notEqual(e.addr, 'Рыночная 11'); c.filter(x => !x.trap && !x.final).forEach(x => A.ok(x.ok && x.no)); } });
t('при верной игре всех можно спасти', () => { for (let n = 0; n < 3000; n++) { const g = play(c => !c.trap); A.equal(g.ending, 'dawn'); A.equal(g.saved, 6); } });
t('все концовки достижимы', () => { for (let n = 0; n < 200; n++) { A.equal(play(c => c.trap).ending, 'nobody'); A.ok(['nobody', 'returned'].includes(play(() => true).ending)); } A.equal(play(c => !!c.final).ending, 'silent'); A.equal(play(c => !c.trap && !c.final).ending, 'shift'); let k = 0; A.equal(play(c => !c.trap || !k++).ending, 'returned'); });
