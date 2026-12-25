// Правила игры без интерфейса: ночь на посту, путники, документы, последствия.
(function (root) {
  const TODAY = { d: 17, m: 1, y: 1999 }, OK = 'АВЕКМНОРСТУХ', BAD = 'ЖЩЫЯЮБ';
  const DEST = ['Северный', 'Лесной', 'Озёрный', 'Кедровый'];
  const LOOKS = { ushanka: 'm', cap: 'm', bald: 'm', hat: 'm', hood: 'm', knit: 'm', red: 'f', granny: 'f', blonde: 'f', kerchief: 'f', pompom: 'f' };
  const NAMES = {
    m: [['Сорокин', 'Иван', 'Петрович'], ['Гаврилов', 'Олег', 'Семёнович'], ['Лапин', 'Николай', 'Андреевич'], ['Шубин', 'Виктор', 'Ильич'], ['Карпов', 'Сергей', 'Юрьевич'], ['Белов', 'Анатолий', 'Фёдорович'], ['Зуев', 'Михаил', 'Олегович'], ['Рябов', 'Геннадий', 'Павлович'], ['Тихонов', 'Пётр', 'Васильевич']],
    f: [['Сорокина', 'Анна', 'Ивановна'], ['Громова', 'Людмила', 'Петровна'], ['Котова', 'Ольга', 'Сергеевна'], ['Ершова', 'Татьяна', 'Николаевна'], ['Панова', 'Вера', 'Алексеевна'], ['Носова', 'Галина', 'Ивановна'], ['Фомина', 'Ирина', 'Викторовна'], ['Лукина', 'Нина', 'Григорьевна']]
  };
  const RULES = [
    'Сегодня 17.01.1999. Срок паспорта не должен истечь.',
    'Просрочен на 1-3 дня: пропускать. Новые бланки в район не довезли.',
    'Номер машины: буква, три цифры, две буквы. Бывают только буквы А В Е К М Н О Р С Т У Х.',
    'В район «Северный» только с пропуском на то же имя, что в паспорте.',
    'Фото должно совпадать с лицом. Родинка или шрам на фото на той же стороне.',
    'Не бывает 30 и 31 февраля. Никто из живых не родился раньше 1900 года.',
    'Срок, который читается одинаково с конца (как 20.02.2002), не выдают. Такие бланки делают они.',
    'Смотри на монитор: за рулём кто-то должен сидеть. Ребёнок или пассажир в машине - это нормально.',
    'Если с лицом что-то совсем не так, не думай. Разворачивай.',
    'Ночью приходят телеграммы. Они меняют правила сразу, со следующей машины.'
  ];
  const TELLS = {
    melt: 'лицо плавилось в свете фар', noeyes: 'на фото в паспорте нет глаз', mirror: 'примета на фото с другой стороны',
    date: 'дата рождения, которой не бывает', swap: 'на фото пассажир, а не водитель', palin: 'срок читается одинаково с конца',
    nodriver: 'на мониторе за рулём никого', plate: 'в номере буква, которой нет', permit: 'пропуск выписан на другое имя',
    gone: 'ехал в посёлок, где по телеграмме никого не осталось', stolen: 'номер угнанной машины из телеграммы'
  };
  const OBVIOUS = ['melt', 'noeyes'], SUBTLE = ['mirror', 'date', 'swap', 'palin', 'nodriver', 'plate', 'permit'];
  const PALIN = [{ d: 10, m: 2, y: 2001 }, { d: 20, m: 2, y: 2002 }, { d: 1, m: 2, y: 2010 }, { d: 11, m: 2, y: 2011 }, { d: 21, m: 2, y: 2012 }, { d: 2, m: 2, y: 2020 }, { d: 12, m: 2, y: 2021 }];
  const TIMES = [1380, 1420, 1465, 1510, 1555, 1600, 1645, 1690, 1730, 1770];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const fmt = e => String(e.d).padStart(2, '0') + '.' + String(e.m).padStart(2, '0') + '.' + e.y;
  const fullName = v => v.name.join(' ');
  const pal = e => { const s = fmt(e).replace(/\./g, ''); return s === [...s].reverse().join(''); };
  const realDate = b => b.y >= 1900 && b.d <= [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][b.m - 1];
  const late = e => Math.round((Date.UTC(TODAY.y, TODAY.m - 1, TODAY.d) - Date.UTC(e.y, e.m - 1, e.d)) / 864e5);

  // Всё, что видно на столе и на мониторе. По этому списку честно ловится любой чужой.
  // wires - телеграммы, пришедшие к этой минуте.
  function problems(v, wires = []) {
    const p = [];
    wires.filter(w => w.i <= v.i).forEach(w => { if (w.dest && w.dest === v.dest) p.push('gone'); if (w.plate && w.plate === v.plate) p.push('stolen'); });
    if (v.melt) p.push('melt'); if (v.photo.noeyes) p.push('noeyes'); if (v.photo.mirror) p.push('mirror');
    if (!realDate(v.birth)) p.push('date'); if (v.photo.look !== v.look) p.push('swap'); if (pal(v.expiry)) p.push('palin');
    if (!v.driver) p.push('nodriver'); if (!new RegExp('^[' + OK + '] \\d{3} [' + OK + ']{2}$').test(v.plate)) p.push('plate');
    if (v.dest === 'Северный' && v.permit !== fullName(v)) p.push('permit');
    if (late(v.expiry) > 3) p.push('expired');
    return p;
  }

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)], int = (a, b) => a + Math.floor(rng() * (b - a + 1));
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const order = [0, 1, ...shuffle([0, 0, 0, 0, 1, 1, 1, 1])];
    const obvious = shuffle(OBVIOUS);
    // Хотя бы одна из двух телеграмм за ночь пригодится, но какая, заранее не угадать.
    const wired = pick(['gone', 'stolen']), other = wired === 'gone' ? 'stolen' : 'gone', subtle = [...shuffle(SUBTLE), ...(rng() < .5 ? [other] : []), wired];
    const lost = pick(DEST.filter(d => d !== 'Северный')), plateNo = () => pick(OK) + ' ' + int(100, 999) + ' ' + pick(OK) + pick(OK), stolen = plateNo();
    // Чужие по порядку: на четвёртого и пятого приходятся телеграммы, иначе они пришли бы слишком рано.
    const fakes = order.map((f, i) => f ? i : -1).filter(i => i > 0), last = [fakes[4], fakes[3]], planned = {};
    if (rng() < .5) last.reverse();
    last.forEach(i => { if (['gone', 'stolen'].includes(subtle[subtle.length - 1])) planned[i] = subtle.pop(); });
    const when = k => { const at = +Object.keys(planned).find(i => planned[i] === k); return at ? Math.max(2, at - int(0, 2)) : int(3, 6); };
    const wires = [{ i: when('gone'), dest: lost, text: 'Посёлок ' + lost + ' пуст: людей вывезли днём, по льду. Домой туда ехать некому. Кто скажет, что едет в ' + lost + ', разворачивай.' },
      { i: when('stolen'), plate: stolen, text: 'Угнана машина ' + stolen + '. Хозяина нашли в лесу, без куртки. Кто бы ни сидел за рулём, разворачивай.' }];
    if (wires[0].i === wires[1].i) { const w = wires[planned[wires[0].i] === 'gone' ? 0 : 1]; w.i = Math.max(2, w.i - 1); }
    const odds = shuffle(['late', 'child', 'old']).slice(0, 2);
    const humans = shuffle(order.map((f, i) => i).filter(i => i > 0 && !order[i])).slice(0, 2);
    const looks = shuffle(Object.keys(LOOKS)), AGE = { granny: [1928, 1944], ushanka: [1930, 1950], hood: [1965, 1979], pompom: [1965, 1979], blonde: [1955, 1979] }, names = { m: shuffle(NAMES.m), f: shuffle(NAMES.f) };
    const oldAt = humans[odds.indexOf('old')];
    if (oldAt !== undefined) { const j = looks.indexOf(pick(['granny', 'ushanka'])); [looks[oldAt], looks[j]] = [looks[j], looks[oldAt]]; }
    let nf = 0;
    const visits = order.map((fake, i) => {
      const look = looks[i], sex = LOOKS[look], odd = fake ? null : odds[humans.indexOf(i)] || null;
      const tell = !fake ? null : planned[i] ? (nf++, planned[i]) : nf++ === 0 || (nf === 3 && rng() < .5) ? obvious.pop() : subtle.pop();
      const v = { i, fake: !!fake, tell, odd, look, sex, name: names[sex].pop(), time: TIMES[i], dest: pick(DEST.filter(d => d !== lost || i < wires[0].i)), driver: true, melt: false, child: odd === 'child',
        photo: { look, mirror: false, noeyes: false }, birth: { d: int(1, 28), m: int(1, 12), y: odd === 'old' ? int(1921, 1926) : int(...(AGE[look] || [1940, 1975])) },
        num: int(10, 99) + ' ' + int(10, 99) + ' № ' + int(100000, 999999), passenger: rng() < .4 ? pick(looks.filter(l => l !== look)) : null,
        plate: plateNo() };
      while (v.plate === stolen) v.plate = plateNo();
      if (tell === 'gone') v.dest = lost;
      if (tell === 'stolen') v.plate = stolen;
      do v.expiry = { d: int(1, 28), m: int(1, 12), y: int(1999, 2007) }; while (late(v.expiry) >= 0 || pal(v.expiry));
      if (odd === 'late') v.expiry = { d: TODAY.d - int(1, 3), m: 1, y: 1999 };
      if (tell === 'melt') v.melt = true;
      if (tell === 'noeyes') v.photo.noeyes = true;
      if (tell === 'mirror') v.photo.mirror = true;
      if (tell === 'date') v.birth = rng() < .5 ? { d: pick([30, 31]), m: 2, y: v.birth.y } : { ...v.birth, y: int(1884, 1897) };
      if (tell === 'swap') { v.passenger = v.passenger || pick(looks.filter(l => l !== look)); v.photo.look = v.passenger; }
      if (tell === 'palin') v.expiry = pick(PALIN);
      if (tell === 'nodriver') v.driver = false;
      if (tell === 'plate') v.plate = v.plate.slice(0, -1) + pick(BAD);
      if (tell === 'permit') v.dest = 'Северный';
      v.permit = v.dest === 'Северный' ? (tell === 'permit' ? pick(names[sex]).join(' ') : fullName(v)) : null;
      v.line = greet(v);
      return v;
    });
    function greet(v) {
      if (v.tell === 'melt') return 'Свет. Уберите свет. Мне в ' + v.dest + '. Мне. В ' + v.dest + '.';
      if (v.odd === 'late') return 'Знаю, паспорт на днях кончился. Менять ехать в райцентр, а дорогу замело. Мне в ' + v.dest + ', домой.';
      if (v.odd === 'child') return 'Тише, пожалуйста, дочка сзади спит. Едем в ' + v.dest + ', к бабушке. Всю ночь за рулём.';
      if (v.odd === 'old') return 'Мне уж за семьдесят, а я всё езжу. В ' + v.dest + ', к внукам.';
      return fresh('line', ['Добрый вечер. Мне в ##, домой.', 'Здравствуйте. В ##, к матери. Замело всё.', 'Вечер добрый. Еду в ## на смену.', 'Пропустите в ##? {Замёрз}, печка не греет.', 'В ##. Там уже баню топят, ждут.', 'До ## тридцать километров, верно? Доползу.', '##. Документы сейчас, перчатки сниму.', 'Командир, в ## дорогу чистили? Ну хоть на ночь глядя.', 'Мне бы в ## до темноты было. А теперь уж как получится.', 'В ##, лекарство везу. Вот паспорт.']).replace(/##/, v.dest).replace('{Замёрз}', v.sex === 'f' ? 'Замёрзла' : 'Замёрз');
    }

    const g = { visits, wires, i: -1, phase: 'idle', dark: 0, refused: [], passed: [], log: [], ending: null };
    g.visit = () => visits[g.i];
    g.clock = () => clock(g.i < 0 ? 1350 : visits[g.i].time);
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === visits.length - 1) { finish(); return null; }
      g.i++; g.phase = 'car';
      return g.visit();
    };
    g.news = () => wires.filter(w => w.i === g.i);
    g.known = () => wires.filter(w => w.i <= g.i).sort((a, b) => a.i - b.i);
    g.decide = pass => {
      if (g.phase !== 'car') return null;
      const v = g.visit();
      g.log.push({ v, pass, time: clock(v.time) });
      g.phase = 'idle';
      let text;
      if (pass && v.fake) { g.dark++; text = fresh('in', ['Шлагбаум поднимается. Машина уходит без огней. Позади, на дороге, гаснет фонарь.', 'Машина проезжает, и мотора не слышно. Фонарь за будкой гаснет.', 'Из проехавшей машины тебе машут. Рука одна, а окна опущены все. Гаснет фонарь.']); if (g.dark >= 3) finish(); }
      else if (pass) { g.passed.push(v); text = 'Шлагбаум поднимается. ' + fresh('ok', ['Красные огни уходят в сторону посёлка ' + '##.', 'Машина буксует, выбирается и уходит на ##.', 'Водитель мигает аварийкой: спасибо. До посёлка ## час езды.', 'Из окна тебе протягивают мандарин. Огни тают на дороге в ##.', 'Ещё минуту слышно мотор, потом только ветер. Кто-то доедет в ##.']).replace('##', v.dest); }
      else if (v.fake) text = fresh('gone', ['Машина разворачивается на месте, не пробуксовывая. Колеи за ней нет.', 'Водитель кивает, будто проверяли тебя. Габариты гаснут за первым поворотом.', 'Стекло поднимается. На нём с той стороны остаётся ладонь, а машина уже далеко.', 'Машина долго стоит у окна. Потом сдаёт назад, не включая фар.', 'Лицо за стеклом улыбается и не уходит. Потом машины просто нет.']);
      else { g.refused.push(v); text = fresh('left', ['Человек долго складывает документы обратно, пальцы не слушаются. Потом уезжает.', 'Машина встаёт у обочины с включённой аварийкой. Через час аварийка гаснет.', 'Водитель просит позвонить в посёлок. Линии нет с вечера. Машина уходит назад.', 'Машина разворачивается и уходит назад, в лес. Там до утра ни одной заправки.', 'Человек что-то кричит за стеклом. Потом разворачивается в метель.']); }
      return { text, fake: v.fake, scare: pass && v.fake && OBVIOUS.includes(v.tell) };
    };
    function finish() { g.phase = 'end'; g.ending = g.dark >= 3 ? 'guard' : g.dark ? 'dark' : g.refused.length >= 3 ? 'closed' : 'morning'; }
    return g;
  }
  const ENDINGS = {
    morning: ['Утренняя смена', '06:00. Подъезжает сменщик. Все три фонаря горят. Ты расписываешься в журнале и едешь спать.'],
    dark: ['Тёмная дорога', '06:00. Сменщик долго смотрит на погасшие фонари. Спрашивает, кого ты пропустил. Ты не можешь вспомнить ни одного лица.'],
    closed: ['Дорога закрыта', '06:00. Ты не пропустил почти никого. Вдоль обочины стоят машины, засыпанные снегом. В них никто не шевелится.'],
    guard: ['Новый пограничник', 'Гаснет последний фонарь. В окно будки стучат. Там стоишь ты, в форме, и протягиваешь паспорт. Фото на нём твоё. Почти.']
  };
  const api = { TODAY, RULES, TELLS, ENDINGS, OK, createGame, problems, fmt, late, pal, fullName };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
