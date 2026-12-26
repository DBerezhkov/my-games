import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Window } from 'happy-dom'
import pg from 'pg'
import { io } from 'socket.io-client'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { field, GAMES } from '../server/db'
import { start } from '../server/index'
// настоящий Postgres во временной папке. Где его нет, проверка пропускается
const root = '/usr/lib/postgresql', v = existsSync(root) ? readdirSync(root).sort((a, b) => +b - +a)[0] : '', bin = (n: string) => join(root, v, 'bin', n), test = it.skipIf(!v || !existsSync(bin('initdb')))
let d = '', u = '', url = '', s: Awaited<ReturnType<typeof start>>, sql: pg.Client; const was = process.env.DATABASE_URL
const up = async () => { s = await start(join(d, 'dist'), join(d, 'data'), 0, '127.0.0.1'); u = `http://127.0.0.1:${(s.http.address() as AddressInfo).port}` }
beforeAll(async () => {
  if (!v || !existsSync(bin('initdb'))) return; d = mkdtempSync(join(tmpdir(), 'igry-pg-')); mkdirSync(join(d, 'dist')); writeFileSync(join(d, 'dist/index.html'), 'витрина')
  execFileSync(bin('initdb'), ['-D', join(d, 'pg'), '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--no-sync'], { stdio: 'ignore' }); const port = 20000 + process.pid % 20000
  execFileSync(bin('pg_ctl'), ['-D', join(d, 'pg'), '-o', `-p ${port} -k ${d} -c listen_addresses=127.0.0.1 -c fsync=off`, '-l', join(d, 'log'), '-w', 'start'], { stdio: 'ignore' })
  url = `postgres://postgres@127.0.0.1:${port}/postgres`; process.env.DATABASE_URL = url; sql = new pg.Client(url); await sql.connect(); await up()
}, 60000)
afterAll(async () => { if (!d) return; await s?.stop(); await sql?.end(); execFileSync(bin('pg_ctl'), ['-D', join(d, 'pg'), '-m', 'immediate', 'stop'], { stdio: 'ignore' }); rmSync(d, { recursive: true }); if (was === undefined) delete process.env.DATABASE_URL; else process.env.DATABASE_URL = was })
/** браузер: своё хранилище, cookie и настоящий клиентский скрипт */
class Device {
  store = new Window({ url: 'http://x/' }).localStorage; cookie = ''; win: any
  async req(path: string, o: RequestInit = {}) { const r = await fetch(u + path, { ...o, headers: { ...o.headers, cookie: this.cookie } }), c = r.headers.get('set-cookie'); if (c) this.cookie = c.split(';')[0]; return r }
  async open(game: string) {
    const js = await (await this.req(`/api/progress.js?game=${game}`)).text(), P = Object.getPrototypeOf(this.store), own = { setItem: P.setItem, removeItem: P.removeItem }; this.store = Object.assign(this.store); const on: Record<string, () => void> = {}
    const jobs: Promise<unknown>[] = [], win: any = { localStorage: this.store, setTimeout, addEventListener: (k: string, f: () => void) => { on[k] = f }, fetch: (p: string, o: RequestInit) => { const q = this.req(p, o); jobs.push(q); return q } }
    class St { }; Object.assign(St.prototype, own); const proto: any = St.prototype; new Function('window', 'Storage', 'document', js)(win, St, { addEventListener() {} })
    this.win = win; return { set: (k: string, x: string) => proto.setItem.call(this.store, k, x), del: (k: string) => proto.removeItem.call(this.store, k), get: (k: string) => this.store.getItem(k), close: async () => { on.pagehide?.(); await Promise.all(jobs); await new Promise(r => setTimeout(r, 60)) } }
  }
}
test('у каждой из 33 игр своё поле', async () => {
  const c = (await sql.query("SELECT column_name n FROM information_schema.columns WHERE table_name = 'players'")).rows.map(r => r.n); for (const g of GAMES) expect(c).toContain(field(g.id)); expect(c.length).toBe(33 + 4)
})
test('сохранение уходит в базу, возвращается в чистый браузер и на другое устройство', async () => {
  const a = new Device(); a.store.setItem('vnuchek-ends', '["rassvet"]') // играл ещё до базы
  let p = await a.open('vnuchek'); p.set('vnuchek-save', '{"v":1,"night":3}'); p.set('vnuchek-opt', '{"vol":1}'); await p.close()
  const row = (await sql.query('SELECT * FROM players')).rows; expect(row.length).toBe(1); expect(Object.keys(row[0].vnuchek).sort()).toEqual(['vnuchek-ends', 'vnuchek-save']); expect(row[0].vnuchek['vnuchek-save'].v).toBe('{"v":1,"night":3}'); expect(row[0].nutro).toEqual({})
  a.store.clear(); p = await a.open('vnuchek'); expect([p.get('vnuchek-save'), p.get('vnuchek-ends')]).toEqual(['{"v":1,"night":3}', '["rassvet"]'])
  const { id } = await (await a.req('/api/player')).json(), b = new Device(); b.store.setItem('vnuchek-ends', '["pechka"]'); b.store.setItem('vnuchek-save', '{"v":1,"night":1}'); await b.open('hub')
  expect((await b.req('/api/player', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })).status).toBe(200); b.win.igry.forget(); p = await b.open('hub'); await p.close()
  expect(JSON.parse(p.get('vnuchek-ends')!)).toEqual(['rassvet', 'pechka']); expect(p.get('vnuchek-save')).toBe('{"v":1,"night":3}'); expect(p.get('staroe:vnuchek-save')).toBe('{"v":1,"night":1}')
  // игра пройдена на втором: сохранение стёрто и на первом
  p = await b.open('vnuchek'); p.del('vnuchek-save'); await p.close(); p = await a.open('vnuchek'); expect(p.get('vnuchek-save')).toBeNull(); expect(JSON.parse(p.get('vnuchek-ends')!)).toEqual(['rassvet', 'pechka'])
  expect((await b.req('/api/player', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 'x'.repeat(32) }) })).status).toBe(404)
})
test('Nice Try, хорроры и «Две души» пишут в свои поля, чужие ключи не проходят', async () => {
  const a = new Device(); let p = await a.open('nice-try'); p.set('minuta-do-vyhoda-nick', 'Боря'); p.set('minuta-do-vyhoda-100-боря', '{"v":1,"level":7}'); p.set('minuta-do-vyhoda-cfg', '{}'); await p.close(); p = await a.open('glazok'); p.set('glazok', '["dawn"]'); await p.close(); p = await a.open('two-souls'); p.set('twosouls_token', 'a'.repeat(20)); await p.close()
  await a.req('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ values: { 'x"; DROP TABLE players; --': '1', glazok: 5, name: 'z' } }) })
  const r = (await sql.query("SELECT * FROM players WHERE name = 'Боря'")).rows[0]; expect(Object.keys(r.nice_try).sort()).toEqual(['minuta-do-vyhoda-100-боря', 'minuta-do-vyhoda-nick']); expect(Object.keys(r.glazok)).toEqual(['glazok']); expect(r.glazok.glazok.v).toBe('["dawn"]'); expect(Object.keys(r.two_souls)).toEqual(['twosouls_token'])
  expect((await fetch(u + '/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"values":{"glazok":"[]"}}' })).status).toBe(400)
})
test('комната на двоих и рейтинг переживают перезапуск, место лежит в поле своей игры', async () => {
  const c = io(u, { path: '/duo/socket.io', transports: ['websocket'] }), k = await new Promise<{ code: string; secret: string }>(r => c.emit('create', { game: 'nyukh' }, r)); const a = new Device(); let p = await a.open('duo'); p.set('duo-seat', JSON.stringify({ code: k.code, secret: k.secret })); await p.close()
  const f = io(u, { path: '/fourth/socket.io', transports: ['websocket'] }), q = await new Promise<{ code: string }>(r => f.emit('create', {}, r))
  await Promise.all(['Боря', 'Аня'].map(nick => fetch(u + '/nice-try/api/scores', { method: 'POST', body: JSON.stringify({ nick, rooms: { 1: [5, 1, 0] } }) }))); c.disconnect(); f.disconnect(); await s.stop(); await up()
  expect((await sql.query('SELECT game FROM duo_rooms WHERE code = $1', [k.code])).rows).toEqual([{ game: 'nyukh' }]); expect((await sql.query("SELECT count(*)::int n FROM players WHERE nyukh ? 'duo-seat'")).rows[0].n).toBe(1)
  for (const [path, x] of [['/duo/socket.io', k], ['/fourth/socket.io', q]] as const) { const e = io(u, { path, transports: ['websocket'] }); expect((await new Promise<{ ok: boolean }>(r => e.emit('join', x, r))).ok, path).toBe(true); e.disconnect() }
  a.store.clear(); p = await a.open('duo'); expect(JSON.parse(p.get('duo-seat')!).code).toBe(k.code); const l = await (await fetch(u + '/nice-try/api/scores')).json(); expect(l.map((x: { nick: string }) => x.nick).sort()).toEqual(['Аня', 'Боря'])
}, 30000)
