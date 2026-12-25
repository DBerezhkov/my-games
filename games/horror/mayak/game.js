// Правила игры без интерфейса: шторм, лодки, журнал, последствия.
(function (root) {
  // Позывной: точка - короткая вспышка, тире - длинная.
  const BOATS = {
    chayka: { name: 'ЧАЙКА', port: 'Сосновый Мыс', crew: 2, sign: '.-.' },
    buran: { name: 'БУРАН', port: 'Северная Губа', crew: 3, sign: '-..' },
    lebed: { name: 'ЛЕБЕДЬ', port: 'Сосновый Мыс', crew: 2, sign: '.--' },
    sokol: { name: 'СОКОЛ', port: 'Каменка', crew: 4, sign: '-.-' },
    zarya: { name: 'ЗАРЯ', port: 'Каменка', crew: 3, sign: '..-.' },
    volna: { name: 'ВОЛНА', port: 'Северная Губа', crew: 2, sign: '--.' },
    krechet: { name: 'КРЕЧЕТ', port: 'Рыбачий', crew: 3, sign: '.-..' },
    yakor: { name: 'ЯКОРЬ', port: 'Рыбачий', crew: 4, sign: '-.--' },
    groza: { name: 'ГРОЗА', port: 'Каменка', crew: 1, sign: '...-' },
    priboy: { name: 'ПРИБОЙ', port: 'Сосновый Мыс', crew: 2, sign: '-...' },
    nadezhda: { name: 'НАДЕЖДА', port: 'Рыбачий', crew: 4, sign: '..--', sunk: 'Затонула в октябре прошлого года. Экипаж не нашли.' },
    delfin: { name: 'ДЕЛЬФИН', port: 'Северная Губа', crew: 3, sign: '--..', sunk: 'Пропал в сентябре вместе с экипажем.' }
  };
  const TELLS = {
    eyes: 'в рубке одни глаза', water: 'рядом с лодкой кто-то стоит на воде', tall: 'у матроса шея до верхушки мачты',
    sign: 'позывной не совпал с журналом', sunk: 'по журналу эта лодка затонула', crew: 'людей на палубе не столько, сколько в журнале',
    lights: 'бортовые огни перепутаны местами', wake: 'нет пены за кормой и у носа', name: 'имя на рубке написано зеркально'
  };
  const ODD = { lamp: 'фонарь разбит, мигал медленно', extra: 'взяли на борт спасённого' };
  const OBVIOUS = ['eyes', 'water', 'tall'], SUBTLE = ['sign', 'sunk', 'crew', 'lights', 'wake', 'name'];
  const TIMES = [1335, 1380, 1425, 1475, 1520, 1570, 1615, 1665, 1710, 1755];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const HINTS = {
    0: [['Капитан порта', 'Смотритель, шторм до утра. Все наши идут к тебе. Но на воде сегодня не только наши.'],
        ['Капитан порта', 'Гавань открывай только своим. Сверяй с журналом: имя, позывной, огни, сколько людей на палубе.']],
    1: [['Северная Губа', 'Возле второго буя кто-то стоит. Прямо на воде. Нам не показалось.']],
    3: [['Рыбачий', 'У нас сорвало крышу со склада. Держитесь там.']],
    6: [['Каменка', 'Смотритель, а кто у тебя на причале поёт? Нам отсюда слышно.']],
    8: [['Капитан порта', 'Смотритель, ответь.'], ['Капитан порта', 'Смотритель.']],
    9: [['Капитан порта', 'Это капитан порта. Открывай всем. Всем открывай.'], ['Каменка', 'Капитан, это ты пишешь? Ты же час как на берегу.']]
  };
  // О каждой примете радио говорит раньше, чем с ней придут: [какой лодкой по счёту, кто, что].
  const LEARN = {
    lights: [2, 'Капитан порта', 'Помни про огни. Лодка идёт к тебе носом: красный ты видишь справа, зелёный слева. Наоборот не бывает.'],
    wake: [3, 'Каменка', 'Настоящая лодка тащит за собой пену. Те, другие, идут по воде как по стеклу.'],
    sign: [4, 'Рыбачий', 'Досмотри позывной до конца. Они путают один знак.'],
    crew: [5, 'Капитан порта', 'Считай людей на палубе. Кто сколько вышел, записано в журнале.'],
    name: [6, 'Северная Губа', 'У одной видели имя на рубке задом наперёд, будто в зеркале.'],
    sunk: [7, 'Рыбачий', 'Кто утонул, тот не возвращается. Что бы он ни мигал.']
  };
  const NOTE = {
    lamp: n => '«' + n + '» на связи. Сигнальный фонарь разбило волной, мигаю медленно. Позывной прежний.',
    extra: n => '«' + n + '» на связи. Сняли человека с перевёрнутой лодки, на палубе нас на одного больше.'
  };

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const live = shuffle(Object.keys(BOATS).filter(k => !BOATS[k].sunk));
    const kinds = [false, true].concat(shuffle([false, false, false, false, true, true, true, true]));
    const obvious = shuffle(OBVIOUS), subtle = shuffle(SUBTLE);
    let h = 0, f = 0;
    const visits = kinds.map((fake, i) => {
      const v = { fake, time: TIMES[i], odd: null, tell: null };
      if (!fake) v.id = live[h++];
      else { v.tell = f === 0 || (f === 1 && rng() < .5) ? obvious.pop() : subtle.pop(); v.id = v.tell === 'sunk' ? pick(['nadezhda', 'delfin']) : live[5 + f]; f++; }
      return v;
    });
    // Безобидные странности у двух живых: о них заранее сообщают по радио.
    shuffle(visits.filter((v, i) => !v.fake && i >= 3)).slice(0, 2).forEach((v, k) => { v.odd = k ? 'extra' : 'lamp'; });
    visits.forEach(v => {
      const b = BOATS[v.id];
      v.name = b.name;
      v.crew = b.crew + (v.odd === 'extra' ? 1 : v.tell === 'crew' ? (b.crew > 1 && rng() < .5 ? -1 : 1) : 0);
      v.sign = b.sign;
      if (v.tell === 'sign') { const k = Math.floor(rng() * b.sign.length); v.sign = b.sign.slice(0, k) + (b.sign[k] === '.' ? '-' : '.') + b.sign.slice(k + 1); }
      v.swap = v.tell === 'lights'; v.wake = v.tell !== 'wake'; v.mirror = v.tell === 'name'; v.slow = v.odd === 'lamp';
    });

    const hints = {}; Object.keys(HINTS).forEach(k => { hints[k] = HINTS[k].slice(); });
    SUBTLE.forEach(k => { const [slot, who, text] = LEARN[k], at = visits.findIndex(v => v.tell === k), n = at < 0 || at >= slot ? slot : Math.max(2, at - (rng() < .5 ? 1 : 0)); (hints[n] = hints[n] || []).push([who, text]); });
    const g = { visits, i: -1, phase: 'idle', radio: [], dark: 0, saved: [], refused: [], log: [], ending: null };
    const say = (who, text, m) => g.radio.push({ who, text, t: clock(m) });
    g.fillRadio = () => {
      const n = g.i + 1; if (n >= visits.length) return;
      const m = TIMES[n] - 14;
      (hints[n] || []).forEach(([w, t], k) => say(w, t, m + k));
      const prev = g.log[g.log.length - 1];
      if (prev && !prev.fake && !prev.opened) say('Капитан порта', '«' + prev.name + '», ответь. «' + prev.name + '»? Молчит.', m + 3);
      const soon = visits[n + 1];
      if (soon && soon.odd) say(soon.name, NOTE[soon.odd](soon.name), m + 5);
    };
    g.visit = () => visits[g.i];
    g.clock = () => clock(g.i < 0 ? 1320 : visits[g.i].time);
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === visits.length - 1) { finish(); return null; }
      g.i++; g.phase = 'boat';
      return g.visit();
    };
    g.decide = open => {
      if (g.phase !== 'boat') return null;
      const v = g.visit();
      g.log.push({ name: v.name, fake: v.fake, tell: v.tell, odd: v.odd, opened: open, time: clock(v.time) });
      g.phase = 'idle';
      let text, scare = false;
      if (!open) {
        if (!v.fake) g.refused.push(v.name);
        text = v.fake ? fresh('gone', ['Лодка долго стоит у входа в гавань. Потом её огни гаснут разом, как задутые.', 'Лодка медленно уходит под воду. Ровно, не кренясь. Огни горят и там.', 'С лодки машут тебе фонарём ещё минут десять. Луч идёт оттуда, где её уже нет.', 'Лодка уходит в шторм боком, против ветра. Так лодки не ходят.', 'Огни лодки опускаются всё ниже, пока их не накрывает вода.'])
          : fresh('left', ['Огни лодки разворачиваются и уходят в шторм. Через минуту их уже не видно.', 'С палубы пускают ракету. Она долго висит над волнами, и ты видишь, как мало там лодки.', 'Мотор слышно ещё с четверть часа. Он кашляет и замолкает где-то у скал.', 'С лодки долго мигают тебе фонарём. Потом перестают.', 'Лодка ищет вход в темноте и уходит к скалам.']);
      } else if (v.fake) {
        g.dark++; scare = OBVIOUS.includes(v.tell);
        text = fresh('dark', ['Лодка входит в гавань и тихо встаёт у причала. Никто не сходит на берег. Через минуту в деревне гаснет окно.', 'Лодка касается причала без звука. На досках появляются мокрые следы, идут вверх, к домам. В деревне гаснет окно.', 'Швартов никто не бросает, но лодка стоит как вкопанная. В деревне лает собака, потом перестаёт. Гаснет окно.']);
        if (g.dark >= 3) finish();
      } else {
        g.saved.push(v.name);
        text = '«' + v.name + '» швартуется у причала. ' + (v.crew === 1 ? 'Рыбак машет тебе фонарём.' : fresh('ok', ['Люди сходят на берег и машут тебе фонарём.', 'На причал бегут из деревни, с одеялами.', 'Кто-то садится прямо на доски и долго не встаёт.', 'Последним на берег сносят мальчишку. Он спит.', 'С берега дважды мигают: «спасибо».']));
      }
      if (!g.ending) g.fillRadio();
      return { text, scare, fake: v.fake };
    };
    function finish() {
      g.phase = 'end';
      g.ending = g.dark >= 3 ? 'keeper' : g.dark ? 'dark' : g.refused.length >= 3 ? 'silent' : 'dawn';
    }
    g.fillRadio();
    return g;
  }
  const ENDINGS = {
    dawn: ['Рассвет', '06:00. Шторм выдохся. В деревне горят все окна, у причала качаются лодки. С берега тебе машут.'],
    silent: ['Тихий эфир', '06:00. Ты никого не пустил к себе зря. Ты включаешь рацию, чтобы сказать «доброе утро». Тебе никто не отвечает.'],
    dark: ['Тёмные окна', '06:00. Светает, но в деревне не загораются несколько окон. У причала стоят лодки, с которых никто не сошёл.'],
    keeper: ['Новый смотритель', 'Три окна погасли, и в деревне стало темно. Внизу хлопает дверь маяка. По лестнице кто-то поднимается. Ступенек он не считает: он их знает.']
  };
  const api = { BOATS, TELLS, ODD, ENDINGS, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
