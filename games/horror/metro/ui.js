(function () {
  const $ = id => document.getElementById(id), { LINE, TOPS, COATS, TELLS, KINDS, ENDINGS, createGame } = Game, STAY = () => 29 - g.i;
  let g, wait = 0, last = Date.now(), xs = [];
  // --- Звук: всё синтезируется ---
  let ac = null, out, hum, soundOn = true;
  function audio() { if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    hum = ac.createOscillator(); const f = ac.createBiquadFilter(), v = ac.createGain(); hum.type = 'sawtooth'; hum.frequency.value = 36; f.frequency.value = 150; v.gain.value = .1; hum.connect(f).connect(v).connect(out); hum.start();
    const w = noise(4), wf = ac.createBiquadFilter(), wv = ac.createGain(); w.loop = true; wf.type = 'lowpass'; wf.frequency.value = 260; wv.gain.value = .12; w.connect(wf).connect(wv).connect(out); w.start(); }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const speed = f => { if (ac) hum.frequency.linearRampToValueAtTime(f, ac.currentTime + 1.5); };
  const chime = () => { hit(0, 660, .5, .25, 'sine', 659); hit(.45, 523, .8, .25, 'sine', 522); };

  const btn = (id, t) => { $(id).hidden = !t; $(id).textContent = t || ''; };
  const meter = (v, bad) => { $('meter').firstElementChild.style.width = Math.max(0, Math.min(1, v)) * 100 + '%'; $('meter').classList.toggle('bad', !!bad); };
  const who = p => TOPS[p.look.top] + ', пальто ' + COATS[p.look.coat];
  function line() { const s = g.station(), k = LINE.indexOf(g.phase === 'stop' && !s.fake ? s.name : g.nextReal()), at = k < 0 ? LINE.length : k;
    $('line').innerHTML = LINE.map((n, i) => `<span class="${i < at ? 'past' : i === at ? 'now' : ''}"><i></i>${n}</span>`).join(''); }
  function camera() { $('cam').innerHTML = Art.cam(g.aboard); }
  function start() { audio(); g = createGame(); $('over').hidden = true; $('scene').innerHTML = '<div id="cam"></div>'; tunnel('Ноль сорок. Последний поезд выходит на линию. Впереди восемь станций.'); }
  function tunnel(text) {
    speed(60); line(); $('scene').innerHTML = Art.tunnel() + '<div id="cam"></div>'; camera();
    $('say').textContent = text; $('radio').textContent = ''; meter(0); btn('a', 'Следующая станция'); btn('b', '');
  }
  function arrive() {
    const s = g.next(); if (!s) return end();
    speed(34); rasp(0, 3200, 1.4, .25); hit(0, 1900, 1.2, .08, 'sawtooth', 1500); chime();
    xs = Art.spots(s.people.length); wait = STAY(); Shell.mood(g.i / 8, g.aboard / 3); $('clock').textContent = s.time; line(); draw();
    $('say').textContent = 'Станция «' + s.name + '». На перроне: ' + s.people.length + '.'; $('radio').textContent = g.radio() ? 'Диспетчер: ' + g.radio() : '';
    btn('a', 'Открыть двери'); btn('b', 'Проехать без остановки');
  }
  function draw() { $('scene').innerHTML = Art.platform(g.station(), g.mark, xs) + '<div id="cam"></div>'; camera(); $('scene').querySelectorAll('.pas').forEach(e => e.setAttribute('aria-label', who(g.station().people.find(p => p.id === +e.dataset.id)))); }
  function decide(open, late) {
    const r = g.decide(open); if (!r) return;
    if (open) { chime(); rasp(.2, 700, .5, .3); } else hit(0, 300, 1, .2, 'sawtooth', 120);
    if (r.fakes) { hit(.8, 60, 1.6, .5, 'sawtooth', 40); rasp(.8, 180, 1.5, .4); }
    if (g.phase === 'end') return end();
    tunnel((late ? 'Стоянка вышла, двери открылись по графику. ' : '') + r.text);
  }
  function end() {
    speed(28); camera(); const [t, d] = ENDINGS[g.ending];
    if (g.ending === 'car' || g.ending === 'nowhere') { hit(0, 700, 1, .5, 'sawtooth', 80); rasp(0, 1500, 1, .7); }
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('metro') || '[]'), g.ending])]; localStorage.setItem('metro', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    const items = g.log.map(l => {
      if (l.ghost) return `<li class="${l.open ? 'bad' : ''}">${l.time} «${l.name}»: станции нет на схеме, ${l.open ? 'ты открыл двери' : 'ты проехал мимо'}.</li>`;
      const fakes = l.people.filter(p => p.fake), humans = l.people.filter(p => !p.fake), lost = humans.filter(p => p.fate !== 'сел в поезд');
      let s = `<li class="${!l.open || lost.length || fakes.some(p => p.fate === 'сел в поезд') ? 'bad' : ''}">${l.time} «${l.name}», ${l.open ? 'двери открыты' : 'проехал без остановки'}. Живых: ${humans.length}, из них осталось на перроне: ${lost.length}.`;
      fakes.forEach(p => { s += `<br>Чужой: ${who(p)} (${TELLS[p.tell]}), ${p.fate}.`; });
      humans.filter(p => p.kind || p.fate === 'задержан дежурным').forEach(p => { s += `<br>Человек: ${who(p)}${p.kind ? ' (' + KINDS[p.kind] + ')' : ''}, ${p.fate}.`; });
      return s + '</li>';
    }).join('');
    $('over').hidden = false; $('over').scrollTop = 0;
    $('over').firstElementChild.innerHTML = `<h1>${t}</h1><p>${d}</p><p>Довезено людей: ${g.saved}. Осталось на перронах: ${g.left}. Чужих в последнем вагоне: ${g.aboard}. Задержано чужих: ${g.held}.<br>Концовок найдено: ${f.length} из 5.</p><h2>Кто ждал на станциях</h2><ul>${items}</ul><p><button class="main" id="start">Ещё один рейс</button></p>`;
    $('start').onclick = start;
  }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!g || !$('over').hidden || g.phase !== 'stop') return;
    wait -= dt; meter(wait / STAY(), wait < 8);
    if (wait <= 0) decide(true, true);
  }, 100);
  $('a').onclick = () => { if (!g) return; if (g.phase === 'tunnel') arrive(); else if (g.phase === 'stop') decide(true); };
  $('b').onclick = () => { if (g && g.phase === 'stop') decide(false); };
  $('scene').onclick = e => { const p = e.target.closest('.pas'); if (!p || !g || g.phase !== 'stop') return;
    const m = g.toggle(+p.dataset.id); hit(0, 500, .08, .2, 'square'); draw();
    const q = g.station().people.find(x => x.id === m);
    $('say').textContent = q ? 'Дежурный придержит: ' + who(q) + '. Нажми ещё раз, чтобы отменить.' : 'Никого не держим.'; };
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('over').firstElementChild.innerHTML = '<h1>Последний поезд</h1><p>Ты машинист последнего поезда этой ночи. На линии восемь станций, схема над кабиной.</p><p>На каждой станции реши: открыть двери или проехать мимо. Живые без тебя останутся в метро до утра. Но среди них стоят чужие: они только похожи на людей. Нажми на подозрительного или на его цифру, и дежурный его придержит. Одного за стоянку.</p><p>Живые дышат, моргают, отражаются в мраморном полу и смотрят на поезд. Если поезд пришёл на станцию, которой нет на схеме, не открывай. Каждый чужой садится в последний вагон, ты увидишь его на камере. Трое - и рейс закончится.</p><p><small>Лучше в наушниках. Есть резкие звуки.</small></p><p><button class="main" id="start">Выйти на линию</button></p>';
  $('start').onclick = start;
})();
