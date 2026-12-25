(function () {
  const $ = id => document.getElementById(id), { CAMS, CAM, TELLS, ODD, ENDINGS, createGame } = Game, CALL_SEC = () => 120 - 5 * g.i;
  let g, panel = null, left = 0, last = Date.now(), full = '', shown = 0, ring = false, zoomed = null, secs = 0, flash = null;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    // Гул аппаратуры, вентилятор и ветер за окном.
    [[50, .03], [100, .012]].forEach(([f, v]) => { const o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = f; gn.gain.value = v; o.connect(gn).connect(out); o.start(); });
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.2; v.gain.value = .06; l.frequency.value = .07; d.gain.value = 180;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
    const fan = noise(3), ff = ac.createBiquadFilter(), fv = ac.createGain(); fan.loop = true; ff.type = 'lowpass'; ff.frequency.value = 900; fv.gain.value = .02; fan.connect(ff).connect(fv).connect(out); fan.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const ringing = () => { for (let i = 0; i < 16; i++) hit(i * .055, i % 2 ? 640 : 800, .06, .2, 'square', 620); };

  const two = n => String(n).padStart(2, '0');
  function stamp(cam) {
    if (g.phase === 'call' && cam === g.frozen) return g.stamp;
    const s = g.call() ? g.call().time * 60 + secs : 1380 * 60 + secs;
    return `${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(Math.floor(s) % 60)}`;
  }
  const slot = cam => g.phase === 'call' && !ring ? g.feed[cam] : null;
  function draw() {
    $('wall').innerHTML = CAMS.map((c, i) => `<button class="cam${flash === c.id ? ' gone' : ''}" data-cam="${c.id}" aria-label="Камера ${i + 1}, ${c.name}" ${g.dark.includes(c.id) ? 'disabled' : ''}>${g.dark.includes(c.id) ? Art.noSignal()
      : Art.feed(c.id, slot(c.id), { frozen: g.phase === 'call' && !ring && g.frozen === c.id })}<span class="lab"><i></i>КАМ ${i + 1} ${c.name.toUpperCase()}</span><span class="ts" data-ts="${c.id}">${g.dark.includes(c.id) ? '--:--:--' : stamp(c.id)}</span></button>`).join('');
    flash = null; Shell.mood(Math.max(0, g.i) / 9, g.lost / 3);
    $('pat').innerHTML = `Патрулей потеряно: <b>${g.lost}</b> из 3`;
  }
  function ticks() { document.querySelectorAll('[data-ts]').forEach(e => { if (!g.dark.includes(e.dataset.ts)) e.textContent = stamp(e.dataset.ts); }); if (zoomed) $('zts').textContent = stamp(zoomed); }
  function type(t) { full = t; shown = 0; $('text').textContent = ''; }
  function idle(t) {
    full = ''; ring = false; $('text').textContent = t; $('head').textContent = ''; $('hint').textContent = ''; $('line').hidden = true;
    $('hang').hidden = true; $('go').hidden = false; $('go').textContent = g.i === g.calls.length - 1 ? 'Дождаться рассвета' : 'Ждать звонка'; draw();
  }
  function start() {
    audio(); g = createGame(); panel = null; zoomed = null; secs = 0; closePanel(); $('zoom').hidden = true; $('over').hidden = true;
    $('time').textContent = g.clock(); idle('Смена началась. Шесть камер, город в снегу. Загляни в справочник: там памятка и отключённые номера.');
  }
  function go() {
    if (g.phase === 'end') return;
    if (ring) return answer();
    const c = g.next(); if (!c) return end();
    ring = true; secs = 0; $('time').textContent = g.clock(); $('text').textContent = 'Звонит телефон.'; $('go').textContent = 'Снять трубку'; ringing(); draw();
  }
  function answer() {
    const c = g.call(); ring = false; left = CALL_SEC(); secs = 0; $('go').hidden = true; $('hang').hidden = false; $('line').hidden = false;
    $('head').textContent = `${c.who}. Номер: ${c.number}`; $('hint').textContent = 'Нажми на камеру, чтобы рассмотреть её и отправить туда патруль.';
    type(`«${c.kid} до сих пор не дома. ${c.text} Последний раз видели ${CAM[c.seen].seen}.»`); rasp(0, 2200, .3, .2); draw();
  }
  function zoom(cam) {
    if (g.dark.includes(cam)) return; zoomed = cam; const i = CAMS.findIndex(c => c.id === cam);
    $('zpic').innerHTML = Art.feed(cam, slot(cam), { pre: 'z', frozen: g.phase === 'call' && !ring && g.frozen === cam }) + `<span class="lab"><i></i>КАМ ${i + 1} ${CAM[cam].name.toUpperCase()}</span><span class="ts" id="zts">${stamp(cam)}</span>`;
    const c = g.phase === 'call' && !ring ? g.call() : null;
    $('zdesc').textContent = c ? `Ищем: ${c.kid}. ${c.text}` : 'Звонков нет. Просто снег.';
    $('send').hidden = !c; $('zoom').hidden = false; rasp(0, 3000, .15, .12); $('back').focus();
  }
  function unzoom() { zoomed = null; $('zoom').hidden = true; $('zpic').innerHTML = ''; }
  function decide(cam, timeout) {
    if (g.phase !== 'call' || ring) return; const r = g.decide(cam, timeout); if (!r) return;
    unzoom(); closePanel(); hit(0, 480, .15, .2, 'square', 440);
    if (r.res === 'lost') { flash = cam; rasp(.3, 1300, 1.8, .8); rasp(.3, 300, 2.2, .6); hit(.3, 70, 2.4, .5, 'sawtooth', 40); }
    else if (r.res === 'found') { hit(.3, 660, .5, .15); hit(.55, 880, .7, .15); }
    else if (r.res === 'ok') rasp(.4, 900, .9, .12); else hit(.3, 220, .8, .2, 'triangle', 110);
    if (g.phase === 'end') { draw(); return end(); }
    idle(r.text);
  }
  let n = 0;
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now; n++; if (!g || g.phase === 'end') return;
    secs += dt; if (n % 5 === 0) ticks();
    if (ring) { if (n % 30 === 0) ringing(); return; }
    if (g.phase !== 'call' || !$('over').hidden) return;
    if (shown < full.length) { shown += 2; $('text').textContent = full.slice(0, shown); if (n % 2 && /[а-яё]/i.test(full[shown - 1] || '')) hit(0, 300 + Math.random() * 80, .05, .05, 'triangle', 260); }
    left -= dt; $('line').firstElementChild.style.width = Math.max(0, left / CALL_SEC() * 100) + '%'; if (left <= 0) decide(null, true);
  }, 100);
  function closePanel() { panel = null; $('panel').hidden = true; }
  function toggle() {
    if (panel) return closePanel(); panel = 'ref'; const p = $('panel'); p.hidden = false;
    p.innerHTML = '<button class="x">Закрыть</button><h2>Справочник</h2><h3>Памятка оператора</h3><p>Чужие умеют выглядеть как пропавший ребёнок. Сверяй каждую мелочь:</p><ul>' +
      ['Руки длиннее, чем бывают у детей.', 'Лицо как у куклы.', 'Смотрит прямо в камеру. Живые дети на камеру не смотрят.', 'За ним нет следов, а за всеми остальными есть.',
        'Один и тот же ребёнок на двух камерах сразу, в одной позе. Настоящий бывает только в одном месте.', 'Время на камере стоит, а на остальных идёт.', 'Изо рта не идёт пар. На морозе он идёт у всех.']
        .map(t => `<li>${t}</li>`).join('') + '</ul><p>Живые дети бывают странными: прячутся за сугробом, стоят спиной. Это не страшно, если всё остальное совпадает.</p>' +
      '<h3>Отключённые номера</h3><p>Обрыв линии в Заречье. С этих номеров звонить не могут:</p><ul>' + g.disconnected.map(t => `<li>${t}</li>`).join('') + '</ul>' +
      '<h3>Если ребёнка нет ни на одной камере</h3><p>Значит, звонил не родитель. Клади трубку и патруль не отправляй.</p>';
    p.scrollTop = 0; p.querySelector('.x').onclick = closePanel;
  }
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  const camName = id => `«${CAM[id].name}»`;
  const ACT = { found: 'патруль нашёл ребёнка', lost: 'патруль пропал', wrong: 'патруль уехал не туда', hang: 'трубку положили', ok: 'трубку положили' };
  function end() {
    unzoom(); closePanel(); const [t, d] = ENDINGS[g.ending]; if (g.ending !== 'blind') $('time').textContent = '06:00';
    if (g.ending === 'blind' || g.ending === 'operator') { rasp(0, 600, 2.5, .6); hit(0, 55, 3, .4, 'sawtooth', 40); }
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('propavshie') || '[]'), g.ending])]; localStorage.setItem('propavshie', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    screen(`<h1>${t}</h1><p>${d}</p><p>Найдено детей: ${g.found}. Не нашли: ${g.missed}. Пропало патрулей: ${g.lost}.<br>Концовок найдено: ${f.length} из 4.</p><h2>Кто звонил</h2><ul>` +
      g.log.map(l => `<li class="${['lost', 'wrong', 'hang'].includes(l.res) ? 'bad' : ''}">${l.time} ${l.who}: ${l.fake ? 'звонил не родитель (' + TELLS[l.fake] + ')'
        : `${l.kid} - на камере ${camName(l.realCam)}${l.odd ? ' (' + ODD[l.odd] + ')' : ''}${l.tell ? `, двойник на ${l.fakeCams.map(camName).join(' и ')}: ${TELLS[l.tell]}` : ''}`}. Итог: ${l.timeout ? 'звонивший не дождался' : ACT[l.res]}${l.cam && l.res !== 'found' ? ' (камера ' + camName(l.cam) + ')' : ''}.</li>`).join('') + '</ul>', 'Новая смена');
  }
  $('go').onclick = go; $('hang').onclick = () => decide(null); $('send').onclick = () => decide(zoomed); $('back').onclick = unzoom;
  $('bRef').onclick = toggle; $('zRef').onclick = toggle;
  $('wall').onclick = e => { const b = e.target.closest('.cam'); if (b && !b.disabled) zoom(b.dataset.cam); };
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  screen('<h1>Пропавшие</h1><p>Метель. Ночь. Ты один в пультовой городских камер. До утра позвонят десять раз: родители ищут детей, которые не вернулись домой.</p><p>Слушай описание: куртка, шапка, рюкзак, игрушка, возраст. Найди ребёнка на одной из шести камер, нажми на неё и отправь туда патруль.</p><p>Но на камерах бывают и чужие, похожие на детей как две капли воды. Патруль, отправленный к чужому, не вернётся, а камера погаснет. Три пропавших патруля - конец. Иногда и звонят не родители. Памятка и список отключённых номеров - в справочнике.</p><p><small>Лучше в наушниках. Есть резкие звуки.</small></p>', 'Начать смену');
})();
