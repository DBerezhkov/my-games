import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { dirname } from 'node:path'
import { cleanNick, merge, mergeDays, mergeOld, nickId, today, type Player } from '../src/scores.ts'

/** Общий рейтинг в одном файле. GET - все игроки, POST {nick, rooms, days} - добавить свои результаты */
export function scores(file: string) {
  // битый файл не затираем: ошибка разбора уходит в ответ 500
  const read = (): Player[] => { let s: string; try { s = readFileSync(file, 'utf8') } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []; throw e } return JSON.parse(s) }
  const add = (nick: string, rooms: unknown, days: unknown, old: unknown) => {
    const all = read(); let p = all.find(q => nickId(q.nick) === nickId(nick)); if (!p) { if (all.length >= 1000) return all; all.push(p = { nick, rooms: {} }) }
    p.old = mergeOld(p.old ?? {}, old); merge(p.rooms, rooms, p.old); if (!Object.keys(p.old).length) delete p.old; if (days) p.days = mergeDays(p.days ?? {}, days, today(new Date(Date.now() + 864e5))); // завтрашний день уже наступил восточнее, дальше не верим
    mkdirSync(dirname(file), { recursive: true }); writeFileSync(file + '.tmp', JSON.stringify(all)); renameSync(file + '.tmp', file); return all
  }
  return (req: IncomingMessage, res: ServerResponse) => {
    const send = (code: number, v: unknown) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(v)) }
    const safe = (fn: () => void) => { try { fn() } catch (e) { console.error('рейтинг:', e); send(500, { error: 'рейтинг недоступен' }) } }
    if (req.method === 'GET') return safe(() => send(200, read()))
    if (req.method !== 'POST') return send(405, { error: 'только GET и POST' })
    const parts: Buffer[] = []; let size = 0
    req.on('data', (c: Buffer) => { size += c.length; if (size <= 65536) parts.push(c) })
    req.on('end', () => {
      if (size > 65536) return send(413, { error: 'слишком много' })
      let b: { nick?: unknown; rooms?: unknown; days?: unknown; old?: unknown } | null; try { b = JSON.parse(Buffer.concat(parts).toString('utf8')) } catch { return send(400, { error: 'не разобрать' }) }
      const nick = cleanNick(b?.nick); if (!nick) return send(400, { error: 'нет ника' })
      safe(() => send(200, add(nick, b!.rooms, b!.days, b!.old)))
    })
  }
}
