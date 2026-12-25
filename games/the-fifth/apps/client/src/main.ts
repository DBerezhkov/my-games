import '@fontsource-variable/onest'
import './style.css'
import { ANCHOR, CHECK, FIRE, MAP, NET, PIER, houseAt, type Lobby, type Option, type Results, type Snap, type Steps } from '@fifth/shared/index'
import * as assets from './assets'
import { Audio } from './audio'
import { has, t, type Key } from './i18n'
import { Input, type Tap } from './input'
import { U, blink } from './light'
import { Net } from './net'
import { Others, Self, forget, known, learn } from './predict'
import { S, save } from './settings'
import { Ui } from './ui'
import { View } from './view'
const canvas = document.getElementById('c') as HTMLCanvasElement, audio = new Audio(), self = new Self(), others = new Others(); let view: View | null = null, lobby: Lobby | null = null, snap: Snap | null = null, steps: Steps | null = null, results: Results | null = null, sel: { kind: string, id: string } | null = null, hold: { q: number, use: boolean } | null = null, q = 1, holdT = 0, acc = 0, playing = false, blind = 0, busy = false, sampling = false, sampleT = 0, walked = 0
const still = () => S.flash || matchMedia('(prefers-reduced-motion: reduce)').matches
const net = new Net({
  lobby(l) { const was = lobby?.phase; lobby = l; if (l.phase === 'playing') { if (!playing) begin() } else if (l.phase === 'results') { if (results && ui.view !== 'results') finish() } else { playing = false; results = null; input.active = false; ui.close(); ui.lobby(l); if (was === 'playing' || was === 'results') { snap = null; view?.reset() } } history.replaceState(null, '', l.training ? '#' : '#' + l.code) },
  snap(s) {
    if (!playing) begin(); const first = !snap; if (snap && s.ph < snap.ph - 1) { others.reset(); self.reset(); forget(); audio.reset(); view?.reset(); steps = null } const wasRole = snap?.me.role; snap = s; learn(s); if (s.s) { const old = steps; steps = s.s; ui.steps(s.s); if (old && !old.code && s.s.code) ui.toast(`${t('j_code')} ${s.s.code}`) } self.server(s.me); others.server(s, performance.now() / 1000)
    if (first || wasRole !== s.me.role) ui.game(!!lobby?.training, s.me.role === 'monster'), ui.touchLayer && input.layer(ui.touchLayer)
    for (const n of s.snd ?? []) { audio.play(n, s.me.x, s.me.z); ui.sound(n, s.me); fx(n.k, n.x, n.z) } for (const p of s.say ?? []) view?.say(p.i, t(`p${p.n}` as Key), p.i ? null : s.me); if (hold && !s.me.act && holdT > 0.4) hold = null; if (s.me.st === 'dead' || s.me.st === 'out') { if (ui.open === 'keypad') ui.close() }
  },
  results(r) { results = r; if (lobby?.phase !== 'lobby') finish() }, no(w, n) { ui.toast(ui.why(w), true); audio.ui('no'); if (hold && hold.q === n) hold = null }, code(r) { if (r) { ui.toast(ui.why(r), true); audio.ui('no') } else { audio.ui('ok'); ui.close() } },
  drop() { ui.link.textContent = t('lost'); ui.link.hidden = false; input.clear(); others.reset() }, back() { ui.link.hidden = true; self.fresh = true; others.reset() }, gone() { ui.link.hidden = true; home(); ui.error('lostSeat') },
})
const ui = new Ui(document.getElementById('ui')!, {
  create: n => void go(() => net.create(n)), join: (c, n) => { if (c.length !== 6) return ui.error('noRoom'); void go(() => net.join(c, n)) }, train: n => void go(() => net.create(n, true)), setup: o => net.send('setup', o), start: () => net.send('start'), leave: () => { void net.leave(); home() }, again: () => { results = null; net.send('again') }, phrase: n => net.send('phrase', { n }), code: c => net.send('code', { c }), tool: k => { net.send('train', k) }, slot: n => { if (input.touch) net.send('slot', { n }) }, sound: k => audio.ui(k), quality: v => view?.setQuality(v), close: () => canvas.focus(),
})
async function go(f: () => Promise<void>) { if (busy) return; busy = true; audio.wake(); try { await f() } catch (e) { const m = String((e as Error).message); ui.error(/name/.test(m) ? 'badName' : /started|locked|full/.test(m) ? 'started' : /not found|invalid|seat/i.test(m) ? 'noRoom' : 'netFail') } busy = false }
function home() { playing = false; lobby = null; snap = null; steps = null; results = null; input.active = false; ui.close(); view?.reset(); self.reset(); others.reset(); forget(); history.replaceState(null, '', '#'); ui.menu() }
function begin() { playing = true; results = null; snap = null; steps = null; sel = null; hold = null; acc = 0; self.reset(); others.reset(); forget(); audio.reset(); view?.reset(); ui.close(); input.active = true; U.uDay.value = 0.05 }
function finish() { playing = false; input.active = false; hold = null; ui.results(results!, !!lobby?.training) }
function fx(k: string, x?: number, z?: number) { if (!view || x === undefined || z === undefined) return; if (k === 'hit') view.burst(x, z, 1.2, 0x7a1814, 10); else if (k === 'glass') view.burst(x, z, 0.3, 0x9fc0b8, 12, 3); else if (k === 'spark' || k === 'crackle' || k === 'crash') view.burst(x, z, 1.4, 0xffd080, 12, 3); else if (k.startsWith('step:water') || k.startsWith('claw:water')) view.burst(x, z, 0.06, 0x8fb0b8, 4, 1.4); else if (k === 'break') view.burst(x, z, 0.8, 0x776658, 14, 3); else if (k === 'bell') view.world.bellT = 3; else if (k === 'flicker') blink(x, z) }
const opts = () => snap?.me.opts ?? [], chosen = (): Option | undefined => { const l = opts(); return l.find(o => sel && o.kind === sel.kind && o.id === sel.id) ?? l[0] }
function place(o: Option | undefined): { x: number, z: number } | null { if (!o || !snap) return null; const n = Number(o.id.slice(1)); if (o.id === 'panel' || o.id === 'keypad' || o.id === 'lever' || o.id === 'chain') return ANCHOR[o.id]; if (o.id === 'car') return { x: 35, z: 26 }; if (o.id === 'boat') return { x: 110.5, z: 66.4 }; if (o.id === 'me') return null; switch (o.id[0]) { case 'd': return MAP.doors[n]!; case 'b': return MAP.boxes[n]!; case 'h': return MAP.lockers[n]!; case 'l': return { x: CHECK[n]!.x, z: CHECK[n]!.z + 0.5 }; case 'i': return snap.fx.find(f => f.id === o.id) ?? null; case 'e': return snap.es.find(e => e.i === n) ?? null } return null }
const nearest = (f: (e: Snap['es'][number]) => boolean, x: number, z: number, r: number) => snap?.es.filter(f).map(e => ({ e, d: Math.hypot(e.x - x, e.z - z) })).filter(v => v.d < r).sort((a, b) => a.d - b.d)[0]?.e
const prey = () => { const p = aimPoint(), me = snap!.me; return nearest(e => e.l.h !== 'monster' && e.p !== 'dead' && e.p !== 'down', input.touch ? me.x : p.x, input.touch ? me.z : p.z, input.touch ? 10 : 2.6) }
const drop = () => { if (hold) { net.send('release'); hold = null } }
/** Отпускание обрабатывается всегда, даже при открытом окне: иначе работа залипнет. */
function release(k: Tap) { if (k === 'actUp') { if (hold && !hold.use) drop() } else if (k === 'fireUp') { if (hold?.use) drop() } else if (k === 'altUp') { if (sampling) { sampling = false; net.send('unsample') } } else return false; return true }
function tap(k: Tap) {
  audio.wake(); if (playing && snap && release(k)) return; if (k === 'esc') { if (ui.open) { ui.close(); if (!playing && ui.view === 'menu') ui.menu() } else if (playing) { input.clear(); ui.settings(true) } return } if (!playing || !snap) return; if (k === 'map') { if (ui.open === 'map') ui.close(); else { input.clear(); ui.map() } return } if (k === 'wheel') { if (ui.open === 'wheel') { if (!input.down.has('wheel') && performance.now() - wheelT > 260) { const b = document.activeElement as HTMLElement | null; if (b?.closest('.wheel')) b.click(); ui.close() } } else if (!ui.open && (input.down.has('wheel') || input.touch)) { wheelT = performance.now(); ui.wheel() } return } if (ui.open) return
  const me = snap.me, mon = me.role === 'monster', p = aimPoint()
  switch (k) {
    case 'actDown': { const o = chosen(); if (!o) return; if (o.no) { ui.toast(ui.why(o.no), true); audio.ui('no'); return } if (o.kind === 'keypad') { input.clear(); ui.keypad(); return } if (o.kind === 'search') ui.learned('hintSearch'); hold = { q: ++q, use: false }; holdT = 0; net.send('act', { q, kind: o.kind, id: o.id }); break }
    case 'fire': if (mon) net.send('attack'); else if (!me.ghost) { hold = { q: ++q, use: true }; holdT = 0; net.send('use', { n: me.sel, d: Math.min(200, Math.hypot(p.x - me.x, p.z - me.z)), q }) } break;
    case 'alt': if (mon) { const e = prey(); if (e) { sampling = true; sampleT = 0; net.send('sample', { id: 'e' + e.i }) } else ui.toast(t('no_target'), true) } break;
    case 'torch': net.send('torch'); ui.learned('hintTorch'); break; case 'skill': { const e = nearest(e => !!e.l.w && e.l.h !== 'monster', me.x, me.z, 1.7); net.send('skill', { id: e ? 'e' + e.i : 'e0' }); break } case 'drop': net.send('drop'); break; case 'jump': net.send('jump'); break; case 'slot1': net.send('slot', { n: 0 }); break; case 'slot2': net.send('slot', { n: 1 }); break
    case 'next': case 'prev': { const l = opts(); if (l.length < 2) return; const c = chosen(), i = l.findIndex(o => o === c), n = l[(i + (k === 'next' ? 1 : l.length - 1)) % l.length]!; sel = { kind: n.kind, id: n.id }; break }
  }
}
let wheelT = 0
const input = new Input(canvas, tap, () => { hold = null; sampling = false; if (playing) net.send('halt') })
const pos = { x: 0, z: 0 }, aimPoint = () => { if (!view) return pos; if (input.aim !== null) return { x: pos.x + Math.sin(input.aim) * 6, z: pos.z + Math.cos(input.aim) * 6 }; return view.floor(input.mouse.x, input.mouse.y) }
const heading = () => { if (input.touch && input.aim === null) { const m = input.move; return m.x || m.z ? Math.atan2(m.x, m.z) : self.me?.a ?? 0 } const p = aimPoint(); return Math.atan2(p.x - pos.x, p.z - pos.z) }
let last = performance.now(), ang = 0
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; const T = now / 1000; U.uTime.value = T % 3600; if (!view) return
  if (playing && snap) {
    acc = Math.min(acc + dt, 0.2); while (acc >= NET.tick) { acc -= NET.tick; const m = ui.open ? { x: 0, z: 0 } : input.move, a = ui.open ? ang : heading(); if (!ui.open && (m.x || m.z)) { walked += NET.tick; if (walked > 1.2) ui.learned('hintMove') } net.send('in', self.step({ x: m.x, z: m.z, a, r: input.run ? 1 : 0, s: input.sneak ? 1 : 0 })) }
    if (hold) { holdT += dt; if (Math.floor(holdT / 0.15) !== Math.floor((holdT - dt) / 0.15)) net.send('hold', { q: hold.q }) }
    if (sampling && (sampleT += dt) > 0.35) { sampleT = 0; const n = snap.me.mon; if (!n || (n.snap && n.keep > 88)) sampling = false; else if (n.state === 'true') { const e = prey(); if (e) net.send('sample', { id: 'e' + e.i }) } } // человек повернулся к цели позже, чем нажал: пробуем ещё
    const p = self.at(Math.min(1, acc / NET.tick), dt); pos.x = p.x; pos.z = p.z; const me = snap.me, l = opts(); if (sel && !l.some(o => o.kind === sel!.kind && o.id === sel!.id)) sel = null; const want = me.lock || me.seat ? me.a : ui.open ? ang : heading(); ang += Math.atan2(Math.sin(want - ang), Math.cos(want - ang)) * Math.min(1, dt * 22); blind = me.opts[0]?.kind === 'unhide' ? 1 : 0
    const o = chosen(), es = others.at(T); view.play({ me, x: p.x, z: p.z, a: ang, v: me.lock ? 0 : self.moved / NET.tick, es, fx: snap.fx, steps, target: me.act ? null : place(o), calm: still(), blind: !!blind, work: es.some(e => e.p === 'work' && Math.hypot(e.x - 86, e.z - 39) < 2.2) || me.act?.kind === 'crank', ghost: !!me.ghost }, dt, T); view.mine(p.x, p.z); ui.frame(snap, me.act && me.act.d >= 0.9 ? undefined : o, l.length > 1)
    audio.ambient(dt, { roof: !!houseAt(p.x, p.z), power: known.dark[5] ? 99 : Math.hypot(p.x - 88, p.z - 40), pier: Math.hypot(p.x - 106, p.z - 64), sta: me.sta, fear: me.role === 'human' ? me.fear : 0, chase: !!snap.chase && !me.ghost, on: !me.ghost })
  } else { if (lobby && lobby.phase !== 'playing') view.lobby(lobby, dt, T, still()); else view.menu(T, still()); audio.ambient(dt, { roof: false, power: 99, pier: lobby ? 60 : 4, sta: 100, fear: 0, chase: false, on: false }) }
  view.render(dt, playing && !snap ? 0.1 : 1)
}
async function health() { try { const r = await fetch(new URL('health', document.baseURI)); ui.state(r.ok ? 'online' : 'offline') } catch { ui.state('offline') } }
async function boot() {
  ui.loading(0); let wide = !!S.name; void wide; await assets.load(k => { if (ui.view === 'load') ui.loading(k) }); try { view = new View(canvas, ui.tags, S.quality) } catch { ui.loading(1); ui.toast('WebGL 2', true); throw new Error('WebGL') } if (assets.failed.length) ui.toast(t('assetFail'), true); canvas.tabIndex = -1
  addEventListener('resize', () => view!.resize()); addEventListener('pointerdown', () => audio.wake()); const code = location.hash.slice(1); if (!(net.seat && await net.resume())) ui.menu(/^[A-Z0-9]{6}$/.test(code) ? code : ''); void health(); setInterval(health, 8000); if (!S.name) save(); requestAnimationFrame(frame)
}
void [has, FIRE, PIER]; void boot()
/** Для проверок из браузера: только собственный снимок, который и так пришёл по сети. */
declare global { interface Window { fifth?: { snap: () => Snap | null, lobby: () => Lobby | null, stats: () => object, at: (x: number, z: number) => { x: number, y: number } | null, label: (k: string) => string } } }
window.fifth = { snap: () => snap, lobby: () => lobby, stats: () => ({ fps: Math.round(view?.fps ?? 0), draws: view?.draws, tris: view?.tris, geo: view?.r.info.memory.geometries, tex: view?.r.info.memory.textures }), at: (x, z) => view ? view.screen(x, 0, z) : null, label: k => ui.label({ kind: k, id: '', d: 0 }) }
