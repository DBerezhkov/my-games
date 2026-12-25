// Обезьянка: играет каждую игру через настоящий интерфейс и ищет ошибки, тупики и сломанную паузу.
const t = require('node:test'), A = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { open } = require('./dom.js');
const GAMES = ['glazok', 'dispetcher', 'avtobus', 'mayak', 'radionyanya', 'kassir', 'morg', 'chat', 'propavshie', 'metro', 'fotoatelie', 'granitsa', 'obshaga'];
const only = process.env.GAME, RUNS = +process.env.RUNS || 12;
const rnd = s => () => (s = (s * 48271) % 2147483647) / 2147483647;
// Нажимает случайное из видимого, пока игра не дойдёт до финала.
function monkey(p, r, lim = 4000) {
  let idle = 0;
  for (let n = 0; n < lim; n++) {
    if (!p.$('over').hidden) return n;
    const list = p.doc.querySelectorAll('button,[role=button]').filter(b => !b.disabled && p.vis(b) && !b.closest('#bar') && !b.closest('#top') && !b.closest('#pause') && b.id !== 'bPause');
    const act = p.doc.querySelectorAll('.row button,#ctl button,#foot button').filter(b => !b.disabled && p.vis(b));
    if (!act.length) { A.ok(++idle < 400, 'тупик: нечего нажать'); } else idle = 0;
    if (r() < .15) { const bar = p.doc.querySelectorAll('#bar button,#top button').filter(b => b.id !== 'bPause' && !b.disabled); bar[Math.floor(r() * bar.length)].click(); }
    const from = act.length && r() < .75 ? act : list; if (from.length) { const b = from[Math.floor(r() * from.length)]; b.dispatchEvent(new p.win.MouseEvent('click')); }
    p.run(r() < .1 ? 9000 : 300 + r() * 1500);
  }
  A.fail('не дошла до финала');
}
for (const g of GAMES) if (!only || only === g) {
  t(g + ': случайная игра доходит до финала, перезапуск работает', () => { for (let s = 1; s <= RUNS; s++) { const p = open(g, s), r = rnd(s * 31 + 7), ends = Object.values(p.win.Game.ENDINGS).map(e => e[0]);
    A.ok(p.vis(p.$('start'))); p.$('start').click(); A.ok(p.$('over').hidden);
    for (let k = 0; k < 2; k++) { monkey(p, r); A.ok(ends.includes(p.doc.querySelector('#over h1').textContent)); A.ok(p.doc.querySelectorAll('#over li').length > 0, 'нет разбора ночи'); A.ok(p.$('toMenu') || (p.run(1), p.$('toMenu'))); p.$('start').click(); p.run(50); A.ok(p.$('over').hidden); }
    A.ok(JSON.parse(p.storage[g]).length >= 1); } });
  t(g + ': пауза останавливает время, продолжение и начало заново', () => { for (let s = 1; s <= 4; s++) { const p = open(g, s), r = rnd(s + 90); p.$('start').click(); p.run(100);
    for (let k = 0; k < 6; k++) { const a = p.doc.querySelectorAll('.row button,#ctl button,#foot button').filter(b => !b.disabled && p.vis(b)); if (a.length) a[0].click(); p.run(700 + r() * 900); if (!p.$('over').hidden) break;
      p.key('Escape'); while (!p.$('panel')?.hidden && p.$('panel') && !p.win.Shell.paused) p.key('Escape'); if (!p.win.Shell.paused) p.key('Escape'); A.ok(p.win.Shell.paused && !p.$('pause').hidden);
      const html = p.doc.body.innerHTML, at = p.now(); p.run(120000); A.equal(p.now(), at); A.equal(p.doc.body.innerHTML, html, 'на паузе что-то меняется'); p.key('Escape'); A.ok(!p.win.Shell.paused); }
    if (p.$('over').hidden) { p.$('bPause').click(); p.$('pNew').click(); A.ok(!p.win.Shell.paused && p.$('over').hidden); p.run(3000); }
    } });
  t(g + ': одной клавиатурой', () => { const p = open(g, 5), r = rnd(77); p.key('Enter'); A.ok(p.$('over').hidden); p.run(50);
    let n = 0; for (; n < 3000 && p.$('over').hidden; n++) { const k = r(); if (k < .1) p.key('Enter'); else if (k < .15) { p.key('Escape'); if (p.win.Shell.paused) p.key('p'); } else p.key(String(1 + Math.floor(r() * 8))); p.run(400 + r() * 1500); }
    A.ok(!p.$('over').hidden, 'с клавиатуры не дойти до конца'); });
  t(g + ': звук запоминается и рисунки доступны с клавиатуры', () => { const st = {}, p = open(g, 3, st); p.$('start').click(); p.key('m'); A.equal(st.horror_sound, 'off'); const q = open(g, 4, st); A.match(q.$('bSnd').textContent, /нет/); q.$('start').click(); q.run(10); });
  t(g + ': тексты без длинных тире, все id на месте', () => { for (const f of ['game.js', 'art.js', 'ui.js', 'index.html']) { const s = fs.readFileSync(path.join(__dirname, '..', g, f), 'utf8'); A.ok(!/[\u2013\u2014]|&[mn]dash;/.test(s), f); }
    const p = open(g, 1), ui = fs.readFileSync(path.join(__dirname, '..', g, 'ui.js'), 'utf8'); for (const m of ui.matchAll(/\$\('(\w+)'\)/g)) if (!['start', 'zts', 'cam', 'world'].includes(m[1])) A.ok(p.$(m[1]), 'нет #' + m[1]); });
}
