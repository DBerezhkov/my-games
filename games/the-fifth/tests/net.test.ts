/** Настоящие сетевые клиенты Colyseus против настоящего сервера: комната, роли, утечки, возврат, реванш. */
import { Client, type Room } from '@colyseus/sdk'
import { afterAll, beforeAll, expect, it } from 'vitest'
import type { Lobby, Results, Snap } from '@fifth/shared/index'
import { start } from '../apps/server/src/serve'
import { CampRoom } from '../apps/server/src/room'
import type { Match } from '../apps/server/src/match'
const PORT = 2590 + Math.floor(Math.random() * 300); let server: Awaited<ReturnType<typeof start>>
class Lab extends CampRoom { static last: Lab; onCreate(o: object) { super.onCreate(o); Lab.last = this } get m(): Match { return this.match! } fast() { this.count = 0.1 } }
beforeAll(async () => { server = await start(Lab as typeof CampRoom, PORT) }); afterAll(async () => { await server.gracefullyShutdown(false) })
type P = { room: Room, lobby: Lobby, last: Snap | null, all: string[], res: Results | null, no: string[], q: number }
const wait = async (f: () => unknown, ms = 6000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('не дождались: ' + f); await new Promise(r => setTimeout(r, 15)) } }
const wire = (room: Room, p: Partial<P> = {}): P => { const o = { room, lobby: null as never, last: null, all: [], res: null, no: [], q: 0, ...p } as P; o.room = room; room.onMessage('lobby', (l: Lobby) => { o.lobby = l; o.all.push(JSON.stringify(l)) }); room.onMessage('s', (s: Snap) => { o.last = s; o.all.push(JSON.stringify(s)) }); room.onMessage('results', (r: Results) => { o.res = r }); room.onMessage('no', (s: string | { w: string }) => { o.no.push(typeof s === 'string' ? s : s.w) }); room.onMessage('code', () => 0); return o }
const url = () => new Client(`http://127.0.0.1:${PORT}/net`)
async function party(n: number) { const ps = [wire(await url().create('camp', { name: 'Игрок1' }))]; await wait(() => ps[0]!.lobby); for (let i = 1; i < n; i++) ps.push(wire(await url().joinById(ps[0]!.lobby.code, { name: 'Игрок' + (i + 1) }))); await wait(() => ps.every(p => p.lobby?.members.length === n)); return { ps, lab: Lab.last } }
async function play(ps: P[], lab: Lab, monster = 0) { ps.forEach((p, i) => p.room.send('setup', { ready: true, pref: i === monster ? 'monster' : 'human' })); await wait(() => ps[0]!.lobby.members.every(m => m.ready)); ps[0]!.room.send('start'); await wait(() => ps[0]!.lobby.phase === 'countdown'); lab.fast(); await wait(() => ps.every(p => p.last && p.lobby.phase === 'playing')); return lab.m }
const actor = (m: Match, p: P) => m.by(p.room.sessionId)!
const bye = async (ps: P[]) => { await Promise.all(ps.map(p => p.room.leave())) }

it('двое: вход, движение, удар по сети, реванш', async () => {
  const { ps, lab } = await party(2), m = await play(ps, lab), [mon, hum] = ps as [P, P]; expect(mon.last!.me.role).toBe('monster'); expect(hum.last!.me.role).toBe('human')
  const a = actor(m, hum), z0 = a.z; for (let i = 0; i < 10; i++) { hum.room.send('in', { q: ++hum.q, x: 0, z: 1, a: 0, r: 0, s: 0 }); await new Promise(r => setTimeout(r, 50)) } expect(a.z - z0).toBeGreaterThan(0.8); expect(a.z - z0).toBeLessThan(1.8)
  hum.room.send('attack'); hum.room.send('in', { q: 1e8, x: 99, z: 0, a: 0 }); hum.room.send('act', { q: 1, kind: 'crank', id: 'panel' }); await wait(() => hum.no.includes('far'))
  m.time = 20; const b = actor(m, mon); a.x = 44; a.z = 66; b.x = 44; b.z = 67.2; b.a = Math.PI; mon.room.send('attack'); await wait(() => hum.last!.me.st === 'hurt'); expect(mon.last!.es.some(e => e.l.w === 1)).toBe(true)
  a.selfUp = false; a.st = 'down'; await wait(() => ps.every(p => p.res)); expect(hum.res).toEqual(mon.res); expect(mon.res!.duel).toBe(true)
  for (let k = 0; k < 5; k++) { ps.forEach(p => { p.res = null; p.last = null }); ps[0]!.room.send('again'); await wait(() => ps[0]!.lobby.phase === 'lobby'); const m2 = await play(ps, lab, k % 2); expect(m2).not.toBe(m); expect(m2.actors.length).toBe(2); expect(m2.items.length).toBe(0); m2.left = 0.01; await wait(() => ps.every(p => p.res)) } await bye(ps)
}, 60000)
it('трое: маска по сети, перехват сообщений человека не выдаёт роль', async () => {
  const { ps, lab } = await party(3), m = await play(ps, lab), [mon, a, eye] = ps as [P, P, P]; m.time = 20; const A = actor(m, a), M = actor(m, mon), E = actor(m, eye); Object.assign(A, { x: 44, z: 66 }); Object.assign(M, { x: 44, z: 70, a: Math.PI }); Object.assign(E, { x: 41, z: 64, a: 0.6 })
  await wait(() => mon.last!.es.some(e => e.l.h === A.hero)); mon.room.send('sample', { id: 'e' + mon.last!.es.find(e => e.l.h === A.hero)!.i }); await wait(() => mon.last!.me.mon!.snap); mon.room.send('skill', {}); await wait(() => mon.last!.me.mon!.state === 'disguised'); await wait(() => eye.last!.es.filter(e => e.l.h === A.hero).length === 2)
  const two = eye.last!.es.filter(e => e.l.h === A.hero); expect(two[0]!.n).toBe(two[1]!.n); expect(two[0]!.i).not.toBe(two[1]!.i); expect(Object.keys(two[0]!).sort()).toEqual(Object.keys(two[1]!).sort())
  M.x = 5; M.z = 90; await new Promise(r => setTimeout(r, 200)); const since = eye.all.length; await new Promise(r => setTimeout(r, 700)); expect(eye.all.slice(since).every(t => !t.includes('"x":5,'))).toBe(true); m.die(E); await new Promise(r => setTimeout(r, 400))
  for (const t of eye.all) { expect(t).not.toMatch(/"mon"|"role":"monster"|isMonster|sessionId|snapName/); expect(t).not.toContain(mon.room.sessionId) } await bye(ps)
}, 30000)
it('обрыв: возврат по токену, чужой токен и код роли не дают; новичок в матч не входит', async () => {
  const { ps, lab } = await party(3), m = await play(ps, lab), p = ps[1]!, a = actor(m, p), token = p.room.reconnectionToken; a.fear = 33; a.slots = ['fuse', '']; p.room.reconnection.enabled = false; p.room.connection.close(4010); await wait(() => !a.on); expect(m.actors.length).toBe(3)
  await expect(url().joinById(lab.roomId, { name: 'Чужой' })).rejects.toThrow(); await expect(url().reconnect(lab.roomId + ':неверный')).rejects.toThrow()
  const back = wire(await url().reconnect(token)); await wait(() => back.last); expect(back.last!.me.slots[0]).toBe('fuse'); expect(back.room.reconnectionToken).not.toBe(token); expect(a.on).toBe(true); expect(Object.keys(back.last!.o ?? {}).length + back.all.length).toBeGreaterThan(1); await expect(url().reconnect(token)).rejects.toThrow()
  await ps[0]!.room.leave(); await wait(() => back.res); expect(back.res!.win).toBe('void'); expect(back.lobby.members.filter(v => v.host).length).toBe(1); await bye([back, ps[2]!])
}, 30000)
it('два лобби не мешают друг другу; плохой ник и лишний шестой отклонены', async () => {
  const one = await party(5), two = await party(2); expect(one.lab.roomId).not.toBe(two.lab.roomId); expect(one.ps[0]!.lobby.members.length).toBe(5); expect(two.ps[0]!.lobby.members.length).toBe(2); await expect(url().joinById(one.lab.roomId, { name: 'Шестой' })).rejects.toThrow(); await expect(url().joinById(two.lab.roomId, { name: 'x' })).rejects.toThrow(); await expect(url().joinById('ZZZZZZ', { name: 'Дима' })).rejects.toThrow(); await bye([...one.ps, ...two.ps])
}, 30000)
it('пятеро: двое в лодке, третьему отказ, один через ворота, один погиб: 3 из 4 у всех', async () => {
  const { ps, lab } = await party(5), m = await play(ps, lab), hs = ps.slice(1), A = hs.map(p => actor(m, p)); m.time = 20; actor(m, ps[0]!).x = 100; actor(m, ps[0]!).z = 90; m.steps.boat = 2; m.doors.gate = true; A.slice(0, 3).forEach((a, i) => { a.x = 110 + i * 0.5; a.z = 65.4; a.a = 0 })
  const act = async (p: P, kind: string) => { await wait(() => p.last!.me.opts.some(o => o.kind === kind)); const o = p.last!.me.opts.find(o => o.kind === kind)!, q = ++p.q; p.room.send('act', { q, kind, id: o.id }); const t = setInterval(() => p.room.send('hold', { q }), 150); setTimeout(() => clearInterval(t), 1300) }
  await Promise.all([act(hs[0]!, 'board'), act(hs[1]!, 'board')]); await wait(() => m.steps.boatSeats === 2); await act(hs[2]!, 'board'); await wait(() => hs[2]!.no.includes('full')); Object.assign(A[2]!, { x: 0.6, z: 15 }); hs[2]!.room.send('in', { q: 5000, x: -1, z: 0, a: -1.57, r: 0, s: 0 }); const t = setInterval(() => hs[2]!.room.send('in', { q: ++hs[2]!.q + 5000, x: -1, z: 0, a: -1.57, r: 0, s: 0 }), 50); await wait(() => A[2]!.fate === 'escaped'); clearInterval(t); A[3]!.st = 'down'; A[3]!.selfUp = false; A[3]!.bleed = 0.1; await wait(() => ps.every(p => p.res), 12000)
  for (const p of ps) { expect(p.res!.escaped).toBe(3); expect(p.res!.total).toBe(4); expect(p.res!.win).toBe('team') } await bye(ps)
}, 40000)
