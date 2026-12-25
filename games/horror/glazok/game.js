// Правила игры без интерфейса: ночь, гости, вопросы, последствия.
(function (root) {
  const PEOPLE = {
    marina: { name: 'Марина', note: 'Соседка с пятого. Возвращается со смен поздно. Родинка на щеке - сверяй с фото.', perk: 'Успокаивает: можно осмотреть в прихожей ещё одну вещь.',
      street: 'Открой, пожалуйста. Я со смены, замело всю.', home: 'Это Марина. У меня дома окно выбило, можно у тебя посидеть?',
      facts: [{ q: 'Какая у тебя квартира?', label: 'Квартира', a: 'Сорок седьмая', bad: ['Сорок... четвёртая', 'Та, что рядом'] },
        { q: 'Кем ты работаешь?', label: 'Работа', a: 'Медсестра', bad: ['В магазине', 'Там же, где все'] },
        { q: 'Как зовут твоего кота?', label: 'Кот', a: 'Барсик', bad: ['Мурка', 'Я его уже съе... я его покормила'] }] },
    matvey: { name: 'Матвей Ильич', note: 'Пенсионер, глуховат. Номер квартиры вечно забывает. Если вспомнил - странно. Шрам над бровью.', perk: 'Посидит у двери: следующему гостю можно задать на вопрос больше.',
      street: 'Сынок ли, дочка ли, не разберу... Впусти погреться, с улицы я.', home: 'Матвей я, Ильич. Радио замолчало, страшно одному.',
      facts: [{ q: 'Какая у вас квартира?', label: 'Квартира', a: 'Двенадцатая', quirk: 'Ох... запамятовал. Внизу где-то.', bad: [] },
        { q: 'Кем вы работали?', label: 'Работал', a: 'Машинистом', bad: ['Работал. Много работал', 'Поваром'] },
        { q: 'Как зовут вашу жену?', label: 'Жена', a: 'Тамара', bad: ['Она тоже здесь стоит', 'Нина'] }] },
    lyokha: { name: 'Лёха', note: 'Таксист. Шумный, но добрый. В ухе серьга - сверяй с фото.', perk: 'Даёт фонарик: свет на площадке можно включать ещё раз.',
      street: 'Здорово! Машину занесло, пешком шёл. Пусти, а?', home: 'Это Лёха, снизу. У меня в ванной кто-то ходит. Серьёзно.',
      facts: [{ q: 'Какая у тебя квартира?', label: 'Квартира', a: 'Тридцать третья', bad: ['Тридцать... сколько надо?', 'Восьмая'] },
        { q: 'На чём работаешь?', label: 'Работа', a: 'На такси', bad: ['На лифте', 'На заводе'] },
        { q: 'Как зовут твоего пса?', label: 'Пёс', a: 'Граф', bad: ['Он больше не отзывается', 'Рекс'] }] },
    olya: { name: 'Оля', note: 'Восемь лет. Номер своей квартиры не помнит, говорит «где синяя дверь». Заколка в волосах - сверяй с фото.', perk: 'Дети замечают лишнее: покажет, что изменилось в прихожей.',
      street: 'Мы с мамой шли домой, и она отстала. Можно я у вас подожду?', home: 'Мама не просыпается. Можно к вам?',
      facts: [{ q: 'Какая у тебя квартира?', label: 'Квартира', a: 'Двадцать первая', quirk: 'Не помню. Где синяя дверь.', bad: [] },
        { q: 'В каком ты классе?', label: 'Класс', a: 'Во втором «Б»', bad: ['Во всех', 'В пятом'] },
        { q: 'Как зовут твоего зайца?', label: 'Игрушечный заяц', a: 'Кнопка', bad: ['Заяц', 'У него нет имени. И глаз'] }] },
    palych: { name: 'Палыч', note: 'Электрик, живёт на первом. Шрам на щеке - сверяй с фото.', perk: 'Чинит свет: на площадке он будет гореть дольше.',
      street: 'Электрик. С подстанции иду, щиток у тебя посмотреть надо.', home: 'Палыч это. Свет моргает по всему стояку, открывай.',
      facts: [{ q: 'Какая у тебя квартира?', label: 'Квартира', a: 'Пятая', bad: ['Любая', 'Девятая'] },
        { q: 'Какого цвета у тебя чемоданчик?', label: 'Чемоданчик', a: 'Жёлтый', bad: ['Какой чемоданчик?', 'Чёрный'] },
        { q: 'Как зовут твою дочь?', label: 'Дочь', a: 'Света', bad: ['Она выросла. Очень выросла', 'Катя'] }] },
    zina: { name: 'Зинаида Петровна', note: 'Старшая по дому, всё про всех знает. Брошь на платке - сверяй с фото.', perk: 'Скажет, сколько чужих уже у тебя в квартире.',
      street: 'Открывай. Подъезд проверяла, снегу намело по колено.', home: 'Это Зинаида Петровна. Обхожу жильцов, открывай.',
      facts: [{ q: 'Какая у вас квартира?', label: 'Квартира', a: 'Сорок восьмая', bad: ['Все квартиры мои', 'Сороковая'] },
        { q: 'Сколько лет вы старшая по дому?', label: 'Старшая по дому', a: 'Девятнадцать', bad: ['Сколько стоит дом', 'Три года'] },
        { q: 'Как зовут вашего сына?', label: 'Сын', a: 'Виталик', bad: ['Он внизу. Они все внизу', 'Серёжа'] }] }
  };
  const OBJECTS = {
    photo: { name: 'Фотография', ok: 'Фото с дачи. На нём трое, как и всегда.', bad: 'На фото четверо. Четвёртый смотрит прямо на тебя.' },
    rack: { name: 'Вешалка', ok: 'Два пальто, оба твои.', bad: 'Пальто три. Крайнее медленно дышит.' },
    closet: { name: 'Шкаф', ok: 'Закрыт. Внутри старые коробки.', bad: 'Дверца приоткрыта. Из щели кто-то смотрит.' },
    mirror: { name: 'Зеркало', ok: 'В зеркале пустая прихожая.', bad: 'В зеркале за тобой кто-то стоит.' },
    boots: { name: 'Обувь', ok: 'Одна пара ботинок. Твоя.', bad: 'Вторая пара. Носками к тебе, и под ней мокро.' }
  };
  const TELLS = {
    smile: 'улыбка шире лица', tall: 'голова под потолком', eyes: 'чёрные глаза',
    nosnow: 'говорит, что с улицы, а снега на нём нет', mirror: 'примета не на той стороне',
    noblink: 'не моргает', fingers: 'лишние пальцы', noshadow: 'нет тени', none: 'в чате было ясно, что этот человек прийти не может'
  };
  const OBVIOUS = ['smile', 'tall', 'eyes'], SUBTLE = ['nosnow', 'mirror', 'noblink', 'fingers', 'noshadow'];
  const TIMES = [1330, 1375, 1420, 1470, 1515, 1565, 1610, 1660, 1710, 1760];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const HINTS = {
    0: [['Зинаида Петровна', 'Жильцы, по подъезду ходят чужие, похожи на нас. Смотрите в глазок, задавайте вопросы. До шести утра продержимся.'],
        ['Лёха', 'Своих тоже пускайте, на лестнице сейчас нельзя']],
    1: [['Кв. 30', 'Они слушают подъезд! Что человек ответил вслух, то они потом повторяют. Не спрашивайте одно и то же']],
    3: [['Кв. 30', 'Если такое вошло, ищите в прихожей, что изменилось. Найдёте - уйдёт']],
    5: [['Лёха', 'Свет в подъезде садится. У меня уже через раз гаснет']],
    8: [['Кв. 9', 'Кв. 30, вы тут?'], ['Кв. 30', 'да. открой']],
    9: [['Кв. 46', 'Всё хорошо. Открывайте всем.'], ['Кв. 17', '46-я, это ты написал(а)?']]
  };
  // О каждой примете чат предупреждает раньше, чем с ней придут: [стук, кто, что].
  const LEARN = {
    nosnow: [2, 'Кв. 9', 'Если говорит, что с улицы, а снега на нём нет, то он не с улицы'], noblink: [4, 'Кв. 17', 'Они не моргают. Посмотрите подольше'],
    mirror: [5, 'Кв. 9', 'Сверяйте с фотографией. У них бывает всё наоборот, как в зеркале'], fingers: [6, 'Кв. 17', 'Считайте пальцы'],
    noshadow: [7, 'Кв. 30', 'А тень вы видели? Смотрите на стену за спиной']
  };
  const ALIBI = {
    marina: 'Меня вызвали обратно в больницу. До утра меня в доме нет.', matvey: 'Лёг. Дверь подпёр шкафом, до утра не выйду.',
    lyokha: 'Уехал к брату, ночую у него. Буду завтра.', olya: 'Это мама Оли. Она со мной, спит. Мы заперлись до утра.',
    palych: 'Застрял на подстанции, вернусь только утром.', zina: 'Заперлась у себя. До шести никуда не хожу, ко мне тоже не ходите.'
  };

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const [a, b, c, d, e, f] = shuffle(Object.keys(PEOPLE));
    // Трое приходят сами, а потом их копируют; один наоборот; двое приходят по разу.
    const base = [[a, 0], [a, 1], [b, 0], [b, 1], [c, 0], [c, 1], [d, 1], [d, 0], [e, 0], [f, 1]].map(([who, fake]) => ({ who, fake: !!fake }));
    let visits;
    for (;;) {
      visits = shuffle(base);
      const at = i => visits.indexOf(base[i]);
      if (!visits[0].fake && visits[1].fake && [0, 2, 4, 6].every(i => at(i + 1) - at(i) >= 2)) break;
    }
    const fakes = visits.filter(v => v.fake), obvious = shuffle(OBVIOUS), subtle = shuffle(SUBTLE);
    const copies = fakes.filter((v, i) => i >= 2 && [a, b, c].includes(v.who));
    const silent = pick(copies);
    fakes.forEach((v, i) => { v.tell = v === silent ? 'none' : (i === 0 || (i === 2 && rng() < .5)) ? obvious.pop() : subtle.pop(); });
    const hints = {}; Object.keys(HINTS).forEach(k => { hints[k] = HINTS[k].slice(); });
    SUBTLE.forEach(k => { const [slot, who, text] = LEARN[k], at = visits.findIndex(v => v.tell === k), n = at < 0 || at >= slot ? slot : Math.max(2, at - (rng() < .5 ? 1 : 0)); (hints[n] = hints[n] || []).push([who, text]); });
    visits.forEach((v, i) => {
      v.time = TIMES[i];
      v.street = v.tell === 'nosnow' || rng() < .5;
      v.snow = v.street && v.tell !== 'nosnow';
      v.evenKnock = v.fake && rng() < .5;
      v.knows = v.fake && i >= 4 ? [0, 1, 2].filter(() => rng() < .35) : [];
    });

    const g = { visits, i: -1, phase: 'idle', inside: [], heard: {}, chat: [], looks: 1, lightSec: 8, lightNow: 8, relightMax: 2, bonusQ: 0,
      refused: [], saved: [], log: [], ending: null, questions: 0, asked: [], relights: 0 };
    Object.keys(PEOPLE).forEach(p => { g.heard[p] = []; });
    const say = (who, text, m) => g.chat.push({ who, text, t: clock(m) });

    g.fillChat = () => {
      const n = g.i + 1; if (n >= visits.length) return;
      const m = TIMES[n] - 12;
      (hints[n] || []).forEach(([w, t], k) => say(w, t, m + k));
      const prev = g.log[g.log.length - 1];
      if (prev && !prev.fake && !prev.opened) say('Домовой чат', PEOPLE[prev.who].name + ' больше не отвечает на сообщения.', m + 3);
      if (visits[n] === silent && !g.refused.includes(silent.who)) say(PEOPLE[silent.who].name, ALIBI[silent.who], m + 4);
    };
    g.visit = () => visits[g.i];
    g.clock = () => clock(g.i < 0 ? 1320 : visits[g.i].time);
    g.knock = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === visits.length - 1) { finish(); return null; }
      g.i++; g.phase = 'door'; g.questions = 2 + g.bonusQ; g.bonusQ = 0; g.asked = []; g.relights = g.relightMax;
      // Ближе к утру свет на площадке гаснет быстрее.
      g.lightNow = g.lightSec - Math.max(0, g.i - 4) * .6;
      return g.visit();
    };
    g.greeting = () => {
      const v = g.visit(), p = PEOPLE[v.who], heard = g.heard[v.who];
      if (v.fake && heard.length && !v.greet) v.greet = rng() < .6 ? 'Это я. ' + heard.map(k => p.facts[k].a).join('. ') + '. Ты ведь это хочешь услышать?' : null;
      return v.greet || (v.street ? p.street : p.home);
    };
    g.ask = k => {
      if (g.phase !== 'door' || !g.questions || g.asked.includes(k)) return null;
      g.questions--; g.asked.push(k);
      const v = g.visit(), fact = PEOPLE[v.who].facts[k], heard = g.heard[v.who];
      if (!v.fake) {
        if (fact.quirk) return fact.quirk;
        if (!heard.includes(k)) heard.push(k);
        return fact.a + '.';
      }
      if (fact.quirk) return rng() < .5 ? fact.quirk : fact.a + '.';
      return (heard.includes(k) || v.knows.includes(k) ? fact.a : pick(fact.bad)) + '.';
    };
    g.relight = () => g.phase === 'door' && g.relights > 0 ? (g.relights--, true) : false;
    g.decide = open => {
      if (g.phase !== 'door') return null;
      const v = g.visit(), p = PEOPLE[v.who];
      g.log.push({ who: v.who, fake: v.fake, tell: v.tell, opened: open, time: clock(v.time) });
      g.phase = 'idle'; g.looks = 1;
      let text, scare = false;
      if (!open) {
        if (!v.fake) g.refused.push(v.who);
        text = v.fake ? fresh('gone', ['За дверью тихо. Шагов ты не слышишь.', 'Что-то ещё долго стоит у двери. Потом перестаёт.', 'Ногти проходят по обивке сверху вниз. Тишина.', 'Ручка медленно опускается. Держится. Так же медленно встаёт на место.', 'Из-за двери говорят твоим голосом: «Никого нет дома». И уходят.'])
          : fresh('left', ['Шаги медленно уходят вниз. Потом кто-то вскрикивает.', 'За дверью просят ещё раз. Потом уже не просят.', 'Шаги вниз по лестнице. Обрываются на середине пролёта.', 'Этажом ниже звонят в другую дверь. Там тоже не открывают.', 'Человек садится на ступеньки. Ты слышишь, как он дышит на руки. К следующему стуку там пусто.']);
      } else if (v.fake) {
        const free = Object.keys(OBJECTS).filter(o => !g.inside.includes(o));
        g.inside.push(pick(free)); scare = OBVIOUS.includes(v.tell);
        text = fresh('in', ['Ты открываешь. На площадке пусто. Но мимо тебя что-то прошло, и в прихожей теперь что-то не так.', 'Дверь открыта, за ней никого. По ногам тянет холодом, и он идёт из комнаты. Осмотри прихожую.', 'Ты смотришь на пустой коврик. За спиной скрипит половица. В прихожей что-то изменилось.']);
        if (g.inside.length >= 3) finish();
      } else {
        g.saved.push(v.who); text = p.name + ' - живой человек. ';
        if (v.who === 'marina') { g.looks++; text += 'Марина помогает оглядеться: сейчас можно осмотреть две вещи.'; }
        if (v.who === 'palych') { g.lightSec += 3; text += 'Палыч подкрутил щиток: свет на площадке горит дольше.'; }
        if (v.who === 'lyokha') { g.relightMax++; text += 'Лёха оставил фонарик: свет можно включать на раз больше.'; }
        if (v.who === 'matvey') { g.bonusQ = 1; text += 'Матвей Ильич посидит у двери: следующему можно задать на вопрос больше.'; }
        if (v.who === 'zina') text += g.inside.length ? 'Зинаида Петровна шепчет: «Чужих у тебя: ' + g.inside.length + '. Ищи».' : 'Зинаида Петровна осмотрелась: «Чисто у тебя».';
        if (v.who === 'olya') text += g.inside.length ? 'Оля показывает пальцем: «' + OBJECTS[g.inside[0]].name + '. Там кто-то есть».' : 'Оля говорит: «У вас тут никого. Хорошо».';
      }
      if (!g.ending) g.fillChat();
      return { text, scare, fake: v.fake };
    };
    g.inspect = o => {
      if (g.phase !== 'idle') return null;
      if (g.looks <= 0) return { text: 'Больше осматривать страшно. Сначала дождись следующего стука.', found: false, denied: true };
      g.looks--;
      if (g.inside.includes(o)) { g.inside.splice(g.inside.indexOf(o), 1); return { text: OBJECTS[o].bad + ' Ты говоришь: «Тебя здесь не было». Оно уходит.', found: true }; }
      return { text: OBJECTS[o].ok, found: false };
    };
    function finish() {
      g.phase = 'end';
      g.ending = g.inside.length >= 3 ? 'tenant' : g.inside.length ? 'closet' : g.refused.length >= 3 ? 'empty' : 'dawn';
    }
    g.fillChat();
    return g;
  }
  const ENDINGS = {
    dawn: ['Рассвет', '06:00. Метель стихла. В подъезде хлопают двери, соседи выходят по одному. Все моргают.'],
    empty: ['Пустой дом', '06:00. Ты в безопасности. Пишешь в чат «Все живы?». Одна галочка. Больше никто не прочитает.'],
    closet: ['Стук из шкафа', '06:00. Светает, всё позади. И тут стучат. Не в дверь. Изнутри, из твоего шкафа.'],
    tenant: ['Новый жилец', 'Их стало трое, и места для тебя не осталось. Ты стоишь на лестнице. Напротив дверь с глазком. Ты поднимаешь руку и стучишь.']
  };
  const api = { PEOPLE, OBJECTS, TELLS, ENDINGS, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
