// Правила игры без интерфейса: ночь, звонки, дети на камерах, патрули.
(function (root) {
  const CAMS = [
    { id: 'street', name: 'Улица', seen: 'на улице, у фонарей' }, { id: 'stop', name: 'Остановка', seen: 'на остановке' },
    { id: 'yard', name: 'Площадка', seen: 'на детской площадке' }, { id: 'tunnel', name: 'Переход', seen: 'у подземного перехода' },
    { id: 'shop', name: 'Магазин', seen: 'у магазина' }, { id: 'bridge', name: 'Мост', seen: 'на мосту' }
  ];
  const CAM = {}; CAMS.forEach(c => { CAM[c.id] = c; });
  const JACKET = { red: 'красная куртка', blue: 'синяя куртка', green: 'зелёная куртка', yellow: 'жёлтая куртка', purple: 'фиолетовая куртка' };
  const HAT = { pompom: 'шапка с помпоном', ears: 'шапка с ушками', hood: 'капюшон вместо шапки', ushanka: 'ушанка' };
  const PACK = { yellow: 'жёлтый рюкзак', green: 'зелёный рюкзак', none: 'без рюкзака' };
  const TOY = { bear: 'в руках плюшевый медведь', bunny: 'в руках игрушечный заяц', car: 'в руках машинка', none: 'игрушек с собой нет' };
  const AGE = { 5: 'пять лет', 6: 'шесть лет', 7: 'семь лет', 9: 'девять лет', 10: 'десять лет', 11: 'одиннадцать лет' };
  const KIDS = [['Соня', 'Сони'], ['Миша', 'Миши'], ['Варя', 'Вари'], ['Тимур', 'Тимура'], ['Алиса', 'Алисы'], ['Егор', 'Егора'], ['Даша', 'Даши'],
    ['Артём', 'Артёма'], ['Полина', 'Полины'], ['Ваня', 'Вани'], ['Катя', 'Кати'], ['Лёва', 'Лёвы']];
  const RELATIVE = ['Мама', 'Папа', 'Бабушка', 'Дедушка', 'Тётя'];
  const TELLS = {
    arms: 'слишком длинные руки', doll: 'лицо куклы', stare: 'смотрел прямо в камеру', tracks: 'за ним не было следов на снегу',
    twice: 'стоял на двух камерах сразу', frozen: 'был на камере, где застыло время', breath: 'изо рта не шёл пар',
    number: 'звонили с отключённого номера', nobody: 'такого ребёнка не было ни на одной камере'
  };
  const ODD = { hide: 'из-за сугроба видна только шапка', back: 'виден только со спины' };
  const OBVIOUS = ['arms', 'doll'], SUBTLE = ['stare', 'tracks', 'twice', 'frozen', 'breath'];
  const TIMES = [1410, 1445, 1480, 1520, 1555, 1595, 1630, 1665, 1705, 1745];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const describe = k => `${cap(AGE[k.age])}. ${cap(JACKET[k.jacket])}, ${HAT[k.hat]}, ${PACK[k.pack]}, ${TOY[k.toy]}.`;
  // Совпадает ли видимое на камере с описанием. Из-за сугроба видно только куртку, шапку и рост.
  const matches = (f, k) => f.jacket === k.jacket && f.hat === k.hat && (f.age < 8) === (k.age < 8) && (f.hide || (f.pack === k.pack && f.toy === k.toy));

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const digits = n => Array.from({ length: n }, () => Math.floor(rng() * 10)).join('');
    const phone = () => `8-9${digits(2)}-${digits(3)}-${digits(2)}-${digits(2)}`;
    const attrs = () => ({ jacket: pick(Object.keys(JACKET)), hat: pick(Object.keys(HAT)), pack: pick(Object.keys(PACK)), toy: pick(Object.keys(TOY)), age: pick([5, 6, 7, 9, 10, 11]) });
    const disconnected = Array.from({ length: 6 }, phone);
    // Порядок: первый звонок честный и без двойника, второй с явным двойником, звонки-ловушки не раньше четвёртого.
    const callerFake = shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 2), kinds = shuffle(['nobody', 'number']);
    const plain = pick([2, 3, 4, 5, 6, 7, 8, 9].filter(i => !callerFake.includes(i)));
    const tells = [pick(OBVIOUS)]; tells.push(...shuffle([...OBVIOUS, ...SUBTLE].filter(t => t !== tells[0])));
    const names = shuffle(KIDS);
    const calls = TIMES.map((time, i) => {
      const [kid, gen] = names[i], c = { kid, who: pick(RELATIVE) + ' ' + gen, time, k: attrs(), fake: null, tell: null, odd: null };
      if (callerFake.includes(i)) c.fake = kinds[callerFake.indexOf(i)];
      else { if (i > 0 && i !== plain) c.tell = tells.shift(); if (rng() < .35) c.odd = pick(['hide', 'back']); }
      c.number = c.fake === 'number' ? pick(disconnected) : phone();
      c.seen = pick(CAMS).id; c.text = describe(c.k);
      return c;
    });
    const g = { calls, disconnected, i: -1, phase: 'idle', dark: [], feed: {}, frozen: null, stamp: null, log: [], lost: 0, found: 0, missed: 0, ending: null };

    // Расставляет людей по живым камерам на время звонка. На одной камере не больше одного ребёнка.
    function place(c) {
      g.feed = {}; g.frozen = null; g.stamp = null;
      const live = shuffle(CAMS.map(x => x.id).filter(id => !g.dark.includes(id)));
      CAMS.forEach(x => { g.feed[x.id] = { kid: null, adult: null }; });
      const pose = pick([0, 1, 2]), x = () => 230 + Math.floor(rng() * 340), from = () => pick([-1, 1]);
      const kid = (k, o) => ({ ...k, pose, x: x(), from: from(), tracks: true, breath: true, fake: false, real: false, tell: null, hide: false, back: false, ...o });
      let n = 0;
      if (c.fake !== 'nobody') {
        const f = kid(c.k, c.fake ? { fake: true } : { real: true, hide: c.odd === 'hide', back: c.odd === 'back' });
        g.feed[live[n++]].kid = f; c.realCam = c.fake ? null : live[0];
      }
      if (c.tell) {
        const f = kid(c.k, { fake: true, tell: c.tell, pose: (pose + 1 + Math.floor(rng() * 2)) % 3, tracks: c.tell !== 'tracks', breath: c.tell !== 'breath' });
        c.fakeCams = [live[n++]]; g.feed[c.fakeCams[0]].kid = f;
        if (c.tell === 'twice') { c.fakeCams.push(live[n++]); g.feed[c.fakeCams[1]].kid = { ...f }; }
        if (c.tell === 'frozen') { g.frozen = c.fakeCams[0]; g.stamp = clock(c.time - 40 - Math.floor(rng() * 90)) + ':' + String(10 + Math.floor(rng() * 50)); }
      }
      // Остальные камеры: дети не по описанию (другая куртка или шапка) и взрослые прохожие.
      live.slice(n).forEach((id, j) => {
        if (rng() < (c.fake === 'nobody' && j < 2 ? 1 : .55)) {
          const k = attrs();
          if (k.jacket === c.k.jacket && k.hat === c.k.hat) { if (rng() < .5) k.jacket = pick(Object.keys(JACKET).filter(v => v !== c.k.jacket)); else k.hat = pick(Object.keys(HAT).filter(v => v !== c.k.hat)); }
          const odd = rng() < .25 ? pick(['hide', 'back']) : null;
          g.feed[id].kid = kid(k, { pose: pick([0, 1, 2]), hide: odd === 'hide', back: odd === 'back' });
        }
        if (rng() < .4) g.feed[id].adult = { x: pick([120, 680]), from: from() };
      });
    }

    g.call = () => calls[g.i];
    g.clock = () => clock(g.i < 0 ? 1380 : calls[g.i].time);
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === calls.length - 1) { finish(); return null; }
      g.i++; g.phase = 'call'; place(g.call()); return g.call();
    };
    // cam - камера, куда едет патруль; null - положить трубку (или звонивший не дождался).
    g.decide = (cam, timeout) => {
      if (g.phase !== 'call' || g.dark.includes(cam)) return null;
      const c = g.call(), f = cam ? g.feed[cam].kid : null, name = cam ? CAM[cam].name : '';
      let res, text;
      if (cam && (c.fake || (f && f.fake))) {
        res = 'lost'; g.lost++; g.dark.push(cam);
        text = fresh('lost', ['Патруль по рации: «Вижу ребёнка. Стоит и смотрит на нас. Подходим...» Дальше только шум.',
          'Патруль по рации: «Нашли. Он улыбается. Он...» Связь обрывается.', 'Патруль по рации: «Ребёнок взял напарника за руку. Сейчас...» Тишина.'])
          + ` Камера «${name}» гаснет. Насовсем.`;
      } else if (cam && f && f.real) { res = 'found'; g.found++; text = `Патруль на камере «${name}»: ` + fresh('found', ['«NN у нас. Греется в машине». В трубке плачут от облегчения.', '«Забираем. NN, скажи дяде привет». Из рации долетает тонкое «привет».', '«NN с нами, руки ледяные, но жить будем». В трубке кто-то садится мимо стула.', '«Нашли! NN просит чаю и мультики». Ты передаёшь это слово в слово.', '«Ребёнок у нас. NN спрашивает, сильно ли будут ругать». В трубке говорят, что не будут.', '«Везём домой». NN уже спит на заднем сиденье, это видно даже на камере.', '«Есть, забрали. NN не отпускает мой рукав». В трубке долго молчат, потом говорят спасибо.', '«Порядок. NN в машине, печка на полную». Трубку роняют, слышно, как бегут одеваться.']).replace('NN', c.kid); }
      else if (cam) { res = 'wrong'; text = f ? fresh('wrong', ['Патруль забирает ребёнка, но это не тот: этот просто ждал отца.', 'Патруль остановился возле чужого двора. Ребёнок тут гуляет с дедом, дед ругается.', 'Не тот ребёнок. Патруль извиняется, время ушло.']) + ` ${c.kid} до утра так и не нашли.` : `На камере «${name}» патруль никого не нашёл. ${c.kid} до утра так и не нашли.`; }
      else if (c.fake) { res = 'ok'; text = c.fake === 'number' ? 'Ты кладёшь трубку. Этот номер отключён с вечера. Кто бы ни звонил, звонили не оттуда.' : 'Ты кладёшь трубку. Через секунду телефон звонит снова. В трубке тихо смеются, потом гудки. На камерах такого ребёнка не было.'; }
      else { res = 'hang'; text = (timeout ? 'Звонивший не дождался и положил трубку.' : 'Короткие гудки.') + ` Под утро в сводке появится строчка: «Розыск: ${c.kid}, ${AGE[c.k.age]}».`; }
      if (!c.fake && res !== 'found') g.missed++;
      g.log.push({ time: clock(c.time), who: c.who, kid: c.kid, fake: c.fake, tell: c.tell, odd: c.odd, realCam: c.realCam, fakeCams: c.fakeCams || [], cam, res, timeout: !!timeout });
      g.phase = 'idle';
      if (g.lost >= 3) finish();
      return { text, res };
    };
    function finish() {
      g.phase = 'end';
      g.ending = g.lost >= 3 ? 'blind' : g.lost ? 'operator' : g.missed >= 3 ? 'empty' : 'dawn';
    }
    return g;
  }
  const ENDINGS = {
    dawn: ['Все дома', '06:00. Светает. Патрули развозят детей по домам. На всех шести камерах снег и пустые улицы. Просто пустые.'],
    empty: ['Пустые дворы', '06:00. Город просыпается. Ты пересматриваешь записи и видишь их всех: они стояли и ждали. Никто за ними не приехал.'],
    operator: ['Новый оператор', '06:00. Сменщик опаздывает. На погасшей камере вдруг появляется картинка: пультовая. За пультом сидишь ты и смотришь в камеру. А ты здесь, и ты не смотришь.'],
    blind: ['Слепой город', 'Камеры гаснут одна за другой. Последняя показывает дверь пультовой. С той стороны в неё тихо стучит детская рука.']
  };
  const api = { CAMS, CAM, JACKET, HAT, PACK, TOY, AGE, TELLS, ODD, ENDINGS, matches, describe, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
