/** HTTP и WebSocket на одном порту. Клиент обращается по адресу /net/..., чтобы прокси хватало одного правила. */
import { GAME } from '@fifth/shared/index'
import { Server } from '@colyseus/core'
import { WebSocketTransport } from '@colyseus/ws-transport'
import compression from 'compression'
import express from 'express'
import { existsSync } from 'node:fs'
import { createServer, type IncomingMessage, type Server as Http, type ServerResponse } from 'node:http'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
import type { CampRoom } from './room'
const wires = (http: Http) => new WebSocketTransport({ server: http, maxPayload: 4096, pingInterval: 4000, pingMaxRetries: 3 }), alive = (began: number) => ({ ok: true, version: GAME.version, uptime: Math.round((Date.now() - began) / 1000) })
/** Игра внутри общего сайта: outer - его сервер, наши только адреса под base. Colyseus забирает себе весь http, поэтому у него свой, внутренний, а запросы передаём туда */
export async function mount(outer: Http, room: typeof CampRoom, base: string) {
  const http = createServer(), began = Date.now(), net = base + '/net', game = new Server({ greet: false, gracefullyShutdown: false, transport: wires(http) }); game.define('camp', room)
  await game.listen(0, '127.0.0.1'); const ours = (q: IncomingMessage) => { if (!q.url?.startsWith(net + '/')) return false; q.url = q.url.slice(net.length); return true }
  outer.on('upgrade', (q, s, head) => { if (ours(q)) http.emit('upgrade', q, s, head) })
  return { /** false: адрес не наш, это файл игры */ handle(q: IncomingMessage, r: ServerResponse) { if (q.url === base + '/health') { r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(alive(began))); return true } if (!ours(q)) return false; http.emit('request', q, r); return true }, stop: () => game.gracefullyShutdown(false) }
}
export async function start(room: typeof CampRoom, port = Number(process.env.PORT ?? 2567), host = process.env.HOST ?? '127.0.0.1') {
  const dist = process.env.CLIENT_DIST ?? fileURLToPath(new URL('../../client/dist', import.meta.url)), http = createServer(), strip = (r: { url?: string }) => { if (r.url?.startsWith('/net/')) r.url = r.url.slice(4) }
  const began = Date.now()
  const game = new Server({ greet: false, transport: wires(http), express: app => {
    app.disable('x-powered-by'); app.use(compression({ filter: (q, r) => /gltf-binary|octet-stream/.test(String(r.getHeader('Content-Type'))) || compression.filter(q, r) })); app.get('/health', (_q, s) => { s.json(alive(began)) })
    if (existsSync(dist)) { app.use(express.static(dist, { setHeaders: (s, p) => s.setHeader('Cache-Control', /assets\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache') })) } else app.get('/', (_q, s) => { s.status(503).type('text').send('Клиент не собран: npm run build') })
  } }); game.define('camp', room)
  await game.listen(port, host); http.prependListener('request', strip); http.prependListener('upgrade', strip) // после listen: роутер Colyseus сам встаёт в начало очереди
  const lan = host === '0.0.0.0' ? Object.values(networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => `http://${a!.address}:${port}`) : []
  console.log(`Сервер: http://localhost:${port}${lan.length ? '  в сети: ' + lan.join(' ') : ''}`); return game
}
