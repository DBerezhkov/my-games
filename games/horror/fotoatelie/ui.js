(function () {
  const $ = id => document.getElementById(id), { TELLS, ODD, ENDINGS, TODAY, createGame } = Game, DEV = 4.5;
  let g, dev = 0, last = Date.now(), view = 'dark';
  // --- Звук: всё синтезируется ---
  let ac = null, out, soundOn = true;
  function audio() { if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    const h = ac.createOscillator(), hv = ac.createGain(); h.frequency.value = 50; hv.gain.value = .03; h.connect(hv).connect(out); h.start();
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(); w.loop = true; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 2; v.gain.value = .035; w.connect(f).connect(v).connect(out); w.start(); }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const bell = () => { hit(0, 1760, 1.2, .2, 'sine', 1750); hit(.12, 2350, 1, .12, 'sine', 2340); };
  const tick = () => { hit(0, 2400, .03, .08, 'square'); };

  const btn = (id, t, off) => { $(id).hidden = !t; $(id).textContent = t || ''; $(id).disabled = !!off; };
  const meter = v => { $('meter').firstElementChild.style.width = Math.max(0, Math.min(1, v)) * 100 + '%'; };
  function receipt(c) { $('rec').hidden = !c; if (c) $('rec').innerHTML = `Квитанция № ${41 + c.i}. Фамилия: ${c.name}. Подпись:<b>${c.signs}</b>`; }
  // Тетрадь прежнего мастера: здесь написано всё, что нужно для решения.
  const closePanel = () => { $('panel').hidden = true; };
  function notes() {
    if (!$('panel').hidden) return closePanel(); const p = $('panel'); p.hidden = false; p.scrollTop = 0;
    p.innerHTML = '<button class="x">Закрыть</button><h2>Тетрадь мастера</h2><p>Сегодня ' + TODAY + '. Живым отдавай, чужим жги.</p><h3>У прилавка</h3><ul>' +
      ['Зеркало висит за спиной клиента. Живой в нём отражается.', 'В квитанции должна стоять его же фамилия. Чужие подписываются теми, кто был до них.'].map(t => `<li>${t}</li>`).join('') + '</ul><h3>На кадрах</h3><ul>' +
      ['Глаза светятся белым или лицо стёрто, хотя всё вокруг резкое.', 'Дату в углу печатает сама камера. Плёнки бывают прошлого и этого года, других не бывает.', 'Рассказывал, что снимал себя в зеркале, а в зеркале на кадрах пусто.', 'Тёмная фигура от кадра к кадру подходит ближе.',
        'Прохожие на улице у каждого свои. Если такой же прохожий уже был на чужой плёнке, это не прохожий.'].map(t => `<li>${t}</li>`).join('') +
      '</ul><h3>Не страшно</h3><ul><li>Один кадр смазан целиком: руки дрожали.</li><li>Два снимка на одном кадре, если клиент сам об этом сказал.</li></ul>';
    p.querySelector('.x').onclick = closePanel; p.querySelector('.x').focus();
  }
  const SHTORA = ['За шторой переступили с ноги на ногу.', 'Вода в кювете дрогнула. Стол ты не задевал.', 'Кто-то тихо пробует ручку тёмной комнаты.', 'Красная лампа моргнула. Теней на стене на секунду стало две.', 'У прилавка негромко считают до трёх.'];
  function start() { closePanel();  audio(); g = createGame(); $('over').hidden = true; $('date').textContent = TODAY[0].toUpperCase() + TODAY.slice(1); idle('Ночь перед ярмаркой, заказы до утра. Посмотри на стену с образцами и запомни, кто на них.'); }
  function idle(text) {
    $('scene').innerHTML = Art.counter(null, g.handed); receipt(null); Shell.mood(Math.max(0, g.i) / 8, g.handed / 3); meter(0); $('say').textContent = text;
    btn('a', g.i === g.customers.length - 1 ? 'Дождаться утра' : 'Позвать следующего'); btn('b', ''); btn('v', '');
  }
  function next() {
    const c = g.next(); if (!c) return end();
    bell(); $('time').textContent = c.time; $('scene').innerHTML = Art.counter(c, g.handed); receipt(c);
    $('say').textContent = '«Фамилия ' + c.name + '. ' + c.line + '»'; btn('a', 'Проявить плёнку'); btn('b', ''); btn('v', '');
  }
  function develop() {
    if (!g.develop()) return; dev = 0; view = 'dark'; rasp(0, 3000, .6, .15); show();
    btn('a', 'Отдать снимки', true); btn('b', 'Брак: сжечь негативы', true);
  }
  function show() {
    const c = g.customer(); $('scene').innerHTML = view === 'dark' ? Art.darkroom(c) : Art.counter(c, g.handed);
    if (view === 'dark' && dev >= DEV) $('scene').querySelectorAll('.dev').forEach(e => { e.style.animation = 'none'; });
    btn('v', view === 'dark' ? 'Посмотреть на клиента' : 'Вернуться к кадрам');
    if (view === 'dark') $('say').textContent = dev >= DEV ? 'Кадры проявились. Рассмотри их.' : 'Кадры проступают в кювете...' + (g.i > 3 ? ' ' + SHTORA[(g.i - 4) % SHTORA.length] : '');
    if (view === 'dark' && dev < DEV && g.i > 3) rasp(1.5, 240, .3, .3);
    else $('say').textContent = '«Фамилия ' + c.name + '. ' + c.line + '»';
  }
  function decide(give) {
    const r = g.decide(give); if (!r) return;
    if (give) rasp(0, 1800, .3, .2); else { rasp(0, 600, 1.6, .4); rasp(.3, 1500, 1.2, .2); }
    if (give && r.fake) { hit(.4, 700, 1, .4, 'sawtooth', 80); rasp(.4, 1500, .8, .5); }
    if (g.phase === 'end') return end();
    idle(r.text);
  }
  function end() {
    closePanel();
    $('time').textContent = g.ending === 'you' ? g.customer().time : '06:00';
    if (g.ending === 'you' || g.ending === 'extra') { hit(0, 300, 2, .4, 'sawtooth', 60); rasp(0, 900, 2, .4); }
    const [t, d] = ENDINGS[g.ending];
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('fotoatelie') || '[]'), g.ending])]; localStorage.setItem('fotoatelie', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    $('over').hidden = false; $('over').scrollTop = 0;
    $('over').firstElementChild.innerHTML = `<h1>${t}</h1><p>${d}</p><p>Отдано снимков живым: ${g.saved}. Сожжено у живых: ${g.burned}. Отдано чужим: ${g.handed}.<br>Концовок найдено: ${f.length} из 4.</p><h2>Кто приходил ночью</h2><ul>` +
      g.log.map(l => `<li class="${l.fake === l.give ? 'bad' : ''}">${l.time} ${l.name}: ${l.fake ? 'чужой (' + TELLS[l.tell] + ')' : 'человек' + (l.odd ? ' (' + ODD[l.odd] + ')' : '')}, ${l.give ? 'снимки отданы' : 'негативы сожжены'}.</li>`).join('') +
      '</ul><p><button class="main" id="start">Ещё одна ночь</button></p>';
    $('start').onclick = start;
  }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!g || !$('over').hidden || g.phase !== 'dark' || dev >= DEV) return;
    const was = Math.floor(dev); dev += dt; meter(dev / DEV); if (Math.floor(dev) !== was) tick();
    if (dev >= DEV) { hit(0, 900, .2, .15, 'triangle', 600); $('a').disabled = $('b').disabled = false; if (view === 'dark') $('say').textContent = 'Кадры проявились. Рассмотри их.'; }
  }, 100);
  $('a').onclick = () => { if (!g) return; if (g.phase === 'idle') next(); else if (g.phase === 'counter') develop(); else if (g.phase === 'dark' && dev >= DEV) decide(true); };
  $('b').onclick = () => { if (g && g.phase === 'dark' && dev >= DEV) decide(false); };
  $('v').onclick = () => { if (!g || g.phase !== 'dark') return; view = view === 'dark' ? 'counter' : 'dark'; show(); };
  $('bRef').onclick = notes;
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('over').firstElementChild.innerHTML = '<h1>Фотоателье</h1><p>Осень 1986 года. Ты один в ателье, и до утра надо проявить девять плёнок. Клиенты ждут у прилавка.</p><p>Каждую плёнку проявляешь при красном свете: три кадра проступают в кювете. Потом решаешь: отдать снимки или сказать, что брак, и сжечь негативы.</p><p>Некоторые клиенты не люди. Их выдаёт то, что у прилавка: зеркало за спиной, подпись в квитанции, лицо. Или то, что на кадрах: кто там есть, кого нет, какая дата. Отдашь снимки чужому, и на стене с образцами появится кто-то лишний. Трое лишних - конец. Живым брак не говори зря: они ждали этих снимков. Все приметы записаны в тетради прежнего мастера.</p><p><small>Лучше в наушниках. Есть резкие звуки.</small></p><p><button class="main" id="start">Открыть ателье</button></p>';
  $('start').onclick = start;
})();
