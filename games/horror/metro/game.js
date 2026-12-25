// Правила «Последнего поезда» без интерфейса: линия, станции, толпа на перроне.
(function (root) {
  const LINE = ['Вокзальная', 'Заводская', 'Парковая', 'Театральная', 'Площадь Мира', 'Университет', 'Речная', 'Северная'];
  const NOWHERE = ['Нижняя', 'Тихая', 'Глубокая', 'Безымянная', 'Подземная'];
  const TOPS = { part: 'женщина с распущенными волосами', fringe: 'девушка с чёлкой', ushanka: 'дед в ушанке', cap: 'бородач в кепке', helmet: 'рабочий в каске',
    pompom: 'парень в шапке с помпоном', hat: 'мужчина в шляпе', kerchief: 'бабушка в платке', bun: 'старушка в очках', hood: 'подросток в капюшоне',
    bald: 'лысый в очках', tails: 'девочка с косичками', beret: 'женщина в берете' };
  const COATS = { red: 'красное', green: 'зелёное', blue: 'синее', grey: 'серое', brown: 'коричневое', mustard: 'горчичное' };
  const TELLS = { tall: 'слишком высокий', smile: 'улыбка шире лица', twin: 'стоял на прошлой станции', noreflect: 'не отражается в мраморном полу',
    wall: 'стоит лицом к стене', frozen: 'застыл на полушаге, не дышит и не моргает', station: 'станции нет на схеме линии' };
  const KINDS = { drunk: 'спит пьяный у стены', busker: 'играет на гармошке' };
  const RADIO = [
    'Машинист, последний рейс. Забирай всех, кто на перронах. Если кто-то не тот, нажми на него: дежурный придержит. Одного за стоянку.',
    '',
    'Станций на линии восемь, схема у тебя над головой. Приедешь куда-то ещё - двери не открывай.',
    '', '', '', '',
    'Скоро конечная. Пьяных и музыкантов тоже забирай, они свои.',
    'Последняя. Потом депо.'
  ];
  // О примете диспетчер говорит не позже той станции, где с ней стоят.
  const LEARN = { tall: [1, 'Смотри на рост. Некоторые даже не стараются быть похожими.'], smile: [1, 'Смотри на лица. Люди так широко не улыбаются.'],
    noreflect: [3, 'Пол на станциях мраморный, в нём все отражаются. Все, кто живой.'], frozen: [4, 'Живые переминаются, дышат, моргают. Кто застыл посреди шага, тот не дышит.'],
    twin: [5, 'Запоминай лица. Живой человек не может ждать на двух станциях сразу.'], wall: [6, 'Кто стоит лицом к стене, тот поезда не ждёт.'] };
  const START = 40;
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const used = new Set();
    const look = () => { for (;;) { const l = { top: pick(Object.keys(TOPS)), coat: pick(Object.keys(COATS)) }, k = l.top + l.coat; if (!used.has(k)) { used.add(k); return l; } } };
    const obvious = shuffle(['tall', 'smile']);
    const tells = shuffle(['twin', 'noreflect', 'wall', 'frozen', obvious[1]]).slice(0, 4);
    const fakeAt = [1, ...shuffle([2, 3, 4, 5, 6, 7]).slice(0, 4)];
    const odd = shuffle([0, 2, 3, 4, 5, 6, 7]);
    let id = 0;
    const real = LINE.map((name, r) => {
      const n = 3 + Math.floor(rng() * 3), people = [];
      for (let k = 0; k < n; k++) people.push({ id: id++, look: look(), fake: false, tell: null, kind: null });
      if (r === odd[0]) people[0].kind = 'drunk';
      if (r === odd[1] && rng() < .8) people[people.length - 1].kind = 'busker';
      if (fakeAt.includes(r)) {
        const f = { id: id++, look: look(), fake: true, tell: r === 1 ? obvious[0] : tells.pop(), kind: null };
        people.splice(Math.floor(rng() * (people.length + 1)), 0, f);
      }
      return { name, fake: false, people };
    });
    // Двойник: точная копия живого с прошлой станции.
    real.forEach((s, r) => { const f = s.people.find(p => p.tell === 'twin'); if (f) { used.delete(f.look.top + f.look.coat); f.look = { ...pick(real[r - 1].people.filter(p => !p.fake && !p.kind)).look }; } });
    const ghost = { name: pick(NOWHERE), fake: true, people: [] };
    for (let k = 0, n = 3 + Math.floor(rng() * 2); k < n; k++) ghost.people.push({ id: id++, look: look(), fake: true, tell: 'station', kind: null });
    const stations = real.slice();
    stations.splice(3 + Math.floor(rng() * 4), 0, ghost);
    stations.forEach((s, i) => { s.time = clock(START + i * 7); });

    const radio = RADIO.map(r => r ? [r] : []);
    Object.keys(LEARN).forEach(k => { const [slot, text] = LEARN[k], at = stations.findIndex(s => s.people.some(p => p.tell === k)); radio[at < 0 || at > slot ? slot : Math.max(k === 'twin' ? 1 : 0, at)].push(text); });
    const g = { stations, i: -1, phase: 'tunnel', mark: null, aboard: 0, saved: 0, left: 0, held: 0, log: [], ending: null };
    g.station = () => stations[g.i];
    g.next = () => {
      if (g.phase !== 'tunnel') return null;
      if (g.i === stations.length - 1) { finish(); return null; }
      g.i++; g.phase = 'stop'; g.mark = null;
      return g.station();
    };
    g.nextReal = () => { for (let k = g.i + 1; k < stations.length; k++) if (!stations[k].fake) return stations[k].name; return 'Депо'; };
    g.radio = () => radio[g.i].join(' ');
    g.toggle = pid => { if (g.phase !== 'stop') return null; g.mark = g.mark === pid ? null : pid; return g.mark; };
    g.decide = open => {
      if (g.phase !== 'stop') return null;
      const s = g.station(), entry = { name: s.name, time: s.time, ghost: s.fake, open, people: [] };
      g.log.push(entry); g.phase = 'tunnel';
      if (s.fake) {
        entry.people = s.people.map(p => ({ ...p, fate: open ? 'вошёл' : 'остался' }));
        if (open) { g.phase = 'end'; g.ending = 'nowhere'; return { text: 'Двери открываются. Схема над головой гаснет. Поезд дальше не поедет.' }; }
        return { text: 'Ты не тормозишь. «' + s.name + '» проносится мимо, и все головы на перроне медленно поворачиваются за поездом.' };
      }
      let boarded = 0, fakes = 0, held = null;
      s.people.forEach(p => {
        let fate;
        if (!open) { fate = 'остался на перроне'; if (!p.fake) g.left++; }
        else if (p.id === g.mark) { fate = 'задержан дежурным'; held = p; if (p.fake) g.held++; else g.left++; }
        else { fate = 'сел в поезд'; if (p.fake) { g.aboard++; fakes++; } else { g.saved++; boarded++; } }
        entry.people.push({ ...p, fate });
      });
      let text;
      if (!open) text = 'Ты проезжаешь «' + s.name + '» без остановки. ' + fresh('pass', ['Люди на перроне провожают поезд глазами.', 'Кто-то бежит вдоль вагонов до самого тоннеля.', 'Одна рука ещё поднята, когда свет станции гаснет позади.', 'По рации никто не спрашивает почему.']);
      else {
        text = 'Двери закрываются. Вошли: ' + (boarded + fakes) + '.';
        if (held) text += held.fake ? fresh('held', [' Дежурный придержал одного. За спиной у него тот вдруг становится выше и перестаёт притворяться.', ' Дежурный держит чужого за рукав. Рукав пустой.', ' Дежурный ведёт придержанного к эскалатору. По ступеням поднимается один дежурный.', ' Чужой не спорит. Он смотрит на твою кабину, пока поезд не уходит.', ' Дежурный говорит по рации: «Холодный, как рельс». Потом просит больше не спрашивать.']) : fresh('human', [' Дежурный придержал живого. Тот растерянно стучит в стекло.', ' За стеклом ругаются и показывают билет. Это был человек.', ' Дежурный разводит руками: документы в порядке, а поезд ушёл.']);
        if (fakes) text += fresh('in', [' На камере последнего вагона кто-то сел в самом конце. Ты не видел, как он вошёл.', ' В последнем вагоне мигнул свет. Одним пассажиром больше, чем вошло.', ' На камере видно, как в хвосте пересаживаются поближе к кабине.']);
      }
      if (g.aboard >= 3) { g.phase = 'end'; g.ending = 'car'; }
      return { text, fakes, held };
    };
    function finish() { g.phase = 'end'; g.ending = g.aboard ? 'rider' : g.left >= 3 ? 'empty' : 'depot'; }
    return g;
  }
  const ENDINGS = {
    depot: ['Депо', 'Пять утра. Поезд заходит в депо. Пассажиры давно разошлись, камера последнего вагона показывает пустые сиденья. Ты выключаешь свет в кабине и впервые за ночь выдыхаешь.'],
    empty: ['Пустой перрон', 'Ты доехал. Утром первый поезд идёт по линии, и на каждой станции на перроне стоят люди. Они так и ждут твой. Уже не моргают.'],
    rider: ['Попутчик', 'Депо, рассвет. Ты сдаёшь смену и идёшь к выходу. В последнем вагоне кто-то всё ещё сидит. Он машет тебе рукой. Завтра поедете вместе.'],
    car: ['Последний вагон', 'На камере последнего вагона их уже трое. Они встают одновременно. Свет мигает вагон за вагоном, всё ближе к кабине. Потом стучат в дверь.'],
    nowhere: ['Конечная, которой нет', 'Двери открыты. Схема гаснет, станция за окном не кончается. На стене новое имя, и оно твоё. Люди на перроне входят и садятся. Обратно поезд не пойдёт.']
  };
  const api = { LINE, TOPS, COATS, TELLS, KINDS, ENDINGS, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
