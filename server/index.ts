import compression from 'compression'
import express from 'express'
import { existsSync, mkdirSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { Socket } from 'node:net'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from '../games/nice-try/server/config.ts'
import { scores } from '../games/nice-try/server/scores.ts'
/** Один сервер на все игры. Страница выбора лежит в /, каждая игра в /<папка>/. dist собирает tools/build.ts */
export async function start(root: string, data: string, port: number, host?: string) {
  mkdirSync(data, { recursive: true }); const app = express(), http: Server = createServer(app), stops: (() => Promise<unknown>)[] = []; app.disable('x-powered-by')
  const open = new Set<Socket>(); http.on('connection', c => { open.add(c); c.on('close', () => open.delete(c)) })
  app.get('/health', (_q, r) => { r.json({ ok: true }) })
  app.use('/nice-try/api/scores', scores(join(data, 'scores.json'))); app.use('/nice-try/api/config', config)
  app.use(compression({ filter: (_q, r) => /text|javascript|json|svg|gltf/.test(String(r.getHeader('Content-Type'))) }))
  // игра со своим сервером: если одна не запустилась, остальные работают
  const add = async (name: string, f: () => Promise<void>) => { try { await f() } catch (e) { console.error(`${name}: сервер игры не запустился`, e); app.use('/' + name, (_q, r) => { r.status(503).type('text').send('Игра временно не работает. Остальные игры на месте.') }) } }
  await add('duo', async () => { const { createApp } = await import('../games/duo/server/app.ts'), a = createApp(join(data, 'duo.sqlite'), process.env.DUO_DEV === '1', { http, base: '/duo' }); app.use((q, r, next) => /^\/duo\//.test(q.path) ? void a.handle(q, r) : next()); stops.push(a.close) })
  await add('fourth', async () => { const { createApp } = await import('../games/fourth/server/src/app.ts'), a = createApp(join(data, 'fourth.sqlite'), process.env.FOURTH_DEV === '1', { http, base: '/fourth' }); app.use((q, r, next) => /^\/fourth\//.test(q.path) ? void a.handle(q, r) : next()); stops.push(a.close) })
  await add('two-souls', async () => { process.env.DATA_DIR = join(data, 'two-souls'); const g = await import('../games/two-souls/server/src/index.ts'); await g.mount(http); stops.unshift(g.stop) })
  app.get(['/horror', '/horror/'], (_q, r) => r.redirect(302, '/#horror'))
  // имена файлов сборки меняются вместе с содержимым, остальное браузер каждый раз сверяет
  app.use(express.static(root, { setHeaders: (r, f) => { r.setHeader('Cache-Control', /[/\\]assets[/\\][^/\\]+-[\w-]{8}\.\w+$/.test(f) ? 'public, max-age=31536000, immutable' : 'no-cache') } }))
  app.use((_q, r) => { r.status(404); const f = join(root, '404.html'); if (existsSync(f)) r.sendFile(f); else r.type('text').send('Такой игры нет') })
  await new Promise<void>(r => http.listen(port, host, r))
  return { http, stop: async () => { const all = stops.map(s => s().catch(e => console.error('остановка:', e))); await all[0]; /* миры записаны, отпускаем открытые вкладки */ for (const c of open) c.destroy(); await Promise.all(all) } }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = (p: string) => fileURLToPath(new URL(p, import.meta.url)), port = Number(process.env.PORT ?? 8090), data = resolve(process.env.RAILWAY_VOLUME_MOUNT_PATH ?? at('../data'))
  const s = await start(at('../dist'), data, port, process.env.HOST); console.log(`Все игры: http://localhost:${port}`)
  // сбой в одной игре не выключает остальные
  for (const k of ['uncaughtException', 'unhandledRejection']) process.on(k, e => console.error(k, e))
  process.once('SIGTERM', () => { setTimeout(() => process.exit(0), 8000).unref(); void s.stop().finally(() => process.exit(0)) })
}
