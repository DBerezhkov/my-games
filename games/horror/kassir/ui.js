(function () {
  const $ = id => document.getElementById(id), { TELLS, ENDINGS, createGame } = Game;
  let g, seen = 0, panel = null, busy = false;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    // Гул ламп и ветер за стеклом.
    const h = ac.createOscillator(), hf = ac.createBiquadFilter(), hv = ac.createGain(); h.type = 'sawtooth'; h.frequency.value = 100; hf.type = 'lowpass'; hf.frequency.value = 260; hv.gain.value = .018; h.connect(hf).connect(hv).connect(out); h.start();
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 1.2; v.gain.value = .06; l.frequency.value = .07; d.gain.value = 220;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const bell = () => { hit(0, 1320, 1.1, .25, 'sine', 1300); hit(.16, 990, 1.3, .22, 'sine', 980); };

  function draw() {
    const v = g.phase === 'counter' ? g.visit() : null, t = g.clock();
    $('shop').innerHTML = Art.shop(v, g.dark); $('c1').innerHTML = Art.cam1(v, t, g.dark > 0 && g.i % 2 === 1); Shell.mood(Math.max(0, g.i) / 9, g.dark / 3); $('c2').innerHTML = Art.cam2(v, t); $('time').textContent = t;
    const last = g.radio[g.radio.length - 1]; $('tick').textContent = last.who + ': ' + last.text;
    const n = g.radio.length - seen; $('bRadio').textContent = n > 0 ? 'Радио (' + n + ')' : 'Радио';
  }
  function buttons(counter) { $('go').hidden = counter; $('serve').hidden = !counter; $('refuse').hidden = !counter; }
  function idle(text) { $('msg').textContent = text; $('go').textContent = g.i === g.visits.length - 1 ? 'Дождаться утра' : 'Ждать покупателя'; buttons(false); draw(); }

  function start() {
    audio(); g = createGame(); seen = 0; busy = false; closePanel();
    $('over').hidden = true; idle('Пустой зал, гудят лампы. Прочитай записку сменщика и послушай радио.');
  }
  function next() {
    if (busy || g.phase !== 'idle') return;
    closePanel(); const v = g.next();
    if (!v) return end();
    bell(); buttons(true); draw();
    $('msg').textContent = '«' + v.line + '»';
  }
  function decide(serve) {
    if (busy) return; const v = g.visit(), r = g.decide(serve); if (!r) return;
    closePanel();
    if (serve) { hit(0, 1800, .08, .2, 'square'); hit(.12, 1800, .08, .2, 'square'); } else { hit(0, 160, .25, .5, 'square', 60); rasp(0, 900, .15, .4); }
    const after = () => { busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; if (g.phase === 'end') end(); else idle(r.text); };
    if (r.scare) { busy = true; $('scare').innerHTML = Art.scare(v); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else { if (r.fake && serve) { rasp(.3, 3000, .6, .25); hit(.5, 60, 1.4, .5, 'sawtooth', 40); } else if (r.fake) rasp(.3, 2400, .9, .2); after(); }
  }
  function closePanel() { panel = null; $('panel').hidden = true; }
  function showPanel(kind) {
    panel = kind; const p = $('panel'); p.hidden = false;
    let h = '<button class="x">Закрыть</button>';
    if (kind === 'radio') { h += '<h2>Радио</h2>' + g.radio.map(m => `<p class="m"><small>${m.t} ${m.who}</small>${m.text}</p>`).join(''); seen = g.radio.length; draw(); }
    else h += '<h2>Записка</h2><div class="note"><p>Если ты это читаешь, тебя поставили в ночь. Слушай внимательно.</p><ol>' +
      '<li>Справа два монитора. Камера 1 висит под потолком за спиной покупателя и смотрит на кассу. Если на ней у кассы никого нет, или человек стоит к прилавку спиной и смотрит в объектив, не обслуживай.</li>' +
      '<li>Камера 2 смотрит на колонки. Кто приехал, за тем в снегу следы колёс. Машина без следов стоит там не просто так.</li>' +
      '<li>Если на прилавке только соль, только сырое мясо или только лёд, не продавай.</li>' +
      '<li>Слушай радио. Смотри на деньги и на имя на карте.</li>' +
      '<li>Отказал, запирай дверь. Своих жалко, но решай быстро.</li>' +
      '<li>Если обслужил чужого, в ряды не ходи. Там гаснет свет.</li></ol><p>Удачи. Валера.</p></div>';
    p.innerHTML = h; p.querySelector('.x').onclick = closePanel; p.scrollTop = kind === 'radio' ? p.scrollHeight : 0;
  }
  const toggle = k => panel === k ? closePanel() : showPanel(k);
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  function end() {
    closePanel(); const [t, d] = ENDINGS[g.ending];
    if (g.ending === 'cashier') { rasp(0, 3000, 1, .4); hit(0, 50, 2, .6, 'sawtooth', 30); } else bell();
    let found = []; try { found = JSON.parse(localStorage.getItem('kassir') || '[]'); if (!found.includes(g.ending)) found.push(g.ending); localStorage.setItem('kassir', JSON.stringify(found)); } catch (e) { found = [g.ending]; }
    screen(`<h1>${t}</h1><p>${d}</p><p>Обслужено живых: ${g.served}. Прогнано живых: ${g.refused.length}. Погасло рядов: ${g.dark}.<br>Концовок найдено: ${found.length} из 4.</p><h2>Кто стоял у кассы</h2><ul>` +
      g.log.map(l => `<li class="${l.fake === l.served ? 'bad' : ''}">${l.time} ${l.label}: ${l.fake ? 'чужой (' + TELLS[l.tell] + ')' : 'человек' + (l.odd ? ' (' + l.odd + ')' : '')}, ${l.served ? 'обслужен' : 'дверь заперта'}</li>`).join('') + '</ul>', 'Отработать смену ещё раз');
  }
  $('go').onclick = next; $('serve').onclick = () => decide(true); $('refuse').onclick = () => decide(false);
  $('bRadio').onclick = () => toggle('radio'); $('tick').onclick = () => toggle('radio'); $('bNote').onclick = () => toggle('note');
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  screen('<h1>Ночной кассир</h1><p>Заправка на двести двенадцатом километре. Метель, трассу перекрыли. До шести утра к кассе подойдут десять покупателей.</p><p>Одни из них люди, им надо заправиться и ехать. Другие только похожи на людей. Живых обслуживай. Чужим откажи и запри дверь.</p><p>Смотри на покупателя, на товары и деньги на прилавке, на две камеры справа. Читай записку сменщика и слушай радио. Обслужишь чужого, и в зале погаснет ряд. Погаснут три, и смена для тебя не кончится.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p>', 'Начать смену');
})();
