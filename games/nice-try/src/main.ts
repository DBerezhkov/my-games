import * as THREE from 'three'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/onest'
import './style.css'
import { Core, newSave, Save } from './core/core'
import { animateLava } from './core/mats'
import { Input, noInput } from './core/player'
import { Lamp, Level, LevelDef } from './core/level'
import { LEVELS } from './levels'
import { HINTS } from './levels/hints'
import { ROOMS } from './rooms'
import { dress } from './rooms/styles'
import type { Skin } from './rooms/skins'
import { TIPS } from './rooms/tips'
import { Blood } from './blood'
import { cleanNick, clock, dayRoom, MAX_NICK, merge, mergeDays, nickId, Player, rank, rankDay, Run, Runs, today, mergeOld, type Old, onTrack, track } from './scores'
import { CHAPTERS, chapterOf, isBoss, PER } from './chapters'
import { Music } from './core/music'
import { Clip, Replay } from './replay'
import { heading, type Line, Talk } from './talk'
import { Journal } from './journal'
import { LAB } from './rooms/lab'
import { CLUES, clue } from './rooms/clues'
import { Tape } from './tape'
import { Touch } from './touch'

const $ = (id: string) => document.getElementById(id)!
const KEY = 'minuta-do-vyhoda', CFG = KEY + '-cfg'
const read = <T,>(k: string): Partial<T> => { try { return JSON.parse(localStorage.getItem(k) ?? '{}') } catch { return {} } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* хранилище закрыто */ } }
const restore = (k: string, max: number, cps: number): Save => { const o = read<Save>(k), s: Save = o.v === 1 ? { ...newSave(), ...o, stats: { ...newSave().stats, ...o.stats } } : newSave(); s.level = Math.max(1, Math.min(max, s.level)); s.cp = Math.max(0, Math.min(cps, s.cp)); if (max > 100 && s.won && s.open === 100) s.level = s.open = 101 /* прошёл первую сотню, пока её было всего сто */; return s }
// две игры на одном движке: двести комнат и первые десять павильонов, у каждой своё сохранение
const GAMES = { rooms: { key: KEY + '-100', levels: ROOMS, save: restore(KEY + '-100', ROOMS.length, 0) }, halls: { key: KEY, levels: LEVELS, save: restore(KEY, LEVELS.length, 2) }, day: { key: KEY + '-day-save', levels: ROOMS, save: { ...newSave(), open: ROOMS.length } }, lab: { key: KEY + '-lab', levels: LAB, save: { ...newSave(), open: LAB.length } } }
let game: { key: string; levels: LevelDef[]; save: Save } = GAMES.rooms, save = game.save
const cfg = { sens: 1, fov: 75, vol: 0.7, music: 0.5, talk: true, voice: 0.8, subs: true, calm: false, toggle: false, full: true, scale: 1, tips: false, journal: false, god: false, ...read<object>(CFG) }
/** режим разработчика: включает сервер переменной DEV_MODE. Тогда у всех есть бессмертие, подсказки и любая комната */
let dev = false
const panel = () => dev && (import.meta.env.DEV || new URLSearchParams(location.search).has('dev'))
/** без режима разработчика начать можно только с открытой комнаты */
function fit(s: Save) { if (s.level > s.open) { s.level = s.open; s.cp = 0 } }

const renderer = new THREE.WebGLRenderer({ canvas: $('c') as HTMLCanvasElement, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false // тени пересчитываем, только когда что-то сдвинулось
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(75, 1, 0.06, 140)
const hemi = new THREE.HemisphereLight(0xffffff, 0x404040, 1); scene.add(hemi)
// в новых стилях над комнатой стоит ещё одна лампа с тенью, потолок ей не мешает
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.visible = false; sun.castShadow = true; sun.shadow.mapSize.set(1024, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.camera.up.set(0, 0, -1); scene.add(sun, sun.target)
let shades: { b: Level['bodies'][0]; m: THREE.Mesh[] }[] = [], roof = 0
function sunny(l: Level) {
  const k = l.def.theme.look as Skin | undefined; sun.visible = !!k; shades = []; if (!k) return
  dress(l.root, renderer); const [c, i] = k.sun, K = l.st.k, x0 = K * Math.min(...l.rooms.map(r => r.x0)), x1 = K * Math.max(...l.rooms.map(r => r.x1)), f0 = K * Math.min(...l.rooms.map(r => r.f0)), f1 = K * Math.max(...l.rooms.map(r => r.f1))
  sun.color.set(c); sun.intensity = i; sun.target.position.set((x0 + x1) / 2, 0, -(f0 + f1) / 2); sun.position.copy(sun.target.position).add(new THREE.Vector3(-3, 20, 6)); sun.shadow.radius = 3
  const q = sun.shadow.camera; q.right = (x1 - x0) / 2 + 1.5; q.left = -q.right; q.top = (f1 - f0) / 2 + 2; q.bottom = -q.top; q.near = 1; q.far = 45; q.updateProjectionMatrix()
  roof = Math.max(...l.rooms.map(r => Math.max(r.y0, r.y1) + r.h)); shades = l.bodies.filter(b => b !== l.st && b.cols.length).map(b => ({ b, m: b.group.children.filter(o => o.castShadow) as THREE.Mesh[] })).filter(q => q.m.length)
}
/** спрятанное над потолком тени не даёт: иначе по ней видно, куда упадёт */
let still = 0, pose = ''
function shade() {
  let now = ''; for (const { b } of shades) if (b.moved || !b.visible) now += b.moved ? 'm' : '-'; else now += '+'
  still = now !== pose || now.includes('m') ? 0 : still + 1; pose = now; if (still < 3) renderer.shadowMap.needsUpdate = true
  for (const { b, m } of shades) { const on = b.cols.some(c => c.min.y < roof - 0.01); if (m[0].castShadow !== on) for (const q of m) q.castShadow = on } }
const pool = Array.from({ length: 8 }, () => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); scene.add(l); return { l, lamp: null as Lamp | null } })
const core = new Core(game.levels, save)
/** в системе просят меньше движения */
const quiet = matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
let level: Level, mode: 'menu' | 'play' | 'replay' = 'menu', slow = 1, colliders: THREE.LineSegments | null = null

// ввод
const down = new Set<string>(), stale = new Set<string>()
let yaw = 0, pitch = 0, duck = false
const held = (...k: string[]) => k.some(c => down.has(c) && !stale.has(c))
const input = (): Input => ({
  mx: +held('KeyD', 'ArrowRight') - +held('KeyA', 'ArrowLeft'), mf: +held('KeyW', 'ArrowUp') - +held('KeyS', 'ArrowDown'),
  run: held('ShiftLeft', 'ShiftRight'), crouch: cfg.toggle || touch.on ? duck : held('ControlLeft', 'ControlRight', 'KeyC'), jump: held('Space'), use: held('KeyE'), yaw, pitch,
})
addEventListener('keydown', e => {
  if (mode === 'replay') { if (!e.repeat && ['Escape', 'KeyV', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); endReplay(false) } return }
  if (mode !== 'play') return
  if (e.code !== 'F5' && e.code !== 'F12') e.preventDefault()
  if (e.repeat) return
  if (e.code === 'F2') { if (helpOk()) help(); return }
  if (e.code === 'KeyV' && lastTape && !core.dying && !core.won && roomy()) { startReplay(lastTape, play, 'Играть дальше'); return }
  if (e.code === 'F3' && dev && isRooms()) { setGod(!cfg.god); return }
  down.add(e.code); stale.delete(e.code)
  if (['ControlLeft', 'ControlRight', 'KeyC'].includes(e.code)) duck = !duck
  if (e.code === 'KeyR' && !core.won) core.respawn()
  if (panel()) { const was = devOn; devKey(e.code); if (was || devOn) core.cheat = true }
})
const touch = new Touch({
  press: c => { if (!down.has(c)) { down.add(c); stale.delete(c) } }, release: c => { down.delete(c); stale.delete(c) }, duck: () => { duck = !duck }, pause: () => { if (mode === 'play' && !core.won) pause() },
  look: (dx, dy) => { if (demo > 0) return; yaw -= dx * 0.005 * cfg.sens; pitch = Math.max(-1.54, Math.min(1.54, pitch - dy * 0.005 * cfg.sens)) },
})
$('ui').before(touch.root)
addEventListener('keyup', e => { down.delete(e.code); stale.delete(e.code) })
addEventListener('mousemove', e => {
  if (mode !== 'play' || document.pointerLockElement !== renderer.domElement || demo > 0) return
  if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return // браузер иногда шлёт рывок при захвате
  yaw -= e.movementX * 0.0022 * cfg.sens; pitch = Math.max(-1.54, Math.min(1.54, pitch - e.movementY * 0.0022 * cfg.sens))
})
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== renderer.domElement && !touch.on && mode === 'play' && !core.won) pause() })
// на телефоне «назад» выводит из полного экрана, а свёрнутый браузер не всегда шлёт blur
document.addEventListener('fullscreenchange', () => { if (touch.on && !document.fullscreenElement && mode === 'play' && !core.won) pause() })
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !core.won) pause() })
addEventListener('blur', () => { if (mode === 'play' && !core.won) pause() })
renderer.domElement.addEventListener('click', () => { if (mode === 'play') lock(); else if (mode === 'replay' && touch.on && !clip) endReplay(false) })
// в браузере Ctrl+W закрывает вкладку, а это «присед и вперёд»: на весь экран сочетание можно забрать себе
type KB = { keyboard?: { lock?: (k: string[]) => Promise<void> } }
function full() { if (!document.fullscreenElement && cfg.full) document.documentElement.requestFullscreen?.().then(() => touch.on ? (window.screen.orientation as { lock?: (o: string) => Promise<void> } | undefined)?.lock?.('landscape') : (navigator as KB).keyboard?.lock?.(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyE', 'KeyC', 'ControlLeft', 'ControlRight', 'Space'])).catch(() => { /* останемся в окне */ }) }
addEventListener('beforeunload', e => { if (mode === 'play') e.preventDefault() }); addEventListener('pagehide', () => { if (mode === 'play') note('выход') })
function lock() { if (touch.on) return; const p = renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined; p?.catch?.(() => { /* клик по сцене захватит мышь ещё раз */ }) }

core.onSave = s => write(game.key, s)
function pick(g: typeof game) { game = g; save = g.save; core.levels = g.levels; core.save = save; core.won = false }
// игрок и общий рейтинг: свои результаты лежат в браузере и целиком досылаются на сервер, поэтому обрыв связи их не теряет
const NICK = KEY + '-nick', runsKey = () => `${KEY}-runs-${nickId(nick)}`
const oldKey = () => `${KEY}-old-${nickId(nick)}`, daysKey = () => `${KEY}-days-${nickId(nick)}`, dayRun = () => `${KEY}-day-${nickId(nick)}`
let nick = '', runs: Runs = {}, old: Old = {}, days: Record<string, Run> = {}, passed = '', day = '', after: (() => void) | null = null
async function board(post = false): Promise<Player[] | null> {
  try { const q = await fetch('api/scores', post ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nick, rooms: runs, days, old }) } : {}); return q.ok ? await q.json() : null } catch { return null }
}
function login(name: string) {
  const first = !localStorage.getItem(NICK), own = `${KEY}-100-${nickId(name)}`
  if (first && !localStorage.getItem(own)) write(own, GAMES.rooms.save) // прогресс до появления ников достаётся первому игроку
  nick = name; try { localStorage.setItem(NICK, name) } catch { /* хранилище закрыто */ }
  old = mergeOld({}, read(oldKey())); runs = merge({}, read<Runs>(runsKey()), old); days = mergeDays({}, read(daysKey())); lastTape = null; GAMES.rooms.key = own; GAMES.rooms.save = restore(own, ROOMS.length, 0); fit(GAMES.rooms.save); passed = ''
  pick(GAMES.rooms); core.load(save.level); mainMenu(); void board(true)
}
core.onPass = (n, time, fails) => {
  note('победа', { sec: Math.round(time * 10) / 10 }); if (roomy() && !isLab() && tape?.ok) lastTape = tape; tape = null
  if (isDay()) { const d = day, first = !days[d]; if (first) { days[d] = [Math.round(time * 100) / 100, fails, 0]; write(daysKey(), days) } after = () => dayBoard(d, first ? 'Зачёт!' : 'Тренировка окончена', [time, fails, 0]); return }
  if (!isRooms() || !nick) return
  const again = lastTape && lastTape.room === n && lastTape.takes.length > 1 ? touch.on ? '. Все попытки разом: в паузе' : '. V: посмотреть все попытки разом' : ''
  if (core.cheat) { passed = `\nКомната ${n} пройдена. Тренировка, без зачёта${again}`; return }
  merge(runs, { [n]: [time, fails, helped ? 1 : 0, fails, track(n)] }, old); write(runsKey(), runs); write(oldKey(), old); passed = `\nКомната ${n} пройдена за ${clock(time)}, дублей ${fails}${again}`; bye = cfg.talk ? talk.pass(n, fails) : null; void board(true)
}
const isRooms = () => game === GAMES.rooms, isDay = () => game === GAMES.day, isLab = () => game === GAMES.lab, roomy = () => isRooms() || isDay() || isLab(), num = (n: number) => String(n)
let whyT = 0, numT = 0
// комментатор, музыка и плёнка попыток
const talk = new Talk(), music = new Music(core.sound); let sayT = 0, bye: Line | null = null, tape: Tape | null = null, lastTape: Tape | null = null
const VOICE = import.meta.glob<string>('./voice/*.{mp3,ogg,wav}', { eager: true, query: '?url', import: 'default' }), voiceOf = (id: string) => Object.entries(VOICE).find(([k]) => k.slice(8, k.lastIndexOf('.')) === id)?.[1]
let sayWait = 0
/** ведущий: голос, если есть файл, и строка внизу. wait - дать дочитать причину гибели, две шутки разом не показываем */
function say(l: Line | null, wait = 0) {
  if (!l || !cfg.talk) return; const url = voiceOf(l.id); if (url) void core.sound.voice(url, cfg.voice)
  if (l.quiet || !cfg.subs) return; $('say').textContent = l.text; sayWait = wait; sayT = Math.max(3, l.text.length * 0.08)
}
const journal = new Journal(KEY + '-journal', () => cfg.journal), note = (what: Parameters<Journal['add']>[1], o = {}) => { if (isRooms()) journal.add(level.def.n, what, o) }
// помощь, только в режиме разработчика: намёки по одному, потом решение. helped - уже подглядывал в этой комнате, результат идёт с пометкой
let helpAt = 0, helped = false; const hits = new Map<string, [times: number, metre: number]>()
const helpOk = () => dev && (isRooms() || (isDay() && !!days[day]))
const clues = () => CLUES[level.def.n] ?? [clue([...hits.values()].sort((a, b) => b[0] - a[0])[0]?.[1])]
function help() { helpAt = (helpAt + 1) % (clues().length + 2); if (helpAt) { helped = true; note(helpAt > clues().length ? 'решение' : 'намёк') } }
const blood = new Blood(scene)
const spill = (n: number) => blood.spill(camera, core.player.pos.y, n)
core.onSplat = () => spill(16)
core.onSpared = w => { $('why').textContent = `Убило бы: ${w}`; whyT = 1.5 }
core.onDeath = w => { spill(12); if (!roomy()) return; tape?.died(w); $('why').textContent = w; whyT = 4; note('гибель', { why: w }); const h = hits.get(w) ?? [0, 0]; hits.set(w, [h[0] + 1, level.scenes[0].f * level.st.k])
  const l = cfg.talk && !isLab() ? talk.death(level.def.n, w, core.fails, save.stats.deaths) : null; if (isLab() && level.def.n === 4 && !joked) runaway(); if (l) { say(l, 1.8); if (!l.quiet && cfg.subs) whyT = 1.8 } keepDay() }
/** одноразовая шутка пробной сцены: нарисованная кнопка «Повторить» убегает. Мышь и клавиши её не замечают, рестарт идёт сам */
let joked = false
function runaway() { joked = true; if (quiet || cfg.calm) return; const b = el('div', 'runaway', 'Повторить'); b.setAttribute('aria-hidden', 'true'); document.body.append(b); setTimeout(() => b.remove(), 1700) }
core.onLine = k => say(cfg.talk ? talk.cue(k) : null); core.onTurn = (a, b) => { yaw = a; pitch = b }; core.hint = t => { $('use').textContent = t || 'E'; sceneHint = t }
let sceneHint = ''; const dark = document.createElement('div'); dark.id = 'dark'; document.body.append(dark)
/** поставить комнату на сцену: свет, туман, стиль */
function stage(l: Level) {
  level = l; blood.clear(); scene.add(l.root); sunny(l); const t = l.def.theme
  hemi.color.set(t.sky); hemi.groundColor.set(t.ground); hemi.intensity = t.amb; scene.fog = new THREE.Fog(t.fog, 14 * l.st.k, (t.far ?? 45) * l.st.k); scene.background = new THREE.Color(t.fog)
  // шейдер считает каждую включённую лампу, даже погашенную: держим ровно столько, сколько есть в комнате
  const n = l.lamps.filter(q => q.int > 0).length; pool.forEach((p, i) => { p.lamp = null; p.l.visible = i < n }); still = 0; colliders = null
}
core.onLevel = (l, again) => {
  const n = l.def.n; demo = 0; if (!again) whyT = numT = 0
  if (roomy()) { if (!again || tape?.room !== n) tape = new Tape(n); tape.begin(core); music.set(chapterOf(n), isBoss(n)) } else { tape = null; music.set(n - 1, false) }
  if (!again) { hits.clear(); helpAt = 0; helped = false; sayT = 0; if (cfg.tips && helpOk()) { helpAt = 1; helped = true } }
  if (isRooms() && !again) { say(bye ?? (mode === 'play' && cfg.talk ? talk.enter(n) : null)); bye = null } if (roomy() && !again) { const h = isRooms() ? heading(n) : ''; $('num').textContent = `${num(l.def.n)}  ${l.def.title}${h}${passed}`; numT = passed || h ? 6 : 3; passed = '' } stage(l)
  if (!again && mode === 'play') note('вход')
  yaw = core.player.yaw; pitch = 0; duck = false; touch.rest(); for (const k of down) stale.add(k)
}
let shake = 0
core.sound.onBoom = p => { if (!cfg.calm) shake = Math.max(shake, 0.05 * Math.max(0, 1 - p.distanceTo(core.player.pos) / 14)) }
core.onWin = () => { if (isLab()) { after = () => { mode = 'menu'; document.exitPointerLock?.(); core.sound.suspend(true); core.won = false; labs() }; return } setTimeout(credits, isRooms() ? 1200 : 9500) }

/** бессмертие есть только в режиме разработчика; включил хоть на миг - комната идёт тренировкой до чистого рестарта */
function setGod(on: boolean) { cfg.god = on; write(CFG, cfg); if (on && !home && isRooms()) core.cheat = true }
let tipFor = ''
function tip() {
  const c = clues(), full = helpAt > c.length, n = level.def.n, on = helpAt > 0 && helpOk() && mode === 'play'; $('tip').style.display = on ? 'block' : 'none'; if (!on) return
  const key = `${n}|${helpAt}|${full ? '' : c[helpAt - 1]}`
  if (tipFor !== key) { tipFor = key; const h = el('b', '', full ? `Как пройти комнату ${n}` : 'Намёк'); if (full) { const o = el('ol'); for (const t of TIPS[n - 1]) o.append(el('li', '', t)); $('tiptext').replaceChildren(h, o) } else $('tiptext').replaceChildren(h, el('p', '', c[helpAt - 1])) }
  const s = level.scenes[0], x = s.x / ((level.rooms[0].x1 - level.rooms[0].x0) / 2), at = `Ты прошёл ${Math.max(0, s.f * level.st.k).toFixed(1)} м`
  $('tippos').textContent = full ? `${at}, ${x < -0.6 ? 'у левой стены' : x < -0.2 ? 'слева' : x > 0.6 ? 'у правой стены' : x > 0.2 ? 'справа' : 'по центру'}` : `F2: ${helpAt < c.length ? 'ещё намёк' : 'подробное решение'}`
}
// меню
const ui = $('ui'), min = (s: number) => `${Math.floor(s / 60)} мин ${Math.floor(s % 60)} с`
type Item = [title: string, fn: () => void, note?: string, on?: boolean]
/** home - экран главного меню: за ним картинка, а не комната */
let home = false
/** откуда ушли с экрана: при возврате фокус встаёт туда же */
const trail = new Map<string, string>()
addEventListener('keydown', e => {
  if (mode !== 'menu' || !ui.classList.contains('on')) return
  const at = document.activeElement as HTMLElement | null
  if (e.code === 'Escape') { const card = ui.querySelector<HTMLElement>('.card'); if (card && !card.hidden) { ui.querySelector<HTMLElement>('.who-am')!.click(); ui.querySelector<HTMLElement>('.who-am')!.focus(); return } [...ui.querySelectorAll<HTMLElement>('.tile')].find(t => t.querySelector('b')?.textContent === 'Назад')?.click(); return }
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code]; if (!step || at instanceof HTMLInputElement) return
  const all = [...ui.querySelectorAll<HTMLElement>('button:not(:disabled)')].filter(b => !b.closest('[hidden]')); if (!all.length) return
  const i = all.indexOf(at!), cell = at?.classList.contains('cell') && (e.code === 'ArrowDown' || e.code === 'ArrowUp') ? PER : 1; e.preventDefault(); all[(i < 0 ? 0 : i + step * cell + all.length) % all.length].focus()
})
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e }
/** значки главного меню, контуром 24 на 24 */
const ICONS = {
  arrow: 'M3 12h18M14 5l7 7-7 7', user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M4 21v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1',
  film: 'M3 10h18v11H3zM3 10l-1-4 17-4 1 4zM7.5 4.8l2 3.6M13 3.4l2 3.6', down: 'M5 9l7 7 7-7',
  rooms: 'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5', day: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5', rating: 'M3 21v-7h4v7zM10 21V9h4v12zM17 21V3h4v18z',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M10.3 2h3.4l.6 2.9 1.9.8 2.5-1.6 2.4 2.4-1.6 2.5.8 1.9 2.9.6v3.4l-2.9.6-.8 1.9 1.6 2.5-2.4 2.4-2.5-1.6-1.9.8-.6 2.9h-3.4l-.6-2.9-1.9-.8-2.5 1.6-2.4-2.4 1.6-2.5-.8-1.9L.8 13.7v-3.4l2.9-.6.8-1.9-1.6-2.5 2.4-2.4 2.5 1.6 1.9-.8z',
}
function icon(k: keyof typeof ICONS) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '-1 -1 26 26'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[k]); s.append(p); return s }
/** плитка меню: название, пояснение, а у переключателей ещё и рычажок */
function tile([t, fn, note, on]: Item, cls = '') {
  const run = () => { if (t !== 'Назад') trail.set(ui.querySelector('h1')?.textContent ?? '', t); fn() }
  const q = el('button', `tile ${cls}`); q.append(el('b', '', t)); if (note) q.append(el('small', '', note)); q.onclick = run
  if (on !== undefined) { q.classList.add('switch'); q.setAttribute('role', 'switch'); q.setAttribute('aria-checked', String(on)); q.append(el('i')) }
  return q
}
function screen(cls: string, ...parts: (HTMLElement | undefined)[]) { const b = el('div', `box ${cls}`); b.append(...parts.filter(p => !!p)); ui.replaceChildren(b); ui.classList.toggle('pic', home); ui.classList.toggle('home', home && cls !== 'wide'); ui.classList.add('on'); return b }
function show(title: string, sub: string, items: Item[], extra?: HTMLElement) {
  const head = el('header'), nav = el('nav'), keys = items.filter(i => i[3] === undefined), sw = items.filter(i => i[3] !== undefined)
  head.append(el('h1', '', title), el('p', 'sub', sub)); keys.forEach((i, n) => nav.append(tile(i, n || extra ? '' : 'key')))
  const row = el('div', 'switches'); sw.forEach(i => row.append(tile(i)))
  const box = screen(extra ? 'wide' : 'side', head, extra, nav, sw.length ? row : undefined), all = [...box.querySelectorAll<HTMLElement>('.tile')], from = trail.get(title); trail.delete(title)
  ;(all.find(t => t.querySelector('b')!.textContent === from) ?? all[0])?.focus({ preventScroll: true })
}
/** все комнаты одним полем: 20 в ряд, подробности о той, что под курсором, в строке над полем */
function field(cell: (n: number) => { cls: string; note?: string; info: string; go?: () => void }, hint: string) {
  const w = el('div', 'field'), info = el('p', 'info', hint), g = el('div', 'cells')
  ROOMS.forEach(l => { if (l.n % PER === 1) g.append(el('span', 'chap', CHAPTERS[chapterOf(l.n)])); const c = cell(l.n), q = el('button', `cell ${c.cls}${isBoss(l.n) ? ' boss' : ''}`, String(l.n)); if (c.note) q.append(el('small', '', c.note)); q.onmouseenter = q.onfocus = () => { info.textContent = c.info }; q.setAttribute('aria-label', c.info); if (c.go) q.onclick = c.go; else q.setAttribute('aria-disabled', 'true'); g.append(q) })
  g.onmouseleave = () => { info.textContent = hint }; w.append(info, g); return w
}
function play() { mode = 'play'; trail.clear(); home = false; fps = 60; slowT = 0; ui.classList.remove('on'); touch.clear(); down.clear(); stale.clear(); core.sound.start(); core.sound.suspend(false); core.sound.setVolume(cfg.vol); last = performance.now(); full(); lock() }
function pause() { mode = 'menu'; keepDay(); down.clear(); core.sound.suspend(true); write(game.key, core.save); pauseMenu() }
function startAt(n: number, cp = 0) { core.won = false; core.load(n, cp); play() }
const helpItem = (): Item[] => helpOk() ? [[helpAt < clues().length ? 'Намёк' : helpAt === clues().length ? 'Подробное решение' : 'Убрать решение', () => { help(); play() }, 'F2 во время игры']] : []
const godItem = (back: () => void): Item[] => dev ? [['Бессмертие', () => { setGod(!cfg.god); back() }, 'ловушки не трогают, F3', cfg.god]] : []
function who() {
  home = true; const g = document.createElement('form'), i = document.createElement('input'), e = document.createElement('p'), q = document.createElement('button'); let sure = ''
  i.className = 'nick'; i.maxLength = MAX_NICK; i.placeholder = 'Твой ник'; i.value = ''; i.autocomplete = 'off'; i.spellcheck = false; q.textContent = 'Дальше'; q.className = 'go'; g.className = 'who'; g.append(i, q, e)
  i.oninput = () => { e.textContent = ''; q.textContent = 'Дальше'; sure = '' }
  g.onsubmit = async ev => {
    ev.preventDefault(); const name = cleanNick(i.value); if (!name) { e.textContent = 'Напиши ник, без него в рейтинг не попасть.'; i.focus(); return }
    if (sure !== name && !localStorage.getItem(`${KEY}-100-${nickId(name)}`)) {
      q.disabled = true; const all = await board(); q.disabled = false; if (cleanNick(i.value) !== name) return
      if (all?.some(p => nickId(p.nick) === nickId(name))) { sure = name; e.textContent = 'Такой ник уже есть в рейтинге. Возьми другой, а если это ты с другого компьютера, жми ещё раз.'; q.textContent = 'Это я'; return }
    }
    login(name)
  }
  show('Кто играет?', 'Под этим ником ты будешь в рейтинге. Спросим один раз, дальше узнаем сами.', [], g); i.focus(); i.select()
}
// комната дня: одна на всех, в зачёт идёт первый забег, гибели и время не сбросить выходом
function keepDay() { if (isDay() && !days[day]) write(dayRun(), { day, fails: core.fails, spent: core.spent }) }
function startDay() {
  day = today(); pick(GAMES.day); core.load(dayRoom(day)); const s = read<{ day: string; fails: number; spent: number }>(dayRun())
  if (!days[day] && s.day === day) { core.fails = s.fails ?? 0; core.spent = s.spent ?? 0 } play()
}
async function dayBoard(d = today(), title = 'Комната дня', mine?: Run) {
  if (isDay()) { mode = 'menu'; document.exitPointerLock?.(); core.sound.suspend(true); pick(GAMES.rooms); core.load(save.level, save.cp) }
  home = true; const n = dayRoom(d), t = lastTape, back = () => { void dayBoard(d) }, items: Item[] = [[days[d] ? 'Потренироваться' : 'Начать забег', startDay, days[d] ? 'в зачёт уже не пойдёт' : 'в зачёт идёт первый проход'], ...(mine && t && t.room === n ? [['Повтор попыток', () => startReplay(t, back, 'К комнате дня')] as Item] : []), ['Назад', mainMenu]]
  const sub = `${d.split('-').reverse().join('.')}. Комната ${n}. ${ROOMS[n - 1].title}. Одна на всех, до зачёта подсказок нет. Выше тот, у кого меньше гибелей, потом кто быстрее.${mine ? ` Сейчас: ${clock(mine[0])}, гибелей ${mine[1]}.` : ''}`
  show(title, sub, items); const h = ui.firstChild, all = await board(!!nick); if (ui.firstChild !== h) return
  const list = rankDay(all ?? [{ nick, rooms: {}, days }], d); show(title, sub + (all ? '' : ' Общий рейтинг недоступен.'), items, list.length ? table(['', 'Ник', 'Гибелей', 'Время'], list.map((p, i) => [i + 1, p.nick, p.deaths, clock(p.time)]), list.findIndex(p => nickId(p.nick) === nickId(nick))) : el('p', 'info', 'Сегодня её ещё никто не прошёл.'))
}
// повтор всех попыток разом
let replay: Replay | null = null, clip: Clip | null = null, replayBack = () => {}, replayTo = ''
const replayTitle = (t: Tape) => `${t.room}. ${ROOMS[t.room - 1].title}`
function startReplay(t: Tape, back: () => void, to: string, save = false) {
  replayBack = back; replayTo = to; mode = 'replay'; home = false; core.level.root.visible = false; down.clear(); ui.classList.remove('on'); core.sound.start(); core.sound.suspend(false)
  replay = new Replay(t, ROOMS, core.sound, stage); music.set(chapterOf(t.room), isBoss(t.room)); last = performance.now()
  if (save) { clip = new Clip(core.sound); renderer.setPixelRatio(1); renderer.setSize(Clip.W, Clip.H, false); camera.aspect = Clip.W / Clip.H; camera.fov = 80; camera.updateProjectionMatrix() }
}
function endReplay(whole: boolean) {
  if (!replay) return; const t = replay.tape, back = replayBack, to = replayTo, c = clip; replay.dispose(); replay = clip = null; mode = 'menu'; document.exitPointerLock?.(); apply()
  const n = core.spent, f = core.fails; core.load(core.level.def.n, core.cp, true); core.spent = n; core.fails = f
  void c?.stop(`Nice Try, комната ${t.room}`, whole).then(() => { if (mode !== 'play') core.sound.suspend(true) }); if (!c) core.sound.suspend(true)
  show(replayTitle(t), `Попыток: ${t.total}. ${c ? whole ? 'Ролик сохранён в загрузки, он вертикальный, под Shorts.' : 'Запись прервана, ролик не сохранён.' : 'Все сразу, жёлтый дошёл до двери.'}`, [[to, back], ['Ещё раз', () => startReplay(t, back, to)], ...(Clip.type() ? [['Сохранить ролик', () => startReplay(t, back, to, true), 'запишет повтор ещё раз, не закрывай вкладку'] as Item] : [])])
}
function table(head: string[], rows: (string | number)[][], mine = -1, go?: (i: number) => void) {
  const w = document.createElement('div'), t = document.createElement('table'); w.className = 'rating'
  const row = (cs: (string | number)[], tag: 'th' | 'td') => { const r = document.createElement('tr'); for (const c of cs) { const d = document.createElement(tag); d.textContent = String(c); r.append(d) } t.append(r); return r }
  row(head, 'th'); rows.forEach((c, i) => { const r = row(c, 'td'); if (i === mine) r.className = 'me'; if (go) { const d = r.children[1], b = document.createElement('button'); b.textContent = d.textContent; b.onclick = () => go(i); d.replaceChildren(b) } })
  w.append(t); return w
}
async function rating(back: () => void, by: 'time' | 'deaths' = 'time') {
  show('Рейтинг', 'Загружаю...', [['Назад', back]]); const h = ui.firstChild, all = await board(true); if (ui.firstChild !== h) return // уже ушли с экрана
  const list = rank(all ?? [{ nick, rooms: runs }], by).filter(p => p.passed || nickId(p.nick) === nickId(nick))
  const one = (k: number) => {
    const p = list[k], best = (n: number) => list.filter(q => q.rooms[n] && onTrack(n, q.rooms[n])).sort((a, b) => a.rooms[n][0] - b.rooms[n][0])[0]
    show(p.nick, `Пройдено ${p.passed} из ${ROOMS.length}, самая дальняя ${p.far || '-'}, общее время ${clock(p.time)}, гибелей на первых прохождениях ${p.deaths}`, [['Назад', () => rating(back, by)]], field(n => {
      const q = p.rooms[n], b = best(n), name = `${n}. ${ROOMS[n - 1].title}`, rec = b ? `Рекорд ${clock(b.rooms[n][0])}, ${b.nick}` : 'Её ещё никто не прошёл'
      return q ? { cls: b === p ? 'done best' : 'done', note: clock(q[0]), info: `${name}${onTrack(n, q) ? '' : ' (прежняя трасса, с рекордом не сравниваем)'}. Время ${clock(q[0])}, дублей ${q[1]}${q[2] ? ', с подсказками' : ''}. ${b === p ? 'Это рекорд' : rec}` } : { cls: 'shut', info: `${name}. Не пройдена. ${rec}` }
    }, 'Наведи на комнату. Жёлтые это рекорды.'))
  }
  show('Рейтинг', `${all ? '' : 'Общий рейтинг недоступен, видно только твои результаты. '}Выше тот, кто прошёл больше комнат, при равенстве тот, ${by === 'time' ? 'кто быстрее' : 'у кого меньше гибелей на первом прохождении'}. Нажми на ник, чтобы увидеть время по комнатам. В скобках: пройдено с подсказками.`, [['Назад', back], by === 'time' ? ['По гибелям', () => rating(back, 'deaths'), 'у кого меньше'] : ['По времени', () => rating(back), 'кто быстрее'], ...(back === mainMenu ? [['Комната дня', () => dayBoard()] as Item] : [])],
    table(['', 'Ник', 'Пройдено', 'Дальняя', 'Время', 'Гибелей'], list.map((p, i) => [i + 1, p.nick, p.passed + (p.hints ? ` (${p.hints})` : ''), p.far || '-', clock(p.time), p.deaths]), list.findIndex(p => nickId(p.nick) === nickId(nick)), one))
}
function mainMenu() {
  home = true; if (!isRooms()) { pick(GAMES.rooms); core.load(save.level) }
  const s = GAMES.rooms.save, fresh = s.open === 1 && s.stats.deaths === 0 && s.level === 1, rooms = (fn: () => void) => () => { pick(GAMES.rooms); fn() }
  const go = el('button', 'play'), h = el('h1', 'logo'), list = el('nav', 'menu'), me = el('div', 'me'), who = el('button', 'who-am'), card = el('div', 'card'); h.append(el('span', '', 'Nice'), el('span', '', 'Try'))
  go.append(el('b', '', fresh ? 'Начать' : 'Продолжить'), icon('arrow')); go.onclick = rooms(() => startAt(s.level)); who.append(icon('user'), el('span', '', nick), icon('down')); who.setAttribute('aria-expanded', 'false'); who.setAttribute('aria-label', `Профиль: ${nick}`); card.hidden = true
  who.onclick = () => { card.hidden = !card.hidden; who.setAttribute('aria-expanded', String(!card.hidden)) }
  const wipe = el('button', 'item', ''); wipe.append(el('b', '', 'Сбросить прогресс')); wipe.onclick = () => erase(mainMenu); card.append(el('p', 'full', nick), el('p', 'sub', `Пройдено ${Object.keys(runs).length} из ${ROOMS.length}`), wipe); me.append(who, card)
  const item = (ic: keyof typeof ICONS, t: string, fn: () => void, note?: HTMLElement) => { const b = el('button', 'item'); b.append(icon(ic), el('b', '', t)); if (note) b.append(note); b.onclick = () => { trail.set('main', t); fn() }; list.append(b) }
  const dot = el('i', 'dot'); dot.title = 'Сегодня ещё не пройдена'
  item('rooms', 'Комнаты', rooms(() => floors(mainMenu)), el('small', '', `${Object.keys(runs).length} / ${ROOMS.length}`)); item('day', 'Комната дня', () => dayBoard(), days[today()] ? undefined : dot); item('rating', 'Рейтинг', () => rating(mainMenu)); item('gear', 'Настройки', () => settings(mainMenu)); item('film', 'Первые павильоны', () => { pick(GAMES.halls); floors(mainMenu) }); item('rooms', 'Все игры', () => { location.href = '/' })
  screen('main', h, el('p', 'room', `Комната ${s.level}`), el('p', 'sub', ROOMS[s.level - 1].title), go, list, me)
  const from = trail.get('main'), back = [...list.children].find(b => b.querySelector('b')!.textContent === from) as HTMLElement | undefined; trail.delete('main'); (back ?? go).focus({ preventScroll: true })
}
function pauseMenu() {
  home = false
  if (isDay()) return show('Комната дня', `Комната ${num(level.def.n)}. ${level.def.title}. Время: ${clock(core.spent)}, гибелей: ${core.fails}. ${days[day] ? 'Это тренировка, без зачёта.' : 'Выход счёт не сбросит.'}`, [['Продолжить', play], ...helpItem(), ['Повторить это место', () => { core.respawn(); play() }], ['Настройки', () => settings(pauseMenu)], ['В главное меню', mainMenu]])
  if (isLab()) return show('Пауза', level.def.title, [['Продолжить', play], ['Повторить это место', () => { core.respawn(); play() }], ['Сцены для проверки', labs], ['В главное меню', mainMenu]])
  show('Пауза', `${isRooms() ? 'Комната' : 'Павильон'} ${num(level.def.n)}. ${level.def.title}${isRooms() ? `. Время здесь: ${clock(core.spent)}, дублей: ${core.fails}` : ''}${core.cheat ? '. Тренировка, без зачёта' : ''}`, [
    ['Продолжить', play],
    ...(dev && core.fails >= 3 && HINTS[level.def.scenes[core.cp].id] ? [['Пересмотреть дубль', () => { core.respawn(); demo = 5; play() }] as Item] : []),
    ...(isRooms() && lastTape ? [['Повтор попыток', () => startReplay(lastTape!, play, 'Играть дальше'), `комната ${lastTape.room}, попыток ${lastTape.total}`] as Item] : []),
    ...(isRooms() ? [['Рейтинг', () => rating(pauseMenu)] as Item, ...helpItem(), ...(core.cheat && level.def.n <= save.open ? [['Чистый рестарт', () => { setGod(false); startAt(level.def.n) }, 'снова в зачёт'] as Item] : []), ...godItem(pauseMenu)] : []), ['Повторить это место', () => { core.respawn(); play() }], ...(isRooms() ? ((dev || core.fails >= 25) && level.def.n < ROOMS.length ? [['Пропустить комнату', () => { if (core.fails >= 25 && !core.cheat) save.open = Math.max(save.open, level.def.n + 1); note('выход'); startAt(level.def.n + 1) }] as Item] : []) : [['Этаж сначала', () => startAt(level.def.n)] as Item]), [isRooms() ? 'Комнаты' : 'Павильоны', () => floors(pauseMenu)], ['Настройки', () => settings(pauseMenu)], ['В главное меню', () => { note('выход'); mainMenu() }],
  ])
}
function floors(back: () => void) {
  if (isRooms()) return show('Комнаты', '', [['Назад', back]], field(n => {
    const ok = n <= save.open || dev, q = runs[n]
    return { cls: `${q ? 'done' : ok ? 'open' : 'shut'}${n === save.level ? ' now' : ''}`, note: q && clock(q[0]), info: ok ? `${n}. ${ROOMS[n - 1].title}${q ? `. Твоё время ${clock(q[0])}, дублей ${q[1]}` : ''}` : `${n}. Ещё закрыта`, go: ok ? () => startAt(n) : undefined }
  }, `Пройдено ${Object.keys(runs).length} из ${ROOMS.length}. Зелёные пройдены, жёлтая рамка там, где ты остановился.`))
  const g = el('div', 'halls'); game.levels.forEach(l => { const ok = l.n <= save.open, q = tile([ok ? l.title : 'Закрыт', () => startAt(l.n), `павильон ${num(l.n)}`]); q.disabled = !ok; g.append(q) })
  show('Первые павильоны', 'Десять больших этажей по три ловушки', [['Назад', back]], g)
}
function labs() {
  home = true; pick(GAMES.lab); const g = el('div', 'halls'); LAB.forEach(l => g.append(tile([l.title, () => { joked = false; startAt(l.n) }, `сцена ${l.n}`])))
  show('Сцены для проверки', 'Пробные, в двести комнат не входят и в зачёт не идут', [['Назад', () => { pick(GAMES.rooms); core.load(save.level); settings(mainMenu) }]], g)
}
function erase(back: () => void) {
  show('Сбросить прогресс?', isRooms() ? `Закроются все комнаты, кроме первой, счёт гибелей обнулится. Вернуть нельзя. Результаты в рейтинге (${Object.keys(runs).length}) останутся.` : 'Открытые этажи и статистика пропадут. Вернуть нельзя.', [['Назад', back], ['Да, сбросить', () => { Object.assign(save, newSave()); write(game.key, save); core.load(1); mainMenu() }]])
}
function settings(back: () => void) {
  const g = el('div', 'set')
  const row = (t: string, k: 'sens' | 'fov' | 'vol' | 'music' | 'voice' | 'scale', a: number, b: number, st: number, f: (v: number) => string) => {
    const l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('span'); i.type = 'range'; i.min = String(a); i.max = String(b); i.step = String(st); i.value = String(cfg[k]); o.textContent = f(cfg[k])
    i.oninput = () => { cfg[k] = +i.value; if (k === 'scale') auto = 1; o.textContent = f(cfg[k]); write(CFG, cfg); apply() }; l.append(t, i, o); g.append(l)
  }
  const flag = (t: string, k: 'calm' | 'toggle' | 'full' | 'talk' | 'subs' | 'tips' | 'journal') => { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.checked = cfg[k]; i.onchange = () => { cfg[k] = i.checked; duck = false; write(CFG, cfg) }; l.append(t, i); g.append(l) }
  row(touch.on ? 'Чувствительность взгляда' : 'Чувствительность мыши', 'sens', 0.2, 3, 0.05, v => v.toFixed(2)); row('Поле зрения', 'fov', 55, 100, 1, v => String(v)); row('Громкость', 'vol', 0, 1, 0.05, v => Math.round(v * 100) + '%'); row('Музыка', 'music', 0, 1, 0.05, v => v ? Math.round(v * 100) + '%' : 'нет'); row('Громкость ведущего', 'voice', 0, 1, 0.05, v => v ? Math.round(v * 100) + '%' : 'нет'); row('Чёткость картинки', 'scale', 0.5, 1.5, 0.1, v => v.toFixed(1))
  flag('Ведущий', 'talk'); flag('Субтитры ведущего', 'subs'); if (dev) flag('Намёк сразу при входе', 'tips'); flag('Меньше тряски', 'calm'); flag('Присед переключением', 'toggle'); flag('Во весь экран', 'full'); flag('Журнал для теста', 'journal')
  show('Настройки', 'Сохраняются сразу', [['Назад', back], ...(isRooms() ? godItem(() => settings(back)) : []), ...(dev && back === mainMenu ? [['Сцены для проверки', labs, 'пробные трюки'] as Item] : []), ...(journal.notes.length ? [['Скачать журнал', () => journal.save(), `записей: ${journal.notes.length}`], ['Очистить журнал', () => { journal.clear(); settings(back) }]] as Item[] : []), ...(isRooms() || isDay() ? [] : [['Стереть прогресс', () => erase(() => settings(back))] as Item])], g)
}
function credits() {
  if (!core.won) return
  mode = 'menu'; document.exitPointerLock?.(); core.sound.suspend(true); const s = save.stats
  show('Смена окончена', `Время: ${min(s.time)}. Дублей: ${s.deaths}. Лучший отрезок без брака: ${min(s.best)}.`, [['Новая смена', () => { save.stats = newSave().stats; startAt(1) }], [isRooms() ? 'Комнаты' : 'Павильоны', () => floors(credits)], ...(isRooms() ? [['Рейтинг', () => rating(credits)] as Item] : []), ['В главное меню', () => { core.won = false; core.load(1); mainMenu() }]])
}
/** авточёткость: меньше 50 кадров полторы секунды подряд - рисуем мельче, до половины. Подобранное помним, при следующем запуске пробуем на ступень чётче */
const AUTO = KEY + '-auto'; let auto = Math.min(1, Math.max(0.5, Number(localStorage.getItem(AUTO)) || 0.9) + 0.1), slowT = 0
function ease(dt: number) { slowT = fps < 50 ? slowT + dt : 0; if (slowT > 1.5 && auto > 0.51) { auto = Math.max(0.5, auto - (fps < 38 ? 0.2 : 0.1)); slowT = 0; fps = 60; try { localStorage.setItem(AUTO, String(auto)) } catch { /* хранилище закрыто */ } renderer.setPixelRatio(Math.min(2, devicePixelRatio) * cfg.scale * auto) } }
function apply() { music.volume = cfg.music; if (clip) return; camera.fov = cfg.fov; core.halfFov = cfg.fov / 2; core.sound.setVolume(cfg.vol); renderer.setPixelRatio(Math.min(2, devicePixelRatio) * cfg.scale * auto); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() }
addEventListener('resize', apply)

// свет: восемь ближайших ламп
const lp = new THREE.Vector3()
function lights(dt: number) {
  const K = level.st.k, q = 2.2 * K ** 1.6 // лампы дальше от пола и друг от друга, светят сильнее
  const pos = (l: Lamp) => { if (l.body) lp.copy(l.pos).applyQuaternion(l.body.group.quaternion).add(l.body.group.position); else lp.copy(l.pos); lp.x *= K; lp.z *= K; return lp }
  const near = level.lamps.filter(l => l.int > 0).map(l => ({ l, d: pos(l).distanceTo(camera.position) - l.dist * K * 0.6 })).sort((a, b) => a.d - b.d).slice(0, pool.filter(p => p.l.visible).length).map(q => q.l)
  for (const p of pool) if (p.lamp && !near.includes(p.lamp)) { p.l.intensity *= Math.exp(-dt * 14); if (p.l.intensity < 0.3) p.lamp = null }
  for (const l of near) if (!pool.some(p => p.lamp === l)) { const p = pool.find(q => !q.lamp && q.l.visible); if (p) { p.lamp = l; p.l.intensity = level.time < 0.2 ? l.int * q : 0; p.l.color.set(l.color); p.l.distance = l.dist * 1.6 * K } }
  for (const p of pool) if (p.lamp) { p.l.position.copy(pos(p.lamp)); if (near.includes(p.lamp)) p.l.intensity += (p.lamp.int * p.lamp.on * q - p.l.intensity) * Math.min(1, dt * 14) } else p.l.intensity = 0
}

let last = performance.now(), acc = 0, stepAt = 0, fps = 60, demo = 0
const look = new THREE.Vector3(), ear = new THREE.Vector3()
function frame(now: number) {
  requestAnimationFrame(frame); touch.draw(mode === 'play', duck, !!(sceneHint || core.useTarget?.hint))
  if (mode === 'menu' && home) { last = now; return }
  if (mode === 'menu' && now - last < 200) return // под меню картинка стоит, хватит пяти кадров в секунду
  const dt = Math.min(0.1, (now - last) / 1000); last = now
  if (dt > 0) fps += (1 / dt - fps) * 0.05
  if (mode !== 'menu') music.tick()
  if (replay) { replayFrame(replay, dt, now); return }
  core.calm = cfg.calm || quiet; core.god = dev && cfg.god && isRooms()
  if (mode === 'play') {
    ease(dt); acc += dt * slow
    while (acc >= Level.DT) {
      acc -= Level.DT; const inp = demo > 0 ? { ...noInput(), yaw } : input(), tp = core.dying > 0 ? null : tape; tp?.key(inp); core.tick(inp); if (tp && tp === tape && !core.dying && tp.ticks) tp.spot(core); if (demo > 0) demo -= Level.DT
      if (after) { const g = after; after = null; acc = 0; g(); break }
      const p = core.player, st = Math.floor(p.phase / (core.player.crouch ? 1.1 : 1.55))
      if (st !== stepAt) { stepAt = st; const tag = p.ground?.o.tag; core.sound.play(tag === 'glass' ? 'glassstep' : tag === 'shadow' ? 'drum' : 'step', p.pos) }
      if (p.landed > 3) core.sound.play('thud', p.pos); p.landed = 0
    }
  }
  const p = core.player, a = mode === 'play' ? acc / Level.DT : 1
  level.render(a); for (const f of level.frames) f(mode === 'play' ? dt : 0)
  const h = HINTS[level.def.scenes[core.cp].id], sc = level.scenes[core.cp]
  if (demo > 0 && h) { camera.position.copy(sc.w(...h[0])); camera.lookAt(sc.w(...h[1])) }
  else {
    camera.position.lerpVectors(p.prev, p.pos, a); camera.position.y += p.prevEye + (p.eye - p.prevEye) * a
    shake *= Math.exp(-dt * 9); if (shake > 0.001) camera.position.y += Math.sin(now * 0.09) * shake
    camera.rotation.set(pitch, yaw, p.tilt * (cfg.calm ? 0.25 : 0.9) + core.view.roll, 'YXZ'); camera.position.y += core.view.lift
  }
  ear.copy(camera.position); camera.position.x *= level.st.k; camera.position.z *= level.st.k
  blood.tick(mode === 'play' ? dt : 0, p.pos.y); $('blood').style.opacity = core.dying > 0 ? '1' : '0'; lights(dt); shade(); animateLava(level.time); tip(); core.sound.listener(ear, camera.getWorldDirection(look))
  $('use').style.display = mode === 'play' && (sceneHint || core.useTarget?.hint) ? 'block' : 'none'; $('dot').style.display = mode === 'play' ? 'block' : 'none'
  dark.style.opacity = String(core.view.dark); if (slow !== 1) core.cheat = true
  const cnt = mode === 'play' && roomy() ? `${core.cheat ? 'Тренировка · без зачёта\n' : ''}Гибелей здесь ${core.fails}, всего ${isDay() ? core.fails : save.stats.deaths}${!helpAt && helpOk() && [...hits.values()].some(h => h[0] >= 3) ? '\nF2: намёк' : ''}` : ''; if ($('count').textContent !== cnt) $('count').textContent = cnt
  $('say').style.opacity = mode === 'play' && sayWait <= 0 ? String(Math.max(0, Math.min(1, sayT))) : '0'; if (mode === 'play') { whyT -= dt; numT -= dt; if (sayWait > 0) sayWait -= dt; else sayT -= dt } $('why').style.opacity = mode === 'play' ? String(Math.max(0, Math.min(1, whyT))) : '0'; $('num').style.opacity = mode === 'play' ? String(Math.max(0, Math.min(1, numT))) : '0'
  renderer.render(scene, camera)
  if (panel()) devPanel()
}

function replayFrame(r: Replay, dt: number, now: number) {
  const on = r.tick(dt); level.render(1); for (const f of level.frames) f(dt); r.camera(camera, dt); shake *= Math.exp(-dt * 9); if (shake > 0.001) camera.position.y += Math.sin(now * 0.09) * shake
  const all = r.tape.total, big = r.done ? all > 1 ? `Дошёл с ${all}-й попытки` : 'С первого раза' : `Живых: ${r.alive}`
  lights(dt); shade(); animateLava(level.time); core.sound.listener(r.core.player.pos, camera.getWorldDirection(look)); renderer.render(scene, camera); clip?.frame(renderer.domElement, replayTitle(r.tape), big)
  for (const k of ['use', 'dot', 'tip']) $(k).style.display = 'none'; for (const k of ['blood', 'why', 'say']) $(k).style.opacity = '0'; $('count').textContent = clip ? 'Идёт запись, не закрывай вкладку' : touch.on ? 'Коснись экрана: хватит' : 'Esc: хватит'; $('num').textContent = `${replayTitle(r.tape)}\n${big}`; $('num').style.opacity = '1'; numT = 0
  if (!on) endReplay(true)
}

// панель разработчика: F1 показать, [ ] сцены, P замедление, O коллайдеры
let devOn = false
function devKey(c: string) {
  if (c === 'F1') { devOn = !devOn; $('dev').style.display = devOn ? 'block' : 'none' }
  if (!devOn) return
  const go = (d: number) => { let n = level.def.n, k = core.cp + d; const m = level.scenes.length - 1; if (k > m) { k = 0; n++ } if (k < 0) { k = m; n-- } if (n >= 1 && n <= game.levels.length) { core.won = false; core.load(n, k, true) } }
  if (c === 'BracketRight') go(1); if (c === 'BracketLeft') go(-1); if (c === 'KeyP') slow = slow === 1 ? 0.25 : 1
  if (c === 'KeyO') { if (colliders) { colliders.removeFromParent(); colliders = null } else { colliders = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x00ff88, depthTest: false })); colliders.frustumCulled = false; level.root.add(colliders) } }
}
function devPanel() {
  if (!devOn) return
  const s = level.scenes[core.cp], i = renderer.info
  $('dev').textContent = `${s.def.id} ${s.def.title}\nfps ${fps.toFixed(0)}  вызовов ${i.render.calls}  геометрий ${i.memory.geometries}  текстур ${i.memory.textures}\nвремя ${level.time.toFixed(1)}  скорость x${slow}  сценариев ${level.tasks.length}\nx ${s.x.toFixed(2)}  y ${s.y.toFixed(2)}  f ${s.f.toFixed(2)}  опора ${core.player.ground?.o.tag ?? (core.player.ground ? 'есть' : 'нет')}\nпройдено ${core.player.walked.toFixed(1)} м  неудач ${core.fails}\n[ ] сцены   P замедление   O коллайдеры   R повтор`
  if (!colliders) return
  const v: number[] = [], e = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]], q = new THREE.Vector3()
  for (const b of level.bodies) if (b.solid) for (const c of b.cols) { if (!c.on || c.wc.distanceTo(core.player.pos) > 25) continue; const k = Array.from({ length: 8 }, (_, n) => q.set(n & 1 ? c.h.x : -c.h.x, n & 2 ? c.h.y : -c.h.y, n & 4 ? c.h.z : -c.h.z).applyQuaternion(c.wq).add(c.wc).toArray()); for (const [m, n] of e) v.push(...k[m], ...k[n]) }
  colliders.geometry.dispose(); colliders.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
}

async function boot() {
  try { const q = await fetch('api/config', { signal: AbortSignal.timeout(4000) }); dev = q.ok && (await q.json()).dev === true } catch { /* сервер не ответил: режим выключен */ }
  apply()
  const known = cleanNick(localStorage.getItem(NICK)); if (known) login(known); else { fit(save); core.load(save.level, save.cp); who() } // с этого компьютера уже играли: ник не спрашиваем
  requestAnimationFrame(frame)
}
void boot()
