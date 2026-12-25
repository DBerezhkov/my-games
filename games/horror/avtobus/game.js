// Правила «Последнего автобуса» без интерфейса.
(function (root) {
  const STOPS = ['Вокзал', 'Больница', 'Улица Мира', 'Школа', 'Мост', 'Лесопарк', 'Дачи', 'Депо'];
  const NOWHERE = ['Старое кладбище', 'Карьер', 'Тихая', 'Нижняя', 'Под мостом'];
  const LOOKS = ['red', 'ushanka', 'cap', 'girl', 'helmet', 'granny', 'hood', 'bald', 'pompom', 'hat', 'blonde', 'kerchief'];
  const NAMES = { red: 'женщина в красном пальто', ushanka: 'дед в ушанке', cap: 'бородач в кепке', girl: 'девочка с хвостиками', helmet: 'рабочий в каске', granny: 'старушка с пучком', hood: 'подросток в капюшоне', bald: 'лысый мужчина в галстуке', pompom: 'парень в шапке с помпоном', hat: 'мужчина в шляпе', blonde: 'блондинка в зелёном', kerchief: 'бабушка в цветном платке' };
  const LINES = ['До остановки «#».', 'Мне до «#», пожалуйста.', '«#». Довезёте?', 'Ох, метёт. До «#» идёте?', 'Последний, да? Мне «#».', 'Один билет, «#».', 'Я тихонько сзади посижу. До «#».', 'Полчаса на ветру, и ни одной машины. «#», пожалуйста.', 'Вы меня только не проспите, ладно? «#».', 'Без сдачи. «#».', 'Дома заждались. «#», если можно.'];
  const TELLS = { smile: 'улыбка шире лица', tall: 'голова под крышей', eyes: 'чёрные глаза', noreflect: 'не отражается в стекле двери', nosnow: 'стоит в метель, а снега на одежде нет', noblink: 'не моргает', fingers: 'лишние пальцы', route: 'едет до остановки, которой впереди нет', twin: 'этот человек уже встречался раньше', hare: 'никто его не впускал' };
  const RADIO = ['Тринадцатый, это диспетчер. Живых подбирай, на улице минус двадцать. Но смотри, кого берёшь.', 'Чужие пересаживаются всё ближе к кабине. Но только пока ты на них не смотришь. Люди сидят где сели.', 'Проверяй, куда едут. Маршрут у тебя перед глазами.', 'Тринадцатый, посчитай пассажиров. Просто посчитай.', 'Мост проверили, проехать можно. Под мост не смотри.', 'Тринадцатый, у меня на карте твой автобус стоит. А ты говоришь, едешь.', 'Кто проехал свою остановку и не вышел, тот и не собирался выходить.', ''];
  // О примете рация говорит не позже той остановки, где с ней войдут: [остановка, что].
  const LEARN = { noblink: [3, 'Глаза смотри. Живые моргают.'], noreflect: [4, 'Дверь у тебя стеклянная, в ней все отражаются. Все живые.'], nosnow: [4, 'На остановке ждут в метель. У кого плечи без снега, тот ждал где-то ещё.'],
    twin: [5, 'Если человек уже был сегодня, второй раз не бери. Он не мог обогнать автобус.'], fingers: [5, 'Когда машет рукой, считай пальцы.'], route: [2, 'Кому надо туда, где ты уже был, тому не с тобой.'] };
  const COUNTS = [2, 2, 2, 1, 2, 1, 1], LEG = 15, ROWS = 5;

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const looks = shuffle(LOOKS), slots = COUNTS.flatMap((n, s) => Array(n).fill(s));
    const kinds = [false, true, ...shuffle([true, true, true, true, false, false, false, false, false])];
    const obvious = shuffle(['smile', 'tall', 'eyes']), subtle = shuffle(['noreflect', 'nosnow', 'noblink', 'fingers', 'route']);
    const fakeIdx = kinds.map((f, i) => f ? i : -1).filter(i => i >= 0);
    const twinAt = pick(fakeIdx.filter(i => slots[i] >= 2));
    const people = kinds.map((fake, i) => {
      const s = slots[i], p = { id: i, fake, look: looks.pop(), stop: s, dest: Math.min(7, s + 1 + Math.floor(rng() * 3)), tell: null };
      if (fake) p.tell = i === 1 ? obvious.pop() : i === twinAt ? 'twin' : subtle.pop();
      return p;
    });
    const twin = people[twinAt]; twin.look = pick(people.filter(p => !p.fake && p.stop < twin.stop)).look;
    people.forEach(p => { p.to = p.tell === 'route' ? (p.stop && rng() < .4 ? STOPS[Math.floor(rng() * p.stop)] : pick(NOWHERE)) : STOPS[p.dest]; p.line = fresh('line', LINES).replace('#', p.to); p.snow = p.tell !== 'nosnow'; });
    const radio = RADIO.map(r => r ? [r] : []);
    Object.keys(LEARN).forEach(k => { const [slot, text] = LEARN[k], p = people.find(x => x.tell === k); radio[p && p.stop < slot ? Math.max(0, p.stop - (rng() < .5 ? 1 : 0)) : slot].push(text); });
    const hare = { id: 99, fake: true, look: looks.pop(), tell: 'hare', stop: 2, dest: 7, to: '', snow: false };

    const g = { people, radio: radio.map(r => r.join(' ')), stop: 0, phase: 'stop', seats: Array(ROWS * 2).fill(null), road: 0, time: 0, drift: 0, kick: null, saved: [], left: [], log: [], ending: null, note: '' };
    g.queue = () => people.filter(p => p.stop === g.stop && !p.done);
    g.current = () => g.phase === 'stop' ? g.queue()[0] || null : null;
    g.riders = () => g.seats.filter(Boolean);
    const record = (p, act) => { let l = g.log.find(x => x.id === p.id); if (!l) g.log.push(l = { id: p.id, look: p.look, fake: p.fake, tell: p.tell, stop: p.stop, acts: [] }); l.acts.push(act); l.last = act; };
    function sit(p, rows) { const free = rows.flatMap(r => [r * 2, r * 2 + 1]).filter(i => !g.seats[i]); const i = free.length ? pick(free) : g.seats.indexOf(null); if (i < 0) return false; g.seats[i] = p; return true; }
    g.board = yes => {
      const p = g.current(); if (!p) return null; p.done = true;
      if (yes) { sit(p, p.fake ? [3] : [0, 1, 2, 3, 4]); record(p, 'впущен'); }
      else { record(p, 'оставлен'); if (!p.fake) g.left.push(p); }
      return p;
    };
    g.drive = () => { if (g.phase !== 'stop' || g.current() || g.stop >= 7) return false; g.phase = 'drive'; g.time = g.road = 0; g.kick = null;
      g.moves = g.riders().filter(p => p.fake).map(p => ({ p, at: 2 + rng() * 5 })); g.hareAt = g.stop === 2 ? 3 : Infinity; return true; };
    const end = e => { g.phase = 'end'; g.ending = e; };
    // mirror: смотрит ли водитель в зеркало. Чужие двигаются, только когда не смотрит.
    g.tick = (dt, mirror) => {
      if (g.phase !== 'drive') return;
      g.time += dt; g.drift = Math.max(0, g.drift + (mirror ? dt / 5.5 : -dt / 2.5));
      if (g.drift >= 1) return end('crash');
      if (!mirror) {
        g.road += dt;
        for (const m of g.moves.filter(m => m.at <= g.road)) {
          g.moves.splice(g.moves.indexOf(m), 1);
          const i = g.seats.indexOf(m.p), row = Math.floor(i / 2);
          if (row === 0) return end('taken');
          const to = [(row - 1) * 2, (row - 1) * 2 + 1].filter(k => !g.seats[k]);
          if (to.length) { g.seats[i] = null; g.seats[pick(to)] = m.p; m.p.moved = (m.p.moved || 0) + 1; }
        }
        if (g.road >= g.hareAt) { g.hareAt = Infinity; if (sit(hare, [4])) record(hare, 'появился сам'); }
      }
      if (g.time >= LEG) arrive();
    };
    g.mark = p => { if (g.phase === 'drive') g.kick = g.kick === p ? null : p; };
    function arrive() {
      g.stop++; g.phase = 'stop'; g.drift = 0; const out = [];
      if (g.kick && (g.kick.fake || g.kick.dest > g.stop)) { const p = g.kick, i = g.seats.indexOf(p); g.kick = null; g.seats[i] = null; record(p, 'высажен'); if (p.fake) out.push('Ты велишь выйти: ' + NAMES[p.look] + '. На улице его тень остаётся стоять у двери.'); else { g.left.push(p); out.push('Ты велишь выйти: ' + NAMES[p.look] + '. Пассажир плачет и просит не бросать его здесь.'); } }
      g.seats.forEach((p, i) => { if (p && !p.fake && p.dest <= g.stop) { g.seats[i] = null; g.saved.push(p); record(p, 'доехал'); out.push('На выход: ' + NAMES[p.look] + '.'); } });
      g.note = out.join(' ');
      if (g.stop === 7) end(g.riders().length ? 'city' : g.left.length >= 3 ? 'empty' : 'depot');
    }
    return g;
  }
  const ENDINGS = {
    depot: ['Депо', 'Конечная. Двигатель глохнет, в салоне никого. Диспетчер наливает чай: «Все доехали?» Ты киваешь и впервые за ночь не смотришь в зеркало.'],
    empty: ['Пустой рейс', 'Конечная. Чужих в салоне нет. Людей почти не было. На обратном пути ты увидишь их на остановках: они так и ждут.'],
    city: ['Все на выход', 'Конечная. Двери открываются, и последние пассажиры спокойно выходят в спящий город. Один оборачивается: «Спасибо, что подвезли».'],
    taken: ['Новый водитель', 'На плечо ложится рука. «Дальше поведу я». Утром автобус видят на линии. За рулём кто-то похожий на тебя.'],
    crash: ['Обочина', 'Ты слишком долго смотрел в зеркало. Удар, снег, тишина. В салоне кто-то один встаёт с места.']
  };
  const api = { STOPS, NAMES, TELLS, RADIO, ENDINGS, LOOKS, LEG, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
