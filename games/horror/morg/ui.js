(function () {
  const $ = id => document.getElementById(id), { TELLS, CHANGES, ODD, ROLE, ENDINGS, createGame } = Game;
  let g, panel = null, busy = false, sel = null;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    // Компрессор холодильника и сквозняк в коридоре.
    [55, 110].forEach((f, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f; v.gain.value = i ? .012 : .03; o.connect(v).connect(out); o.start(); });
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'lowpass'; f.frequency.value = 300; v.gain.value = .05; l.frequency.value = .05; d.gain.value = 120;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
  }
  function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const knock = () => { let t = 0; for (let i = 0; i < 3; i++) { hit(t, 110, .18, .7); rasp(t, 600, .05, .4); t += .25 + Math.random() * .15; } };
  const screech = () => { hit(0, 400, 1.4, .25, 'sawtooth', 900); rasp(0, 2600, 1.2, .3); hit(1.2, 70, .6, .6, 'square', 40); };
  setInterval(() => { if (ac && Math.random() < .25) hit(0, 1400 + Math.random() * 600, .12, .08, 'sine', 500); }, 2000);

  const btn = (...ids) => ['go', 'open', 'shut', 'seal', 'skip'].forEach(i => { $(i).hidden = !ids.includes(i); });
  function bar() { $('time').textContent = g.clock(); $('risen').textContent = g.risen ? 'Пустых ящиков: ' + g.risen + ' из 3' : ''; Shell.mood(Math.max(0, g.i) / 8, g.risen / 3); }
  function showRoom() { $('scene').innerHTML = Art.room(g.drawers, g.extra); $('scene').classList.toggle('pick', g.phase === 'room'); bar(); if (panel === 'reg') showPanel('reg'); }
  function idle(text) { sel = null; $('paper').hidden = true; showRoom(); $('msg').textContent = text; $('go').textContent = g.i === g.visits.length - 1 ? 'Сдать смену' : 'Ждать стука'; btn('go'); }
  const label = () => $('scene').querySelectorAll('.dr').forEach(e => e.setAttribute('aria-label', 'Ящик ' + e.dataset.n));
  function sealBtn() { $('seal').textContent = sel ? 'Опечатать ящик ' + sel : 'Выбери ящик'; $('seal').disabled = !sel; }

  function start() {
    audio(); g = createGame(); busy = false; closePanel();
    $('over').hidden = true; idle('Холодильная, девять ящиков. Запомни, как они выглядят. Прочитай журнал и список дежурных.');
  }
  function next() {
    if (busy || g.phase !== 'idle') return;
    closePanel(); const v = g.next();
    if (!v) return end();
    knock(); bar(); $('scene').classList.remove('pick'); $('scene').innerHTML = Art.door(v);
    $('scene').classList.remove('knock'); void $('scene').offsetWidth; $('scene').classList.add('knock');
    $('paper').innerHTML = paper(v); $('paper').hidden = false; $('msg').textContent = '«' + v.line + '»'; btn('open', 'shut');
  }
  function paper(v) {
    if (v.role === 'orderly') return `<b>Направление.</b> Санитар: ${v.name}. Доставлен: ${v.bring.name}.`;
    if (v.role === 'doctor') return `<b>Служебная записка.</b> Дежурный врач: ${v.name}. Осмотр тела: ${v.target.name}, ящик ${v.target.n}.`;
    if (v.role === 'police') return `<b>Удостоверение.</b> Следователь: ${v.name}. Осмотр тела: ${v.target.name}.`;
    return `<b>Паспорт.</b> ${v.name}, ${v.rel}. На опознание: ${v.target.name}.`;
  }
  function decide(open) {
    if (busy) return; const v = g.visit(), r = g.decide(open); if (!r) return;
    closePanel(); $('paper').hidden = true;
    if (open) hit(0, 220, .4, .3, 'square', 80); else hit(0, 160, .25, .4, 'square', 60);
    const after = () => { busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; if (g.phase === 'end') return end();
      sel = null; showRoom(); $('msg').textContent = r.text + ' Обход: осмотри ящики и поставь одну пломбу.'; btn('seal', 'skip'); sealBtn(); label(); };
    if (r.fake && open) screech();
    if (r.scare) { busy = true; $('scare').innerHTML = Art.scare(v); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else after();
  }
  function seal(n) {
    if (busy || g.phase !== 'room') return; const r = g.seal(n); if (!r) return;
    if (n) { hit(0, 90, .3, .6, 'square', 50); rasp(0, 400, .2, .3); }
    if (!r.ok) screech();
    if (g.phase === 'end') return end();
    idle(r.text);
  }
  function closePanel() { panel = null; $('panel').hidden = true; }
  function showPanel(kind) {
    panel = kind; const p = $('panel'), y = p.scrollTop, same = !p.hidden; p.hidden = false;
    let h = '<button class="x">Закрыть</button>';
    if (kind === 'reg') {
      h += '<h2>Журнал поступлений</h2>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const d = g.drawers[n], b = d.body;
        if (!b) return `<div class="card"><div><b>Ящик ${n}</b>: свободен.</div></div>`;
        return `<div class="card">${b.time && b.look ? Art.mug(b) : ''}<div><b>Ящик ${n}. ${b.name}</b>${d.risen ? ' <span class="gone">(ящик пуст)</span>' : ''}<br>Причина: ${b.cause}.<br>Приметы: ${b.mark}.<br>Поступил${b.female ? 'а' : ''}: ${clock(b.time)}.<br>Родные извещены: ${b.told ? 'да' : 'нет'}.</div></div>`; }).join('');
    } else h += `<h2>Дежурные этой ночи</h2><p>Дежурный врач: ${g.duty.doctor}<br>Санитары: ${g.duty.orderly.join(', ')}<br>Следователь: ${g.duty.police}<br>Сторож морга: ты</p>
      <h3>Инструкция сторожа</h3><ol><li>Пускай только по бумагам. Врач, санитар и следователь должны быть в списке дежурных.</li><li>Санитар везёт новое тело. Если такое имя уже есть в журнале, это не санитар.</li>
      <li>Родные приходят только к тем, кому сообщили. Смотри в журнале графу «Родные извещены».</li><li>На морозе у живых изо рта идёт пар.</li>
      <li>Каждый час обход. Ящиков девять. Иней на всех. Бирка должна совпадать с журналом. Если что-то не так, ставь пломбу. Пломба одна на обход.</li><li>Опечатанный ящик сам больше не откроется. В спокойный час ставь пломбу впрок.</li><li>Что не опечатал, к утру встанет.</li></ol>`;
    p.innerHTML = h; p.querySelector('.x').onclick = closePanel; p.scrollTop = same ? y : 0;
  }
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const toggle = k => panel === k ? closePanel() : showPanel(k);
  function screen(html, b) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${b}</button></p>`; $('start').onclick = start; }
  function end() {
    closePanel(); const [t, d] = ENDINGS[g.ending]; $('paper').hidden = true;
    if (g.ending === 'tenant') screech(); else knock();
    let found = []; try { found = JSON.parse(localStorage.getItem('morg') || '[]'); if (!found.includes(g.ending)) found.push(g.ending); localStorage.setItem('morg', JSON.stringify(found)); } catch (e) { found = [g.ending]; }
    const rows = g.log.map((l, i) => { const v = l.v, r = g.rounds[i];
      let s = `<li class="${v.fake === l.open ? 'bad' : ''}">${l.time} ${ROLE[v.role]} ${v.name}: ${v.fake ? 'чужой (' + TELLS[v.tell] + ')' : 'человек' + (v.odd ? ' (' + ODD[v.odd][1].replace(/\(ла\)/g, v.female ? 'ла' : '').replace(/\(а\)/g, v.female ? 'а' : '') + ')' : '')}, ${l.open ? 'дверь открыта' : 'дверь закрыта'}</li>`;
      if (r) s += `<li class="${r.change && r.seal !== r.change.n ? 'bad' : ''}">${r.time} обход: ${r.change ? CHANGES[r.change.type] + (r.change.n !== 10 ? ' (ящик ' + r.change.n + ')' : '') : 'всё спокойно'}, ${r.seal ? 'пломба на ящике ' + r.seal : 'без пломбы'}</li>`;
      return s; }).join('');
    screen(`<h1>${t}</h1><p>${d}</p><p>Пропущено живых: ${g.saved}. Не пущено живых: ${g.refused.length}. Пустых ящиков: ${g.risen}.<br>Концовок найдено: ${found.length} из 4.</p><h2>Как прошла ночь</h2><ul>${rows}</ul>`, 'Отдежурить ещё раз');
  }
  $('go').onclick = next; $('open').onclick = () => decide(true); $('shut').onclick = () => decide(false);
  $('seal').onclick = () => { if (sel) seal(sel); }; $('skip').onclick = () => seal(null);
  $('scene').onclick = e => { const d = e.target.closest('.dr'); if (!d || !g || g.phase !== 'room' || busy) return; sel = +d.dataset.n; $('scene').querySelectorAll('.dr').forEach(x => x.classList.toggle('sel', x === d)); sealBtn(); };
  $('bReg').onclick = () => toggle('reg'); $('bDuty').onclick = () => toggle('duty');
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  screen('<h1>Сторож морга</h1><p>Больничный морг, ночная смена. Метель. Каждый час в служебную дверь стучат: санитар с новым телом, врач, следователь, родные. Но не все, кто стучит, живые.</p><p>Сверяй бумаги с журналом и списком дежурных, смотри в стекло. Живых пускай, чужих нет. Впустишь чужого, и один ящик опустеет.</p><p>После каждого стука обход холодильной. Если с одним из девяти ящиков что-то не так, поставь на него пломбу. Пломба одна на обход. Три пустых ящика, и в журнал впишут тебя.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p>', 'Начать смену');
})();
