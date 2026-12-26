import '@fontsource-variable/onest'
import '@fontsource/bad-script'
import './style.css'
import { Diff, DIFF, End, Ev, Game, NAMES, noInput, S, Save, USE } from './sim/game'
import { FIRE, floorY, NOTES, room, sight, WATER } from './sim/map'
import { Touch } from './touch'
import { Audio3, LINES } from './view/audio'
import { View } from './view/scene'

const $ = (id: string) => document.getElementById(id)!, ui = $('ui'), KEY = 'nutro', DT = 1 / 60
const store = <T>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(`${KEY}-${k}`) ?? 'null') ?? d } catch { return d } }, keep = (k: string, v: unknown) => { try { v === null ? localStorage.removeItem(`${KEY}-${k}`) : localStorage.setItem(`${KEY}-${k}`, JSON.stringify(v)) } catch { /* приватное окно: играем без сохранения */ } }
const opt = { vol: 0.8, sens: 1, bright: 1.15, subs: true, invert: false, gfx: 'auto', ...store('opt', {}) } as { vol: number; sens: number; bright: number; subs: boolean; invert: boolean; gfx: string }
const ends = new Set<End>(store('ends', [] as End[])), snd = new Audio3(), inp = noInput(), keys = new Set<string>(); snd.volume = opt.vol
let view: View, game: Game | null = null, mode: 'load' | 'menu' | 'intro' | 'play' | 'pause' | 'read' | 'end' = 'load', duck = false, acc = 0, last = 0, face = 0, heart = 0, msgT = 0, subT = 0, breathT = 0, dripT = 3, warnT = 0, back: () => void = () => {}, cardT = 0, frames = 0, slow = 0, gen = 0, refused = 0, held = false, skip: () => void = () => {}, turning = false

// ---------- экраны
const h = (s: string) => { ui.innerHTML = s; ui.classList.add('on') }
const hide = () => { ui.classList.remove('on'); ui.innerHTML = '' }
type Row = [string, () => void, string?, string?]
const rows = (l: Row[]) => { const box = ui.querySelector('.rows')!; for (const [t, f, sub, cls] of l) { const b = document.createElement('button'); b.className = 'row ' + (cls ?? ''); b.textContent = t; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s) } b.onclick = f; box.append(b) } (box.querySelector('button') as HTMLElement | null)?.focus({ preventScroll: true }) }
const LOST = ['', 'Двух пальцев больше нет', 'Нет пальцев и половины ступни', 'Вас почти не осталось']
function menu() {
  mode = 'menu'; game = null; gen++; snd.stopAll(); snd.hush(); $('hud').classList.remove('on'); clean(); back = () => {}
  const s = store<Save | null>('save', null); if (s) { if (s.diff !== 'hard') s.diff = 'norm'; s.lives = Math.min(s.lives, DIFF[s.diff].lives) } /* лёгкая и пустая пещера убраны */ h('<section class="menu"><h1 class="name">Нутро</h1><p class="lead">Они слепые. Поэтому они слушают.</p><div class="rows"></div><a class="all" href="/">Все игры</a></section>'); ui.className = 'on shade'
  const l: Row[] = []; if (s?.v === 1) l.push(['Продолжить', () => void begin(new Game(s.seed, s.diff, s)), `${DIFF[s.diff].name}. ${LOST[Math.min(3, DIFF[s.diff].lives - s.lives)] || 'Пока целы'}`, 'main'])
  l.push(['Новая игра', levels, undefined, s ? '' : 'main'], ['Как играть', () => help(menu)], ['Настройки', () => settings(menu)]); if (ends.size) l.push(['Концовки', endings, `Открыто ${ends.size} из 5`]); rows(l)
}
function levels() { h('<section class="menu"><h1>Насколько они голодны</h1><div class="rows"></div></section>'); ui.className = 'on shade'; back = menu; rows([...(['norm', 'hard'] as Diff[]).map((d, i) => [DIFF[d].name, () => fresh(d), DIFF[d].text, i ? '' : 'main'] as Row), ['Назад', menu]]) }
const TOUCH = '<dt>Слева</dt><dd>стик: идти, дальше кольца: бежать, слышно через весь зал</dd><dt>Справа</dt><dd>вести пальцем: смотреть</dd><dt>Не дышать</dt><dd>держать, хватает на 12 секунд</dd><dt>Красться</dt><dd>почти не слышно</dd><dt>Взять</dt><dd>взять или поставить, держать: крутить лебёдку</dd><dt>Камень</dt><dd>бросить, они пойдут на стук</dd><dt>Качать</dt><dd>держать: зарядить фонарь, он жужжит</dd><dt>Фонарь</dt><dd>выключить, чтобы не садился</dd>'
function help(to: () => void) { h(`<section class="menu"><h1>Как играть</h1><p class="lead">Цель: выбраться. В Рудном дворе стоит клеть, ей нужны рукоять и шкворень.</p><p class="lead">Свет им не мешает. Мешает ваш звук и запах. Идёт рядом: остановитесь и держите ${touch.on ? '«Не дышать»' : 'пробел'}, пока не уйдёт.</p><dl class="keys">${touch.on ? TOUCH : '<dt>W A S D</dt><dd>идти, мышь: смотреть</dd><dt>Пробел</dt><dd>держать: замереть и не дышать, хватает на 12 секунд</dd><dt>C</dt><dd>красться, почти не слышно</dd><dt>Shift</dt><dd>бежать, слышно через весь зал</dd><dt>E</dt><dd>взять или поставить, держать: крутить лебёдку</dd><dt>Q</dt><dd>бросить камень, они пойдут на стук</dd><dt>R</dt><dd>держать: качать фонарь, он жужжит</dd><dt>F</dt><dd>выключить фонарь, чтобы не садился</dd><dt>G</dt><dd>положить вещь</dd>'}</dl><p class="lead">Кровь ведёт их по следу: ищите бинт или глину. В Лежбище спят, мимо них только крадучись. Лучше играть в наушниках.</p><div class="rows"></div></section>`); ui.className = 'on veil'; back = to; rows([['Назад', to]]) }
function endings() { const T: Record<End, string> = { lift: 'Клеть', boom: 'Обвал', sifon: 'Сифон', dry: 'На голос', eaten: 'Сорок второй' }; h('<section class="menu"><h1>Концовки</h1><dl class="keys"></dl><div class="rows"></div></section>'); ui.className = 'on shade'; back = menu; const d = ui.querySelector('dl')!; (Object.keys(T) as End[]).forEach((e, i) => { d.insertAdjacentHTML('beforeend', `<dt>${i + 1}</dt><dd>${ends.has(e) ? T[e] : 'Ещё не найдена'}</dd>`) }); rows([['Назад', menu]]) }
function settings(to: () => void) {
  h(`<section class="menu"><h1>Настройки</h1><div class="set"><label>Громкость<input type="range" min="0" max="1" step="0.05" id="o-vol"></label><label>Чувствительность<input type="range" min="0.3" max="2.5" step="0.1" id="o-sens"></label><label>Яркость<input type="range" min="0.7" max="2.2" step="0.05" id="o-bright"></label><label>Графика<select id="o-gfx"><option value="auto">Подстраивать под компьютер</option><option value="low">Быстрая, без теней</option><option value="high">Чёткая</option></select></label><label class="line"><input type="checkbox" id="o-subs">Субтитры</label><label class="line"><input type="checkbox" id="o-invert">Перевернуть взгляд вверх-вниз</label></div><div class="rows"></div></section>`); ui.className = 'on shade'; back = to
  for (const k of ['vol', 'sens', 'bright', 'gfx', 'subs', 'invert'] as const) { const e = $('o-' + k) as HTMLInputElement, c = typeof opt[k] === 'boolean'; if (c) e.checked = opt[k] as boolean; else e.value = String(opt[k]); e.oninput = () => { (opt as Record<string, unknown>)[k] = c ? e.checked : k === 'gfx' ? e.value : Number(e.value); keep('opt', opt); apply() } } rows([['Готово', to]])
}
function apply() { snd.set(opt.vol); if (!view) return; view.bright = opt.bright; view.shadows = opt.gfx !== 'low'; view.scale = opt.gfx === 'low' ? 0.6 : opt.gfx === 'high' ? 1 : Math.min(view.scale, 0.85); view.size(innerWidth, innerHeight) }
function pause() { if (mode !== 'play' || !game) return; mode = 'pause'; stopHands(); touch.clear(); snd.pause(true); document.exitPointerLock?.(); pauseMenu() }
function pauseMenu() {
  const g = game!, n = [...g.seen].filter(s => s[0] === 'n').map(s => +s.slice(1)).sort(); h('<section class="menu"><h1>Пауза</h1><p class="lead"></p><div class="rows"></div></section>'); ui.className = 'on veil'; back = resume; ui.querySelector('p')!.textContent = `${LOST[Math.min(3, g.lost)] || 'Вы пока целы'}. ${g.lives > 1 ? `Поймают ещё ${g.lives}, и конец.` : 'Следующий раз последний.'} Цель: выбраться. В Рудном дворе стоит клеть, ей нужны рукоять и шкворень.`
  const l: Row[] = [['Вернуться', resume, undefined, 'main']]; if (n.length) l.push(['Записи', () => journal(n), `Найдено ${n.length} из ${NOTES.length}`]); l.push(['Как играть', () => help(pauseMenu)], ['Настройки', () => settings(pauseMenu)], ['Выйти в меню', () => { const s = g.save(); keep('save', s.lives > 0 ? s : null); snd.pause(false); menu() }, 'Найденное сохранится, начнёте из Кладовой']); rows(l)
}
function journal(n: number[]) { h('<section class="menu"><h1>Записи</h1><div class="rows"></div></section>'); ui.className = 'on veil'; back = pauseMenu; rows([...n.map(i => [NOTES[i].title, () => note(i, () => journal(n))] as Row), ['Назад', pauseMenu]]) }
function sheet(t: string, s: string, to: () => void) { h('<article class="sheet"><h3></h3><p></p><button class="x">Закрыть</button></article>'); ui.className = 'on veil'; ui.querySelector('h3')!.textContent = t; ui.querySelector('p')!.textContent = s; back = to; (ui.querySelector('.x') as HTMLElement).onclick = to }
const note = (i: number, to: () => void) => sheet(NOTES[i].title, NOTES[i].text, to)
const KOSTYA = 'Это Костя. Он сидит здесь давно: кровь на куртке высохла.\n\nРация у него на груди включена. Кнопка примотана проволокой, чтобы не отжималась.\n\nС вами всё это время говорил кто-то другой.'
function lock() { if (!touch.on && document.pointerLockElement !== $('c')) { try { const r = $('c').requestPointerLock() as unknown as Promise<void> | undefined; r?.then?.(() => { refused = 0 }, () => { refused++ }) } catch { refused = 9; /* без захвата мыши: взгляд работает с зажатой кнопкой */ } } }
/** мышь не захвачена: мир ждёт щелчка. Если браузер упорно отказывает, играем без захвата */
const idle = () => !touch.on && !document.pointerLockElement && refused < 4 && typeof $('c').requestPointerLock === 'function'
const stopHands = () => { keys.clear(); held = false; turning = false }
function resume() { if (!game) return; touch.clear(); hide(); mode = 'play'; stopHands(); snd.pause(false); lock(); last = performance.now(); acc = 0 }
const clean = () => { $('dark').className = ''; for (const i of ['msg', 'sub', 'air', 'run', 'card']) $(i).classList.remove('on'); for (const i of ['warn', 'use', 'held', 'state']) { $(i).textContent = ''; delete $(i).dataset.s } }
function card(t: string, s: string, sec: number) { const c = $('card'); c.innerHTML = '<h2></h2><p></p>'; c.children[0].textContent = t; c.children[1].textContent = s; c.classList.add('on'); cardT = sec }
const pausePast = (ms: number) => new Promise<void>(r => { const t = setTimeout(r, ms); skip = () => { clearTimeout(t); r() } })

function fresh(d: Diff) { const g = new Game((Math.random() * 2 ** 31) | 0, d); keep('save', g.save()); void begin(g, true) }
async function begin(g: Game, intro = false) {
  const my = ++gen; mode = 'intro'; back = () => skip(); skip = () => {}; hide(); clean(); if (!matchMedia('(display-mode: standalone)').matches) document.documentElement.requestFullscreen?.().then(() => (navigator as unknown as { keyboard?: { lock?: (k: string[]) => Promise<void> } }).keyboard?.lock?.(['KeyW', 'KeyS', 'KeyD', 'KeyR', 'KeyQ'])).catch(() => {})
  lock(); card(intro ? 'Третий день под землёй' : 'Кладовая', intro ? 'Вас было четверо. Верёвку сверху перерезали.' : 'Вы снова здесь.', intro ? 99 : 2.4); await snd.start(); if (my !== gen) return
  if (intro) { snd.loop('cave', 0.5); await pausePast(1200); if (my !== gen) return; line('intro', 1); await pausePast(4600); if (my !== gen) return; card('Вы очнулись', 'Подвешенным, как мясо. Узел сгнил, и вы упали. Из ноги идёт кровь.', 4.2) }
  game = g; inp.yaw = g.p.yaw; inp.pitch = g.p.pitch; duck = false; face = 0; view.start(g); mode = 'play'; last = performance.now(); acc = 0; $('hud').classList.add('on'); g.ev = g.ev.filter(e => e.t !== 'wake'); drain(); if (!touch.on && !document.pointerLockElement) lock()
}
const END: Record<End, [string, string]> = {
  lift: ['Клеть', 'Клеть вышла в сарай над старым стволом. Был рассвет, пахло травой.\n\nЧерез неделю вам позвонили из посёлка. В сарае ночью сам собой крутится барабан: клеть ездит вниз и вверх.\n\nВы хорошо её починили.'],
  boom: ['Обвал', 'Грохнуло, когда показался дневной свет. Земля просела на два метра, и ствол закрылся.\n\nВ отчёте написали про старые выработки. Про сорок одного человека вы рассказали, но вам не поверили.\n\nСнизу никто больше не стучал.'],
  sifon: ['Сифон', 'Четыре минуты в чёрной воде, и вы вынырнули в реке, у моста.\n\nНочью в рюкзаке ожила рация. Говорили вашим голосом.'],
  dry: ['На голос', 'Щель становилась всё уже. Голос был совсем рядом, он хвалил вас за каждый метр.\n\nПотом сзади завалили вход. И голос сказал то же самое, что говорил всегда. Других слов он не знал.'],
  eaten: ['Сорок второй', 'Рация лежит на камне и включена.\n\nНаверху спасатели услышали сигнал. Кто-то вызывает их, спокойно и разборчиво, и просит спуститься. Голос ваш.'],
}
function finish(e: End) {
  const g = game!, my = ++gen, blown = e === 'eaten' && g.lives > 0; mode = 'end'; back = () => {}; stopHands(); ends.add(e); keep('ends', [...ends]); keep('save', null); clean(); $('hud').classList.remove('on'); document.exitPointerLock?.(); snd.stopAll(); snd.hush(); card('', '', 99); const later = (ms: number, f: () => void) => setTimeout(() => { if (my === gen && mode === 'end') f() }, ms)
  if (e === 'lift' || e === 'boom') { snd.play('crank', 1); later(900, () => snd.play('crank', 0.8)); later(1800, () => snd.play('crank', 0.55)); if (e === 'boom') later(2600, () => snd.play('boom', 1)) } else if (e === 'sifon') { snd.play('dive', 1); later(5200, () => line('last', 0.9)) } else if (e === 'dry') { line('dry', 1); later(3600, () => snd.play('stone', 1)) } else if (blown) snd.play('boom', 1); else { line('eat', 1); later(4200, () => line('last', 0.8)) }
  later(e === 'boom' ? 6200 : 4400, () => { $('card').classList.remove('on'); cardT = 0; h('<section class="menu" style="margin-inline:auto;width:min(620px,calc(100vw - 40px))"><h1></h1><p class="lead" style="white-space:pre-line"></p><p class="lead" style="color:var(--dim)"></p><div class="rows"></div></section>'); ui.className = 'on veil'; ui.style.background = '#040303'; const p = ui.querySelectorAll('p'), was = () => { ui.style.background = ''; menu() }; const [name, text] = blown ? ['Под горой', 'Вы не успели к клети. Столб ушёл в сторону, и гора села.\n\nСнизу больше никто не стучал. Вы тоже.'] : END[e]; ui.querySelector('h1')!.textContent = name; p[0].textContent = text; p[1].textContent = `Под землёй: ${Math.max(1, Math.round(g.time / 60))} мин. Концовок открыто: ${ends.size} из 5.`; rows([['В меню', was, undefined, 'main']]); back = was })
}

// ---------- события игры
type Pt = { x: number; y: number; z: number }
function line(s: string, vol: number, at?: Pt, muff = 0) { snd.play('v_' + s, vol, at, muff); if (opt.subs) { $('sub').textContent = LINES[s]; $('sub').classList.add('on'); subT = 1.8 + LINES[s].length * 0.06 } }
const msg = (s: string) => { $('msg').textContent = s; $('msg').classList.add('on'); msgT = 2.4 + s.length * 0.04 }
const pick = (n: number) => Math.floor(Math.random() * n), wob = () => 0.92 + Math.random() * 0.16
/** глухота: за поворотом слышно хуже */
const muff = (x: number, z: number) => { const p = game!.p, d = Math.hypot(x - p.x, z - p.z); return d < 0.5 || sight(p.x, p.z, x, z) ? 0 : 0.55 }
function on(e: Ev) {
  const g = game!, at = e.x === undefined ? undefined : { x: e.x, y: e.y!, z: e.z! }, m = at ? muff(at.x, at.z) : 0
  switch (e.t) {
    case 'step': snd.play(e.s! + pick(e.s === 'rock' ? 4 : 3), 0.5 * e.n!, undefined, 0, wob()); break
    case 'hstep': snd.play((e.s === 'wet' ? 'wet' : 'foot') + pick(3), 1.1 * e.n!, at, m, wob()); if (e.n === 1 && g.dist < 5) view.kick(0.35); break
    case 'click': snd.play('click' + pick(3), 0.95 * e.n!, at, m, wob()); break
    case 'pump': snd.play('pump' + pick(2), 0.45, undefined, 0, wob()); break
    case 'msg': msg(e.s!); break
    case 'zone': if (warnT <= 0) { $('warn').textContent = e.s!; warnT = 2.6 } break
    case 'radio': snd.play('radio', 0.4); setTimeout(() => { if (game === g && mode === 'play') line(e.s!, 0.75) }, 350); break
    case 'lure': line('l' + e.n, 1.3, at, m); break
    case 'odd': if (e.n === 0) line('o0', 1.3, at); else if (e.n === 1) line('o1', 1.3, at); else if (e.n === 2) for (let i = 0; i < 3; i++) setTimeout(() => { if (game === g && mode === 'play') snd.play('foot' + i, 0.8, at) }, i * 420); else snd.play('stone', 0.8, at); break
    case 'hunt': snd.play('hunt', 1.25, at, m * 0.5); snd.play('sting', 0.5); view.kick(0.7); break
    case 'sniff': snd.play('sniff', 1.2, at); msg(touch.on ? 'Держите «Не дышать». Не двигайтесь.' : 'Держите пробел. Не двигайтесь.'); break
    case 'scent': snd.play('sniff', 1, at, m); msg('Он нашёл вашу кровь.'); break
    case 'throw': snd.play('throw', 0.4); view.throwStone(e.x!, e.y!, e.z!, e.n!); break
    case 'catch': snd.stopAll(); snd.play('scream', 1.1); view.kick(1.6); face = 0.001; clean(); break
    case 'wake': { face = 0; duck = false; stopHands(); inp.yaw = g.p.yaw; inp.pitch = 0; snd.stopAll(); const n = Math.min(3, e.n!); if (n) { card('Кладовая', LOST[n] + '. ' + ['', 'Фонарь и камни держать труднее.', 'Бегать теперь тяжелее.', ''][n], 5.2); line('wake' + n, 1) } break }
    case 'save': keep('save', g.save()); break
    case 'hold': snd.play('hold', 0.3); break
    case 'fuse': snd.play('put', 0.8); break
    case 'crank': snd.play('crank', 1, at, m); view.kick(0.25); break
    case 'tired': msg('Дыхание сбилось. Его слышно.'); snd.play('gasp', 0.5); break
    case 'end': finish(e.s as End); break
    case 'lost': break
    case 'kostya': snd.play('sting', 0.6); break
    case 'stone': case 'alert': case 'away': case 'stir': snd.play(e.t, 1.1, at, m); break
    default: snd.play(e.t, 0.7, at, m) // nope put bandage pick paper clay drop gasp
  }
}
function drain() { if (game) for (const e of game.ev.splice(0)) on(e) }

// ---------- ввод
function act() { if (mode === 'read') { back(); return } if (mode !== 'play' || !game || idle()) return; const r = game.act(); drain(); if (!r) return; mode = 'read'; stopHands(); if (r.kostya) sheet('Костница', KOSTYA, resume); else note(r.note!, resume) }
const lamp = () => { if (mode === 'play' && game && face <= 0) { game.p.lamp = !game.p.lamp; snd.play('pick', 0.3) } }, drop = () => { if (mode === 'play' && game && face <= 0) { game.drop(); drain() } }, stone = () => { if (mode === 'play' && game && face <= 0) { game.throwStone(); drain() } }
const look = (dx: number, dy: number, k: number) => { if (mode !== 'play' || face > 0) return; inp.yaw -= dx * k * opt.sens; inp.pitch = Math.max(-1.45, Math.min(1.45, inp.pitch - dy * k * opt.sens * (opt.invert ? -1 : 1))) }
const touch = new Touch({ look: (x, y) => look(x, y, 0.0048), down: id => { if (id === 'use') { held = true; act() } if (id === 'hold') keys.add('Space'); if (id === 'pump') keys.add('KeyR'); if (id === 'duck') duck = !duck; if (id === 'lamp') lamp(); if (id === 'stone') stone(); if (id === 'drop') drop(); if (id === 'stop') pause() }, up: id => { if (id === 'use') held = false; if (id === 'hold') keys.delete('Space'); if (id === 'pump') keys.delete('KeyR') } }); document.body.append(touch.root)
addEventListener('keydown', e => {
  if (mode === 'play' || mode === 'read') if (e.code !== 'F11' && e.code !== 'F12' && !e.metaKey) e.preventDefault(); if (e.repeat) return
  if (e.code === 'Escape') { if (mode === 'play') pause(); else if (mode !== 'load') back(); return } if (mode === 'intro') { skip(); return }
  if ((mode === 'menu' || mode === 'pause' || mode === 'end') && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) { const b = [...ui.querySelectorAll<HTMLElement>('button.row')], i = b.indexOf(document.activeElement as HTMLElement); b[(i + (e.code === 'ArrowDown' ? 1 : b.length - 1)) % b.length]?.focus(); e.preventDefault(); return }
  keys.add(e.code); if (e.code === 'KeyE') { held = true; act() } if (e.code === 'KeyG') drop(); if (e.code === 'KeyF') lamp(); if (e.code === 'KeyQ') stone(); if (e.code === 'KeyC') duck = !duck; if (e.code === 'KeyP') pause()
})
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyE') held = false }); addEventListener('blur', () => { stopHands(); pause() }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && mode === 'read') { if (document.hasFocus()) back() } else if (!document.pointerLockElement && !touch.on) pause() })
document.addEventListener('mousemove', e => { if (document.pointerLockElement || (e.buttons & 1 && !touch.on)) look(Math.max(-200, Math.min(200, e.movementX)), Math.max(-200, Math.min(200, e.movementY)), 0.0021) })
addEventListener('pointerdown', () => { if (mode === 'intro') skip() })
addEventListener('mousedown', e => { if (touch.on || e.button) return; if (mode === 'play' && !document.pointerLockElement && refused < 4) lock(); else if (mode === 'play') { held = true; act() } else if (document.pointerLockElement && mode === 'read') act() }); addEventListener('mouseup', () => { held = false }); addEventListener('contextmenu', e => e.preventDefault())
addEventListener('resize', () => view?.size(innerWidth, innerHeight))

// ---------- каждый кадр
const put = (id: string, s: string) => { const e = $(id); if (e.dataset.s !== s) { e.dataset.s = s; e.textContent = s } }
function hud(dt: number) {
  const g = game!, p = g.p, t = g.look(), u = $('use'), s = t ? t.label : ''; $('dot').classList.toggle('on', !!t); if (u.dataset.s !== s) { u.dataset.s = s; u.textContent = ''; if (s) { if (t!.ok && !touch.on) { const k = document.createElement('kbd'); k.textContent = 'E'; u.append(k) } u.append(s) } } u.classList.toggle('no', !!t && !t.ok)
  const w = g.fuse > 0 ? `До взрыва: ${Math.ceil(g.fuse)}` + (turning ? `. Клеть: ${Math.floor(g.lift / S.LIFT * 100)}%` : '') : turning ? `Клеть: ${Math.floor(g.lift / S.LIFT * 100)}%` : p.charge < 0.18 && p.lamp ? (touch.on ? 'Фонарь садится. Держите «Качать»' : 'Фонарь садится. Держите R') : ''; warnT -= dt; if (w || warnT <= 0) { if ($('warn').textContent !== w) $('warn').textContent = w }
  const air = $('air'); air.classList.toggle('on', p.hold || p.air < 0.97); air.classList.toggle('low', p.air < 0.3); air.firstElementChild!.textContent = p.choke > 0 ? 'Не могу отдышаться' : 'Воздух'; (air.querySelector('i') as HTMLElement).style.width = p.air * 100 + '%'; $('run').classList.toggle('on', p.run < 0.98); ($('run').firstElementChild as HTMLElement).style.width = p.run * 100 + '%'
  const it = g.hand(), hs = it ? NAMES[it.id] : '', e = $('held'); if (e.dataset.s !== hs) { e.dataset.s = hs; e.textContent = hs; if (it) { const q = document.createElement('small'); q.textContent = USE[it.id] + (touch.on ? '' : '. G: положить'); e.append(q) } }
  const st = $('state'), ss = [p.blood > 0 && p.clay <= 0 ? 'b' : '', p.clay > 0 ? 'Вы в глине: ' + Math.ceil(p.clay / 10) * 10 : '', duck ? 'Крадётесь' : ''].join('|'); if (st.dataset.s !== ss) { st.dataset.s = ss; const [b, c, d] = ss.split('|'); st.textContent = ''; if (b) { const q = document.createElement('b'); q.textContent = 'Идёт кровь, остаётся след'; st.append(q) } for (const q of [c, d]) if (q) { const o = document.createElement('div'); o.textContent = q; st.append(o) } }
  $('dark').classList.toggle('near', g.chased || g.dist < 3.2); $('dark').classList.toggle('hold', p.hold); if ((msgT -= dt) < 0) $('msg').classList.remove('on')
}
const LAKE = room('lake'), FIREAT = { x: FIRE.x, y: floorY(FIRE.x, FIRE.z) + 0.6, z: FIRE.z }
function sounds(dt: number) {
  const g = game!, p = g.p, d = g.dist; snd.ear({ x: p.x, y: floorY(p.x, p.z) + p.eye, z: p.z }, inp.yaw); snd.loop('cave', p.hold ? 0.2 : 0.42); snd.loop('chase', g.chased ? 0.6 : 0); const fd = Math.hypot(p.x - FIRE.x, p.z - FIRE.z); snd.loop('fire', fd < 26 ? 1 : 0, FIREAT, muff(FIRE.x, FIRE.z)); const ld = Math.hypot(p.x - LAKE.x, p.z - LAKE.z); snd.loop('lake', ld < 22 ? 0.6 : 0, { x: LAKE.x, y: WATER, z: LAKE.z }, muff(LAKE.x, LAKE.z)); snd.loop('fuse', g.fuse > 0 ? 0.35 : 0)
  heart -= dt; if (heart < 0 && (d < 9 || p.hold)) { const k = g.chased ? 1 : Math.max(p.hold ? 0.55 : 0, 1 - d / 9); heart = 1.15 - 0.6 * k; snd.play('heart', 0.25 + 0.6 * k) } breathT -= dt; if (breathT < 0 && !p.hold) { breathT = p.tired || p.choke > 0 ? 1.7 : 3.4; snd.play('mybreath', p.tired ? 0.5 : 0.22, undefined, 0, p.tired ? 1.6 : 1) }
  if ((dripT -= dt) < 0) { dripT = 1.5 + Math.random() * 5; const a = Math.random() * 6.28, r = 3 + Math.random() * 7; snd.play('drip' + pick(3), 0.5, { x: p.x + Math.sin(a) * r, y: floorY(p.x, p.z), z: p.z + Math.cos(a) * r }, 0.2, wob()) }
}
function loop(now: number) {
  requestAnimationFrame(loop); const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; if (mode === 'load') return
  if (cardT > 0 && cardT < 90 && mode !== 'pause') { cardT -= dt; if (cardT <= 0) $('card').classList.remove('on') } if (mode !== 'pause' && (subT -= dt) < 0) $('sub').classList.remove('on')
  // сцена тормозит: уменьшаем разрешение само
  if (opt.gfx === 'auto' && !document.hidden) { frames++; slow += dt; if (slow > 2.5) { const f = frames / slow; frames = slow = 0; if (f < 40 && view.scale > 0.45) { view.scale = Math.max(0.45, view.scale * 0.85); view.size(innerWidth, innerHeight) } } }
  if (mode === 'intro') { touch.draw(false, NONE); return } if (!game || mode === 'menu') { view.menu(dt); touch.draw(false, NONE); return } if (mode === 'end') { touch.draw(false, NONE); return }
  const wait = mode === 'play' && face <= 0 && idle(); if (wait) { $('warn').textContent = 'Щёлкните мышью, чтобы продолжить'; warnT = 0; acc = 0; stopHands() }
  if (mode === 'play' && !wait) {
    const k = (a: string, b: string) => (keys.has(a) || keys.has(b) ? 1 : 0); inp.mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + touch.mx; inp.mf = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + touch.mf; inp.run = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.run; inp.crouch = duck; inp.hold = keys.has('Space'); inp.pump = keys.has('KeyR')
    const out = cardT > 0.6 && game.p.wake > 0 && face <= 0; /* чёрный экран: мир ждёт, пока глаза откроются */ if (!out) acc += dt; while (acc >= DT && mode === 'play') { acc -= DT; const was = game.lift; if (held) game.holdAct(DT); turning = game.lift > was; game.step(DT, inp); drain() } if (mode !== 'play') return
    if (face > 0) { face += dt; if (face > 2.5 && !$('card').classList.contains('on')) card('', '', 2) } else if (!out) { hud(dt); sounds(dt) }
  }
  view.frame(game, mode === 'play' && !wait ? dt : 0, face, turning); const p = game.p; touch.draw(mode === 'play' && face <= 0, { act: !!game.look(), duck, hand: p.hand >= 0, dim: p.charge < 0.18, hold: p.hold })
}
addEventListener('beforeunload', e => { if (mode === 'play' || mode === 'pause' || mode === 'read') e.preventDefault() })
const NONE = { act: false, duck: false, hand: false, dim: false, hold: false }

async function boot() {
  h('<div class="load"><p>Спускаемся</p><b><i></i></b></div>'); const bar = ui.querySelector('i')!, w = [0, 0, 0], prog = (i: number, k: number) => { w[i] = k; bar.style.width = (w[0] * 25 + w[1] * 25 + w[2] * 50) + '%' }
  try { view = new View($('c') as HTMLCanvasElement) } catch (e) { console.error(e); h('<div class="load"><p>Браузер не смог включить 3D (WebGL 2). Включите аппаратное ускорение в настройках браузера или откройте игру в Chrome или Firefox.</p></div>'); return }
  try { await Promise.all([document.fonts?.load?.('900 25px "Onest Variable"', 'Нутро'), view.load(k => prog(0, k)), snd.load(k => prog(1, k))]); await view.build(() => new Promise<void>(r => setTimeout(r, 30)), k => prog(2, k)); apply(); requestAnimationFrame(t => { last = t; loop(t) }); menu() } catch (e) { console.error(e); h('<div class="load"><p>Не загрузилось. Проверьте связь и обновите страницу.</p></div>') }
}
void boot()
