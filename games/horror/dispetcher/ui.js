(function () {
  const $ = id => document.getElementById(id), { ADDR, SPOT, REPORT, QUESTIONS, ENDINGS, createGame } = Game, SEC = () => 80 - 3 * g.i; // к утру решать приходится быстрее
  const BG = { wind: 'вой ветра', clock: 'тикают часы', hum: 'гудит мотор', water: 'капает вода', steps: 'чьи-то шаги', none: 'тихо', breath: 'тяжёлое дыхание', fire: 'трещит огонь', console: 'гудит пульт, скрипит кресло. Совсем как у тебя', rain: 'шумит дождь' };
  let g, panel = null, left = 0, last = Date.now(), full = '', shown = 0, ring = 0;
  // --- Звук ---
  let ac = null, out, soundOn = true, bgNodes = [];
  function audio() { if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination); loop(50, .02); }
  function loop(freq, vol) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = freq; v.gain.value = vol; o.connect(v).connect(out); o.start(); return o; }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  function hiss(freq, vol, mod, depth) { const s = noise(3), f = ac.createBiquadFilter(), v = ac.createGain(); s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; v.gain.value = vol; s.connect(f).connect(v).connect(out); s.start(); bgNodes.push(s); if (mod) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = mod; d.gain.value = depth; l.connect(d).connect(v.gain); l.start(); bgNodes.push(l); } }
  function bgStop() { bgNodes.forEach(n => n.stop()); bgNodes = []; }
  function bgStart(k) { if (!ac) return; bgStop(); hiss(2600, .012);
    if (k === 'wind') hiss(420, .15, .2, .1); if (k === 'rain') hiss(3000, .13); if (k === 'fire') hiss(900, .12, 7, .1); if (k === 'breath') hiss(700, .09, .35, .09);
    if (k === 'hum' || k === 'console') bgNodes.push(loop(k === 'hum' ? 82 : 100, .07)); }
  function bgTick(k, n) { if (k === 'clock' && n % 10 === 0) hit(0, n % 20 ? 1500 : 1900, .03, .2, 'square'); if (k === 'water' && n % 13 === 0) hit(0, 900, .12, .25, 'sine', 1500); if (k === 'steps' && n % 8 === 0) hit(0, 75, .12, .35); if (k === 'console' && n % 25 === 0) hit(0, 1200, .1, .1, 'sine', 1200); }

  const known = () => g.phase === 'call' ? g.call().addr : null;
  function draw() { $('room').innerHTML = Art.room({ ADDR, SPOT, addr: known(), lost: g.lost(), dead: g.log.filter(l => !l.trap && !l.sent).map(l => l.addr === 'Лесная 4' ? 'Лесная 1-6' : l.addr) });
    $('brig').innerHTML = g.brigades.map(b => `<span class="${b.state}" title="${{ free: 'свободна', busy: 'на вызове', lost: 'пропала' }[b.state]}">Бр. ${b.n}${b.state === 'busy' ? ' едет' : ''}</span>`).join(''); }
  const mood = () => Shell.mood(Math.max(0, g.i) / 11, g.lost() / 4);
  function type(t) { full = t; shown = 0; $('text').textContent = ''; }
  function idle(t) { $('head').textContent = ''; $('bg').textContent = ''; $('line').hidden = true; $('acts').hidden = true; $('idle').hidden = false; full = ''; $('text').textContent = t; $('go').textContent = 'Ждать звонка'; draw(); }
  function start() { audio(); g = createGame(); ring = 0; closePanel(); $('over').hidden = true; $('time').textContent = '23:00'; idle('Смена началась. Пока тихо, загляни в справочник: там сводка на ночь и адреса.'); }
  function go() {
    if (ring) { ring = 0; return answer(); }
    if (g.phase !== 'idle') return; const c = g.next(); ring = 1; $('time').textContent = c.time; $('text').textContent = 'Телефон звонит.'; $('go').textContent = 'Снять трубку'; ringing(); draw(); mood();
  }
  function ringing() { for (let i = 0; i < 14; i++) hit(i * .06, i % 2 ? 620 : 780, .07, .22, 'square', 600); }
  function answer() {
    const c = g.call(); left = SEC(); $('idle').hidden = true; $('acts').hidden = false; $('line').hidden = false;
    $('head').textContent = `${c.who}. Адрес на пульте: ${c.addr}`; $('bg').textContent = `На линии: ${BG[c.bg]}`; bgStart(c.bg); type('«' + c.text + '»'); questions(); draw();
  }
  function questions() { $('qs').textContent = ''; QUESTIONS.forEach((q, k) => { const b = document.createElement('button'); b.textContent = q; b.disabled = !g.left || g.asked.includes(k); b.onclick = () => { const a = g.ask(k); if (a) { type('«' + a + '»'); questions(); } }; $('qs').append(b); });
    const c = g.call(); $('send').disabled = !c.final && !g.free().length; $('send').textContent = $('send').disabled ? 'Все бригады заняты' : 'Отправить бригаду'; }
  function decide(send) {
    if (ring) return; const r = g.decide(send); if (!r) return; bgStop(); hit(0, 480, .15, .2, 'square', 440);
    if (g.phase === 'end') { if (g.ending === 'nobody') rasp(0, 500, 2, .6); draw(); return end(); }
    if (r.trap && r.sent) { rasp(.2, 1400, 1.4, .7); hit(.2, 60, 2, .5); } else if (r.trap) rasp(.4, 900, .9, .15); else if (r.sent) hit(.2, 880, .15, .15, 'sine', 880);
    idle(r.text); mood();
  }
  let n = 0;
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now; n++; if (!g || g.phase !== 'call') return;
    if (ring) { if (n % 30 === 0) ringing(); return; }
    const c = g.call(); bgTick(c.bg, n);
    if (shown < full.length) { shown += 3; $('text').textContent = full.slice(0, shown); if (/[а-яё]/i.test(full[shown - 1] || '')) hit(0, c.pitch * (.9 + Math.random() * .25), .07, .1, 'triangle', c.pitch * .85); }
    if (!c.final) left -= dt; $('line').firstElementChild.style.width = Math.max(0, left / SEC() * 100) + '%'; if (left <= 0) decide(null);
  }, 100);
  function closePanel() { panel = null; $('panel').hidden = true; }
  function toggle(k) {
    if (panel === k) return closePanel(); panel = k; const p = $('panel'); p.hidden = false; let h = '<button class="x">Закрыть</button>';
    if (k === 'dir') { h += '<h2>Справочник</h2><h3>Сводка на ночь</h3>' + REPORT.map(r => `<p>${r}</p>`).join(''); ['Старый город', 'Заречье', 'Новостройки'].forEach(d => { h += `<h3>${d}</h3>` + Object.keys(ADDR).filter(a => ADDR[a][0] === d).map(a => `<p><b>${a}.</b> ${ADDR[a][1]}</p>`).join(''); }); }
    else h += '<h2>Журнал звонков</h2>' + (g.log.length ? g.log.map(l => `<div class="rec"><h3>${l.time} ${l.addr}</h3><p>${l.who}: «${l.text}»</p>${l.heard.map(t => `<p>«${t}»</p>`).join('')}<p><i>${l.sent ? 'Бригада отправлена' : 'Без бригады'}</i></p></div>`).join('') : '<p>Звонков ещё не было.</p>');
    p.innerHTML = h; p.scrollTop = 0; p.querySelector('.x').onclick = closePanel;
  }
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  function end() {
    closePanel(); const [t, d] = ENDINGS[g.ending]; let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('dispetcher') || '[]'), g.ending])]; localStorage.setItem('dispetcher', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    screen(`<h1>${t}</h1><p>${d}</p><p>Спасено: ${g.saved}. Не дождались помощи: ${g.dropped}. Пропало бригад: ${g.lost()}.<br>Концовок найдено: ${f.length} из 5.</p><h2>Кто звонил</h2><ul>` + g.log.map(l => l.final ? `<li class="${l.sent ? '' : 'bad'}">${l.time} ${l.addr}: звонил ты сам. По сводке такой вызов принимают, ${l.sent ? 'помощь отправлена' : 'но ты положил трубку'}</li>` : `<li class="${l.trap === l.sent ? 'bad' : ''}">${l.time} ${l.addr}: ${l.trap ? 'чужой (' + l.why + ')' : 'человек'}, ${l.sent ? 'бригада отправлена' : 'без бригады'}</li>`).join('') + '</ul>', 'Новая смена');
  }
  $('go').onclick = go; $('send').onclick = () => decide(true); $('drop').onclick = () => decide(false); $('bDir').onclick = () => toggle('dir'); $('bLog').onclick = () => toggle('log');
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  screen('<h1>Ночной диспетчер</h1><p>Ты один на пульте скорой. До утра двенадцать звонков и четыре бригады.</p><p>Людям отправляй помощь. Но часть звонков не от людей: кто поедет по такому адресу, не вернётся. Сверяй слова со справочником, сводкой и журналом, прислушивайся к фону. На звонок можно задать два вопроса.</p><p>Бригада после вызова занята, пока не пройдут ещё два звонка.</p><p><small>Лучше в наушниках. Есть резкие звуки.</small></p>', 'Начать смену');
})();
