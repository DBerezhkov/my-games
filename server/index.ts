import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { config, devMode } from './config.ts'
import { scores } from './scores.ts'
/** Сервер игры: собранные файлы из dist, рейтинг и настройки. Railway задаёт PORT и, если есть диск, RAILWAY_VOLUME_MOUNT_PATH */
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.json': 'application/json' }
export function app(root: string, data: string) {
  const dir = resolve(root), api = scores(join(data, 'scores.json')), zip = new Map<string, Buffer>()
  return createServer((req, res) => {
    let path: string; try { path = decodeURIComponent((req.url ?? '/').split('?')[0]) } catch { res.statusCode = 400; res.end(); return }
    if (path === '/api/scores') return api(req, res)
    if (path === '/api/config') return config(req, res)
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; res.end(); return }
    const file = resolve(dir, '.' + (path === '/' ? '/index.html' : path)), type = TYPES[extname(file)]
    if (!file.startsWith(dir + sep) || !type || path.includes('\0') || !existsSync(file) || !statSync(file).isFile()) { res.statusCode = 404; res.end('Нет такой комнаты'); return }
    res.setHeader('Content-Type', type); res.setHeader('Cache-Control', path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
    let body: Buffer = readFileSync(file)
    if (/text|json|svg/.test(type)) { res.setHeader('Vary', 'Accept-Encoding'); if (String(req.headers['accept-encoding']).includes('gzip')) { const k = `${file}:${statSync(file).mtimeMs}`; let z = zip.get(k); if (!z) zip.set(k, z = gzipSync(body)); body = z; res.setHeader('Content-Encoding', 'gzip') } }
    res.setHeader('Content-Length', body.length); res.end(req.method === 'HEAD' ? undefined : body)
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = (p: string) => fileURLToPath(new URL(p, import.meta.url)), port = Number(process.env.PORT ?? 8090)
  app(at('../dist'), process.env.RAILWAY_VOLUME_MOUNT_PATH ?? at('../data')).listen(port, process.env.HOST, () => console.log(`Nice Try: http://localhost:${port}, режим разработчика ${devMode() ? 'включён' : 'выключен'}`))
}
