/** Настоящий Chrome, настоящий ввод, штатный протокол. */
import { chromium, type Browser, type Page } from 'playwright-core'
import type { Snap, Lobby } from '@fifth/shared/index'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export const OUT = fileURLToPath(new URL('../../docs/shots/', import.meta.url)); mkdirSync(OUT, { recursive: true })
export const open = () => chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] })
export type P = { page: Page, errors: string[], name: string }
export async function player(b: Browser, url: string, name: string, o: { w?: number, h?: number, quality?: string, lang?: string } = {}): Promise<P> {
  const c = await b.newContext({ viewport: { width: o.w ?? 1366, height: o.h ?? 768 } }), page = await c.newPage(), errors: string[] = []; await c.addInitScript(s => { if (!localStorage.getItem('the-fifth.settings')) localStorage.setItem('the-fifth.settings', s) }, JSON.stringify({ name, quality: o.quality ?? 'low', lang: o.lang ?? 'ru', music: 0.2 }))
  page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver|software/i.test(m.text()))) errors.push(m.text()) }); page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) }); await page.goto(url); return { page, errors, name }
}
export const snap = (p: P) => p.page.evaluate(() => window.fifth!.snap()) as Promise<Snap | null>
export const lobby = (p: P) => p.page.evaluate(() => window.fifth!.lobby()) as Promise<Lobby | null>
export const until = async <T>(f: () => Promise<T>, what: string, ms = 15000): Promise<Exclude<T, null | undefined | false>> => { const t = Date.now(); for (;;) { const v = await f().catch(() => null); if (v) return v as Exclude<T, null | undefined | false>; if (Date.now() - t > ms) throw new Error('не дождались: ' + what); await new Promise(r => setTimeout(r, 60)) } }
export const shot = (p: P, n: string) => p.page.screenshot({ path: `${OUT}${n}.png` })
import { GX, cellPos, flood, near, reaches, MAP } from '@fifth/shared/index'
const fields = new Map<string, Float32Array>()
/** Идёт к точке клавишами WASD, сам открывает двери кнопкой E. */
export async function walk(p: P, x: number, z: number, o: { run?: boolean, near?: number, ms?: number } = {}) {
  const id = `${x},${z}`, f = fields.get(id) ?? flood(x, z); fields.set(id, f); const kb = p.page.keyboard, down = new Set<string>(), set = async (w: string[]) => { for (const k of [...down]) if (!w.includes(k)) { down.delete(k); await kb.up(k) } for (const k of w) if (!down.has(k)) { down.add(k); await kb.down(k) } }, t0 = Date.now(); let stuck = 0, lx = 0, lz = 0; if (o.run) await kb.down('ShiftLeft')
  try {
    for (;;) {
      const s = await snap(p); if (!s) return false; const me = s.me, d = Math.hypot(me.x - x, me.z - z); if (d < (o.near ?? 0.45)) { if (!down.size) return true; await set([]); await p.page.waitForTimeout(260); continue } stuck = Math.hypot(me.x - lx, me.z - lz) < 0.05 && down.size ? stuck + 1 : Math.max(0, stuck - 1); lx = me.x; lz = me.z; if (me.st === 'dead' || me.st === 'out') return false; if (Date.now() - t0 > (o.ms ?? 45000)) throw new Error(`${p.name} не дошёл до ${x},${z}: стоит ${me.x.toFixed(1)},${me.z.toFixed(1)}`)
      let c = near(me.x, me.z), tx = x, tz = z; if (d > 0.9 && c >= 0) { for (let i = 0; i < (stuck > 3 ? 1 : 2); i++) { let b = c; for (const n of [c - 1, c + 1, c - GX, c + GX, c - GX - 1, c - GX + 1, c + GX - 1, c + GX + 1]) if (f[n] !== undefined && f[n]! >= 0 && f[n]! < f[b]!) b = n; c = b } const q = cellPos(stuck > 8 ? near(me.x, me.z) : c); tx = q.x; tz = q.z; if (stuck > 16) stuck = 0 }
      const door = MAP.doors.find(v => Math.hypot(v.x - me.x, v.z - me.z) < 1.5 && Math.hypot(v.x - tx, v.z - tz) < 1.7), op = me.opts[0]; if (door && op?.kind === 'open' && op.id === 'd' + door.id) { await set([]); await kb.press('KeyE', { delay: 40 }); await p.page.waitForTimeout(450); continue }
      const dx = tx - me.x, dz = tz - me.z, k: string[] = [], e = Math.max(Math.abs(dx), Math.abs(dz)) * 0.4; if (dx > e && dx > 0.06) k.push('KeyD'); if (dx < -e && dx < -0.06) k.push('KeyA'); if (dz > e && dz > 0.06) k.push('KeyS'); if (dz < -e && dz < -0.06) k.push('KeyW'); const m = await p.page.evaluate(([a, b]) => window.fifth!.at(a!, b!), [me.x + dx * 9, me.z + dz * 9]); if (m) await p.page.mouse.move(Math.max(5, Math.min(1300, m.x)), Math.max(5, Math.min(740, m.y))); await set(k); await p.page.waitForTimeout(d < 1.2 || stuck > 3 ? 45 : 70)
    }
  } finally { await set([]); if (o.run) await kb.up('ShiftLeft') }
}
export const face = async (p: P, x: number, z: number) => { for (let i = 0; i < 3; i++) { const m = await p.page.evaluate(([a, b]) => window.fifth!.at(a!, b!), [x, z]); if (m) await p.page.mouse.move(Math.max(5, Math.min(1360, m.x)), Math.max(5, Math.min(760, m.y))); await p.page.waitForTimeout(170) } } // камера чуть едет за взглядом, поэтому прицел уточняется
/** Выбирает действие колёсиком и держит E, пока условие не выполнится. */
export async function act(p: P, kind: string, done: () => Promise<unknown>, ms = 30000) {
  await until(async () => (await snap(p))?.me.opts.some(o => o.kind === kind && !o.no), `${p.name}: ${kind}`, 8000); for (let i = 0; i < 6; i++) { const cur = await p.page.evaluate(() => document.querySelector('.do p')?.textContent ?? ''), want = await p.page.evaluate(k => window.fifth!.label(k), kind); if (cur.startsWith(want)) break; await p.page.mouse.wheel(0, 100); await p.page.waitForTimeout(120) }
  await p.page.keyboard.down('KeyE'); try { return await until(done, `${p.name}: итог ${kind}`, ms) } finally { await p.page.keyboard.up('KeyE') }
}
import { spawn } from 'node:child_process'
export async function serve(port: number, env: Record<string, string> = {}) { const root = fileURLToPath(new URL('../../', import.meta.url)), p = spawn(process.execPath, ['--import', 'tsx', 'tests/e2e/server.ts'], { cwd: root, env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', ...env }, stdio: ['ignore', 'ignore', 'inherit'] }); process.on('exit', () => p.kill('SIGTERM')); await until(async () => (await fetch(`http://127.0.0.1:${port}/health`)).ok, 'сервер'); return () => p.kill('SIGTERM') }
/** Собирает компанию через меню. Первый создаёт комнату, monster задаёт пожелание роли. */
export async function party(b: Browser, urls: string[], monster: number, o: { w?: number, h?: number } = {}) {
  const ps = await Promise.all(urls.map((u, i) => player(b, u, ['Дима', 'Аня', 'Лёва', 'Ким', 'Рита'][i]!, o))); await Promise.all(ps.map(p => p.page.waitForSelector('.menu', { timeout: 45000 }))); await ps[0]!.page.getByRole('button', { name: 'Создать комнату' }).click(); const l = await until(() => lobby(ps[0]!), 'лобби')
  for (const p of ps.slice(1)) { await p.page.getByRole('button', { name: 'Войти по коду' }).click(); await p.page.fill('#code', l.code.toLowerCase()); await p.page.getByRole('button', { name: 'Войти', exact: true }).click(); await p.page.waitForSelector('.lobby') } await ready(ps, monster); return ps
}
export async function ready(ps: P[], monster: number) { for (const [i, p] of ps.entries()) { await p.page.click(i === monster ? '#pref-monster' : '#pref-human'); if (i) { await p.page.click('#ready'); await until(async () => (await lobby(p))!.members.find(m => m.id === String(i))!.ready, 'готовность') } } await until(async () => !(await ps[0]!.page.locator('#start').isDisabled()), 'кнопка старта'); await ps[0]!.page.click('#start'); await Promise.all(ps.map(p => until(async () => (await lobby(p))?.phase === 'playing' && await snap(p), 'начало матча', 20000))) }
export const me = async (p: P) => (await snap(p))!.me
const HOME = flood(48, 65)
/** Берёт предмет из ящика, номер которого известен по seed. */
export async function fetchItem(p: P, box: number, kind: string, run = true) { const b = MAP.boxes[box]!, o = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([x, z]) => ({ x: b.x + x! * 0.95, z: b.z + z! * 0.95 })).map(v => ({ ...v, c: near(v.x, v.z, 0.5) })).filter(v => v.c >= 0 && HOME[v.c]! >= 0 && reaches(v.x, v.z, b.x, b.z, { open: () => true, gate: false })).sort((q, w) => HOME[q.c]! - HOME[w.c]!)[0] ?? cellPos(near(b.x, b.z)); await walk(p, o.x, o.z, { run, ms: 70000 }); await act(p, 'search', async () => (await me(p)).slots.includes(kind as never), 9000) }
export const check = (ok: unknown, what: string) => { if (!ok) throw new Error('НЕ ПРОШЛО: ' + what); console.log('  ок:', what) }
export async function scenario(name: string, f: (b: Browser) => Promise<P[]>) { const b = await open(), t = Date.now(); let ps: P[] = [], code = 0; try { ps = await f(b); const e = ps.flatMap(p => p.errors.map(m => `${p.name}: ${m}`)); check(!e.length, `консоль без ошибок${e.length ? ': ' + e.slice(0, 4).join(' | ') : ''}`); console.log(`${name}: прошёл за ${Math.round((Date.now() - t) / 1000)} с`) } catch (e) { code = 1; console.log(`${name}: ${String(e)}`); let i = 0; for (const c of b.contexts()) for (const q of c.pages()) await q.screenshot({ path: `${process.env.TMP_SHOTS ?? OUT}fail-${name}-${i++}.png` }).catch(() => 0) } await b.close(); process.exitCode = code; setTimeout(() => process.exit(code), 300) }
