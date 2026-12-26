/** Игра внутри общего сайта: карточка, вход, комната на двоих, матч, возврат. Нужен npm run build в корне. Свой сервер на SITE_PORT */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lobby, open, player, ready, shot, snap, until } from './lib'
const root = fileURLToPath(new URL('../../../../', import.meta.url)), port = process.env.SITE_PORT ?? '8198', u = `http://127.0.0.1:${port}`, data = mkdtempSync(join(tmpdir(), 'site-')); if (!existsSync(join(root, 'dist/the-fifth/index.html'))) throw new Error('сначала npm run build в корне проекта')
const { DATABASE_URL: _, ...env } = process.env, srv = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], { cwd: root, env: { ...env, PORT: port, HOST: '127.0.0.1', RAILWAY_VOLUME_MOUNT_PATH: data }, stdio: 'ignore' }), b = await open(), ok = (s: string) => console.log('  ок: ' + s)
try {
  await until(async () => (await fetch(u + '/health')).ok, 'сервер'); const a = await player(b, u, 'Дима'), card = a.page.locator('a[href="/the-fifth/"]')
  for (const [w, h] of [[1366, 768], [800, 700], [390, 800]] as const) { await a.page.setViewportSize({ width: w, height: h }); await card.scrollIntoViewIfNeeded(); await a.page.waitForTimeout(700); await shot(a, 'site-' + w); if (await a.page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('страница шире окна ' + w) }
  await a.page.setViewportSize({ width: 1366, height: 768 }); await card.click(); await a.page.locator('.state.online').waitFor(); await a.page.waitForTimeout(1500); await shot(a, 'site-menu'); ok('карточка открывает игру, сервер на связи')
  await a.page.getByRole('button', { name: 'Создать комнату' }).click(); const code = (await until(() => lobby(a), 'лобби')).code, g = await player(b, `${u}/the-fifth/#${code}`, 'Ася'); await g.page.getByRole('button', { name: 'Войти', exact: true }).click(); await until(async () => (await lobby(a))!.members.length === 2, 'второй игрок'); ok('второй вошёл по ссылке')
  await ready([a, g], 1); await until(() => snap(a), 'матч', 20000); await until(() => snap(g), 'матч у второго'); const x = (await snap(a))!.me.x, z = (await snap(a))!.me.z
  for (const k of ['KeyW', 'KeyD', 'KeyS', 'KeyA']) { await a.page.keyboard.down(k); await a.page.waitForTimeout(400); await a.page.keyboard.up(k); const m = (await snap(a))!.me; if (Math.hypot(m.x - x, m.z - z) > 0.5) { ok('матч идёт, персонаж ходит'); break } if (k === 'KeyA') throw new Error('персонаж не ходит') }
  await a.page.close(); await g.page.close(); const c = await player(b, u + '/the-fifth/', 'Гость'); await c.page.locator('.state.online').waitFor(); await c.page.getByRole('link', { name: 'Все игры' }).click({ timeout: 5000 }); await c.page.getByRole('heading', { name: 'Во что сыграем?' }).waitFor(); ok('«Все игры» возвращает на общую страницу')
  const bad = [a, g, c].flatMap(p => p.errors); if (bad.length) throw new Error('ошибки в консоли: ' + bad.join(' | ')); ok('консоль без ошибок')
} finally { await b.close(); srv.kill('SIGTERM'); rmSync(data, { recursive: true, force: true }) }
