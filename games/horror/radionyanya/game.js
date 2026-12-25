// Правила игры без интерфейса: ночь, радионяня, голоса, последствия.
(function (root) {
  const PARENT = 'Саша';
  const WORDS = ['мама', 'папа', 'Топа', 'пить', 'ам', 'ещё', 'нет', 'да', 'бах', 'больно', 'жарко', 'темно', 'иди', 'сюда', 'спать', 'кака', 'би-би', 'ку-ку', 'кот', 'баба'];
  // Настоящие события: что слышно, какая волна, что видно в камеру и что ты находишь в детской.
  const REAL = {
    cry: { say: ['[плач, голос детский] мама-а... мама...', '[плач, голос детский] папа-а... папа...', '[плач, голос детский] мама... нет... мама...'], wave: 'child', pose: 'sit', help: 'Миша сидит в кроватке весь в слезах. Ты качаешь его, пока он не засыпает.', miss: 'Плач долго не стихает. Потом Миша засыпает сам, всхлипывая.' },
    fever: { say: ['[хнычет, голос детский] жарко... пить...', '[хнычет, голос детский] мама... пить... ещё...', '[хнычет, голос детский] жарко... больно...'], wave: 'child', pose: 'lie', help: 'Лоб горячий. Ты даёшь воды и сироп. Миша засыпает у тебя на руке.', miss: 'Миша хнычет до хрипоты. Утром у него будет жар.' },
    cough: { say: ['[кашель, голос детский] [кашель] ...папа...', '[кашель, голос детский] пить... [кашель]', '[кашель, голос детский] мама... [кашель] больно...'], wave: 'child', pose: 'sit', help: 'Миша кашляет. Ты поишь его тёплой водой и поправляешь подушку.', miss: 'Кашель долго не прекращается. Тебя никто не зовёт ещё раз.' },
    fall: { say: ['[грохот] [плач, голос детский] бах! больно!', '[грохот] [плач, голос детский] мама! бах! мама!'], wave: 'crash', pose: 'floor', help: 'Миша на полу у кроватки. Шишка небольшая. Ты укладываешь его обратно.', miss: 'Плач на полу затихает. Миша засыпает прямо там, на холодном полу.' },
    call: { say: ['[голос детский] мама! иди сюда!', '[голос детский] папа! сюда! папа!', '[голос детский] ку-ку! мама! иди!'], wave: 'child', pose: 'stand', help: 'Миша стоит в кроватке и тянет к тебе руки. Ему просто было страшно одному.', miss: 'Миша зовёт ещё дважды. Потом садится и молчит.' },
    dark: { say: ['[шёпот, голос детский] мама... темно...', '[шёпот, голос детский] темно... иди... темно...'], wave: 'quiet', pose: 'stand', help: 'Миша стоит в кроватке и молча смотрит в угол. Там пусто. Ты включаешь ночник.', miss: 'Шёпот стихает. В радионяне долго слышно, как он дышит.' },
    topa: { say: ['[голос детский] Топа бах! Топа!', '[голос детский] мама! Топа бах!', '[голос детский] Топа нет! Топа, иди!'], wave: 'child', pose: 'topa', help: 'Топа упал за кроватку. Ты поднимаешь медведя, Миша обнимает его и сразу засыпает.', miss: 'Миша плачет по Топе, пока не устаёт плакать.' }
  };
  const ODD = { dark: 'шептал и смотрел в угол', topa: 'звал медведя, а не тебя' };
  // Подделки: tell - чем выдают себя; голос всегда зовёт тебя к детской.
  const FAKE = {
    figure: { say: ['[голос детский] мама... иди сюда...'], wave: 'child', pose: 'figure' },
    glow: { say: ['[голос детский] папа! иди!'], wave: 'child', pose: 'glow' },
    words: { say: ['[голос детский] мама, мне страшно', '[голос детский] папа, открой дверь', '[голос детский] мама, там дядя', '[голос детский] папа, я замёрз'], wave: 'child', pose: null },
    long: { say: ['[голос детский] Мамочка, подойди, пожалуйста, ко мне, я хочу тебе кое-что показать.', '[голос детский] Папа, я проснулся, и мне кажется, что под кроваткой кто-то есть.', '[голос детский] Не бойся, просто открой дверь и зайди, я тебя очень жду.'], wave: 'child', pose: null },
    name: { say: ['[голос детский] ' + PARENT + '! ' + PARENT + ', иди сюда.', '[голос детский] ' + PARENT + '... ' + PARENT + '... сюда.'], wave: 'child', pose: null },
    adult: { say: ['[плач, голос взрослый] мама-а... мама...', '[голос взрослый] папа! иди сюда!'], wave: 'adult', pose: null },
    empty: { say: ['[голос детский] мама, иди сюда', '[голос детский] папа... спать... иди'], wave: 'child', pose: 'empty' },
    asleep: { say: ['[плач, голос детский] мама! мама!', '[голос детский] иди! иди сюда!'], wave: 'child', pose: 'asleep' }
  };
  const TELLS = {
    figure: 'на камере над кроваткой кто-то высокий', glow: 'на камере у «Миши» светятся глаза', words: 'слова, которых Миша не знает',
    long: 'длинная взрослая фраза', name: 'звал тебя по имени', adult: 'голос взрослый', empty: 'на камере кроватка пустая', asleep: 'на камере Миша крепко спит'
  };
  const OBVIOUS = ['figure', 'glow'], SUBTLE = ['words', 'long', 'name', 'adult', 'empty', 'asleep'];
  const TIMES = [1395, 1425, 1460, 1490, 1525, 1560, 1590, 1625, 1660, 1690, 1725, 1760];
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function createGame(rng = Math.random) {
    const pick = a => a[Math.floor(rng() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Фразы не повторяются, пока не выйдут все.
    const bags = {}, fresh = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
    const kinds = [false, true].concat(shuffle([false, false, false, false, false, false, true, true, true, true]));
    const reals = ['cry'].concat(shuffle(Object.keys(REAL).filter(k => k !== 'cry'))), obvious = shuffle(OBVIOUS), subtle = shuffle(SUBTLE);
    let r = 0, f = 0;
    const events = kinds.map((fake, i) => {
      const e = { fake, time: TIMES[i] };
      if (!fake) { e.type = reals[r++]; const R = REAL[e.type]; e.say = pick(R.say); e.wave = R.wave; e.pose = R.pose === 'lie' || rng() < .6 || e.type === 'topa' ? R.pose : null; }
      else { e.tell = f === 0 || (f === 1 && rng() < .4) ? obvious.pop() : subtle.pop(); f++; const F = FAKE[e.tell]; e.say = pick(F.say); e.wave = F.wave; e.pose = F.pose; }
      return e;
    });
    // Оно запоминает, что Миша кричал этой ночью, и повторяет. Выдаёт его только камера.
    events.forEach((e, i) => { if (['empty', 'asleep'].includes(e.tell) && rng() < .6) { const was = pick(events.slice(0, i).filter(x => !x.fake)); e.say = was.say; e.wave = was.wave; e.echo = true; } });
    const g = { events, i: -1, phase: 'idle', fear: 0, missed: 0, helped: 0, log: [], ending: null };
    g.event = () => events[g.i];
    g.clock = () => clock(g.i < 0 ? 1380 : events[g.i].time);
    g.next = () => {
      if (g.phase !== 'idle') return null;
      if (g.i === events.length - 1) { finish(); return null; }
      g.i++; g.phase = 'call';
      return g.event();
    };
    g.decide = go => {
      if (g.phase !== 'call') return null;
      const e = g.event();
      g.log.push({ type: e.type, tell: e.tell, fake: e.fake, echo: e.echo, went: go, time: clock(e.time), say: e.say });
      g.phase = 'idle';
      let text, scare = false;
      if (e.fake && go) {
        g.fear++; scare = OBVIOUS.includes(e.tell);
        text = fresh('go', ['Ты идёшь по тёмному коридору. В детской тихо: Миша спит, обняв Топу. Он не звал. За спиной, в коридоре, что-то медленно выпрямляется.',
          'Дверь детской закрыта. Ты открываешь: Миша спит. А на пустой кухне за твоей спиной скрипит стул.',
          'В коридоре пахнет сырой землёй. Миша спит и не звал тебя. Возвращаясь, ты слышишь шаги за собой, шаг в шаг.']);
        if (g.fear >= 3) finish();
      } else if (e.fake) text = fresh('stay', ['Из динамика идёт колыбельная. Ты такой не знаешь.', 'Скрипит половица в коридоре, у самой кухни. Потом шаги уходят обратно.', 'Голос зовёт ещё раз. Потом в радионяне кто-то тихо смеётся. Не детским смехом.', 'Голос замолкает на полуслове. В детской ровно сопит Миша.', 'Радионяня шипит. Кто-то долго дышит прямо в микрофон.']);
      else if (go) { g.helped++; text = REAL[e.type].help; }
      else { g.missed++; text = REAL[e.type].miss; }
      return { text, scare, fake: e.fake };
    };
    function finish() {
      g.phase = 'end';
      g.ending = g.fear >= 3 ? 'lullaby' : g.missed >= 3 ? 'silent' : g.fear === 0 && g.missed === 0 ? 'word' : 'morning';
    }
    return g;
  }
  const ENDINGS = {
    morning: ['Утро', '06:00. Светает. Миша топает на кухню, тащит Топу за лапу и обнимает тебя за ногу. В коридоре никого.'],
    word: ['Новое слово', '06:00. Миша прибегает на кухню, обнимает тебя и говорит слово, которого нет на холодильнике: «люблю».'],
    silent: ['Он больше не зовёт', '06:00. Миша проснулся и тихо сидит в кроватке. Звать тебя он больше не пробует.'],
    lullaby: ['Кто-то укладывает его вместо тебя', 'В коридоре тебя больше не отпускают. Из радионяни на кухне слышно, как в детской поют колыбельную. Твоим голосом.']
  };
  const api = { PARENT, WORDS, REAL, FAKE, TELLS, ODD, ENDINGS, createGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
