(function () {
  const $ = id => document.getElementById(id), { PEOPLE, OBJECTS, TELLS, ENDINGS, createGame } = Game;
  let g, seen = 0, panel = null, light = 0, lit = false, last = 0, busy = false;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = 1.4; v.gain.value = .07; l.frequency.value = .09; d.gain.value = 170;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
    const h = ac.createOscillator(), hv = ac.createGain(); h.frequency.value = 50; hv.gain.value = .025; h.connect(hv).connect(out); h.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  // Люди стучат неровно, некоторые чужие - как метроном.
  function knockSound(even) { let t = 0; for (let i = 0; i < 4; i++) { const vol = even ? .8 : .5 + Math.random() * .4; hit(t, 120, .16, vol); rasp(t, 700, .05, vol * .5); t += even ? .42 : .2 + Math.random() * .3; } }

  const night = () => $('time').textContent = g.clock();
  const drawHall = () => { $('hall').innerHTML = Art.hall(g.inside);
    $('hall').querySelectorAll('.obj').forEach(e => e.setAttribute('aria-label', e.dataset.door ? 'Входная дверь' : OBJECTS[e.dataset.o].name));
    Shell.mood(Math.max(0, g.i) / 9, g.inside.length / 3); };
  function badge() { const n = g.chat.length - seen; ['bChat', 'pChat'].forEach(i => $(i).textContent = n > 0 ? 'Чат (' + n + ')' : 'Чат'); }
  function idle(text) { $('msg').textContent = text; $('go').textContent = g.i === g.visits.length - 1 ? 'Дождаться рассвета' : 'Ждать стука'; badge(); }

  function start() {
    audio(); g = createGame(); seen = 0; busy = false; panel = null;
    $('over').hidden = true; $('panel').hidden = true; $('peep').hidden = true; $('pic').innerHTML = '';
    drawHall(); night(); idle('Твоя прихожая. Запомни, как здесь всё стоит. И прочитай чат.');
  }
  function go() {
    if (busy || g.phase === 'end') return;
    if (g.phase === 'door') return look();
    closePanel();
    const v = g.knock();
    if (!v) return end();
    night(); badge(); knockSound(v.evenKnock);
    $('hall').classList.remove('knock'); void $('hall').offsetWidth; $('hall').classList.add('knock');
    $('msg').textContent = 'Стучат.'; $('go').textContent = 'Посмотреть в глазок';
  }
  function look() {
    if (!$('peep').hidden) return;
    $('pic').innerHTML = Art.peephole(g.visit()); $('peep').hidden = false; $('line').textContent = '«' + g.greeting() + '»';
    light = g.lightNow; lit = true; hit(0, 1800, .04, .3, 'square'); questions(); lamp();
  }
  function questions() {
    const v = g.visit(), box = $('qs'); box.textContent = '';
    PEOPLE[v.who].facts.forEach((f, k) => {
      const b = document.createElement('button'), h = g.heard[v.who].includes(k);
      b.textContent = f.q + (h ? ' (ответ уже слышали)' : ''); if (h) b.className = 'heard';
      b.disabled = !g.questions || g.asked.includes(k);
      b.onclick = () => { const a = g.ask(k); if (a) { $('line').textContent = '«' + a + '»'; hit(0, 140, .2, .12, 'triangle', 90); questions(); if (panel) showPanel(panel); } };
      box.append(b);
    });
  }
  function lamp() { $('lens').classList.toggle('off', !lit); $('relight').textContent = 'Включить свет (' + g.relights + ')'; $('relight').disabled = lit || !g.relights; $('light').firstElementChild.style.width = Math.max(0, light / g.lightNow * 100) + '%'; }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!g || $('peep').hidden || !lit) return;
    light -= dt; if (light <= 0) { light = 0; lit = false; hit(0, 900, .05, .3, 'square'); } lamp();
  }, 100);

  function decide(open) {
    if (busy) return; const v = g.visit(), r = g.decide(open); if (!r) return;
    closePanel(); $('peep').hidden = true; $('pic').innerHTML = '';
    if (open) { rasp(0, 260, .7, .5); hit(0, 90, .5, .3, 'sawtooth', 60); }
    const after = () => { busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; drawHall(); if (g.phase === 'end') end(); else idle(r.text); };
    if (r.scare) { busy = true; $('scare').innerHTML = Art.peephole(v); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else { if (r.fake && open) { rasp(.7, 180, 1.6, .5); hit(.7, 55, 1.6, .5); } else if (r.fake) rasp(.4, 2400, .9, .2); after(); }
  }
  function inspect(o) {
    if (busy || g.phase !== 'idle') return; const r = g.inspect(o);
    if (r.found) { rasp(0, 1100, 1.2, .5); hit(0, 200, 1.2, .4, 'sawtooth', 40); drawHall(); } else if (!r.denied) hit(0, 300, .06, .15);
    $('msg').textContent = r.text;
  }
  function closePanel() { panel = null; $('panel').hidden = true; }
  function showPanel(kind) {
    panel = kind; const p = $('panel'), y = p.scrollTop, same = !p.hidden; p.hidden = false;
    let h = '<button class="x">Закрыть</button>';
    if (kind === 'chat') { h += '<h2>Чат дома</h2>' + g.chat.map(m => `<p class="m"><small>${m.t} ${m.who}</small>${m.text}</p>`).join(''); seen = g.chat.length; badge(); }
    else h += '<h2>Блокнот</h2><p>Кого впустишь, тот поможет. Но их ответы слышит весь подъезд.</p>' + Object.keys(PEOPLE).map(id => { const c = PEOPLE[id]; return `<div class="card">${Art.mug(id)}<div><b>${c.name}</b><br>${c.note}<br>${c.facts.map((f, k) => `${f.label}: ${f.a}${g.heard[id].includes(k) ? ' <span class="h">- слышали</span>' : ''}`).join('<br>')}<br><i>${c.perk}</i></div></div>`; }).join('');
    p.innerHTML = h; p.querySelector('.x').onclick = closePanel; p.scrollTop = kind === 'chat' ? p.scrollHeight : same ? y : 0;
  }
  const toggle = k => panel === k ? closePanel() : showPanel(k);
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  function end() {
    closePanel(); const [t, d] = ENDINGS[g.ending]; $('time').textContent = g.ending === 'tenant' ? g.clock() : '06:00';
    if (g.ending === 'closet' || g.ending === 'tenant') knockSound(true);
    let found = []; try { found = JSON.parse(localStorage.getItem('glazok') || '[]'); if (!found.includes(g.ending)) found.push(g.ending); localStorage.setItem('glazok', JSON.stringify(found)); } catch (e) { found = [g.ending]; }
    screen(`<h1>${t}</h1><p>${d}</p><p>Спасено живых: ${g.saved.length}. Прогнано живых: ${g.refused.length}. Чужих в квартире: ${g.inside.length}.<br>Концовок найдено: ${found.length} из 4.</p><h2>Кто стоял за дверью</h2><ul>` +
      g.log.map(l => `<li class="${l.fake === l.opened ? 'bad' : ''}">${l.time} ${PEOPLE[l.who].name}: ${l.fake ? 'чужой (' + TELLS[l.tell] + ')' : 'человек'}, ${l.opened ? 'дверь открыта' : 'дверь закрыта'}</li>`).join('') + '</ul>', 'Пережить ночь ещё раз');
  }
  $('go').onclick = go; $('open').onclick = () => decide(true); $('refuse').onclick = () => decide(false);
  $('relight').onclick = () => { if (!lit && g.relight()) { lit = true; light = g.lightNow; hit(0, 1800, .04, .3, 'square'); lamp(); } };
  ['b', 'p'].forEach(x => { $(x + 'Chat').onclick = () => toggle('chat'); $(x + 'Note').onclick = () => toggle('note'); });
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('hall').onclick = e => { const o = e.target.closest('.obj'); if (!o) return; if (o.dataset.door) { if (g.phase === 'door') look(); } else inspect(o.dataset.o); };
  screen('<h1>Глазок</h1><p>Метель. Ночь. Квартира 46. До шести утра к тебе постучат десять раз.</p><p>Живых впускай: на лестнице им не выжить. Чужих не впускай: они похожи на соседей, но не совсем. Смотри в глазок, задавай вопросы, сверяйся с чатом и блокнотом.</p><p>Если чужой всё же вошёл, найди, что изменилось в прихожей, и нажми на эту вещь. Между стуками можно осмотреть только одну. Трое чужих внутри - конец.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p>', 'Начать ночь');
})();
