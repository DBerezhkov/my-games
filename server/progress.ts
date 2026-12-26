import express from 'express'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { type Db, DUO, field, GAMES } from './db.ts'
/** Какие записи браузера чьи. Настройки звука и графики остаются на своём устройстве */
const own: Record<string, string> = { 'nice-try': 'minuta-do-vyhoda(-100|-nick|-(100|runs|old|days|day)-(?!save$).+)?', vnuchek: 'vnuchek-(save|ends)', nutro: 'nutro-(save|ends)', ...Object.fromEntries(['sledom', 'imeninnik', 'poludnitsa', 'sorokovoy', 'podlednoe'].map(g => [g, `${g}-(save|ends)`])), 'two-souls': 'twosouls_(token|name|(intro|hints)_.+)', fourth: 'fourth-photo-seat' }
const SEAT = 'duo-seat', keysOf = (id: string) => own[id] ?? (DUO.includes(id) ? SEAT : id), KEYS = GAMES.filter(g => !DUO.includes(g.id)).map(g => ({ id: g.id, re: new RegExp(`^(${keysOf(g.id)})$`) }))
type Cell = { v: string | null; t: number }
const ID = /^[\w-]{32}$/, MAX = 300_000, js = readFileSync(new URL('./progress-client.js', import.meta.url), 'utf8')
/**
 * GET progress.js?game=<папка> подключён первым в каждой странице: приносит сохранения игрока из базы до запуска игры и дальше отправляет новые.
 * Игрока узнаём по cookie. Без базы отдаётся пустышка, игра хранит всё в браузере, как раньше. gameOf - какая из игр на двоих идёт в комнате
 */
export function progress(db: Db | null, gameOf: (code: string) => string | undefined) {
  const r = express.Router(), who = (q: express.Request) => { const v = /(?:^|;\s*)igrok=([^;]+)/.exec(q.headers.cookie ?? '')?.[1]; return v && ID.test(v) ? v : null }
  const set = (q: express.Request, s: express.Response, id: string) => s.cookie('igrok', id, { httpOnly: true, sameSite: 'lax', secure: q.headers['x-forwarded-proto'] === 'https', maxAge: 400 * 864e5, path: '/' })
  r.use((_q, s, next) => { s.setHeader('Cache-Control', 'no-store'); next() })
  r.get('/progress.js', async (q, s) => {
    s.type('text/javascript'); const page = String(q.query.game ?? ''), list = page === 'hub' ? GAMES.map(g => g.id) : page === 'duo' ? DUO : GAMES.some(g => g.id === page) ? [page] : []; if (!db || !list.length) return void s.send('')
    try {
      const id = who(q), out: Record<string, Cell> = {}, row = id ? (await Promise.race([db.query(`SELECT ${list.map(g => `"${field(g)}"`).join(', ')} FROM players WHERE id = $1`, [id]), new Promise<never>((_, no) => setTimeout(no, 2500, new Error('база думает дольше 2,5 с')).unref())])).rows[0] : null
      for (const c of Object.values(row ?? {}) as Record<string, Cell>[]) for (const [k, v] of Object.entries(c)) if (!out[k] || out[k].t < v.t) out[k] = v // у девяти игр на двоих место в браузере одно: берём последнее
      set(q, s, id ?? randomBytes(24).toString('base64url')); s.send(js.replace('/*data*/', () => JSON.stringify({ keys: `^(${[...new Set(list.map(keysOf))].join('|')})$`, values: out }).replace(/[\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16))))
    } catch (e) { console.error('прогресс, чтение:', (e as Error).message); s.send('') }
  })
  if (!db) return r
  const safe = (f: (q: express.Request, s: express.Response) => Promise<unknown>): express.RequestHandler => (q, s) => { f(q, s).catch(e => { console.error('прогресс:', (e as Error).message); if (!s.headersSent) s.status(500).json({ error: 'не записалось' }) }) }
  r.post('/progress', express.json({ limit: MAX }), safe(async (q, s) => {
    const id = who(q), b = q.body?.values; if (!id || !b || typeof b !== 'object') return s.status(400).json({ error: 'нечего записать' })
    const t = Date.now(), cols = new Map<string, Record<string, Cell>>(); let name: string | null = null
    for (const [k, v] of Object.entries(b)) {
      if (v !== null && typeof v !== 'string') continue; let g = KEYS.find(x => x.re.test(k))?.id
      if (k === SEAT && v) { try { g = gameOf(String(JSON.parse(v).code)) } catch { /* битая запись */ } if (g && !DUO.includes(g)) g = undefined } if (!g) continue
      const c = cols.get(field(g)) ?? {}; c[k] = { v, t }; cols.set(field(g), c); if (v && (k === 'minuta-do-vyhoda-nick' || k === 'twosouls_name')) name = v.slice(0, 40)
    }
    if (!cols.size) return s.json({ t }); const f = [...cols.keys()], vals = [...cols.values()].map(c => JSON.stringify(c)); if (vals.some(v => v.length > MAX)) return s.status(413).json({ error: 'слишком много' })
    await db.query(`INSERT INTO players (id, name, ${f.map(c => `"${c}"`).join(', ')}) VALUES ($1, coalesce($2, ''), ${f.map((_, i) => `$${i + 3}`).join(', ')}) ON CONFLICT (id) DO UPDATE SET name = coalesce($2, players.name), seen_at = now(), ${f.map((c, i) => `"${c}" = CASE WHEN length(players."${c}"::text) < ${MAX} THEN players."${c}" || $${i + 3}::jsonb ELSE players."${c}" END`).join(', ')}`, [id, name, ...vals]); s.json({ t })
  }))
  // перенос на другое устройство: ссылка с номером игрока после #, на сервер в адресе он не попадает
  r.get('/player', safe(async (q, s) => { const id = who(q); if (!id) return s.status(404).json({}); await db.query('INSERT INTO players (id) VALUES ($1) ON CONFLICT DO NOTHING', [id]); s.json({ id }) }))
  r.post('/player', express.json({ limit: 1000 }), safe(async (q, s) => { const id = String(q.body?.id ?? ''); if (!ID.test(id) || !(await db.query('SELECT 1 FROM players WHERE id = $1', [id])).rowCount) return s.status(404).json({ error: 'нет такого игрока' }); set(q, s, id); s.json({ ok: true }) }))
  return r
}
