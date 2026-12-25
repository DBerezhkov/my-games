// Правила «Фотоателье» без интерфейса: клиенты, плёнки, кадры, решения.
(function (root) {
  const TOPS = { part: 'f', fringe: 'f', ushanka: 'm', cap: 'm', helmet: 'm', pompom: 'm', hat: 'm', kerchief: 'f', bun: 'f', hood: 'm', bald: 'm', beret: 'f' };
  const COATS = ['red', 'green', 'blue', 'grey', 'brown', 'mustard'];
  const SURNAMES = ['Петров', 'Соколов', 'Ковалёв', 'Зайцев', 'Морозов', 'Белов', 'Орлов', 'Лебедев', 'Волков', 'Голубев', 'Сорокин', 'Котов'];
  const fem = s => s.replace(/в$/, 'ва').replace(/н$/, 'на');
  const STORIES = {
    mirror: { m: 'Сам себя снимал в зеркале, дома. Хотел проверить вспышку.', f: 'Сама себя снимала в зеркале, дома. Хотела проверить вспышку.' },
    dacha: { m: 'Там дача, сад. Я там на одном кадре.', f: 'Там дача, сад. Я там на одном кадре.' },
    sea: { m: 'С отпуска, с моря. Последние деньки.', f: 'С отпуска, с моря. Последние деньки.' },
    party: { m: 'День рождения у сестры. Торт, гости.', f: 'День рождения у сестры. Торт, гости.' },
    street: { m: 'Город, гулял вечером по набережной.', f: 'Город, гуляла вечером по набережной.' }
  };
  const OPEN = ['Добрый вечер. Плёнку проявить и напечатать, очень надо к утру.', 'Я за снимками, квитанция у вас. Проявите при мне?', 'Ещё работаете? Слава богу. Плёнка вот.', 'Мне срочно, к утру. Вот плёнка.', 'Свет увидал{ла}, вот и зашл{о}. Возьмёте плёнку?', 'Здравствуйте. Только осторожнее с ней, второй такой нет.', 'Это у вас тут проявляют? Мне сказали, вы и ночью берёте.', 'Поезд в семь. Успеем до поезда?', 'Извините, что поздно. Одна плёнка, и всё.', 'Вечер добрый. Я подожду тут, у прилавка, ладно?'];
  const TELLS = { glow: 'глаза светятся, как в отблеске вспышки', smear: 'лицо смазано, будто снято с выдержкой', nomirror: 'не отражается в зеркале ателье',
    sign: 'подписался чужой фамилией', selfie: 'говорит, что снимал себя в зеркале, а в зеркале на кадрах никого', approach: 'на кадрах фигура подходит всё ближе',
    stranger: 'на кадрах тот же прохожий, что у прошлого клиента', date: 'на кадрах дата, которой не может быть' };
  const ODD = { blur: 'один кадр смазан: дрожали руки', double: 'двойная экспозиция, предупредили заранее' };
  const TODAY = 'пятница, 24 октября 1986';
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const used = new Set();
    const look = (tops = Object.keys(TOPS)) => { for (;;) { const l = { top: pick(tops), coat: pick(COATS) }, k = l.top + l.coat; if (!used.has(k)) { used.add(k); return l; } } };
    const fakeAt = [1, ...shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 3)];
    const subtle = shuffle(['nomirror', 'sign', 'selfie', 'approach', 'stranger', 'date']);
    const names = shuffle(SURNAMES), odd = shuffle([0, 2, 3, 4, 5, 6, 7, 8].filter(i => !fakeAt.includes(i)));
    const customers = [];
    for (let i = 0; i < 9; i++) {
      const fake = fakeAt.includes(i), l = look();
      const c = { i, fake, look: l, sex: TOPS[l.top], tell: null, odd: null, time: clock(1320 + i * 52) };
      c.name = c.sex === 'f' ? fem(names[i]) : names[i];
      if (fake) c.tell = i === 1 ? pick(['glow', 'smear']) : subtle.pop();
      if (!fake && i === odd[0]) c.odd = 'blur';
      if (!fake && i === odd[1]) c.odd = 'double';
      // У первого клиента на плёнке всегда есть прохожий: его потом может «украсть» чужой.
      c.story = c.tell === 'selfie' ? 'mirror' : pick(Object.keys(STORIES).filter(s => s !== 'mirror' || !(c.odd || i === 0 || c.tell === 'stranger')));
      c.year = c.tell === 'date' ? pick(['50', '51', '91', '94', '97', '99']) : pick(['85', '86', '86', '86']);
      const mo = c.year === '86' ? 1 + Math.floor(rng() * 9) : 1 + Math.floor(rng() * 12);
      c.stamp = `'${c.year}  ${String(mo).padStart(2, '0')}  ${String(1 + Math.floor(rng() * 28)).padStart(2, '0')}`;
      c.signs = c.tell === 'sign' ? pick(customers.filter(p => p.name !== c.name)).name : c.name;
      c.frames = [0, 1, 2].map(k => ({ self: c.story === 'mirror' ? c.tell !== 'selfie' : k === (c.i % 3), passer: null, dark: null, blur: false, double: false }));
      if (c.tell === 'approach') c.frames.forEach((f, k) => { f.dark = [.35, .62, 1][k]; });
      if (!fake && c.story !== 'mirror' && (i === 0 || rng() < .6)) c.frames[(c.i + 1) % 3].passer = look(['part', 'fringe', 'ushanka', 'cap', 'helmet', 'pompom', 'hat', 'kerchief', 'bun', 'hood', 'bald', 'beret']);
      // Третий кадр без лиц: смаз и наложение не прячут ни клиента, ни прохожего.
      const spare = c.frames[(i + 2) % 3];
      if (c.odd === 'blur') spare.blur = true;
      if (c.odd === 'double') { spare.double = pick(Object.keys(STORIES).filter(s => s !== c.story && s !== 'mirror')); }
      c.line = fresh('open', OPEN).replace('увидал{ла}', c.sex === 'f' ? 'увидала' : 'увидал').replace('зашл{о}', c.sex === 'f' ? 'зашла' : 'зашёл') + ' ' + STORIES[c.story][c.sex] + (c.odd === 'double' ? ' Один кадр я два раза ' + (c.sex === 'f' ? 'щёлкнула' : 'щёлкнул') + ', там одно поверх другого, не пугайтесь.' : '');
      customers.push(c);
    }
    // Чужой-«прохожий»: на кадрах человек, которого уже видели на чужой плёнке.
    customers.forEach(c => {
      if (c.tell !== 'stranger') return;
      const seen = customers.slice(0, c.i).flatMap(p => p.frames.map(f => f.passer)).filter(Boolean);
      c.frames[0].passer = c.frames[2].passer = { ...pick(seen) };
    });
    const g = { customers, i: -1, phase: 'idle', handed: 0, burned: 0, saved: 0, log: [], ending: null, TODAY };
    g.customer = () => customers[g.i];
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === customers.length - 1) { finish(); return null; }
      g.i++; g.phase = 'counter'; return g.customer();
    };
    g.develop = () => { if (g.phase !== 'counter') return false; g.phase = 'dark'; return true; };
    g.decide = give => {
      if (g.phase !== 'dark') return null;
      const c = g.customer(); g.phase = 'idle';
      g.log.push({ name: c.name, time: c.time, fake: c.fake, tell: c.tell, odd: c.odd, give });
      let text;
      if (give) {
        if (c.fake) { g.handed++; text = c.name + fresh('in', [' забирает конверт и долго смотрит на тебя.', ' берёт конверт двумя пальцами. Колокольчик на двери молчит.', ' прячет снимки за пазуху и говорит: «Теперь все дома».']) + ' На стене с образцами в одной рамке теперь стоит кто-то лишний.'; }
        else { g.saved++; text = c.name + fresh('ok', [' благодарит и уходит в темноту с конвертом под мышкой.', ' смеётся над первым же кадром и показывает его тебе через прилавок.', ' долго разглядывает снимки под лампой. «Надо же, получилось».', ' оставляет на прилавке яблоко. «Это вам, до утра далеко».', ' пересчитывает мелочь и просит ещё один отпечаток, для мамы.', ' прижимает конверт к пальто и бежит на первый трамвай.']); }
      } else if (c.fake) text = fresh('burn', ['Негативы корчатся в пепельнице. За дверью кто-то стоит ещё минуту. На мокром крыльце следов нет.', 'Плёнка горит зелёным и пахнет тиной. NN кивает, будто ждёт этого не в первый раз.', '«Брак?» - переспрашивает NN без голоса, одними губами. Потом у прилавка никого.', 'Из пепельницы тянет холодом. На последнем кадре, пока он горит, кто-то закрывает лицо руками.']).replace('NN', c.name);
      else { g.burned++; text = c.name + fresh('cry', [' не верит: «Как брак? Там же мама...» Дверь хлопает так, что звенит колокольчик.', ' молча забирает пустую кассету и стоит с ней под фонарём.', ' просит показать, что осталось. Осталась зола.', ' говорит: «Другого лета уже не будет», и выходит, забыв шапку.', ' садится на стул у двери. Встаёт только через полчаса.']); }
      if (g.handed >= 3) { g.phase = 'end'; g.ending = 'you'; }
      return { text, fake: c.fake };
    };
    function finish() { g.phase = 'end'; g.ending = g.handed ? 'extra' : g.burned >= 3 ? 'empty' : 'morning'; }
    return g;
  }
  const ENDINGS = {
    morning: ['Утро', 'Шесть утра. Ты переворачиваешь табличку на «Закрыто». На стене образцы: те же лица, что и вчера. Ты пересчитываешь их дважды. Всё сходится.'],
    empty: ['Пустые рамки', 'Утром рамки с образцами пусты: лица ушли из них, как ушли обиженные клиенты. Больше в ателье никто не придёт.'],
    extra: ['Лишний на снимке', 'Шесть утра, ночь позади. На стене с образцами в одной рамке всё ещё кто-то лишний. С каждым днём он стоит чуть ближе к стеклу.'],
    you: ['Вы на фото', 'Ты поднимаешь глаза на стену. На всех образцах теперь твоё лицо. А за прилавком уже стоит кто-то другой и улыбается следующему клиенту.']
  };
  const api = { TELLS, ODD, ENDINGS, TODAY, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
