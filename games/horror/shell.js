// Общая обвязка всех игр: пауза, выход в меню, громкость, клавиатура, нарастающий гул.
// Подключается раньше game.js. Настройки: data-game, data-focus (что в картинке нажимается), data-keys (кнопки для цифр).
(function () {
  const W = window, D = document, me = D.currentScript.dataset;
  const FOCUS = me.focus || '', KEYS = me.keys || '#foot button,.row button,#ctl button', TONE = +me.tone || 41;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* хранилище закрыто - не страшно */ } }
  };
  const $ = id => D.getElementById(id);
  let paused = false;

  // --- Время. На паузе стоят часы, таймеры и звук, играм об этом знать не нужно ---
  const now = Date.now.bind(Date), later = W.setTimeout.bind(W), cancel = W.clearTimeout.bind(W), every = W.setInterval.bind(W);
  let shift = 0, since = 0, tid = 0;
  const timers = new Map();
  Date.now = () => (paused ? since : now()) - shift;
  W.setInterval = (f, ms) => every(() => { if (!paused) f(); }, ms);
  const arm = (id, t) => { t.at = now(); t.h = later(() => { timers.delete(id); t.f(); }, t.left); };
  W.setTimeout = (f, ms) => { const id = ++tid, t = { f, left: ms || 0 }; timers.set(id, t); if (!paused) arm(id, t); return id; };
  W.clearTimeout = id => { const t = timers.get(id); if (t) { cancel(t.h); timers.delete(id); } };

  // --- Звук: общий ограничитель, чтобы пугающие удары не хрипели, и громкость ---
  let vol = Math.min(1, Math.max(0, +store.get('horror_volume', '0.8'))), ctx = null, master = null;
  const Real = W.AudioContext || W.webkitAudioContext;
  if (Real) {
    W.AudioContext = class extends Real {
      get destination() {
        if (!this.shellOut) {
          const lim = this.createDynamicsCompressor(); master = this.createGain(); master.gain.value = vol;
          lim.threshold.value = -12; lim.ratio.value = 12; lim.attack.value = .003; lim.connect(master); master.connect(super.destination);
          this.shellOut = lim; ctx = this;
        }
        return this.shellOut;
      }
    };
  }
  const soundOff = () => { const b = $('bSnd'); return !!b && /нет/.test(b.textContent); };
  // Чем ближе утро и чем больше ошибок, тем слышнее гул и чаще сердце. p и danger - от 0 до 1.
  let mood = null, danger = 0, beat = 0;
  function setMood(p, dng) {
    danger = dng || 0; if (!ctx) return;
    if (!mood) {
      mood = ctx.createGain(); mood.gain.value = .0001; mood.connect(ctx.destination);
      [TONE, TONE * 1.5 + .7].forEach((f, i) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; v.gain.value = i ? .35 : 1; o.connect(v); v.connect(mood); o.start(); });
    }
    mood.gain.linearRampToValueAtTime(soundOff() ? 0 : .02 + .08 * p + .07 * danger, ctx.currentTime + 2);
  }
  function thump(at, v) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(34, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + .2); }
  every(() => {
    if (paused || !ctx || danger < .3 || !playing() || soundOff()) return;
    if (++beat % (danger > .6 ? 4 : 6)) return;
    thump(0, .2 + danger * .25); thump(.24, .12 + danger * .2);
  }, 250);

  // --- Экраны ---
  const visible = el => { for (let e = el; e && e !== D.body; e = e.parentElement) if (e.hidden) return false; return true; };
  const playing = () => !!$('over') && $('over').hidden;
  let intro = '', box, back = null;
  function pause() {
    if (paused || !playing()) return;
    since = now(); paused = true; back = D.activeElement;
    timers.forEach(t => { cancel(t.h); t.left = Math.max(0, t.left - (since - t.at)); });
    if (ctx) ctx.suspend();
    D.documentElement.classList.add('paused'); box.hidden = false; box.scrollTop = 0; $('pSnd').textContent = $('bSnd').textContent; $('pGo').focus();
  }
  function resume() {
    if (!paused) return;
    shift += now() - since; paused = false; timers.forEach((t, id) => arm(id, t));
    if (ctx) ctx.resume();
    D.documentElement.classList.remove('paused'); box.hidden = true; if (back && back.focus && visible(back)) back.focus();
  }
  function restart() {
    resume(); timers.forEach(t => cancel(t.h)); timers.clear();
    const s = $('scare'); if (s) { s.hidden = true; s.innerHTML = ''; }
    danger = 0; $('start').click();
  }

  // Порядок цифр задаёт порядок в data-keys.
  const acts = () => [...new Set(KEYS.split(',').flatMap(s => [...D.querySelectorAll(s)]))].filter(b => !b.disabled && !b.closest('#over') && !b.closest('#pause') && !b.closest('#panel') && visible(b) && top(b));
  // Кнопки под полноэкранным окном (глазок, труба, камера) клавишами не нажимаются.
  const LAYERS = (me.layers || '').split(',').filter(Boolean);
  function top(b) { for (const s of LAYERS) { const l = D.querySelector(s); if (l && !l.hidden) return !!b.closest(s); } return true; }
  function refresh() {
    const live = playing() ? acts().slice(0, 9) : [];
    D.querySelectorAll('[data-key]').forEach(b => { if (!live.includes(b)) b.removeAttribute('data-key'); });
    live.forEach((b, i) => { if (b.getAttribute('data-key') !== String(i + 1)) b.setAttribute('data-key', String(i + 1)); });
    if (FOCUS) D.querySelectorAll(FOCUS).forEach(e => { if (!e.getAttribute('tabindex')) { e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); } });
    const st = $('start');
    if (st && !$('toMenu')) { const a = D.createElement('a'); a.id = 'toMenu'; a.href = '/#horror'; a.textContent = 'Все игры'; st.insertAdjacentElement('afterend', a); }
  }
  // После перерисовки картинки возвращает фокус на тот же предмет.
  const same = e => ['id', 'data-id', 'data-o', 'data-n', 'data-door', 'data-cam', 'data-v'].map(a => e.getAttribute(a) ? `[${a}="${e.getAttribute(a)}"]` : '').filter(Boolean)[0];
  function press(el) { const s = same(el); el.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); if (s && !D.contains(el)) { const n = D.querySelector(s); if (n && n.focus) n.focus(); } }

  function key(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key, code = e.code, el = D.activeElement, enter = k === 'Enter' || k === ' ';
    if (enter && e.repeat) return e.preventDefault();
    if (k === 'Escape' || code === 'KeyP') {
      if (paused) { e.preventDefault(); return resume(); }
      if (!playing()) return;
      e.preventDefault();
      if (k === 'Escape') {
        const big = $('big'), p = $('panel'), z = $('zoom');
        if (big && !big.hidden) return big.click();
        if (p && !p.hidden) { const x = p.querySelector('.x'); return x ? x.click() : (p.hidden = true); }
        if (z && !z.hidden) return $('back').click();
      }
      return pause();
    }
    if (paused) return;
    if (code === 'KeyM') return $('bSnd').click();
    if (!playing()) { if (enter && (!el || el === D.body)) { e.preventDefault(); $('start').click(); } return; }
    if (/^[0-9]$/.test(k) && !e.repeat) { const b = acts()[k === '0' ? 9 : k - 1]; if (b && !(k === '0' && b.tagName === 'BUTTON')) { e.preventDefault(); if (b.tagName === 'BUTTON') b.click(); else press(b); } return; }
    if (!enter) return;
    if (el && el !== D.body && visible(el)) { if (el.getAttribute('role') === 'button' && !/^(BUTTON|A)$/.test(el.tagName)) { e.preventDefault(); press(el); } return; }
    const only = me.enter && D.querySelector(me.enter); if (only && visible(only) && !only.disabled) { e.preventDefault(); return only.click(); }
    const a = acts().filter(b => b.tagName === 'BUTTON' && !b.classList.contains('cam'));
    if (a.length === 1 && a[0].classList.contains('main')) { e.preventDefault(); a[0].click(); }
  }

  const css = `.paused *{animation-play-state:paused!important}button,.obj,.pas,.dr,.doc{touch-action:manipulation}
#bar{flex-wrap:wrap}#toMenu{display:inline-block;margin:10px 0 0 14px;padding:10px 14px;color:inherit;opacity:.75}#toMenu:hover,#toMenu:focus-visible{opacity:1}
[role=button]:focus{outline:none}[role=button]:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
@media(hover:hover){button[data-key]::before{content:attr(data-key);display:inline-block;min-width:1.35em;margin-right:.5em;border:1px solid currentColor;border-radius:3px;font:12px/1.35 monospace;text-align:center;opacity:.55;vertical-align:.12em}.cam[data-key]::before{display:none}}
#pause{position:fixed;inset:0;z-index:30;background:#000d;overflow:auto;padding:4vh 18px;text-align:center}#pause>div{max-width:620px;margin:auto}#pause h2{font-size:38px;font-weight:400;margin:0 0 14px}
#pause .p{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;margin-bottom:14px}#pause a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;color:inherit}
#pause .r{text-align:left;border-top:1px solid #ffffff33;margin-top:14px;padding-top:6px;opacity:.9}#pause input{width:180px;height:32px;vertical-align:middle}#pause small{opacity:.7}
@supports(height:100dvh){html,body{height:100dvh}}
@media(max-height:480px){#bar button,#top button{min-height:36px;padding:4px 10px}#foot{min-height:0!important;padding:6px 10px 8px!important}#foot p{margin-bottom:4px!important;font-size:15px!important;min-height:0!important}#foot button{min-height:40px;padding:6px 12px}#over h1{margin:1vh 0 6px;font-size:34px!important}}`;
  function init() {
    const st = D.createElement('style'); st.textContent = css; D.head.append(st);
    const o = $('over'); intro = o.firstElementChild.innerHTML.replace(/<p>\s*<button[\s\S]*?<\/button>\s*<\/p>/, '').replace(/<h1>[\s\S]*?<\/h1>/, '').replace(/<p><small>[\s\S]*?<\/small><\/p>/, '');
    box = D.createElement('div'); box.id = 'pause'; box.hidden = true;
    box.innerHTML = `<div><h2>Пауза</h2><div class="p"><button id="pGo">Продолжить</button><button id="pNew">Начать заново</button><button id="pSnd"></button><a href="/#horror">Все игры</a></div>
      <label>Громкость <input id="pVol" type="range" min="0" max="100" value="${Math.round(vol * 100)}"></label><div class="r">${intro}</div>
      <p><small>Клавиши: цифры нажимают кнопки по порядку, Tab и Enter выбирают предметы, Esc или P ставит паузу, M выключает звук.</small></p></div>`;
    D.body.append(box);
    $('pGo').onclick = resume; $('pNew').onclick = restart;
    $('pSnd').onclick = () => { $('bSnd').click(); $('pSnd').textContent = $('bSnd').textContent; };
    $('pVol').oninput = e => { vol = e.target.value / 100; store.set('horror_volume', String(vol)); if (master) master.gain.value = vol; };
    const b = D.createElement('button'); b.id = 'bPause'; b.textContent = 'Пауза'; b.onclick = pause; $('bSnd').insertAdjacentElement('afterend', b);
    if (store.get('horror_sound', 'on') === 'off') $('bSnd').click();
    $('bSnd').addEventListener('click', () => { store.set('horror_sound', soundOff() ? 'off' : 'on'); if (mood) mood.gain.linearRampToValueAtTime(soundOff() ? 0 : .06, ctx.currentTime + .3); });
    D.addEventListener('keydown', key);
    D.addEventListener('visibilitychange', () => { if (D.hidden) pause(); });
    let wait = false; const soon = () => { if (!wait) { wait = true; later(() => { wait = false; refresh(); }, 0); } };
    new W.MutationObserver(soon).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
    refresh();
  }
  D.addEventListener('DOMContentLoaded', init);
  W.Shell = { mood: setMood, pause, resume, get paused() { return paused; } };
})();
