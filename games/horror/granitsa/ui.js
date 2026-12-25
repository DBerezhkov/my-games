(function () {
  const $ = id => document.getElementById(id), { RULES, TELLS, ENDINGS, createGame, fmt, late } = Game, WAIT = () => 30 - 2 * g.i;
  const ODD = { late: v => 'паспорт просрочен на ' + late(v.expiry) + ' дн., по правилам можно', child: () => 'спящая дочка сзади', old: () => 'год рождения из двадцатых, это не запрещено' };
  let g, wait = 0, honked = false, last = Date.now(), busy = false;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, eng, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 1.2; v.gain.value = .07; l.frequency.value = .07; d.gain.value = 220;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
    const h = ac.createOscillator(), hv = ac.createGain(); h.frequency.value = 50; hv.gain.value = .02; h.connect(hv).connect(out); h.start();
    eng = ac.createGain(); eng.gain.value = 0; const e = ac.createOscillator(), ef = ac.createBiquadFilter(); e.type = 'sawtooth'; e.frequency.value = 34; ef.frequency.value = 160; e.connect(ef).connect(eng).connect(out); e.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const engine = on => { if (ac) eng.gain.linearRampToValueAtTime(on ? .12 : 0, ac.currentTime + 1.5); };
  const honk = () => { hit(0, 392, .5, .25, 'square', 380); hit(0, 415, .5, .2, 'square', 400); };

  const btn = (id, t) => { $(id).hidden = !t; $(id).textContent = t || ''; };
  // Телеграммы висят над кнопками до утра: новые правила важнее старых.
  function wire() {
    const now = g.phase === 'car' ? g.news() : [], known = g.known();
    $('wire').innerHTML = known.map(w => `<span class="${now.includes(w) ? 'new' : ''}">${now.includes(w) ? 'Пришла телеграмма' : 'Телеграмма'}: ${w.dest ? 'в ' + w.dest + ' не пускать никого' : 'угнана ' + w.plate}</span>`).join('');
    if (now.length) for (let i = 0; i < 9; i++) hit(.6 + i * .09, 1500, .03, .15, 'square');
    return now.map(w => 'Телеграмма: ' + w.text + ' ').join('');
  }
  function draw(v) {
    Shell.mood(Math.max(0, g.i) / 9, g.dark / 3);
    $('time').textContent = g.clock(); $('lamps').textContent = 'Фонари: ' + (3 - g.dark) + ' из 3';
    $('scene').innerHTML = Art.scene(v, g.dark); $('mon').innerHTML = Art.monitor(v, g.clock());
    $('pass').innerHTML = v ? Art.passport(v, Game) : '<p class="empty">Стол пуст. Документов нет.</p>';
    $('perm').hidden = !(v && v.permit); $('perm').innerHTML = v && v.permit ? Art.permit(v) : '';
  }
  function start() {
    audio(); g = createGame(); busy = false; closeAll(); $('over').hidden = true;
    draw(null); wire(); $('say').textContent = 'Пост на лесной дороге. Метель. Прочитай правила, они на стене. Первая машина уже моргает фарами.';
    btn('a', 'Позвать машину'); btn('b', '');
  }
  function next() {
    if (busy) return; closeAll();
    const v = g.next(); if (!v) return end();
    draw(v); wait = WAIT(); honked = false; engine(true); hit(0, 60, .8, .3, 'triangle', 40);
    $('say').textContent = wire() + '«' + v.line + '»'; btn('a', 'Пропустить'); btn('b', 'Развернуть');
  }
  function decide(pass) {
    if (busy) return; const v = g.visit(), r = g.decide(pass); if (!r) return;
    closeAll(); engine(false);
    if (pass) { hit(0, 90, .25, .5); rasp(0, 600, .15, .4); hit(.3, 200, 1.2, .15, 'triangle', 320); } else { hit(0, 520, .18, .25, 'square'); hit(.25, 520, .18, .25, 'square'); }
    const after = () => {
      busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; draw(null);
      if (r.fake && pass) { rasp(0, 3000, .4, .4); hit(.1, 70, 1.4, .5, 'sawtooth', 40); }
      if (g.phase === 'end') return end();
      $('say').textContent = r.text; btn('a', g.i === g.visits.length - 1 ? 'Дождаться утра' : 'Позвать машину'); btn('b', '');
    };
    if (r.scare) { busy = true; $('scare').innerHTML = Art.scare(v); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else after();
  }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!g || g.phase !== 'car' || busy || honked) return;
    wait -= dt; if (wait <= 0) { honked = true; honk(); $('say').textContent = '«' + g.visit().line + '» Сигналит: «Долго ещё, командир?»'; }
  }, 200);

  function closeAll() { $('panel').hidden = true; $('big').hidden = true; $('big').innerHTML = ''; }
  function rules() {
    if (!$('panel').hidden) return closeAll();
    $('panel').innerHTML = '<button class="x">Закрыть</button><h2>Правила на сегодня</h2><ol>' + RULES.map(r => `<li>${r}</li>`).join('') + '</ol>' + (g && g.known().length ? '<h2>Телеграммы этой ночи</h2><ul>' + g.known().map(w => `<li>${w.text}</li>`).join('') + '</ul>' : '') + '<p>Фонари за будкой. Пропустишь чужого - один гаснет. Погаснут все три - тебя сменят. Не человек.</p>';
    $('panel').hidden = false; $('panel').querySelector('.x').onclick = closeAll;
  }
  // Нажатие на документ или окно открывает его крупно: на телефоне иначе не разглядеть.
  function zoom(el) { if (busy || !el.querySelector('svg')) return; $('big').innerHTML = el.innerHTML; $('big').hidden = false; hit(0, 900, .04, .1, 'square'); }
  function end() {
    engine(false); closeAll(); const [t, d] = ENDINGS[g.ending]; if (g.ending !== 'morning') hit(0, 55, 2.5, .5, 'sawtooth', 30);
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('granitsa') || '[]'), g.ending])]; localStorage.setItem('granitsa', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    $('time').textContent = g.ending === 'guard' ? g.clock() : '06:00';
    $('over').hidden = false; $('over').scrollTop = 0;
    $('over').firstElementChild.innerHTML = `<h1>${t}</h1><p>${d}</p><p>Пропущено людей: ${g.passed.length}. Развёрнуто людей: ${g.refused.length}${g.refused.length ? ' (' + g.refused.map(v => v.name[0] + ' ' + v.name[1]).join(', ') + ')' : ''}. Чужих на дороге: ${g.dark}.<br>Концовок найдено: ${f.length} из 4.</p><h2>Кто был у окна</h2><ul>` +
      g.log.map(({ v, pass, time }) => `<li class="${pass === v.fake ? 'bad' : ''}">${time} ${v.name[0]} ${v.name[1]}: ${v.fake ? 'чужой (' + TELLS[v.tell] + ')' : 'человек' + (v.odd ? ' (' + ODD[v.odd](v) + ')' : '')}, ${pass ? 'пропущен' : 'развёрнут'}</li>`).join('') +
      '</ul><p><button class="main" id="start">Ещё одна смена</button></p>';
    $('start').onclick = start;
  }
  $('a').onclick = () => g.phase === 'car' ? decide(true) : next();
  $('b').onclick = () => decide(false);
  $('bRules').onclick = rules;
  $('big').onclick = closeAll;
  ['scene', 'pass', 'perm', 'mon'].forEach(id => { $(id).onclick = () => zoom($(id)); });
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('over').firstElementChild.innerHTML = '<h1>Пограничный пост</h1><p>Лесная дорога, ночная смена, метель. До утра через твой пост проедут десять машин.</p><p>Каждый водитель подаёт в окно паспорт, а кто едет в Северный, ещё и пропуск. Сверяй лицо с фото, даты с правилами, номер и салон на мониторе.</p><p>Людей пропускай: развернёшь, и они останутся в лесу. Чужих разворачивай: они похожи на людей, но где-то ошибаются. Пропустишь чужого, и за будкой погаснет фонарь. Погаснут три, и смена кончится.</p><p>Среди ночи придут телеграммы. Они меняют правила прямо посреди смены: то, что было можно, станет нельзя.</p><p>Нажми на окно или документ, чтобы рассмотреть крупно.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p><p><button class="main" id="start">Заступить на смену</button></p>';
  $('start').onclick = start;
})();
