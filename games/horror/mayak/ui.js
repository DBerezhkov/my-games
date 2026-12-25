(function () {
  const $ = id => document.getElementById(id), { BOATS, TELLS, ODD, ENDINGS, createGame } = Game;
  const calm = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const morse = s => s.split('').map(c => c === '.' ? '·' : '▬').join(' ');
  let g, seen = 0, panel = null, busy = false, flashId = 0, last = Date.now(), storm = 6;

  // --- Звук: ветер, дождь и море синтезируются, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    hiss(380, .13, 1.2, .14, .11);
    hiss(4200, .04, 0);
    hiss(120, .3, 0, .07, .2);
  }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hiss(freq, vol, q, depth, rate) {
    const s = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(); s.loop = true;
    f.type = q ? 'bandpass' : freq > 1000 ? 'highpass' : 'lowpass'; f.frequency.value = freq; if (q) f.Q.value = q; v.gain.value = vol;
    s.connect(f).connect(v).connect(out); s.start();
    if (depth) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = rate; d.gain.value = depth; l.connect(d).connect(v.gain); l.start(); }
  }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  // Ревун лодки: два низких тона.
  function horn() { hit(0, 92, 1.8, .25, 'sawtooth', 88); hit(0, 138, 1.8, .12, 'sawtooth', 132); }
  function thunder() { rasp(.3, 90, 3, .7); rasp(.2, 300, 1.2, .3); }

  const night = () => $('time').textContent = g.clock();
  const draw = () => $('view').innerHTML = Art.view({ dark: g.dark, harbor: g.phase === 'boat' ? false : g.log.length && g.log[g.log.length - 1].opened, saved: g.saved.length, boat: g.phase === 'boat' ? g.visit() : null });
  const label = () => { [['far', 'Лодка в море'], ['book', 'Журнал'], ['radio', 'Радио']].forEach(([i, t]) => { const e = $(i); if (e) e.setAttribute('aria-label', t); }); Shell.mood(Math.max(0, g.i) / 9, g.dark / 3); };
  function badge() { const n = g.radio.length - seen; ['bRadio', 'sRadio'].forEach(i => $(i).textContent = n > 0 ? 'Радио (' + n + ')' : 'Радио'); }
  function idle(text) { $('msg').textContent = text; $('go').textContent = g.i === g.visits.length - 1 ? 'Дождаться рассвета' : 'Ждать огней в море'; badge(); label(); }

  function start() {
    audio(); g = createGame(); seen = 0; busy = false; panel = null; flashId++;
    $('over').hidden = true; $('panel').hidden = true; $('scope').hidden = true; $('pic').innerHTML = '';
    draw(); night(); idle('Маяк горит. Внизу тёмная гавань, на берегу деревня. Почитай журнал и послушай радио.');
  }
  function go() {
    if (busy || g.phase === 'end') return;
    if (g.phase === 'boat') return look();
    closePanel();
    const v = g.next();
    if (!v) return end();
    night(); badge(); draw(); label(); horn();
    $('msg').textContent = 'В море огни. К маяку идёт лодка.'; $('go').textContent = 'Взять подзорную трубу';
  }
  function look() {
    if (busy || g.phase !== 'boat' || !$('scope').hidden) return;
    $('pic').innerHTML = Art.scope(g.visit()); $('scope').hidden = false;
    $('line').textContent = 'На мачте мигает сигнальный фонарь.'; flash();
  }
  function lamp(on) { const l = $('pic').querySelector('#sl'); if (l) l.setAttribute('opacity', on ? '1' : '0'); }
  // Позывной вспышками: точка - коротко, тире - втрое дольше.
  function flash() {
    const v = g.visit(), id = ++flashId, u = v.slow ? 640 : 260, seq = v.sign.split('');
    let t = 700, got = [];
    $('sig').textContent = 'Позывной: ...'; $('again').disabled = true; lamp(false);
    const at = (ms, f) => setTimeout(() => { if (id === flashId) f(); }, ms);
    seq.forEach(c => {
      at(t, () => { lamp(true); hit(0, 660, (c === '-' ? 3 : 1) * u / 1000, .06, 'sine', 650); });
      t += (c === '-' ? 3 : 1) * u;
      at(t, () => { lamp(false); got.push(c); $('sig').textContent = 'Позывной: ' + morse(got.join('')); });
      t += u * 1.4;
    });
    at(t, () => { $('again').disabled = false; if (v.slow) $('line').textContent = 'Фонарь мигает медленно, с перебоями.'; });
  }
  function decide(open) {
    if (busy) return; const v = g.visit(), r = g.decide(open); if (!r) return;
    flashId++; closePanel(); $('scope').hidden = true; $('pic').innerHTML = '';
    if (open) hit(0, 1200, .3, .15, 'triangle', 1100);
    const after = () => { busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; draw(); if (g.phase === 'end') end(); else idle(r.text); };
    if (r.scare) { busy = true; $('scare').innerHTML = Art.scope(v, { signal: true }); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else { if (r.fake && open) { hit(.3, 55, 2.2, .5); rasp(.3, 160, 2, .4); } else if (r.fake) rasp(.2, 2400, .9, .15); else if (!open) hit(.4, 92, 2.4, .12, 'sawtooth', 70); after(); }
  }
  function closePanel() { panel = null; $('panel').hidden = true; }
  function showPanel(kind) {
    panel = kind; const p = $('panel'); p.hidden = false;
    let h = '<button class="x">Закрыть</button>';
    if (kind === 'radio') { h += '<h2>Радио</h2>' + g.radio.map(m => `<p class="m"><small>${m.t} ${m.who}</small>${m.text}</p>`).join(''); seen = g.radio.length; badge(); }
    else h += '<h2>Журнал смотрителя</h2><p>Лодки, приписанные к нашей гавани.</p><table><tr><th>Лодка</th><th>Люди</th><th>Позывной</th></tr>' +
      Object.values(BOATS).map(b => `<tr><td><b>${b.name}</b><br><small>${b.port}</small>${b.sunk ? '<br><span class="sunk">' + b.sunk + '</span>' : ''}</td><td>${b.crew}</td><td class="s">${morse(b.sign)}</td></tr>`).join('') +
      '</table><h2>Памятка</h2><div class="tip">' + Art.lights(false) + '<span>Лодка идёт к маяку носом: красный огонь ты видишь справа, зелёный слева.</span></div><div class="tip">' + Art.lights(true) + '<span>Наоборот не бывает. Так светит не лодка.</span></div>' +
      '<p>Своя лодка режет волну: у носа и за кормой пена. Имя на рубке читается слева направо. Людей на палубе столько, сколько в журнале, если по радио не сказали иначе.</p>';
    p.innerHTML = h; p.querySelector('.x').onclick = closePanel; p.scrollTop = kind === 'radio' ? p.scrollHeight : 0;
  }
  const toggle = k => panel === k ? closePanel() : showPanel(k);
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  function end() {
    closePanel(); flashId++; const [t, d] = ENDINGS[g.ending]; $('time').textContent = g.ending === 'keeper' ? g.clock() : '06:00';
    if (g.ending === 'keeper') { hit(0, 55, 3, .6); rasp(0, 200, 3, .5); } else horn();
    let found = []; try { found = JSON.parse(localStorage.getItem('mayak') || '[]'); if (!found.includes(g.ending)) found.push(g.ending); localStorage.setItem('mayak', JSON.stringify(found)); } catch (e) { found = [g.ending]; }
    screen(`<h1>${t}</h1><p>${d}</p><p>Своих в гавани: ${g.saved.length}. Своих ушло в шторм: ${g.refused.length}. Погасло окон: ${g.dark}.<br>Концовок найдено: ${found.length} из 4.</p><h2>Кто шёл к маяку</h2><ul>` +
      g.log.map(l => `<li class="${l.fake === l.opened ? 'bad' : ''}">${l.time} «${l.name}»: ${l.fake ? 'чужие (' + TELLS[l.tell] + ')' : 'свои' + (l.odd ? ' (' + ODD[l.odd] + ')' : '')}, ${l.opened ? 'гавань открыта' : 'гавань тёмная'}</li>`).join('') + '</ul>', 'Отстоять ещё одну ночь');
  }
  // Молния: вспышка неба и гром. Тикает раз в 100 мс.
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!g || g.phase === 'end') return;
    storm -= dt; if (storm > 0) return;
    storm = 9 - Math.max(0, g.i) * .5 + Math.random() * 9; // к утру гроза ближе
    thunder();
    if (calm) return;
    document.querySelectorAll('.flashsky').forEach(e => { e.setAttribute('opacity', '.35'); setTimeout(() => e.setAttribute('opacity', '0'), 120); });
  }, 100);
  $('go').onclick = go; $('open').onclick = () => decide(true); $('refuse').onclick = () => decide(false); $('again').onclick = flash;
  ['b', 's'].forEach(x => { $(x + 'Book').onclick = () => toggle('book'); $(x + 'Radio').onclick = () => toggle('radio'); });
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('view').onclick = e => { const o = e.target.closest('.obj'); if (!o) return; if (o.id === 'far') look(); else if (o.id === 'book') toggle('book'); else if (o.id === 'radio') toggle('radio'); };
  screen('<h1>Смотритель маяка</h1><p>Шторм. Ты смотритель маяка на острове у рыбацкой деревни. До рассвета к гавани подойдут десять лодок.</p><p>Своих пускай: в такую ночь в море не выжить. Зажги огонь гавани, и лодка пройдёт к причалу. Но в шторм с моря приходят и чужие. Они похожи на наши лодки, но не совсем.</p><p>Смотри в подзорную трубу. Сверяй с журналом имя, позывной, огни и людей на палубе. Слушай радио. Не уверен - оставь гавань тёмной.</p><p>Каждый чужой у причала гасит окно в деревне. Три тёмных окна - конец.</p><p><small>Лучше в наушниках. Есть резкие звуки и пугающие кадры.</small></p>', 'Зажечь маяк');
})();
