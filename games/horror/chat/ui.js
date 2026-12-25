(function () {
  const $ = id => document.getElementById(id), { TELLS, ENDINGS, STATUS, ME, createGame } = Game;
  let g, view = 'act', shown = 0, wait = null, hqSeen = 0, notes = {}, ghost = null, busy = false, last = Date.now(), n = 0;

  // --- Звук: всё синтезируется, файлов нет ---
  let ac = null, out, soundOn = true;
  function audio() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = soundOn ? .8 : 0; out.connect(ac.destination);
    const w = noise(4), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    w.loop = true; f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.2; v.gain.value = .08; l.frequency.value = .07; d.gain.value = 200;
    l.connect(d).connect(f.frequency); w.connect(f).connect(v).connect(out); w.start(); l.start();
    [[50, .02], [7800, .003]].forEach(([fr, vol]) => { const o = ac.createOscillator(), g2 = ac.createGain(); o.frequency.value = fr; g2.gain.value = vol; o.connect(g2).connect(out); o.start(); });
  }
  function noise(sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function hit(at, freq, len, vol, type = 'sine', to = freq * .5) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function rasp(at, freq, len, vol) { if (!ac) return; const s = noise(len), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); }
  const ping = () => { hit(0, 880, .14, .15, 'sine', 880); hit(.15, 1320, .2, .15, 'sine', 1320); };

  const active = () => g.phase === 'chat' ? g.chat() : null;
  const head = (svg, name, sub) => `${svg}<div><b>${name}</b><small>${sub}</small></div>`;
  const msg = m => `<div class="m${m.me ? ' me' : ''}">${m.text}<time>${m.t}</time></div>`;
  const STATE = { open: 'пишет вам', sent: 'адрес отправлен', blocked: 'заблокирован' };

  function list() {
    const unread = g.hq.length - hqSeen;
    let h = `<button class="it${view === 'hq' ? ' on' : ''}" data-v="hq"><i class="hq">Ш</i><span>Штаб<br><small class="${unread ? 'new' : ''}">${unread ? 'новых: ' + unread : 'прочитано'}</small></span></button>`;
    for (let k = g.i; k >= 0; k--) { const c = g.chats[k], on = view === k || (view === 'act' && k === g.i);
      h += `<button class="it${on ? ' on' : ''}${c.status === 'blocked' ? ' grey' : ''}" data-v="${k}">${Art.avatar(c.look, 'l' + k)}<span>${c.name}<br><small>${k === ghost ? 'печатает...' : STATE[c.status]}</small></span></button>`; }
    $('list').innerHTML = h;
  }
  function cam() { $('cam').innerHTML = Art.webcam(g.people, g.dark, $('time').textContent) + `<p>Людей пришло: ${g.people}. Не садятся: ${g.dark}.</p>`; }
  function ticker() { $('ticker').firstElementChild.textContent = g.news.slice(-3).map(x => clockOf(x.t) + ' ' + x.text).join('   ///   '); }
  const clockOf = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function chat() {
    const c = view === 'act' ? g.chats[g.i] : typeof view === 'number' ? g.chats[view] : null;
    $('head').className = c && c.status === 'blocked' ? 'grey' : '';
    if (view === 'hq') {
      $('head').innerHTML = head('<svg viewBox="0 0 10 10"><rect width="10" height="10" fill="#3a1d12"/><text x="5" y="7.2" font-size="6" text-anchor="middle" fill="#ffd27a">Ш</text></svg>', 'Штаб', 'координатор смены');
      $('msgs').innerHTML = g.hq.map(m => msg({ text: m.text, t: clockOf(m.t) })).join(''); hqSeen = g.hq.length;
    } else if (c) {
      const own = c === active();
      $('head').innerHTML = head(Art.avatar(c.look, 'h'), c.name, 'район: ' + c.dist[0] + ' · ' + STATE[c.status]);
      $('msgs').innerHTML = c.msgs.slice(0, own ? shown : c.msgs.length).map(msg).join('') + (notes[c.n] ? `<p class="sys">${notes[c.n]}</p>` : '');
    } else {
      $('head').innerHTML = head('', 'Нет активных чатов', 'линия свободна');
      $('msgs').innerHTML = '<p class="sys">Смена началась. Прочитай Штаб слева и открой карту отключений.</p>';
    }
    $('msgs').scrollTop = $('msgs').scrollHeight;
    $('typing').textContent = view === 'act' && wait !== null ? active().name + ' печатает...' : '';
    list(); ctl();
  }
  function ctl() {
    const box = $('ctl'), c = active(); box.textContent = '';
    const btn = (text, fn, main) => { const b = document.createElement('button'); b.textContent = text; if (main) b.className = 'main'; b.onclick = fn; box.append(b); return b; };
    if (g.phase === 'end') return;
    if (view !== 'act') { if (c) btn('Вернуться к чату: ' + c.name, () => show('act'), true); else btn(g.i === g.chats.length - 1 ? 'Дождаться утра' : 'Ждать сообщений', next, true); return; }
    if (!c) { btn(g.i === g.chats.length - 1 ? 'Дождаться утра' : 'Ждать сообщений', next, true); return; }
    if (shown < c.msgs.length) { box.innerHTML = '<p>Собеседник ещё пишет. Ответить можно, когда он закончит.</p>'; return; }
    const o = g.options();
    if (o) o.forEach((t, k) => btn(t, () => reply(k)));
    else { btn('Отправить адрес приюта', () => decide(true), true); btn('Заблокировать', () => decide(false)); }
  }
  function show(v) { view = v; chat(); }

  function start() {
    audio(); g = createGame(); view = 'act'; shown = 0; wait = null; hqSeen = 0; notes = {}; ghost = null; busy = false;
    $('over').hidden = true; $('panel').hidden = true; $('op').textContent = 'вы: ' + ME; $('time').textContent = '01:00';
    $('room').innerHTML = Art.room(); cam(); ticker(); chat();
  }
  function next() {
    if (busy || g.phase !== 'idle') return;
    const c = g.next(); if (!c) return end();
    view = 'act'; shown = 0; wait = null; $('time').textContent = clockOf(c.start); ping(); haunt(); cam(); ticker(); chat();
  }
  // К утру закрытые чаты оживают: чужой пишет в них последнее, что отправил ты.
  function haunt() {
    Shell.mood(g.i / 9, Math.max(g.dark, g.blocked) / 3); ghost = null; if (g.i < 5 || g.i % 2 === 0) return;
    const old = g.chats.filter(c => c.fake && c.status === 'blocked'); if (!old.length) return;
    ghost = old[Math.floor(Math.random() * old.length)].n; notes[ghost] = (notes[ghost] || '') + '<br><br>Чат закрыт, но в нём новое сообщение: «' + g.sent[g.sent.length - 1].text + '»';
  }
  function reply(k) { if (busy || shown < active().msgs.length) return; const c = g.reply(k); if (!c) return; hit(0, 600, .08, .1, 'triangle', 900); shown++; chat(); }
  function decide(send) {
    if (busy) return; const c = active(); if (!c || shown < c.msgs.length) return; const r = g.decide(send); if (!r) return;
    shown = c.msgs.length; notes[c.n] = r.text; view = 'act';
    if (send) hit(0, 600, .08, .1, 'triangle', 900); else hit(0, 140, .3, .3, 'square', 60);
    const after = () => { busy = false; $('scare').hidden = true; $('scare').innerHTML = ''; cam(); chat(); if (g.phase === 'end') setTimeout(end, 900); };
    if (r.fake && r.sent) { busy = true; $('scare').innerHTML = Art.scare(); $('scare').hidden = false; hit(0, 700, .8, .5, 'sawtooth', 90); hit(0, 743, .8, .5, 'sawtooth', 70); rasp(0, 1500, .8, .9); setTimeout(after, 750); }
    else { if (r.fake) rasp(.3, 2400, .8, .2); after(); }
  }
  // Печатание: у людей «печатает...», у некоторых чужих сразу.
  setInterval(() => {
    const now = Date.now(), dt = Math.min(.5, (now - last) / 1000); last = now; n++;
    if (!g || busy) return; const c = active(); if (!c || shown >= c.msgs.length) return;
    const m = c.msgs[shown];
    if (m.me || m.delay === 0) { shown++; if (!m.me) hit(0, 1046, .1, .12, 'sine', 1046); chat(); return; }
    if (wait === null) { wait = m.delay; chat(); }
    wait -= dt; if (n % 2 && view === 'act') hit(0, 1700 + Math.random() * 500, .02, .04, 'square');
    if (wait <= 0) { wait = null; shown++; hit(0, 1046, .1, .12, 'sine', 1046); chat(); }
  }, 100);

  function mapPanel() {
    const p = $('panel'); if (!p.hidden) { p.hidden = true; return; } p.hidden = false;
    p.innerHTML = '<button class="x">Закрыть</button><h2>Карта отключений</h2>' + Art.map(g.map) +
      '<p>Красным: эвакуирован полностью. Людей вывезли, дома опечатаны, связи там нет.</p><p>Жёлтым: частично эвакуирован. Синим: нет света, люди остались.</p><p>' +
      Object.keys(g.map).map(d => `<b>${d}</b>: ${STATUS[g.map[d]]}`).join('<br>') + '</p>';
    p.querySelector('.x').onclick = () => { p.hidden = true; };
  }
  function screen(html, btn) { $('over').hidden = false; $('over').scrollTop = 0; $('over').firstElementChild.innerHTML = html + `<p><button class="main" id="start">${btn}</button></p>`; $('start').onclick = start; }
  function end() {
    if (!$('over').hidden) return; $('panel').hidden = true; const [t, d] = ENDINGS[g.ending];
    if (g.ending === 'full' || g.ending === 'operator') { rasp(0, 500, 2, .5); hit(0, 55, 2, .5); }
    let f = [g.ending]; try { f = [...new Set([...JSON.parse(localStorage.getItem('chat') || '[]'), g.ending])]; localStorage.setItem('chat', JSON.stringify(f)); } catch (e) { /* хранилище закрыто - не страшно */ }
    screen(`<h1>${t}</h1><p>${d}</p><p>Людей в приюте: ${g.people}. Чужих в приюте: ${g.dark}. Заблокировано людей: ${g.blocked}.<br>Концовок найдено: ${f.length} из 4.</p><h2>Кто писал</h2><ul>` +
      g.log.map(l => `<li class="${l.fake === l.sent ? 'bad' : ''}">${l.t} ${l.name} (${l.dist}): ${l.fake ? 'чужой, ' + TELLS[l.tell] + (l.tell === 'leak' ? ' (из чата «' + g.chats[l.leakFrom].name + '»)' : '') : 'человек' + (l.odd ? ', ' + l.odd : '')}. ${l.sent ? 'Адрес отправлен' : 'Заблокирован'}</li>`).join('') + '</ul>', 'Новая смена');
  }
  $('list').onclick = e => { const b = e.target.closest('.it'); if (!b || busy) return; const v = b.dataset.v === 'hq' ? 'hq' : +b.dataset.v; show(v === g.i ? 'act' : v); };
  $('bMap').onclick = mapPanel;
  $('bSnd').onclick = () => { soundOn = !soundOn; $('bSnd').textContent = 'Звук: ' + (soundOn ? 'да' : 'нет'); if (ac) out.gain.value = soundOn ? .8 : 0; };
  $('room').innerHTML = Art.room();
  screen('<h1>Ночной чат</h1><p>Метель, в городе нет света. Ты дежуришь в чате помощи. До утра тебе напишут десять раз.</p><p>Людям отправляй адрес тёплого приюта. Но часть собеседников не люди. Им адрес не давай, блокируй: кого ты отправил в приют, тот останется там до утра.</p><p>Они учатся у тебя. Повторяют твои фразы, читают чужие чаты, путают время, пишут из пустых районов и не печатают, а сразу присылают. Сверяйся с картой, листай старые чаты, читай Штаб.</p><p>Трое чужих в приюте или трое заблокированных людей - и ночь кончится раньше.</p><p><small>Лучше в наушниках.</small></p>', 'Начать смену');
})();
