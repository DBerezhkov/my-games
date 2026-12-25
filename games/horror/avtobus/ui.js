(function () {
  const $ = id => document.getElementById(id), { STOPS, NAMES, TELLS, ENDINGS, LEG, createGame } = Game, WAIT = () => 24 - g.stop;
  let g, mirror = false, wait = 0, last = Date.now(), who = null;
  // --- Звук ---
  let ac = null, out, eng, soundOn = true;
  function audio() { if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    eng = ac.createOscillator(); const f = ac.createBiquadFilter(), v = ac.createGain(); eng.type = 'sawtooth'; eng.frequency.value = 38; f.frequency.value = 170; v.gain.value = .12; eng.connect(f).connect(v).connect(out); eng.start();
    const w = noise(4), wf = ac.createBiquadFilter(), wv = ac.createGain(); w.loop = true; wf.type = 'bandpass'; wf.frequency.value = 380; wv.gain.value = .05; w.connect(wf).connect(wv).connect(out); w.start(); }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const engine = f => { if (ac) eng.frequency.linearRampToValueAtTime(f, ac.currentTime + 1.2); };

  const btn = (id, t) => { $(id).hidden = !t; $(id).textContent = t || ''; };
  function meter(v, bad) { $('meter').firstElementChild.style.width = Math.max(0, Math.min(1, v)) * 100 + '%'; $('meter').classList.toggle('bad', !!bad); }
  function route() { $('route').innerHTML = STOPS.map((s, i) => `<span class="${i < g.stop ? 'past' : i === g.stop ? 'now' : ''}">${s}</span>`).join(''); }
  function start() { audio(); g = createGame(); mirror = false; $('over').hidden = true; atStop(); }
  function atStop() {
    if (g.phase === 'end') return end();
    engine(38); route(); who = g.current(); wait = WAIT(); $('radio').textContent = g.radio[g.stop] ? 'Рация: ' + g.radio[g.stop] : ''; Shell.mood(g.stop / 7, Math.min(1, g.riders().filter(p => p.fake && p.moved).length / 2)); $('scene').innerHTML = Art.door(who, STOPS[g.stop]);
    if (who) { $('say').textContent = (g.note ? g.note + ' ' : '') + '«' + who.line + '»'; btn('a', 'Впустить'); btn('b', 'Не впускать'); }
    else { $('say').textContent = g.note || 'Больше никого.'; btn('a', 'Закрыть двери и ехать'); btn('b', ''); meter(0); }
    g.note = '';
  }
  function board(yes) { const p = g.board(yes); if (!p) return; if (yes) { hit(0, 90, .15, .4); hit(.25, 80, .15, .4); } else rasp(0, 900, .5, .3);
    g.note = yes ? 'Садится: ' + NAMES[p.look] + '.' : no[p.fake ? 1 : 0].next(); atStop(); }
  // Что видно за дверью, когда кого-то не взяли: фразы идут по кругу без повторов.
  const ring = a => { let i = Math.floor(Math.random() * a.length); return { next: () => a[i++ % a.length] }; };
  const no = [ring(['Человек остаётся в метели.', 'Он бежит рядом, хлопает по борту. Потом отстаёт.', 'Человек садится обратно на лавку и поднимает воротник.', 'За стеклом что-то кричат. Слов не разобрать.', 'Рука ещё лежит на двери. Потом соскальзывает.', 'Человек смотрит на часы, как будто придёт ещё один автобус.']),
    ring(['За стеклом никто не уходит. Просто стоит.', 'Фигура кивает, будто вы договорились на потом.', 'Дверь закрыта, а голос звучит в салоне: «Ничего, я подожду».', 'На снегу под остановкой нет следов. Ни одного.', 'Стекло запотело изнутри, ровно напротив лица.'])];
  function drive() { if (!g.drive()) return; rasp(0, 1200, .6, .4); engine(62); mirror = false; view(); }
  function view() {
    $('scene').innerHTML = mirror ? Art.salon(g.seats, g.kick) : Art.road(); $('scene').querySelectorAll('.pas').forEach(e => e.setAttribute('aria-label', NAMES[g.riders().find(r => r.id === +e.dataset.id).look])); btn('a', mirror ? 'Смотреть на дорогу' : 'Посмотреть в зеркало'); btn('b', '');
    $('say').textContent = mirror ? (g.kick ? 'На следующей выйдет: ' + NAMES[g.kick.look] + '.' : 'Нажми на пассажира или на его цифру, чтобы высадить на следующей.') : 'Следующая: ' + STOPS[g.stop + 1] + '.';
    $('radio').textContent = mirror ? 'Не засматривайся: автобус ведёт с дороги.' : '';
  }
  function end() {
    engine(30); const [t, d] = ENDINGS[g.ending]; if (g.ending === 'crash') { rasp(0, 300, 2, 1); hit(0, 70, 1.5, .8, 'square'); } if (g.ending === 'taken') { hit(0, 700, 1, .5, 'sawtooth', 80); rasp(0, 1500, 1, .7); }
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('avtobus') || '[]'), g.ending])]; localStorage.setItem('avtobus', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    $('over').hidden = false; $('over').scrollTop = 0;
    $('over').firstElementChild.innerHTML = `<h1>${t}</h1><p>${d}</p><p>Довезено людей: ${g.saved.length}. Брошено людей: ${g.left.length}. Чужих в салоне: ${g.riders().filter(p => p.fake).length}.<br>Концовок найдено: ${f.length} из 5.</p><h2>Кто ехал</h2><ul>` +
      g.log.map(l => `<li class="${l.fake ? (/впущен|появился/.test(l.last) ? 'bad' : '') : (/оставлен|высажен/.test(l.last) ? 'bad' : '')}">${l.tell === 'hare' ? 'В пути' : STOPS[l.stop]}: ${NAMES[l.look]}, ${l.fake ? 'чужой (' + TELLS[l.tell] + ')' : 'человек'}. Итог: ${l.acts.join(', потом ')}</li>`).join('') + '</ul><p><button class="main" id="start">Ещё один рейс</button></p>'; $('start').onclick = start;
  }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now; if (!g || !$('over').hidden) return;
    if (g.phase === 'stop' && who) { wait -= dt; meter(wait / WAIT(), wait < 5); if (wait <= 0) { board(true); $('say').textContent = 'Пока ты думал, пассажир вошёл сам. ' + $('say').textContent; } }
    else if (g.phase === 'drive') {
      g.tick(dt, mirror); if (g.phase !== 'drive') return atStop();
      if (mirror) meter(1 - g.drift, g.drift > .55); else meter(g.time / LEG);
      const w = $('world'); if (w) w.style.transform = `rotate(${(g.drift * 9).toFixed(2)}deg)`; if (mirror && g.drift > .55 && Math.random() < .3) rasp(0, 200, .15, .4);
    }
  }, 100);
  $('a').onclick = () => { if (g.phase === 'drive') { mirror = !mirror; view(); } else if (who) board(true); else drive(); };
  $('b').onclick = () => { if (g.phase === 'stop' && who) board(false); };
  $('scene').onclick = e => { const p = e.target.closest('.pas'); if (!p || !mirror || g.phase !== 'drive') return; g.mark(g.riders().find(r => r.id === +p.dataset.id)); hit(0, 500, .08, .2, 'square'); view(); };
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('over').firstElementChild.innerHTML = '<h1>Последний автобус</h1><p>Ночной рейс номер 13. Восемь остановок до депо, метель.</p><p>На остановке реши, кого впустить. Люди без тебя замёрзнут, а чужие только похожи на людей.</p><p>В пути поглядывай в зеркало и запоминай, кто где сидит. Чужой пересаживается ближе к кабине, когда ты смотришь на дорогу. Нажми на него, и он выйдет на следующей. Но в зеркало нельзя смотреть долго: съедешь в кювет.</p><p><small>Лучше в наушниках. Есть резкие звуки.</small></p><p><button class="main" id="start">Выйти на линию</button></p>'; $('start').onclick = start;
})();
