// Правила игры без интерфейса: журнал морга, стук в дверь, обходы холодильной.
(function (root) {
  const DEAD = ['Кравец Николай Петрович', 'Лунёва Галина Сергеевна', 'Ершов Виктор Ильич', 'Сазонова Нина Фёдоровна', 'Борисов Аркадий Львович', 'Шилов Геннадий Павлович',
    'Дробот Мария Андреевна', 'Карпов Юрий Олегович', 'Ткач Людмила Ивановна', 'Агафонов Семён Ефимович', 'Рыбина Зоя Михайловна', 'Шестаков Илья Романович'];
  const CAUSES = ['переохлаждение', 'ДТП на трассе', 'остановка сердца', 'падение с высоты', 'угарный газ', 'причина не установлена'];
  const MARKS = ['шрам на подбородке', 'татуировка «якорь» на руке', 'нет двух пальцев на левой руке', 'родинка на щеке', 'золотой зуб', 'ожог на шее', 'шрам после операции'];
  const STAFF = { doctor: ['Терехов А. В.', 'Гринёв П. Д.', 'Соловьёв К. И.'], orderly: ['Гусев С. Н.', 'Мамедов Р. Т.', 'Зуев А. А.', 'Пряхин В. Е.'], police: ['Козлов Д. А.', 'Савчук Р. М.', 'Ермак О. В.'] };
  const ROLE = { doctor: 'Дежурный врач', orderly: 'Санитар', police: 'Следователь', relative: 'Родственник' };
  const KIN = [['Ольга Викторовна', 'дочь', 1], ['Тамара Ильинична', 'жена', 1], ['Сергей Павлович', 'сын', 0], ['Михаил Юрьевич', 'брат', 0], ['Вера Андреевна', 'сестра', 1], ['Денис Олегович', 'внук', 0]];
  const HAIR = ['#2a1b18', '#b9b5ad', '#3b2516', '#7a4a26', '#d3ab58', '#8f8a88', '#1c1614', '#5a3a22'];
  const SKIN = ['#d9b39a', '#cfa78c', '#cda084', '#c99b7c', '#e2bea6', '#d0a486'];
  const LINES = {
    doctor: ['Откройте, это я. Мне надо глянуть одного до утра.', 'Холодно у вас. Открывайте, я быстро.', 'Заключение не сходится. Пять минут с фонариком, и я уйду.', 'Да я это, я. Второй корпус, дежурство. Замёрзну же.'],
    orderly: ['Принимай, ещё один. Машина ждёт, давай быстрее.', 'Привёз. Расписаться надо, открывай.', 'Каталка у порога, колесо заедает. Помоги закатить.', 'Направление вот. Мне потом ещё в область ехать.'],
    police: ['Откройте, следствие. Мне нужно осмотреть тело.', 'Полиция. Пять минут, и уйду.', 'Мне бы на руки {его} взглянуть, для протокола.', 'Начальство рапорт к утру требует. Откройте.'],
    relative: ['Мне позвонили... Пустите, мне надо {его} увидеть.', 'Пожалуйста. Мне сказали, {он} здесь. Я только посмотрю.', 'Я на последней электричке. Скажите, что это не {он}.', 'Я одежду привёз{ла}. Чистую. Можно передать?', 'Мне сказали, утром. А я не могу до утра.']
  };
  const ODD = {
    blood: ['Руки не успел отмыть, извини. На трассе авария, всю ночь возим.', 'кровь на одежде: всю ночь возили с аварии'],
    crying: ['(Плачет, не может говорить. Протягивает бумагу.)', 'плакал(а) и молчал(а): горе'],
    rednose: ['Зуб на зуб не попадает. В машине печка сдохла, третий час так.', 'красный нос и дрожь: замёрз(ла) в машине']
  };
  const TELLS = {
    corpse: 'лицо одного из мёртвых в журнале, серая кожа', smile: 'улыбка шире лица', eyes: 'чёрные глаза',
    dupe: 'привёз тело, которое уже лежит в ящике', offduty: 'фамилии нет в списке дежурных', unknown: 'пришёл к тому, чьим родным не сообщали',
    nobreath: 'нет пара изо рта на морозе'
  };
  const CHANGES = { ajar: 'ящик приоткрыт изнутри', foot: 'из ящика торчит нога', frost: 'на ящике растаял иней', tag: 'на бирке чужое имя', extra: 'появился ящик номер 10' };
  const OBVIOUS = ['corpse', 'smile', 'eyes'], SUBTLE = ['dupe', 'offduty', 'unknown', 'nobreath'];
  const TIMES = [1340, 1390, 1440, 1490, 1540, 1590, 1640, 1690, 1740];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const short = n => { const [a, b, c] = n.split(' '); return a.toUpperCase() + ' ' + b[0] + '. ' + c[0] + '.'; };
  const female = n => /вна$/.test(n);

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const face = f => ({ skin: pick(SKIN), hair: pick(HAIR), beard: !f && rng() < .3, stache: !f && rng() < .3, glasses: rng() < .25, back: f ? 'long' : null });
    // Мёртвые: без шапок, различаются причёской и цветом волос.
    const hairs = shuffle(HAIR.concat(HAIR)), names = shuffle(DEAD);
    const body = (name, i, time, told) => { const f = female(name);
      return { name, short: short(name), cause: pick(CAUSES), mark: pick(MARKS), time, told, female: f,
        look: { skin: '#b9a99c', hair: hairs[i], top: f ? pick(['part', 'fringe']) : pick(['part', 'fringe', 'bald']), back: f ? pick(['long', 'bun']) : null, beard: !f && i % 3 === 0, stache: !f && i % 3 === 1 } }; };
    const told = shuffle([1, 1, 1, 1, 0, 0]), slots = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const drawers = {}; for (let n = 1; n <= 9; n++) drawers[n] = { body: null, risen: false, change: null, seal: false };
    const registry = [];
    slots.slice(0, 6).forEach((n, i) => { const b = body(names[i], i, 780 + i * 85 + Math.floor(rng() * 40), !!told[i]); b.n = n; drawers[n].body = b; registry.push(b); });
    const incoming = names.slice(6).map((nm, i) => body(nm, 6 + i, 0, false));
    const duty = { doctor: pick(STAFF.doctor), orderly: shuffle(STAFF.orderly).slice(0, 2), police: pick(STAFF.police) };
    const costume = { doctor: { coat: '#dfe3df', top: 'medcap' }, orderly: { coat: '#3f7f7a', top: 'beanie' }, police: { coat: '#1f2c45', top: 'police' } };
    const staffLook = {}; [duty.doctor, ...duty.orderly, duty.police].forEach(nm => { staffLook[nm] = face(false); });
    const KINLOOK = [{ top: 'ushanka', coat: '#4a4637' }, { top: 'kerchief', coat: '#6b5140', back: 'kerchief' }, { top: 'hat', coat: '#5a4a38' }, { top: 'pompom', coat: '#2f5d50' }, { top: 'fringe', coat: '#5b6470', back: 'hood' }, { top: 'part', coat: '#8a2a30', back: 'long', scarf: '#c9b68a' }];

    // Первый всегда живой, второй всегда явный чужой.
    const visits = [false, true, ...shuffle([1, 1, 1, 0, 0, 0, 0])].map((fake, i) => ({ fake: !!fake, time: TIMES[i] }));
    const obvious = shuffle(OBVIOUS), subtle = shuffle(SUBTLE);
    visits.filter(v => v.fake).forEach((v, k) => { v.tell = k === 0 || (k === 1 && rng() < .4) ? obvious.pop() : subtle.pop(); });
    let orderlies = 0, kins = visits.filter(v => v.tell === 'unknown').length, kin = shuffle(KIN), kinLooks = shuffle(KINLOOK);
    visits.forEach((v, i) => {
      const pool = ['doctor', 'police'].concat(kins < 5 ? ['relative', 'relative'] : [], orderlies < 3 && !v.fake ? ['orderly', 'orderly'] : []);
      v.role = v.tell === 'dupe' ? 'orderly' : v.tell === 'unknown' ? 'relative' : v.tell === 'offduty' ? pick(['doctor', 'orderly', 'police']) : i === 0 ? 'orderly' : pick(pool);
      if (v.role === 'orderly' && !v.fake) orderlies++;
      if (v.role === 'relative' && v.tell !== 'unknown') kins++;
    });
    shuffle(visits.filter((v, i) => !v.fake && i > 0)).slice(0, 2).forEach((v, k, a) => { v.odd = pick((v.role === 'relative' ? ['crying', 'rednose'] : ['blood', 'rednose']).filter(o => !k || o !== a[0].odd)); });
    visits.forEach(v => {
      if (v.role === 'relative') { const [nm, rel, f] = kin.pop(); v.name = nm; v.rel = rel; v.female = !!f; const kl = kinLooks.pop(); v.look = { ...face(!!f), ...kl, back: kl.back || (f ? 'long' : null), beard: !f && rng() < .3 }; }
      else { v.name = v.tell === 'offduty' ? pick(STAFF[v.role].filter(n => ![duty.doctor, ...duty.orderly, duty.police].includes(n))) : v.role === 'orderly' ? pick(duty.orderly) : duty[v.role];
        v.look = { ...(staffLook[v.name] || face(false)), ...costume[v.role] }; }
      if (v.role === 'orderly') v.bring = v.tell === 'dupe' ? pick(registry) : incoming.pop();
      else if (v.role === 'relative') v.target = pick(registry.filter(b => b.told === (v.tell !== 'unknown')));
      else v.target = pick(registry);
      if (v.tell === 'corpse') { v.corpse = pick(registry); v.look = { ...v.corpse.look, coat: v.look.coat }; }
      v.breath = v.tell !== 'nobreath';
      v.line = v.odd ? ODD[v.odd][0] : fresh(v.role, LINES[v.role]).replace('{его}', v.target && v.target.female ? 'её' : 'его').replace('{он}', v.target && v.target.female ? 'она' : 'он').replace('{ла}', v.female ? 'ла' : '');
    });
    // Изменения в холодильной: первое явное, всего шесть за ночь, ящик 10 не раньше четвёртого часа.
    const plan = Array(9).fill(null), more = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5);
    plan[0] = pick(['ajar', 'foot']);
    let extra = false; more.forEach(r => { const pool = ['ajar', 'foot', 'frost', 'tag', 'tag', 'frost'].concat(!extra && r >= 3 ? ['extra'] : []); plan[r] = pick(pool); if (plan[r] === 'extra') extra = true; });

    const g = { visits, registry, drawers, duty, plan, i: -1, phase: 'idle', risen: 0, refused: [], saved: 0, extra: false, log: [], rounds: [], ending: null };
    g.visit = () => visits[g.i];
    g.clock = () => clock(g.i < 0 ? 1320 : visits[g.i].time + (g.phase === 'room' || g.phase === 'idle' ? 20 : 0));
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === visits.length - 1) { finish(); return null; }
      g.i++; g.phase = 'door'; return g.visit();
    };
    const occupied = () => Object.keys(drawers).map(Number).filter(n => drawers[n].body && !drawers[n].risen);
    // Опечатанный ящик сам уже не откроется, поэтому пломба в тихий час не пропадает зря.
    const loose = () => occupied().filter(n => !drawers[n].seal);
    function rise(n) { drawers[n].risen = true; drawers[n].change = null; g.risen++; if (g.risen >= 3) finish(); return n; }
    g.decide = open => {
      if (g.phase !== 'door') return null;
      const v = g.visit(); let text;
      g.log.push({ v, open, time: clock(v.time) });
      if (!open) {
        if (!v.fake) g.refused.push(v);
        text = v.fake ? fresh('gone', ['Ты не открываешь. Кто-то снаружи пишет пальцем по замёрзшему стеклу. Буквы получаются твоего имени.', 'Ты не открываешь. Стук повторяется, уже изнутри, со стороны ящиков. Один раз.', 'Ты не открываешь. За дверью говорят: «Тогда я подожду со всеми». И уходят.', 'Ты не открываешь. За дверью долго дышат в замочную скважину. Пара от дыхания нет.', 'Ты не открываешь. Шаги уходят не к машине, а вдоль стены, к окну холодильной.'])
          : fresh('left', ['Ты не открываешь. Снаружи закуривают, спички гаснут одна за другой. Потом хлопает дверца машины.', 'Ты не открываешь. Человек просовывает под дверь бумагу и уходит. Бумага настоящая.', 'Ты не открываешь. Кто-то садится на крыльцо и сидит, пока его не заносит по колено. Потом встаёт.', 'Ты не открываешь. Человек стучит ещё, ругается и уходит в метель.', 'Ты не открываешь. За дверью долго стоят, потом машина уезжает.']);
      } else if (v.fake) {
        const n = rise(pick(loose().length ? loose() : occupied()));
        text = fresh('in', ['Ты открываешь. В коридоре никого, только мокрые следы ведут в холодильную.', 'Ты открываешь. Мимо проходит холод, и лампы в коридоре гаснут по одной до самой холодильной.', 'Ты открываешь. На пороге лежит бирка с верёвкой, без имени. За спиной лязгает железо.']) + ' Ящик ' + n + ' открыт и пуст.';
      } else {
        g.saved++;
        if (v.bring) { const free = Object.keys(drawers).map(Number).filter(n => !drawers[n].body); const n = free[0]; v.bring.n = n; v.bring.time = v.time; drawers[n].body = v.bring; registry.push(v.bring);
          text = 'Живой человек. ' + v.name + ' закатывает каталку. Ты записываешь в журнал: ' + v.bring.name + ', ящик ' + n + '.'; }
        else text = 'Живой человек. ' + (v.role === 'relative' ? fresh('kin', ['Долго стоит у ящика, потом тихо уходит.', 'Поправляет бирку, как поправляют воротник, и благодарит тебя.', 'Просит стул. Сидит минут десять и ничего не говорит.', 'Спрашивает, не холодно ли там. Ты говоришь, что нет.']) : v.name + ' ' + fresh('job', ['делает что нужно, расписывается и уходит.', 'долго пишет в блокнот, потом просит чаю и пьёт его стоя.', 'закрывает ящик, крестится и уходит, не оборачиваясь.', 'смотрит, хмурится, говорит «так и думал» и уходит.']));
      }
      if (!g.ending) { g.phase = 'room'; round(); }
      return { text, scare: open && OBVIOUS.includes(v.tell), fake: v.fake };
    };
    function round() {
      let type = plan[g.i], n = null;
      if (type && type !== 'extra' && !loose().length) type = null;
      if (type === 'extra') { g.extra = true; n = 10; }
      else if (type) { n = pick(loose()); const d = drawers[n]; d.change = type;
        if (type === 'tag') d.fakeTag = short(pick(DEAD.filter(x => !registry.some(b => b.name === x)))); }
      g.change = type ? { type, n } : null;
    }
    g.seal = n => {
      if (g.phase !== 'room') return null;
      const c = g.change; let text;
      g.rounds.push({ change: c, seal: n, time: g.clock() });
      if (drawers[n]) drawers[n].seal = true;
      if (c && n === c.n) { text = 'Ты ставишь пломбу на ящик ' + n + '. Внутри что-то бьётся и затихает.'; if (c.n === 10) g.extra = false; else drawers[n].change = null; }
      else if (c) { const m = c.n === 10 ? pick(loose().length ? loose() : occupied()) : c.n; if (c.n === 10) g.extra = false; rise(m);
        text = (n ? 'Пломба на ящике ' + n + ' удержит его, но дело было в другом. ' : 'Ты ничего не опечатываешь. ') + 'Под утро ' + (c.n === 10 ? 'ящик 10 исчезает, а ящик ' + m : 'ящик ' + m) + ' открывается изнутри. Он пуст.'; }
      else text = n ? 'Ты ставишь пломбу на ящик ' + n + ' впрок. Этот час был спокойным, а ящик теперь не откроется сам.' : fresh('calm', ['Ты ничего не опечатываешь. Всё тихо. Этот час был спокойным.', 'Ты обходишь ящики и гасишь фонарь. Ничего. Только капает с потолка.', 'Девять ящиков, девять раз тишина. Ты возвращаешься к столу.']);
      g.change = null;
      if (!g.ending) g.phase = 'idle';
      return { text, ok: !c || n === c.n };
    };
    function finish() {
      g.phase = 'end';
      g.ending = g.risen >= 3 ? 'tenant' : g.risen ? 'empty' : g.refused.length >= 3 ? 'shut' : 'dawn';
    }
    return g;
  }
  const ENDINGS = {
    dawn: ['Утренняя смена', '06:00. Врач принимает смену, пересчитывает ящики, сверяет бирки. «Все на месте. Тихая ночь?» Ты киваешь. Руки до сих пор не согрелись.'],
    shut: ['Закрытая дверь', '06:00. Все ящики на месте. Но в журнале жалобы: родных не пустили, санитар замёрз в машине, врача ждали до утра. Тебя увольняют. Ты не споришь.'],
    empty: ['Пустые ящики', '06:00. Врач пересчитывает ящики. Некоторые пусты, бирки валяются на полу. «Где они?» Ты не знаешь. Где-то в городе знают уже другие.'],
    tenant: ['Новый постоялец', 'Холодно. Темно. Ты не можешь пошевелиться. Снаружи кто-то пишет в журнал твоё имя. Ящик номер десять. Дверца закрывается.']
  };
  const api = { TELLS, CHANGES, ODD, ROLE, ENDINGS, createGame, short };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
