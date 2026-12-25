import pg from 'pg'
import type { Player } from '../games/nice-try/src/scores.ts'
import { nickId } from '../games/nice-try/src/scores.ts'
import { sections } from '../hub/src/games.ts'
/** Postgres на все игры. Таблица players: строка на игрока, у каждой игры своё поле с её сохранениями. Комнаты игр на двоих, рейтинг Nice Try и миры «Двух душ» лежат в своих таблицах */
export const GAMES = sections.flatMap(s => s.games), DUO = GAMES.filter(g => g.href.startsWith('/duo/')).map(g => g.id)
export const field = (id: string) => id.replace(/-/g, '_')
export type Db = pg.Pool
export async function open(url: string, tries = 10): Promise<Db> {
  const db = new pg.Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 5000, query_timeout: 10000 }); db.on('error', e => console.error('Postgres, обрыв связи:', e.message))
  // база просыпается позже сервера: ждём. Без неё не стартуем, иначе прогресс молча терялся бы
  for (let i = 1; ; i++) try { await db.query('SELECT 1'); break } catch (e) { if (i >= tries) { await db.end(); throw e } console.error('Postgres пока не отвечает, жду', (e as Error).message); await new Promise(r => setTimeout(r, 2000)) }
  await db.query(`CREATE TABLE IF NOT EXISTS players (id text PRIMARY KEY, name text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), seen_at timestamptz NOT NULL DEFAULT now());
    ${GAMES.map(g => `ALTER TABLE players ADD COLUMN IF NOT EXISTS "${field(g.id)}" jsonb NOT NULL DEFAULT '{}';`).join('\n')}
    ${['duo_rooms', 'fourth_rooms'].map(t => `CREATE TABLE IF NOT EXISTS ${t} (code text PRIMARY KEY, game text NOT NULL, phase text NOT NULL, scene text NOT NULL, updated_at timestamptz NOT NULL, data json NOT NULL);`).join('\n')}
    CREATE TABLE IF NOT EXISTS nice_try_scores (nick_id text PRIMARY KEY, nick text NOT NULL, rooms_done integer NOT NULL, updated_at timestamptz NOT NULL, data jsonb NOT NULL);`)
  return db
}
interface Room { code: string; game?: string; phase: string; scene: string }
/** Комнаты игр на двоих: все в памяти, запись в базу фоном. На комнату ждёт только последняя версия, неудачная запись повторяется */
export async function rooms(db: Db, table: 'duo_rooms' | 'fourth_rooms') {
  const all = new Map<string, string>(), wait = new Map<string, Room>(); let busy: Promise<void> | null = null
  for (const r of (await db.query<{ code: string; data: string }>(`SELECT code, data::text AS data FROM ${table}`)).rows) all.set(r.code, r.data)
  const flush = (): Promise<void> => busy ??= (async () => { while (wait.size) { const [code, r] = wait.entries().next().value!; wait.delete(code)
    try { await db.query(`INSERT INTO ${table} (code, game, phase, scene, updated_at, data) VALUES ($1, $2, $3, $4, now(), $5) ON CONFLICT (code) DO UPDATE SET phase = $3, scene = $4, updated_at = now(), data = $5`, [code, r.game ?? 'fourth', r.phase, r.scene, all.get(code)]) }
    catch (e) { console.error(`${table}: комната ${code} не записалась, повтор через 3 с`, (e as Error).message); if (!wait.has(code)) wait.set(code, r); await new Promise(q => setTimeout(q, 3000)) } } })().finally(() => { busy = null })
  return {
    load: (code: string) => { const s = all.get(code); return s ? JSON.parse(s) : null },
    save(r: Room) { all.set(r.code, JSON.stringify(r)); wait.set(r.code, { code: r.code, game: r.game, phase: r.phase, scene: r.scene ?? '' }); void flush() },
    close() {}, flush,
  }
}
/** Рейтинг Nice Try */
export const shelf = (db: Db) => ({
  all: async () => (await db.query<{ data: Player }>('SELECT data FROM nice_try_scores ORDER BY updated_at')).rows.map(r => r.data),
  put: async (p: Player) => { await db.query('INSERT INTO nice_try_scores (nick_id, nick, rooms_done, updated_at, data) VALUES ($1, $2, $3, now(), $4) ON CONFLICT (nick_id) DO UPDATE SET nick = $2, rooms_done = $3, updated_at = now(), data = $4', [nickId(p.nick), p.nick, Object.keys(p.rooms).length, JSON.stringify(p)]) },
})
