(function () {
  const $ = id => document.getElementById(id), { RULES, TELLS, ENDINGS, createGame } = Game, WAIT = () => 34 - 2 * g.i;
  const ODD = { drunk: 'пьяный и без пропуска, но жилец', cleaner: 'уборщица, есть в памятке', guest: 'гость к жильцу' };
  let g, wait = 0, knocked = false, last = Date.now(), busy = false;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.3; v.gain.value = .06; l.frequency.value = .08; d.gain.value = 200;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
    // Гудит лампа дневного света.
    const h = ac.createOscillator(), hf = ac.createBiquadFilter(), hv = ac.createGain(); h.type = 'sawtooth'; h.frequency.value = 100; hf.frequency.value = 400; hv.gain.value = .012; h.connect(hf).connect(hv).connect(out); h.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const door = () => { rasp(0, 700, .9, .35); hit(0, 1320, .6, .12, 'triangle', 1300); rasp(.2, 300, 1.2, .25); };
  const jingle = () => { for (let i = 0; i < 5; i++) hit(i * .06, 2400 + Math.random() * 1400, .2, .12, 'triangle'); };

  const btn = (id, t) => { $(id).hidden = !t; $(id).textContent = t || ''; };
  function phone() {
    const on = g.phase === 'desk' && !!g.visit().room; btn('c', on ? 'Позвонить в ' + g.visit().room + ' (осталось: ' + g.calls + ')' : ''); $('c').disabled = !g.canRing();
  }
  function ring() {
    if (busy || !g) return; const r = g.ring(); if (!r) return; closeAll(); phone(); wait += 8; knocked = false;
    for (let i = 0; i < 2; i++) hit(i * .7, 425, .45, .12, 'sine', 424);
    if (r.kind === 'dead') { hit(1.5, 950, .3, .1, 'sine', 949); hit(1.8, 1400, .3, .1, 'sine', 1399); } else if (r.kind === 'breath') { rasp(1.6, 420, 1.2, .5); rasp(3, 380, 1.4, .5); } else if (r.kind === 'home') rasp(1.5, 2200, .25, .25); else hit(1.4, 425, .45, .12, 'sine', 424);
    $('say').textContent = r.text;
  }
  function draw(v) {
    Shell.mood(Math.max(0, g.i) / 9, g.red.length / 3); phone();
    $('time').textContent = g.clock(); $('red').textContent = g.red.length ? 'Красных окон: ' + g.red.length : '';
    $('scene').innerHTML = Art.scene(v); $('keys').innerHTML = Art.keys(g, v && v.room); $('log').innerHTML = Art.logbook(g, v); $('house').innerHTML = Art.building(g);
    $('card').hidden = !v; $('card').innerHTML = v ? Art.card(v.room && g.people[v.room]) : '';
  }
  function start() {
    audio(); g = createGame(); busy = false; closeAll(); $('over').hidden = true;
    draw(null); $('say').textContent = 'Вахта общежития, ночь, метель. Прочитай памятку и запомни, чьи ключи висят на доске.';
    btn('a', 'Ждать'); btn('b', '');
  }
  function next() {
    if (busy) return; closeAll();
    const v = g.next(); if (!v) return end();
    draw(v); wait = WAIT(); knocked = false; door();
    $('say').textContent = '«' + v.line + '»'; btn('a', v.kind === 'resident' || v.kind === 'drunk' ? 'Выдать ключ' : 'Впустить'); btn('b', 'Отказать');
  }
  function decide(give) {
    if (busy) return; const v = g.visit(), r = g.decide(give); if (!r) return;
    closeAll();
    if (give) jingle(); else { hit(0, 160, .3, .4, 'square', 120); rasp(.1, 700, .6, .3); }
    const after = () => {
      busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; draw(null);
      if (r.fake && give) { hit(0, 82, 2, .45, 'sawtooth', 41); hit(0, 87, 2, .35, 'sawtooth', 43); }
      if (g.phase === 'end') return end();
      $('say').textContent = r.text; btn('a', g.i === g.visits.length - 1 ? 'Дождаться утра' : 'Ждать'); btn('b', '');
    };
    if (r.scare) { busy = true; $('scare').innerHTML = Art.scare(v); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else after();
  }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!g || g.phase !== 'desk' || busy || knocked) return;
    wait -= dt; if (wait <= 0) { knocked = true; hit(0, 140, .15, .5); hit(.25, 140, .15, .5); $('say').textContent = '«' + g.visit().line + '» Стучит по стойке: «Ну? Холодно же».'; }
  }, 200);

  function closeAll() { $('panel').hidden = true; $('big').hidden = true; $('big').innerHTML = ''; }
  function rules() {
    if (!$('panel').hidden) return closeAll();
    $('panel').innerHTML = '<button class="x">Закрыть</button><h2>Памятка дежурному</h2><ol>' + RULES.map(r => `<li>${r}</li>`).join('') + '</ol><p>Дашь ключ чужому, и окно его комнаты на фасаде станет тёмно-красным. Три красных окна - и дежурить будешь уже не ты.</p>';
    $('panel').hidden = false; $('panel').querySelector('.x').onclick = closeAll;
  }
  // Нажатие на картинку открывает её крупно: на телефоне иначе не разглядеть.
  function zoom(el) { if (busy || !el.querySelector('svg')) return; $('big').innerHTML = el.innerHTML; $('big').hidden = false; hit(0, 900, .04, .1, 'square'); }
  function end() {
    closeAll(); const [t, d] = ENDINGS[g.ending]; if (g.ending !== 'morning') hit(0, 55, 2.5, .5, 'sawtooth', 30);
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('obshaga') || '[]'), g.ending])]; localStorage.setItem('obshaga', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    $('time').textContent = g.ending === 'newduty' ? g.clock() : '06:00';
    const who = v => v.kind === 'guest' ? 'гость ' + v.name[0] + ' к ' + v.room : v.kind === 'cleaner' ? v.name[0] + ', персонал' : v.name[0] + ', ' + v.room;
    $('over').hidden = false; $('over').scrollTop = 0;
    $('over').firstElementChild.innerHTML = `<h1>${t}</h1><p>${d}</p><p>Пущено людей: ${g.saved.length}. Ночевали в сугробе: ${g.refused.length}${g.refused.length ? ' (' + g.refused.map(v => v.name[0]).join(', ') + ')' : ''}. Красных окон: ${g.red.length}.<br>Концовок найдено: ${f.length} из 4.</p><h2>Кто стоял у стойки</h2><ul>` +
      g.done.map(({ v, give, time }) => `<li class="${give === v.fake ? 'bad' : ''}">${time} ${who(v)}: ${v.fake ? 'чужой (' + TELLS[v.tell] + ')' : 'человек' + (ODD[v.kind] ? ' (' + ODD[v.kind] + ')' : '')}, ${give ? 'пущен' : 'отказано'}</li>`).join('') +
      '</ul><p><button class="main" id="start">Ещё одна ночь</button></p>';
    $('start').onclick = start;
  }
  $('a').onclick = () => g.phase === 'desk' ? decide(true) : next();
  $('b').onclick = () => decide(false);
  $('c').onclick = ring;
  $('bRules').onclick = rules;
  $('big').onclick = closeAll;
  ['scene', 'card', 'log', 'keys', 'house'].forEach(id => { $(id).onclick = () => zoom($(id)); });
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('over').firstElementChild.innerHTML = '<h1>Дежурный по общежитию</h1><p>Старое общежитие, ночная вахта, метель. До утра к стойке подойдут десять человек: жильцы за ключами, гости, персонал.</p><p>За спиной доска с ключами, на столе журнал и карточка из картотеки. Сверяй лицо с фото, ключ с доской, подпись с карточкой, а всё вместе с памяткой.</p><p>Сомневаешься - звони в комнату по внутреннему телефону. Он соединит всего три раза за ночь.</p><p>Людей пускай: в метель на крыльце до утра не дожить. Чужим ключ не давай: они похожи на жильцов, но где-то ошибаются. Дашь ключ чужому, и окно на фасаде станет тёмно-красным. Три таких окна - конец.</p><p>Нажми на любую картинку, чтобы рассмотреть крупно.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p><p><button class="main" id="start">Заступить на вахту</button></p>';
  $('start').onclick = start;
})();
