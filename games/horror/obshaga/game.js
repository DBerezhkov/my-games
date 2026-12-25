// Правила игры без интерфейса: общежитие, жильцы, ключи, журнал, последствия.
(function (root) {
  const ROOMS = [101, 102, 103, 104, 201, 202, 203, 204, 301, 302, 303, 304, 401, 402, 403, 404];
  const LOOKS = { ushanka: 'm', cap: 'm', bald: 'm', hat: 'm', hood: 'm', knit: 'm', red: 'f', granny: 'f', blonde: 'f', pompom: 'f', kerchief: 'f' };
  const NAMES = {
    m: [['Сомов', 'Игорь', 'Петрович'], ['Гусев', 'Антон', 'Сергеевич'], ['Лапин', 'Денис', 'Андреевич'], ['Шубин', 'Виктор', 'Ильич'], ['Карпов', 'Олег', 'Юрьевич'], ['Белов', 'Роман', 'Фёдорович'], ['Зуев', 'Михаил', 'Олегович'], ['Рябов', 'Костя', 'Павлович'], ['Тихонов', 'Пётр', 'Васильевич'], ['Орлов', 'Глеб', 'Ильич'], ['Жуков', 'Артём', 'Сергеевич'], ['Мухин', 'Саша', 'Игоревич'], ['Ершов', 'Влад', 'Олегович'], ['Котов', 'Юра', 'Петрович']],
    f: [['Сомова', 'Анна', 'Ивановна'], ['Громова', 'Лена', 'Петровна'], ['Котова', 'Оля', 'Сергеевна'], ['Ершова', 'Таня', 'Николаевна'], ['Панова', 'Вера', 'Алексеевна'], ['Лукина', 'Нина', 'Григорьевна'], ['Фомина', 'Ира', 'Викторовна'], ['Зимина', 'Даша', 'Олеговна'], ['Белова', 'Катя', 'Юрьевна'], ['Орлова', 'Света', 'Ильинична'], ['Чижова', 'Маша', 'Андреевна'], ['Рыбина', 'Женя', 'Павловна'], ['Сорокина', 'Аня', 'Глебовна'], ['Титова', 'Юля', 'Денисовна']]
  };
  const STAFF = ['Носова', 'Галина', 'Петровна'];
  const RULES = [
    'Уходя, жилец сдаёт ключ на доску. Нет ключа на крючке - жилец уже у себя.',
    'Кто ушёл вечером, тот записан в журнале. Кто в отъезде, тот не уходил сегодня: смотри карточку.',
    'Сверяй лицо с фото в карточке. Родинка или шрам должны быть на той же стороне.',
    'Гостя пускать только к тому, кто живёт сейчас. Выбывших смотри в карточке.',
    'Каждый пришедший расписывается в журнале. Подпись задом наперёд, как в зеркале, - не человек.',
    'На улице метель. Все, кто пришёл с улицы, в снегу.',
    'Персонал ночью: уборщица Носова Галина Петровна, ночная смена. В картотеке её нет, это нормально.',
    'Забыл пропуск - не беда, сверь с карточкой. Пьяных тоже пускать: замёрзнут.',
    'Если с человеком что-то совсем не так, ключ не давать. Не думать.',
    'Внутренний телефон: три звонка за ночь, больше коммутатор не соединит. Жилец ответит, только если он у себя.'
  ];
  const TELLS = {
    neck: 'голова свёрнута набок', fingers: 'лишние пальцы на ручке', key: 'ключа не было на доске: жилец уже дома',
    nolog: 'в журнале не уходил, жилец в отъезде', face: 'примета не на той стороне', moved: 'шёл к выбывшему жильцу',
    dry: 'сухой в метель', mirrorsign: 'подпись как в зеркале'
  };
  const OBVIOUS = ['neck', 'fingers'], SUBTLE = ['key', 'nolog', 'face', 'moved', 'dry', 'mirrorsign'];
  const TIMES = [1385, 1425, 1470, 1515, 1560, 1600, 1645, 1690, 1730, 1770];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)], int = (a, b) => a + Math.floor(rng() * (b - a + 1));
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const looks = shuffle(Object.keys(LOOKS).filter(l => l !== 'kerchief')), names = { m: shuffle(NAMES.m), f: shuffle(NAMES.f) }, rooms = shuffle(ROOMS);
    const people = {}, log = [];
    const resident = (look, status) => { const r = { room: rooms.pop(), look, name: names[LOOKS[look]].pop(), status }; people[r.room] = r;
      if (status === 'out' || status === 'back') { const out = int(1140, 1290); log.push({ t: out, room: r.room, text: (LOOKS[look] === 'f' ? 'Ушла: ' : 'Ушёл: ') + r.name[0] + ', ' + r.room }); if (status === 'back') log.push({ t: int(out + 20, 1360), room: r.room, text: (LOOKS[look] === 'f' ? 'Вернулась: ' : 'Вернулся: ') + r.name[0] + ', ' + r.room }); }
      return r; };
    const order = [0, 1, ...shuffle([0, 0, 0, 0, 1, 1, 1, 1])], kinds = ['resident', ...shuffle(['resident', 'guest', 'drunk', 'cleaner'])];
    const obvious = shuffle(OBVIOUS), subtle = shuffle(SUBTLE);
    let nf = 0, nh = 0;
    const visits = order.map((fake, i) => {
      const tell = !fake ? null : nf++ === 0 || (nf === 3 && rng() < .5) ? obvious.pop() : subtle.pop();
      const kind = fake ? (['key', 'nolog', 'face'].includes(tell) ? 'resident' : tell === 'moved' ? 'guest' : pick(['resident', 'guest'])) : kinds[nh++];
      const look = kind === 'cleaner' ? 'kerchief' : looks[i], v = { fake: !!fake, tell, kind, look, sex: LOOKS[look], time: TIMES[i], snow: tell !== 'dry', neck: tell === 'neck', fingers: tell === 'fingers', mirrorSign: tell === 'mirrorsign', faceMirror: tell === 'face' };
      if (kind === 'cleaner') { v.name = STAFF; v.room = null; }
      else if (kind === 'guest') { const host = resident(pick(looks.filter(l => l !== look)), tell === 'moved' ? 'moved' : 'home'); v.room = host.room; v.name = names[v.sex].pop(); v.host = host; }
      else { const r = resident(look, tell === 'key' ? 'back' : tell === 'nolog' ? 'away' : 'out'); v.room = r.room; v.name = r.name; }
      if (kind === 'drunk') v.drunk = true;
      v.line = greet(v);
      return v;
    });
    // Остальные комнаты. Выбывшие и уехавшие есть всегда, чтобы их нельзя было узнать по одному виду.
    ['moved', 'away', 'home', 'out', ...rooms.slice(4).map(() => pick(['home', 'home', 'out', 'away', 'moved']))].forEach(s => resident(pick(looks.filter(l => names[LOOKS[l]].length >= names[LOOKS[l] === 'm' ? 'f' : 'm'].length)), s));
    Object.values(people).forEach(r => { if (r.status === 'moved') r.since = int(1, 28) + '.12.1998'; if (r.status === 'away') r.until = int(20, 31) + '.01.1999'; });
    log.sort((a, b) => a.t - b.t).forEach(l => { l.time = clock(l.t); });
    function greet(v) {
      const n = v.name[0];
      if (v.kind === 'cleaner') return 'Носова я, уборщица. На ночную смену. Ох и намело, еле дошла.';
      if (v.kind === 'guest') return fresh('guest', ['Я в гости, комната NN. Там живёт XX, меня ждут. Пустите погреться.', 'Мне в NN, к вам в общежитие. XX там? Договаривались на вечер, а тут метель.', 'Комната NN, XX. Я ненадолго, только чай попить и обсохнуть.', 'В NN пустите? Скажите, гости пришли. XX знает.']).replace('NN', v.room).replace('XX', v.host.name[1] + ' ' + v.host.name[0]);
      if (v.drunk) return 'Ик. Комната ' + v.room + '... ' + n + ' я. Пропуск, ик, забыл' + (v.sex === 'f' ? 'а' : '') + '. Честное слово. Ключ дайте, а?';
      if (v.neck) return 'Ключ. От ' + v.room + '. Ключ. ' + n + '.';
      const f = v.sex === 'f';
      return fresh('line', ['Ключ от NN, пожалуйста. XX. {Замёрз|Замёрзла} до костей.', 'Добрый вечер. XX, комната NN. Ключ дайте.', 'Я из NN, XX. Можно ключ? Еле {дошёл|дошла}.', 'XX. NN. Автобусы встали, пешком через весь город.', 'Не спите? Ключик от NN. Моя фамилия XX.', 'Ох и метёт. NN, XX. Расписаться где?', 'Мне бы NN и под одеяло. XX, посмотрите в карточке.', 'Вечер добрый, XX. NN на доске должен висеть.', 'Дайте NN, и я вам не мешаю. XX.']).replace(/\{(.*?)\|(.*?)\}/, f ? '$2' : '$1').replace(/XX/g, n).replace(/NN/g, v.room);
    }

    const g = { visits, people, log, i: -1, phase: 'idle', keys: new Set(), lit: new Set(), calls: 3, rung: false, red: [], refused: [], saved: [], done: [], ending: null };
    Object.values(people).forEach(r => { if (r.status === 'home' || r.status === 'back') g.lit.add(r.room); else g.keys.add(r.room); });
    g.visit = () => visits[g.i];
    g.clock = () => clock(g.i < 0 ? 1350 : visits[g.i].time);
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === visits.length - 1) { finish(); return null; }
      g.i++; g.phase = 'desk'; g.rung = false;
      return g.visit();
    };
    // Всё, что видно на столе в эту минуту: доска ключей, журнал, карточка, сам человек.
    g.problems = (v = g.visit()) => {
      const p = [], r = v.room && people[v.room];
      if (v.neck) p.push('neck'); if (v.fingers) p.push('fingers'); if (!v.snow) p.push('dry'); if (v.mirrorSign) p.push('mirrorsign');
      if (v.kind === 'resident' || v.kind === 'drunk') {
        if (!g.keys.has(v.room)) p.push('key');
        else if (!log.some(l => l.room === v.room && /^Уш(ёл|ла):/.test(l.text))) p.push('nolog');
        if (v.faceMirror || r.look !== v.look) p.push('face');
      }
      if (v.kind === 'guest' && r.status === 'moved') p.push('moved');
      if (v.kind === 'cleaner' && v.name !== STAFF) p.push('staff');
      return p;
    };
    // Внутренний телефон: три звонка за ночь в ту комнату, которую назвали у стойки.
    g.canRing = () => g.phase === 'desk' && !g.rung && g.calls > 0 && !!g.visit().room;
    g.ring = () => {
      if (!g.canRing()) return null;
      const v = g.visit(), r = people[v.room]; g.calls--; g.rung = true;
      if (r.status === 'moved') return { kind: 'dead', text: 'Щелчок. «Абонент выбыл, номер не обслуживается».' };
      if (v.kind === 'guest') return v.fake ? { kind: 'home', text: 'Отвечает сонный голос: «Алло... Нет, я никого не жду. Кто там? Не пускайте».' } : { kind: 'home', text: 'Отвечают сразу: «Да, да, это ко мне! Пусть поднимается, чайник горячий».' };
      if (['home', 'back'].includes(r.status)) return { kind: 'home', text: 'Трубку снимают: «' + r.name[0] + ' слушает. Да, я у себя, давно уже. А кто спрашивает?»' };
      if (g.red.length) return { kind: 'breath', text: 'После пятого гудка трубку снимают. Там дышат. Комната пуста: ключ на доске, хозяина нет.' };
      return { kind: 'none', text: 'Длинные гудки. Никто не подходит: комната пуста.' };
    };
    g.decide = give => {
      if (g.phase !== 'desk') return null;
      const v = g.visit();
      g.done.push({ v, give, time: clock(v.time) });
      g.phase = 'idle';
      let text;
      if (give && v.fake) { if (v.room) { g.keys.delete(v.room); g.lit.delete(v.room); g.red.push(v.room); } text = fresh('in', ['Шаги уходят вверх по лестнице. Слишком быстро.', 'Лифт не работает с осени. Сейчас он едет вверх.', 'На лестнице тихо. Ни шагов, ни скрипа, а мокрые следы идут по стене.']) + ' В окне ' + v.room + ' загорается тёмно-красный свет.'; if (g.red.length >= 3) finish(); }
      else if (give) { g.saved.push(v); if (v.kind !== 'cleaner' && v.kind !== 'guest') { g.keys.delete(v.room); g.lit.add(v.room); } text = v.kind === 'cleaner' ? 'Галина Петровна гремит ведром где-то в конце коридора. Стало спокойнее.' : v.kind === 'guest' ? 'Наверху открывают дверь, слышно смех. В окне ' + v.room + ' две тени вместо одной.' : v.drunk ? 'На третьей ступеньке ' + (v.sex === 'f' ? 'она' : 'он') + ' садится, думает и всё-таки идёт дальше. В окне ' + v.room + ' зажигается жёлтый свет, гаснет и снова зажигается.' : fresh('ok', ['Шаги по лестнице, хлопает дверь.', 'Ключ звякает, на полу остаётся лужица талого снега.', 'Наверху долго шарят по стене в поисках выключателя.', 'Через минуту по батарее стучат дважды: всё хорошо.']) + ' В окне ' + v.room + ' зажигается обычный жёлтый свет.'; }
      else if (v.fake) text = fresh('gone', ['Оно кладёт на стойку ключ. Точно такой же, с твоей биркой. Потом забирает и уходит.', 'За дверью оно поворачивается и дышит на стекло. Стекло не запотевает.', 'Оно говорит: «Тогда я через окно», и выходит. Ты проверяешь шпингалеты.', 'Оно долго стоит у стойки. Потом улыбается и выходит в метель. Следов на снегу нет.', 'Дверь хлопает. Ты видишь в стекле, как оно стоит снаружи и смотрит. Потом его нет.']);
      else { g.refused.push(v); text = fresh('left', ['Человек просит хотя бы позвонить. Потом поднимает воротник и выходит.', 'Под фонарём ещё видно фигуру. Она топчется, хлопает себя по бокам. Потом фонарь заносит.', 'За дверью плачут. Недолго.', 'Человек ещё стучит в стекло. Потом садится в сугроб у крыльца.', 'Дверь закрывается. Снаружи кто-то долго ругается, потом затихает.']); }
      return { text, fake: v.fake, scare: give && v.fake && OBVIOUS.includes(v.tell) };
    };
    function finish() { g.phase = 'end'; g.ending = g.red.length >= 3 ? 'newduty' : g.red.length ? 'red' : g.refused.length >= 3 ? 'empty' : 'morning'; }
    return g;
  }
  const ENDINGS = {
    morning: ['Утро', '06:00. Приходит вахтёрша Клавдия Ивановна, ворчит, что ты съел её печенье. Все окна общежития жёлтые и обычные.'],
    red: ['Красные окна', '06:00. Ты сдаёшь смену и выходишь на улицу. Оборачиваешься. В некоторых окнах всё ещё горит тёмно-красный свет. Кто-то машет тебе оттуда.'],
    empty: ['Пустой коридор', '06:00. Ты открываешь дверь. У крыльца сугробы, и под ними кто-то лежит. В коридоре общежития тихо и пусто.'],
    newduty: ['Новый дежурный', 'Третье окно краснеет. Свет в вестибюле гаснет. Когда он загорается, за стойкой сидит кто-то в твоём свитере. А ты стоишь у двери, весь в снегу, и просишь ключ.']
  };
  const api = { ROOMS, RULES, TELLS, ENDINGS, STAFF, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
