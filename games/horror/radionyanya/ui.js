(function () {
  const $ = id => document.getElementById(id), { PARENT, WORDS, TELLS, ODD, ENDINGS, createGame } = Game;
  let g, panel = null, busy = false, last = Date.now(), t = 0, tick = 0, shown = 0;

  // --- Звук: холодильник, часы, шипение радионяни и голоса синтезируются ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    [50, 100].forEach((f, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f; v.gain.value = i ? .012 : .03; o.connect(v).connect(out); o.start(); });
    const s = noise(3), f = ac.createBiquadFilter(), v = ac.createGain(); s.loop = true; f.type = 'highpass'; f.frequency.value = 5000; v.gain.value = .015; s.connect(f).connect(v).connect(out); s.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t0 = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t0); o.frequency.exponentialRampToValueAtTime(to, t0 + len); v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.001, t0 + len); o.connect(v).connect(out); o.start(t0); o.stop(t0 + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t0 = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2; v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.001, t0 + len); s.connect(f).connect(v).connect(out); s.start(t0); }
  // Голос из динамика: детский тонкий, взрослый низкий. Плач - три всхлипа с дрожью.
  function voice(kind) {
    if (!ac) return;
    rasp(0, 3000, .25, .25);
    if (kind === 'crash') { rasp(.2, 220, .6, .9); hit(.2, 80, .5, .6); }
    if (kind === 'quiet') { for (let i = 0; i < 3; i++) rasp(.6 + i * .7, 2600, .45, .18); return; }
    const adult = kind === 'adult', base = adult ? 165 : 520;
    for (let i = 0; i < 3; i++) {
      const at = ac.currentTime + (kind === 'crash' ? 1 : .4) + i * .9, o = ac.createOscillator(), lfo = ac.createOscillator(), d = ac.createGain(), f = ac.createBiquadFilter(), v = ac.createGain();
      o.type = adult ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(base, at); o.frequency.linearRampToValueAtTime(base * 1.25, at + .25); o.frequency.linearRampToValueAtTime(base * .85, at + .7);
      lfo.frequency.value = 7; d.gain.value = base * .05; lfo.connect(d).connect(o.frequency);
      f.type = 'bandpass'; f.frequency.value = adult ? 700 : 1300; f.Q.value = .8;
      v.gain.setValueAtTime(.001, at); v.gain.exponentialRampToValueAtTime(adult ? .35 : .22, at + .08); v.gain.exponentialRampToValueAtTime(.001, at + .75);
      o.connect(f).connect(v).connect(out); o.start(at); lfo.start(at); o.stop(at + .8); lfo.stop(at + .8);
    }
  }

  const night = () => $('time').textContent = g.clock();
  const draw = () => $('kit').innerHTML = Art.kitchen({ fear: g.fear, call: g.phase === 'call' });
  const label = () => { [['fridge', 'Записка на холодильнике'], ['unit', 'Радионяня']].forEach(([i, t]) => { const e = $(i); if (e) e.setAttribute('aria-label', t); }); Shell.mood(Math.max(0, g.i) / 11, g.fear / 3); };
  function idle(text) { $('msg').textContent = text; $('go').textContent = g.i === g.events.length - 1 ? 'Дождаться утра' : 'Ждать'; label(); }

  function start() {
    audio(); g = createGame(); busy = false; panel = null;
    $('over').hidden = true; $('panel').hidden = true; $('mon').hidden = true; $('cam').innerHTML = '';
    draw(); night(); idle('Ночь. Ты на кухне, Миша спит в детской. Радионяня тихо шипит. Прочитай записку на холодильнике.');
  }
  function go() {
    if (busy || g.phase === 'end') return;
    if (g.phase === 'call') return look();
    closePanel();
    const e = g.next();
    if (!e) return end();
    night(); draw(); label(); rasp(0, 3000, .3, .3); hit(0, 1400, .08, .15, 'square');
    $('msg').textContent = 'Радионяня ожила.'; $('go').textContent = 'Посмотреть на радионяню';
  }
  function look() {
    if (busy || g.phase !== 'call' || !$('mon').hidden) return;
    $('cam').innerHTML = Art.cam(g.event().pose, g.clock()); $('mon').hidden = false; listen();
  }
  function listen() { shown = 0; $('say').textContent = ''; voice(g.event().wave); }
  function decide(goRoom) {
    if (busy) return; const e = g.event(), r = g.decide(goRoom); if (!r) return;
    closePanel(); $('mon').hidden = true; $('cam').innerHTML = '';
    const after = () => { busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; draw(); if (g.phase === 'end') end(); else idle(r.text); };
    if (goRoom) { for (let i = 0; i < 4; i++) hit(i * .45, 70, .14, .3); }
    if (r.scare) { busy = true; $('scare').innerHTML = Art.cam(e.pose, g.clock()); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else { if (r.fake && goRoom) { hit(1.8, 55, 1.8, .5); rasp(1.8, 180, 1.6, .4); } else if (r.fake) rasp(.2, 900, 1.2, .2); after(); }
  }
  function closePanel() { panel = null; $('panel').hidden = true; }
  function showNote() {
    if (panel) return closePanel();
    panel = 'note'; const p = $('panel'); p.hidden = false;
    p.innerHTML = '<button class="x">Закрыть</button><h2>Для бабушки (и для нас)</h2><p>Мише 3 года. Слова, которые он знает:</p><p>' + WORDS.map(w => `<span class="w">${w}</span>`).join('') + '</p>' +
      '<p>Других слов он пока не говорит.</p><ul><li>Говорит по 2-3 слова, длинных фраз не бывает.</li><li>Зовёт нас только «мама» или «папа». По имени не зовёт никогда, «' + PARENT + '» не выговаривает.</li>' +
      '<li>Голос тоненький, детский.</li><li>Спит только с медведем Топой. Если Топа упал, будет звать: «Топа бах».</li><li>Когда падает сам, говорит «бах».</li><li>Камера в детской иногда теряет сигнал. Если сигнал есть, смотри, что он делает.</li></ul>';
    p.querySelector('.x').onclick = closePanel;
  }
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  function end() {
    closePanel(); const [h, d] = ENDINGS[g.ending]; $('time').textContent = g.ending === 'lullaby' ? g.clock() : '06:00';
    if (g.ending === 'lullaby') { [392, 330, 349, 294].forEach((f, i) => hit(i * .6, f, .55, .15, 'triangle', f)); } else hit(0, 880, 1.2, .12, 'sine', 870);
    let found = []; try { found = JSON.parse(localStorage.getItem('radionyanya') || '[]'); if (!found.includes(g.ending)) found.push(g.ending); localStorage.setItem('radionyanya', JSON.stringify(found)); } catch (e) { found = [g.ending]; }
    screen(`<h1>${h}</h1><p>${d}</p><p>Помощь Мише: ${g.helped}. Зов без ответа: ${g.missed}. Страх в коридоре: ${g.fear} из 3.<br>Концовок найдено: ${found.length} из 4.</p><h2>Кто звал из детской</h2><ul>` +
      g.log.map(l => `<li class="${l.fake === l.went ? 'bad' : ''}">${l.time} ${l.fake ? 'не Миша (' + TELLS[l.tell] + (l.echo ? ', а слова он повторил за Мишей' : '') + ')' : 'Миша' + (ODD[l.type] ? ' (' + ODD[l.type] + ')' : '')}, ${l.went ? 'выбор: пойти в детскую' : 'выбор: остаться на кухне'}<br><small>${l.say}</small></li>`).join('') + '</ul>', 'Ещё одна ночь');
  }
  // Тик раз в 100 мс: печать расшифровки, волна, часы на кухне.
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now; t += dt;
    if (!g) return;
    if (++tick % 10 === 0 && g.phase !== 'end') hit(0, tick % 20 ? 1500 : 1800, .03, .05, 'square');
    if ($('mon').hidden) return;
    const e = g.event(), full = e.say;
    if (shown < full.length) { shown = Math.min(full.length, shown + Math.ceil(dt * 45)); $('say').textContent = full.slice(0, shown); }
    $('wave').firstElementChild.setAttribute('d', Art.wave(shown < full.length + 1 ? e.wave : null, t));
  }, 100);
  $('go').onclick = go; $('goRoom').onclick = () => decide(true); $('stay').onclick = () => decide(false); $('again').onclick = listen;
  $('bNote').onclick = showNote; $('mNote').onclick = showNote;
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('kit').onclick = e => { const o = e.target.closest('.obj'); if (!o) return; if (o.id === 'fridge') showNote(); else if (o.id === 'unit') look(); };
  screen('<h1>Радионяня</h1><p>Ночь с 23:00 до 06:00. Мише три года, он спит в детской в конце коридора. Ты на кухне, перед тобой радионяня: звук, расшифровка и иногда кадр с камеры.</p><p>В доме что-то живёт. Оно умеет звать голосом Миши. Миша ему не нужен: ему нужен ты, в тёмном коридоре.</p><p>Если зовёт Миша, иди: ему плохо, страшно или больно. Если зовёт не он, оставайся на кухне. Сверяйся с запиской на холодильнике: какие слова он знает и как зовёт.</p><p>Трижды выйдешь на чужой зов - коридор тебя не отпустит. Трижды не придёшь к Мише - он перестанет звать.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p>', 'Выключить свет');
})();
