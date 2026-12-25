/** HTTP и WebSocket на одном порту. Клиент обращается по адресу /net/..., чтобы прокси хватало одного правила. */
import { GAME } from '@fifth/shared/index'
import { Server } from '@colyseus/core'
import { WebSocketTransport } from '@colyseus/ws-transport'
import compression from 'compression'
import express from 'express'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
import type { CampRoom } from './room'
export async function start(room: typeof CampRoom, port = Number(process.env.PORT ?? 2567), host = process.env.HOST ?? '127.0.0.1') {
  const dist = process.env.CLIENT_DIST ?? fileURLToPath(new URL('../../client/dist', import.meta.url)), http = createServer(), strip = (r: { url?: string }) => { if (r.url?.startsWith('/net/')) r.url = r.url.slice(4) }
  const began = Date.now()
  const game = new Server({ greet: false, transport: new WebSocketTransport({ server: http, maxPayload: 4096, pingInterval: 4000, pingMaxRetries: 3 }), express: app => {
    app.disable('x-powered-by'); app.use(compression({ filter: (q, r) => /gltf-binary|octet-stream/.test(String(r.getHeader('Content-Type'))) || compression.filter(q, r) })); app.get('/health', (_q, s) => { s.json({ ok: true, version: GAME.version, uptime: Math.round((Date.now() - began) / 1000) }) })
    if (existsSync(dist)) { app.use(express.static(dist, { setHeaders: (s, p) => s.setHeader('Cache-Control', /assets\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache') })) } else app.get('/', (_q, s) => { s.status(503).type('text').send('Клиент не собран: npm run build') })
  } }); game.define('camp', room)
  await game.listen(port, host); http.prependListener('request', strip); http.prependListener('upgrade', strip) // после listen: роутер Colyseus сам встаёт в начало очереди
  const lan = host === '0.0.0.0' ? Object.values(networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => `http://${a!.address}:${port}`) : []
  console.log(`Сервер: http://localhost:${port}${lan.length ? '  в сети: ' + lan.join(' ') : ''}`); return game
}
