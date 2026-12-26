import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { createRequire } from 'node:module'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@colyseus/sdk'
import { io } from 'socket.io-client'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { devMode } from '../games/nice-try/server/config'
import { html, sections } from '../hub/src/games'
import { start } from '../server/index'
let d: string, u: string, port: number, s: Awaited<ReturnType<typeof start>>; const was = process.env.DEV_MODE, all = sections.flatMap(q => q.games)
beforeAll(async () => {
  delete process.env.DATABASE_URL; d = mkdtempSync(join(tmpdir(), 'games-')); mkdirSync(join(d, 'dist/nice-try/assets'), { recursive: true }); mkdirSync(join(d, 'dist-x')); const put = (f: string, t: string) => writeFileSync(join(d, f), t)
  put('dist/index.html', '<title>витрина</title>'); put('dist/404.html', 'Такой страницы нет'); put('dist/nice-try/index.html', '<title>игра</title>'); put('dist/nice-try/assets/index-aB3_x-9Z.js', 'x'.repeat(5000)); put('dist/nice-try/a.webp', 'картинка'); mkdirSync(join(d, 'dist/the-fifth')); put('dist/the-fifth/index.html', '<title>Пятый</title>'); put('secret.json', '{"тайна":1}'); put('dist-x/a.js', 'чужое'); s = await start(join(d, 'dist'), join(d, 'data'), 0, '127.0.0.1'); port = (s.http.address() as AddressInfo).port; u = `http://127.0.0.1:${port}`
}, 60000)
afterAll(() => { rmSync(d, { recursive: true }); if (was !== undefined) process.env.DEV_MODE = was })
const raw = (path: string) => new Promise<number>(r => request({ port, host: '127.0.0.1', path }, q => { q.resume(); r(q.statusCode!) }).end())
it('витрина, игра, сжатие, кэш, 404, наружу из папки не выйти', async () => {
  expect(await (await fetch(u + '/')).text()).toContain('витрина'); expect(await (await fetch(u + '/nice-try/')).text()).toContain('игра'); expect((await fetch(u + '/nice-try')).url).toBe(u + '/nice-try/'); const js = await fetch(u + '/nice-try/assets/index-aB3_x-9Z.js'); expect(js.headers.get('content-encoding')).toBe('gzip'); expect((await js.text()).length).toBe(5000); expect(js.headers.get('cache-control')).toContain('immutable'); expect((await fetch(u + '/nice-try/a.webp')).headers.get('cache-control')).toBe('no-cache')
  const no = await fetch(u + '/nichego'); expect(no.status).toBe(404); expect(await no.text()).toContain('нет'); expect((await raw('/horror/'))).toBe(302); for (const p of ['/../secret.json', '/%2e%2e/secret.json', '/..%2fsecret.json', '/../dist-x/a.js', '/%', '/nice-try/../../secret.json']) expect([400, 403, 404], p).toContain(await raw(p)); expect(await (await fetch(u + '/health')).json()).toEqual({ ok: true })
})
it('Nice Try: переменная режима и общий рейтинг', async () => {
  for (const [v, on] of [['1', true], ['TRUE', true], [' on ', true], ['0', false], ['false', false], ['', false]] as const) { process.env.DEV_MODE = v; expect((await (await fetch(u + '/nice-try/api/config')).json()).dev, v).toBe(on) } delete process.env.DEV_MODE; expect(devMode()).toBe(false)
  expect((await fetch(u + '/nice-try/api/scores', { method: 'POST', body: JSON.stringify({ nick: 'Боря', rooms: { 1: [5, 1, 0] } }) })).status).toBe(200); expect((await (await fetch(u + '/nice-try/api/scores')).json())[0].nick).toBe('Боря'); expect(existsSync(join(d, 'data/scores.json'))).toBe(true)
})
it('у трёх сетевых игр свои сокеты на одном порту, и они не мешают друг другу', async () => {
  const on = (path: string, transports: string[]) => new Promise<string>((ok, bad) => { const c = io(u, { path, transports, reconnection: false, timeout: 5000 }); c.on('connect', () => { const t = c.io.engine.transport.name; c.disconnect(); ok(t) }); c.on('connect_error', e => bad(new Error(path + ': ' + e.message))) })
  for (const p of ['/duo/socket.io', '/fourth/socket.io', '/two-souls/socket.io']) for (const t of ['websocket', 'polling']) expect(await on(p, [t])).toBe(t); await expect(on('/nichego/socket.io', ['polling'])).rejects.toThrow()
  // битые сообщения не роняют сервер
  const b = io(u, { path: '/two-souls/socket.io', transports: ['websocket'] }); await new Promise<void>(r => b.on('connect', () => r())); b.emit('hello', { token: 'a'.repeat(16) }, 'x'); b.emit('hello', { token: 'a'.repeat(16), name: { toString: 1 } }); b.emit('lobbyReady', null); b.emit('enterWorld'); const w = await new Promise<{ worlds: unknown[] }>(r => b.emit('hello', { token: 'b'.repeat(16), name: 'Ася' }, r)); expect(w.worlds).toEqual([]); b.disconnect()
  const c = io(u, { path: '/duo/socket.io', transports: ['websocket'] }), hello = await new Promise<{ games: { id: string; title: string }[] }>(r => c.on('hello', r)); c.disconnect(); for (const g of all.filter(g => g.href.startsWith('/duo/'))) expect(hello.games.find(q => q.id === g.id)?.title, g.id).toBe(g.name); expect(hello.games.length).toBe(9)
}, 30000)
it('Пятый: страница, проверка связи, комната на двоих через общий порт; соседние сокеты живы', async () => {
  expect(await (await fetch(u + '/the-fifth/')).text()).toContain('Пятый'); expect((await (await fetch(u + '/the-fifth/health')).json()).ok).toBe(true); expect((await fetch(u + '/the-fifth/nichego')).status).toBe(404)
  const at = () => new Client(u + '/the-fifth/net'), seen: Record<string, { code: string; members: unknown[] }> = {}, a = await at().create('camp', { name: 'Дима' }); a.onMessage('lobby', m => { seen.a = m }); await expect.poll(() => seen.a?.code).toMatch(/^[A-Z0-9]{6}$/)
  const b = await at().joinById(seen.a.code, { name: 'Ася' }); b.onMessage('lobby', m => { seen.b = m }); await expect.poll(() => [seen.a.members.length, seen.b?.members.length]).toEqual([2, 2]); await expect(at().joinById('ZZZZZZ', { name: 'Дима' })).rejects.toThrow()
  // socket.io рвёт чужие подключения через секунду: наше должно пережить
  await new Promise(r => setTimeout(r, 1500)); b.send('setup', { ready: true }); await expect.poll(() => (seen.a.members as { ready: boolean }[]).some(m => m.ready)).toBe(true); await b.leave(); await expect.poll(() => seen.a.members.length).toBe(1); await a.leave()
}, 20000)
it('витрина: 33 игры, у каждой обложка и папка, числа концовок верные', () => {
  const need = createRequire(import.meta.url), page = html(); expect(all.length).toBe(33); expect(new Set(all.map(g => g.id)).size).toBe(33); expect(sections[0].games.map(g => g.name)).toEqual(['Nice Try', 'Внучек', 'Нутро', 'Пятый'])
  for (const g of all) { expect(existsSync(`hub/public/covers/${g.id}.webp`), g.id).toBe(true); expect(page).toContain(`href="${g.href}"`); const dir = 'games' + (g.href.startsWith('/duo/') ? `/duo/games/${g.id}` : g.href); expect(existsSync(dir), dir).toBe(true); expect(/[\u2013\u2014]/.test(g.name + g.text + g.info)).toBe(false)
    if (g.href.startsWith('/horror/')) { expect(Object.keys(need(`../games/horror/${g.id}/game.js`).ENDINGS).length, g.id).toBe(g.ends![1]); expect(readFileSync(`games/horror/${g.id}/ui.js`, 'utf8')).toContain(`getItem('${g.id}')`) } }
})
it('остановка с открытыми вкладками всех игр не зависает', async () => {
  const l = await Promise.all(['/duo/socket.io', '/fourth/socket.io', '/two-souls/socket.io'].map(path => new Promise<ReturnType<typeof io>>(r => { const c = io(u, { path, transports: ['websocket'], reconnection: false }); c.on('connect', () => r(c)) }))), five = await new Client(u + '/the-fifth/net').create('camp', { name: 'Дима' }), t = Date.now(); five.reconnection.enabled = false; five.onMessage('*', () => {}); await s.stop(); expect(Date.now() - t).toBeLessThan(2000); l.forEach(c => c.disconnect())
}, 15000)
