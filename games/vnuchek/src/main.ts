import '@fontsource-variable/onest'
import '@fontsource/bad-script'
import './style.css'
import { Diff, DIFF, End, Ev, Game, NAMES, noInput, Save } from './sim/game'
import { floorY, hides, inStair, LY, NOTES, outside, ROCK, TV } from './sim/map'
import { Touch } from './touch'
import { bake, pack, place } from './view/bake'
import { Audio3, LINES } from './view/audio'
import { GrannyView } from './view/granny'
import { stitch } from './view/art'
import { View } from './view/scene'

const $ = (id: string) => document.getElementById(id)!, ui = $('ui'), KEY = 'vnuchek', DT = 1 / 60
const store = <T>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(`${KEY}-${k}`) ?? 'null') ?? d } catch { return d } }, keep = (k: string, v: unknown) => { try { v === null ? localStorage.removeItem(`${KEY}-${k}`) : localStorage.setItem(`${KEY}-${k}`, JSON.stringify(v)) } catch { /* приватное окно: играем без сохранения */ } }
const opt = { vol: 0.8, sens: 1, bright: 1.15, subs: true, invert: false, gfx: 'auto', ...store('opt', {}) } as { vol: number; sens: number; bright: number; subs: boolean; invert: boolean; gfx: string }
const ends = new Set<End>(store('ends', [] as End[])), snd = new Audio3(), inp = noInput(), keys = new Set<string>(); snd.volume = opt.vol
let view: View, game: Game | null = null, mode: 'load' | 'menu' | 'play' | 'pause' | 'read' | 'safe' | 'end' = 'load', duck = false, acc = 0, last = 0, face = 0, heart = 0, code = '', msgT = 0, subT = 0, breathT = 0, snoreT = 0, tickT = 0, spotT = 0, back: () => void = () => {}, cardT = 0, frames = 0, slow = 0, gen = 0, refused = 0

// ---------- экраны
const h = (s: string) => { ui.innerHTML = s; ui.classList.add('on') }
const hide = () => { ui.classList.remove('on'); ui.innerHTML = '' }
const rows = (l: [string, () => void, string?, string?][]) => { const box = ui.querySelector('.rows')!; for (const [t, f, sub, cls] of l) { const b = document.createElement('button'); b.className = 'row ' + (cls ?? ''); b.textContent = t; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s) } b.onclick = f; box.append(b) } (box.querySelector('button') as HTMLElement | null)?.focus({ preventScroll: true }) }
const NIGHT = ['', 'Ночь первая', 'Ночь вторая', 'Ночь третья', 'Ночь четвёртая', 'Ночь пятая']
function menu() {
  mode = 'menu'; game = null; snd.stopAll(); snd.hush(); $('hud').classList.remove('on'); clean(); back = () => {}
  const s = store<Save | null>('save', null); if (s && s.diff !== 'hard') s.diff = 'norm' /* лёгкая ночь и осмотр без бабушки убраны */; h('<section class="menu"><canvas aria-label="Внучек" role="img"></canvas><p class="lead">Пока она поёт, она не знает, где вы.</p><div class="rows"></div><a class="all" href="/">Все игры</a></section>'); ui.className = 'on shade'; stitch(ui.querySelector('canvas')!, 'ВНУЧЕК')
  const l: Parameters<typeof rows>[0] = []; if (s?.v === 1) l.push(['Продолжить', () => begin(new Game(s.seed, s.diff, s)), `${NIGHT[s.night]}, ${DIFF[s.diff].name.toLowerCase()}`, 'main'])
  l.push(['Новая игра', levels, undefined, s ? '' : 'main'], ['Как играть', () => help(menu)], ['Настройки', () => settings(menu)]); if (ends.size) l.push(['Концовки', endings, `Открыто ${ends.size} из 4`]); rows(l)
}
function levels() { h('<section class="menu"><h1>Какая будет ночь</h1><div class="rows"></div></section>'); ui.className = 'on shade'; back = menu; rows([...(['norm', 'hard'] as Diff[]).map((d, i) => [DIFF[d].name, () => fresh(d), DIFF[d].text, i ? '' : 'main'] as [string, () => void, string, string]), ['Назад', menu]]) }
function help(to: () => void) { h('<section class="menu"><h1>Как играть</h1><dl class="keys"><dt>W A S D</dt><dd>идти, мышь: смотреть</dd><dt>Shift</dt><dd>бежать, очень слышно</dd><dt>C</dt><dd>красться или встать, почти не слышно</dd><dt>E</dt><dd>взять, открыть, спрятаться</dd><dt>G</dt><dd>бросить предмет: она пойдёт на шум</dd><dt>Пробел</dt><dd>держать: не дышать в укрытии, закрыть глаза в кровати</dd><dt>F</dt><dd>фонарик, с ним вас видно дальше</dd></dl><p class="lead">Бьют часы: бегите в свою кровать, ложитесь и закройте глаза. Замолчала песня: она вас услышала. Лучше играть в наушниках.</p><div class="rows"></div></section>'); ui.className = 'on veil'; back = to; rows([['Назад', to]]) }
function endings() { const T: Record<End, string> = { gate: 'Калитка', river: 'Старый ход', bear: 'Алёша', five: 'Восьмая рамка' }; h('<section class="menu"><h1>Концовки</h1><dl class="keys"></dl><div class="rows"></div></section>'); ui.className = 'on shade'; back = menu; const d = ui.querySelector('dl')!; (Object.keys(T) as End[]).forEach((e, i) => { d.insertAdjacentHTML('beforeend', `<dt>${i + 1}</dt><dd>${ends.has(e) ? T[e] : 'Ещё не найдена'}</dd>`) }); rows([['Назад', menu]]) }
function settings(to: () => void) {
  h(`<section class="menu"><h1>Настройки</h1><div class="set"><label>Громкость<input type="range" min="0" max="1" step="0.05" id="o-vol"></label><label>Чувствительность<input type="range" min="0.3" max="2.5" step="0.1" id="o-sens"></label><label>Яркость<input type="range" min="0.7" max="2.2" step="0.05" id="o-bright"></label><label>Графика<select id="o-gfx"><option value="auto">Подстраивать под компьютер</option><option value="low">Быстрая, без теней от лампы</option><option value="high">Чёткая</option></select></label><label class="line"><input type="checkbox" id="o-subs">Субтитры</label><label class="line"><input type="checkbox" id="o-invert">Перевернуть взгляд вверх-вниз</label></div><div class="rows"></div></section>`); ui.className = 'on shade'; back = to
  for (const k of ['vol', 'sens', 'bright', 'gfx', 'subs', 'invert'] as const) { const e = $('o-' + k) as HTMLInputElement, c = typeof opt[k] === 'boolean'; if (c) e.checked = opt[k] as boolean; else e.value = String(opt[k]); e.oninput = () => { (opt as Record<string, unknown>)[k] = c ? e.checked : k === 'gfx' ? e.value : Number(e.value); keep('opt', opt); apply() } } rows([['Готово', to]])
}
function apply() { snd.set(opt.vol); if (!view) return; view.bright = opt.bright; view.granny.shadows = opt.gfx !== 'low'; view.granny.lamp.castShadow = opt.gfx !== 'low'; view.scale = opt.gfx === 'low' ? 0.6 : opt.gfx === 'high' ? 1 : Math.min(view.scale, 0.85); view.size(innerWidth, innerHeight) }
function pause() { if (mode !== 'play' || !game) return; mode = 'pause'; keys.clear(); touch.clear(); snd.pause(true); pauseMenu() }
function pauseMenu() { const g = game!, n = [...g.seen].filter(s => s[0] === 'n').map(s => +s.slice(1)), d = [...g.seen].filter(s => s[0] === 'd').length; h('<section class="menu"><h1></h1><div class="rows"></div></section>'); ui.querySelector('h1')!.textContent = NIGHT[g.night]; ui.className = 'on veil'; back = resume; const l: Parameters<typeof rows>[0] = [['Вернуться', resume, undefined, 'main']]; if (n.length || d) l.push(['Записи', () => journal(n), `Записок ${n.length} из ${NOTES.length}, рисунков ${d} из 4`]); l.push(['Как играть', () => help(pauseMenu)], ['Настройки', () => settings(pauseMenu)], ['Выйти в меню', () => { snd.pause(false); menu() }, 'Игра сохраняется в начале каждой ночи']); rows(l) }
function journal(n: number[]) { h('<section class="menu"><h1>Записи</h1><div class="rows"></div></section>'); ui.className = 'on veil'; back = pauseMenu; const d = [...game!.seen].filter(s => s[0] === 'd').map(s => +s.slice(1)).sort(); rows([...n.map(i => [NOTES[i].title, () => note(i, () => journal(n))] as [string, () => void]), ...d.map(i => [`Рисунок ${i + 1}`, () => pic(i, () => journal(n))] as [string, () => void]), ['Назад', pauseMenu]]) }
function note(i: number, to: () => void) { h('<article class="sheet"><h3></h3><p></p><button class="x">Закрыть</button></article>'); ui.className = 'on veil'; ui.querySelector('h3')!.textContent = NOTES[i].title; ui.querySelector('p')!.textContent = NOTES[i].text; back = to; (ui.querySelector('.x') as HTMLElement).onclick = to }
function pic(i: number, to: () => void) { h('<div class="pic"><button class="x">Закрыть</button></div>'); ui.className = 'on veil'; const q = document.createElement('img'); q.src = view.drawArt[i].toDataURL(); q.alt = `Детский рисунок номер ${i + 1}, на нём цифра ${game?.code[i] ?? ''}`; ui.querySelector('.pic')!.prepend(q); back = to; (ui.querySelector('.x') as HTMLElement).onclick = to }
function safe() { mode = 'safe'; code = ''; document.exitPointerLock?.(); h('<div class="safe"><output>....</output><div></div><button class="x">Отойти</button></div>'); ui.className = 'on veil'; back = resume; const b = ui.querySelector('.safe div')!; for (const n of '123456789') { const q = document.createElement('button'); q.textContent = n; q.onclick = () => digit(n); b.append(q) } (ui.querySelector('.x') as HTMLElement).onclick = resume }
function digit(n: string) { if (mode !== 'safe' || code.length > 3) return; code += n; snd.play('beep', 0.4); const o = ui.querySelector('output')!; o.classList.remove('bad'); o.textContent = code.padEnd(4, '.'); if (code.length === 4) setTimeout(() => { if (mode !== 'safe' || !game) return; if (game.tryCode(code)) { resume(); drain() } else { code = ''; o.classList.add('bad'); o.textContent = '....'; drain() } }, 250) }
function lock() { if (!touch.on && document.pointerLockElement !== $('c')) { try { const r = $('c').requestPointerLock() as unknown as Promise<void> | undefined; r?.then?.(() => { refused = 0 }, () => { refused++ }) } catch { refused = 9; /* без захвата мыши: взгляд работает с зажатой кнопкой */ } } }
/** мышь не захвачена: мир ждёт щелчка. Если браузер упорно отказывает, играем без захвата */
const idle = () => !touch.on && !document.pointerLockElement && refused < 4 && typeof $('c').requestPointerLock === 'function'
function resume() { if (!game) return; touch.clear(); hide(); mode = 'play'; keys.clear(); snd.pause(false); lock(); last = performance.now(); acc = 0 }
const clean = () => { for (const i of ['dark', 'slats', 'eyes']) $(i).className = ''; for (const i of ['msg', 'sub', 'air', 'run', 'card']) $(i).classList.remove('on'); $('warn').textContent = $('use').textContent = $('held').textContent = ''; delete $('use').dataset.s; delete $('held').dataset.s }
function card(t: string, s: string, sec: number) { const c = $('card'); c.innerHTML = '<h2></h2><p></p>'; c.children[0].textContent = t; c.children[1].textContent = s; c.classList.add('on'); cardT = sec }
const HINT = ['', 'Найдите ключ от дома. Осмотритесь: под свечой записка.', 'В доме стоят капканы. Смотрите под ноги.', 'Один шкаф заколочен. Она запомнила.', 'Она стала быстрее.', 'Она больше не поёт.']

function fresh(d: Diff) { keep('save', null); const g = new Game((Math.random() * 2 ** 31) | 0, d); begin(g, true) }
async function begin(g: Game, intro = false) {
  const my = ++gen; back = () => {}; hide(); clean(); const full = document.documentElement; if (!matchMedia('(display-mode: standalone)').matches) full.requestFullscreen?.().then(() => (navigator as unknown as { keyboard?: { lock?: (k: string[]) => Promise<void> } }).keyboard?.lock?.(['KeyW', 'KeyS', 'KeyD'])).catch(() => {})
  lock(); card(intro ? 'Метель. Машина встала.' : NIGHT[g.night], intro ? 'Вы постучали в единственный дом, где горел свет. Старушка налила вам чаю.' : HINT[g.night], intro ? 99 : 3.4); await snd.start(); if (my !== gen) return
  if (intro) { snd.loop('wind', 0.5); line('intro', 0.9); await new Promise(r => setTimeout(r, 6800)); if (my !== gen) return; card(NIGHT[g.night], g.night > 1 ? `${HINT[1]} ${HINT[2]}` : HINT[1], g.night > 1 ? 5 : 3.6); g.ev = g.ev.filter(e => e.t !== 'night'); keep('save', g.save()) /* «проснулся снова» в первый раз не к месту */ }
  game = g; inp.yaw = g.p.yaw; inp.pitch = g.p.pitch; duck = false; face = 0; view.setCode(g.code); mode = 'play'; last = performance.now(); acc = 0; $('hud').classList.add('on'); drain(); if (!touch.on && !document.pointerLockElement) lock()
}
const END: Record<End, [string, string]> = {
  gate: ['Калитка', 'Утром вас подобрал лесовоз. Водитель сказал, что в той деревне никто не живёт с восемьдесят седьмого года.\n\nЧерез неделю, дома, вы проснулись ночью. За входной дверью кто-то тихо пел.'],
  river: ['Старый ход', 'Ход вывел к реке. На снегу, рядом с вашими следами, шли другие: маленькие, детские.\n\nДо самой дороги они не отставали. Потом повернули назад, к дому.'],
  bear: ['Алёша', 'Она взяла мишку, села на край кровати и уснула. Впервые за сорок лет.\n\nУтром дверь стояла открытой. В кресле никого не было, только тёплый плед и мишка. Калитку вы за собой закрыли.'],
  five: ['Восьмая рамка', 'После пятой ночи внучек больше не встаёт.\n\nВ зале, на стене, восьмая рамка теперь занята. Весной кто-нибудь ещё застрянет на дороге.'],
}
function finish(e: End) {
  mode = 'end'; back = () => {}; ends.add(e); keep('ends', [...ends]); keep('save', null); clean(); $('hud').classList.remove('on'); document.exitPointerLock?.(); snd.stopAll(); snd.hush(); card('', '', 99)
  const g = game!, my = gen; if (e === 'gate') snd.loop('wind', 0.6); if (e === 'bear') { line('alyosha', 1); setTimeout(() => { if (my === gen && mode === 'end') line('sleep', 1) }, 6000) } else if (e !== 'five') snd.play('win', 0.7); else line('wake4', 1)
  setTimeout(() => { if (my !== gen || mode !== 'end') return; $('card').classList.remove('on'); cardT = 0; h('<section class="menu" style="margin-inline:auto;width:min(620px,calc(100vw - 40px))"><h1></h1><p class="lead" style="white-space:pre-line"></p><p class="lead" style="color:var(--dim)"></p><div class="rows"></div></section>'); ui.className = 'on veil'; ui.style.background = '#020204'; const p = ui.querySelectorAll('p'), m = Math.floor(g.time / 60), was = () => { ui.style.background = ''; gen++; menu() }; ui.querySelector('h1')!.textContent = END[e][0]; p[0].textContent = END[e][1]; p[1].textContent = `${NIGHT[Math.min(5, g.night)]}. Времени в доме: ${m} мин. Концовок открыто: ${ends.size} из 4.`; rows([['В меню', was, undefined, 'main']]); back = was; if (e === 'gate') { snd.loop('hum', 0.28, undefined, 0.75, 1, 'far') } }, e === 'bear' ? 9500 : 3200)
}

// ---------- события игры
function line(s: string, vol: number, at?: { x: number; y: number; z: number }, muff = 0) { snd.play('v_' + s, vol, at, muff); if (opt.subs) { $('sub').textContent = LINES[s]; $('sub').classList.add('on'); subT = 1.6 + LINES[s].length * 0.06 } }
const msg = (s: string) => { $('msg').textContent = s; $('msg').classList.add('on'); msgT = 2.2 + s.length * 0.035 }
const pick = (n: number) => Math.floor(Math.random() * n)
function muff(x: number, z: number, y: number) { const g = game!, p = g.p, l = y < -1.6 ? 0 : y > 2.7 ? 2 : 1; if (l !== p.l && !inStair(p.x, p.z)) return 0.85; return g.sight(p.l, p.x, floorY(p.l, p.x, p.z) + p.eye, p.z, l, x, Math.max(y, LY[l] + 1.2), z) ? 0 : 0.5 }
function on(e: Ev) {
  const g = game!, at = e.x === undefined ? undefined : { x: e.x, y: e.y!, z: e.z! }, m = at ? muff(at.x, at.z, at.y) : 0, gp = { x: g.g.x, y: floorY(g.g.l, g.g.x, g.g.z) + 1.5, z: g.g.z }
  switch (e.t) {
    case 'step': snd.play(e.s! + pick(4), (e.s === 'snow' ? 0.5 : 0.4) * e.n!, undefined, 0, 0.92 + Math.random() * 0.16); break
    case 'gstep': snd.play(e.s === 'snow' ? 'snow' + pick(4) : 'gstep' + pick(3), e.n! * 1.3, at, m, 0.9 + Math.random() * 0.15); if (e.n === 1 && g.dist < 5) view.kick(0.35); break
    case 'voice': line(e.s!, 1.25, gp, muff(gp.x, gp.z, gp.y)); break
    case 'msg': msg(e.s!); break
    case 'spotted': snd.play('sting', 0.8); view.kick(0.8); break
    case 'fury': msg('Она в ярости. Не попадайтесь.'); break
    case 'calm': msg('Она поверила. Пошла подремать в кресле.'); break
    case 'clock': snd.play('clock', 1.6, at, m * 0.6); setTimeout(() => { if (game === g && mode === 'play') line('round', 1.3, gp, 0.4) }, 2600); break
    case 'catch': snd.stopAll(); snd.play('scream', 1.1); snd.play('v_catch' + (1 + pick(2)), 0.9); view.kick(1.6); face = 0.001; clean(); if (g.p.hide < 0) inp.yaw = Math.atan2(g.p.x - g.g.x, g.p.z - g.g.z); break
    case 'night': { face = 0; duck = false; inp.yaw = g.p.yaw; inp.pitch = g.p.pitch; keep('save', g.save()); if (g.night > 1) { snd.stopAll(); card(NIGHT[g.night], HINT[g.night], 5); line('wake' + (g.night - 1), 1) } break }
    case 'turn': inp.yaw = e.n!; inp.pitch = 0; break
    case 'odd': if (e.s === 'behind') line('behind', 1.5, at); else if (e.s === 'fall') { snd.play('thud', 0.9, at); view.kick(0.3) } else if (e.s === 'tv') msg('Внизу кто-то включил телевизор.'); else snd.play(e.s!, 1.2, at, m * 0.6); break
    case 'throw': view.throwItem(e.s!, e.x!, e.y!, e.z!); break
    case 'thud': setTimeout(() => { if (game === g && mode !== 'menu') snd.play(outside(g.p.l, e.x!, e.z!) ? 'snow0' : 'clink', 0.9, at, m) }, 420); break
    case 'drop': snd.play('pick', 0.4); break
    case 'end': finish(e.s as End); break
    case 'rustle': snd.play('paper', 0.35, undefined, 0.5); break
    case 'hold': snd.play('hold', 0.35); break
    case 'board': snd.play('board', e.n! * 0.9, at); break
    case 'trap': snd.play('trap', 1); view.kick(1); msg('Капкан! Жмите E, чтобы разжать.'); break
    case 'round': break
    default: snd.play(e.t, e.t === 'gasp' ? 0.6 : 0.8, at, m)
  }
}
function drain() { if (game) for (const e of game.ev.splice(0)) on(e) }

// ---------- ввод
function act() { if (mode === 'read' || mode === 'safe') { back(); return } if (mode !== 'play' || !game) return; const r = game.act(); drain(); if (!r) return; if (r.safe) safe(); else { mode = 'read'; r.note !== undefined ? note(r.note, resume) : pic(r.draw!, resume) } }
const torch = () => { if (mode === 'play' && game && face <= 0) { game.p.torch = !game.p.torch; snd.play('flash', 0.5) } }, drop = () => { if (mode === 'play' && game) { game.drop(); drain() } }
const look = (dx: number, dy: number, k: number) => { if (mode !== 'play' || face > 0) return; inp.yaw -= dx * k * opt.sens; inp.pitch = Math.max(-1.45, Math.min(1.45, inp.pitch - dy * k * opt.sens * (opt.invert ? -1 : 1))) }
const touch = new Touch({ look: (x, y) => look(x, y, 0.0048), down: id => { if (id === 'use') { keys.add('KeyE'); act() } if (id === 'hold') keys.add('Space'); if (id === 'duck') duck = !duck; if (id === 'drop') drop(); if (id === 'torch') torch(); if (id === 'stop') pause() }, up: id => { if (id === 'use') keys.delete('KeyE'); if (id === 'hold') keys.delete('Space') } }); document.body.append(touch.root)
addEventListener('keydown', e => {
  if (mode === 'play' || mode === 'read' || mode === 'safe') if (e.code !== 'F11' && e.code !== 'F12' && !e.metaKey) e.preventDefault(); if (e.repeat) return
  if (mode === 'safe' && /^(Digit|Numpad)[1-9]$/.test(e.code)) { digit(e.code.slice(-1)); return } if (e.code === 'Escape') { if (mode === 'play') pause(); else if (mode !== 'load') back(); return }
  if ((mode === 'menu' || mode === 'pause' || mode === 'end') && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) { const b = [...ui.querySelectorAll<HTMLElement>('button.row')], i = b.indexOf(document.activeElement as HTMLElement); b[(i + (e.code === 'ArrowDown' ? 1 : b.length - 1)) % b.length]?.focus(); e.preventDefault(); return }
  keys.add(e.code); if (e.code === 'KeyE') act(); if (e.code === 'KeyG') drop(); if (e.code === 'KeyF') torch(); if (e.code === 'KeyC') duck = !duck; if (e.code === 'KeyP') pause()
})
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); pause() }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && mode === 'read') { if (document.hasFocus()) back() } else if (!document.pointerLockElement && !touch.on) pause() })
document.addEventListener('mousemove', e => { if (document.pointerLockElement || (e.buttons & 1 && !touch.on)) look(Math.max(-200, Math.min(200, e.movementX)), Math.max(-200, Math.min(200, e.movementY)), 0.0021) })
addEventListener('mousedown', e => { if (touch.on || e.button) return; if (mode === 'play' && !document.pointerLockElement) lock(); else if (mode === 'play') { keys.add('KeyE'); act() } else if (document.pointerLockElement && mode === 'read') act() }); addEventListener('mouseup', () => keys.delete('KeyE')); addEventListener('contextmenu', e => e.preventDefault())
addEventListener('resize', () => view?.size(innerWidth, innerHeight))

// ---------- каждый кадр
function hud(dt: number) {
  const g = game!, p = g.p, t = g.look(), u = $('use'), own = p.hide >= 0 && hides[p.hide].kind === 'own'; $('dot').classList.toggle('on', !!t && p.hide < 0); const s = t && face <= 0 ? t.label : ''; if (u.dataset.s !== s) { u.dataset.s = s; u.textContent = ''; if (s) { if (t!.ok && !touch.on) { const k = document.createElement('kbd'); k.textContent = 'E'; u.append(k) } u.append(s) } } u.classList.toggle('no', !!t && !t.ok)
  const w = g.round.on ? own ? 'Держите пробел: глаза закрыты. Не открывайте, пока она рядом.' : 'Бьют часы. Вернитесь в свою кровать.' : p.trap > 0 ? `Капкан. Жмите E: ${p.trap}` : p.hide >= 0 && !own ? 'Держите пробел, чтобы не дышать' : ''; const ww = touch.on ? w.replace('Держите пробел: глаза', 'Держите «Глаза»: они').replace('Держите пробел, чтобы', 'Держите «Дыхание», чтобы').replace('Жмите E', 'Жмите «Взять»') : w; if ($('warn').textContent !== ww) $('warn').textContent = ww
  $('air').classList.toggle('on', p.hide >= 0 && !own); $('air').classList.toggle('low', p.air < 0.3); $('air').firstElementChild!.textContent = p.choke > 0 ? 'Не могу отдышаться' : 'Воздух'; ($('air').querySelector('i') as HTMLElement).style.width = p.air * 100 + '%'; $('run').classList.toggle('on', p.run < 0.98 && p.hide < 0); ($('run').firstElementChild as HTMLElement).style.width = p.run * 100 + '%'
  const it = g.hand(), hs = it ? NAMES[it.id] : ''; if ($('held').dataset.s !== hs) { $('held').dataset.s = hs; $('held').textContent = hs; if (it && !touch.on) { const q = document.createElement('small'); q.textContent = it.id === 'bear' ? 'Лягте с ним в кровать и ждите боя часов' : it.id === 'alarm' ? 'G: завести и бросить' : 'G: бросить'; $('held').append(q) } }
  $('slats').className = p.hide >= 0 && !own && face <= 0 ? hides[p.hide].kind === 'ward' ? 'on' : 'on low' : ''; $('eyes').classList.toggle('shut', own && p.hold && face <= 0); $('dark').classList.toggle('near', g.g.st === 'chase' || g.dist < 3.2)
  if ((msgT -= dt) < 0) $('msg').classList.remove('on'); if ((subT -= dt) < 0) $('sub').classList.remove('on')
}
function sounds(dt: number) {
  const g = game!, p = g.p, G = g.g, d = g.dist, out = outside(p.l, p.x, p.z), y = floorY(p.l, p.x, p.z) + p.eye; snd.ear({ x: p.x, y, z: p.z }, inp.yaw); const at = { x: G.x, y: floorY(G.l, G.x, G.z) + 1.5, z: G.z }, mf = G.st === 'gone' ? 1 : muff(at.x, at.z, at.y)
  snd.loop('wind', out ? 0.55 : p.l === 0 ? 0.03 : 0.12, undefined, out ? 0 : 0.8); snd.loop('drone', out ? 0.12 : 0.34); snd.loop('chase', G.st === 'chase' && face <= 0 ? 0.62 : 0); snd.loop('hum', G.sing && G.st !== 'gone' && face <= 0 ? 1.15 : 0, at, mf); snd.loop('tv', g.tv > 0 ? 0.7 : 0, TV, muff(TV.x + 0.4, TV.z, TV.y))
  heart -= dt; if (heart < 0 && G.st !== 'gone' && (d < 8 || G.st === 'chase')) { const k = G.st === 'chase' ? 1 : 1 - d / 8; heart = 1.15 - 0.62 * k; snd.play('heart', 0.25 + 0.6 * k) } breathT -= dt; if (breathT < 0 && !p.hold && (p.hide >= 0 || p.tired)) { breathT = p.tired ? 1.7 : 3.1; snd.play('mybreath', p.tired ? 0.5 : 0.3, undefined, 0, p.tired ? 1.6 : 1) }
  snoreT -= dt; if (snoreT < 0) { snoreT = 4.2; if (G.st === 'sit' || G.st === 'sleep') snd.play('snore', 1.1, at, mf); else if (G.st === 'tuck') snd.play('gbreath', 1.3, { x: p.x + 0.2, y: y + 0.4, z: p.z + 0.2 }) } tickT -= dt; if (tickT < 0) { tickT = 2; snd.play('tick', 0.7, { x: 18.6, y: 1.7, z: 13.2 }, muff(18.4, 13.2, 1.7)) } if (g.rock > 0 && (spotT -= dt) < 0) { spotT = 2.3; snd.play('rock', 0.9, { x: ROCK.x, y: 0.4, z: ROCK.z }, muff(ROCK.x, ROCK.z, 1)) }
}
function loop(now: number) {
  requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (mode === 'load') return
  if (cardT > 0 && cardT < 90 && mode !== 'pause') { cardT -= dt; if (cardT <= 0) $('card').classList.remove('on') }
  // сцена тормозит: уменьшаем разрешение само
  if (opt.gfx === 'auto' && !document.hidden) { frames++; slow += dt; if (slow > 2.5) { const f = frames / slow; frames = slow = 0; if (f < 40 && view.scale > 0.45) { view.scale = Math.max(0.45, view.scale * 0.85); view.size(innerWidth, innerHeight) } } }
  if (!game || mode === 'menu') { view.menu(dt); touch.draw(false, NONE); return } if (mode === 'end') { touch.draw(false, NONE); return }
  const wait = mode === 'play' && face <= 0 && idle(); if (wait) { const t = 'Щёлкните мышью, чтобы продолжить'; if ($('warn').textContent !== t) $('warn').textContent = t; acc = 0; keys.clear() }
  if (mode === 'play' && !wait) {
    const k = (a: string, b: string) => (keys.has(a) || keys.has(b) ? 1 : 0); inp.mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + touch.mx; inp.mf = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + touch.mf; inp.run = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.run; inp.crouch = duck; inp.hold = keys.has('Space')
    acc += dt; while (acc >= DT && mode === 'play') { acc -= DT; if (keys.has('KeyE')) game.holdAct(DT); game.step(DT, inp); drain() } if (mode !== 'play') return
    if (face > 0) { face += dt; if (face > 2.5) $('card').classList.contains('on') || card('', '', 2) } else { hud(dt); sounds(dt) }
  }
  view.frame(game, mode === 'play' && !wait ? dt : 0, face); const p = game.p; touch.draw(mode === 'play' && face <= 0, { act: !!game.look(), hide: p.hide >= 0, duck, hand: p.hand >= 0, torch: p.torch, bed: p.hide >= 0 && hides[p.hide].kind === 'own' })
}
addEventListener('beforeunload', e => { if (mode === 'play' || mode === 'pause' || mode === 'read' || mode === 'safe') e.preventDefault() })
const NONE = { act: false, hide: false, duck: false, hand: false, torch: false, bed: false }

async function boot() {
  h('<div class="load"><p>Метёт</p><b><i></i></b></div>'); const bar = ui.querySelector('i')!, w = [0, 0, 0], put = (i: number, k: number) => { w[i] = k; bar.style.width = (w[0] * 25 + w[1] * 25 + w[2] * 50) + '%' }
  try { view = new View($('c') as HTMLCanvasElement) } catch (e) { console.error(e); h('<div class="load"><p>Браузер не смог включить 3D (WebGL 2). Включите аппаратное ускорение в настройках браузера или откройте игру в Chrome или Firefox.</p></div>'); return }
  try {
    view.granny = new GrannyView(); const a = pack(); await view.loadThings(); a.things = place(view.things); await Promise.all([document.fonts?.load?.('900 25px "Onest Variable"', 'ВНУЧЕК'), document.fonts?.load?.('40px "Bad Script"', '0123456789'), view.load(k => put(0, k)), view.granny.load('granny.glb'), snd.load(k => put(1, k)), bake(a, k => { put(2, k); return new Promise<void>(r => setTimeout(r)) })])
    view.scene.add(view.granny.root); view.build(a); apply(); requestAnimationFrame(t => { last = t; loop(t) }); menu()
  } catch (e) { console.error(e); h('<div class="load"><p>Не загрузилось. Проверьте, что игра открыта через ./start.sh, и обновите страницу.</p></div>') }
}
void boot()
