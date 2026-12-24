/** Рейтинг: общая часть для игры и сервера. Результат комнаты: [секунды, дубли, 1 если с подсказками, дубли самого первого прохождения] */
export type Run = [number, number, 0 | 1, number?]
export type Runs = Record<number, Run>
export interface Player { nick: string; rooms: Runs; /** комната дня: дата и первый результат */ days?: Record<string, Run> }
export const MAX_ROOM = 200, MAX_NICK = 16
export const cleanNick = (s: unknown) => typeof s === 'string' ? s.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, MAX_NICK).trim() : ''
export const nickId = (s: string) => s.toLowerCase()
const good = (v: unknown): v is Run => Array.isArray(v) && Number.isFinite(v[0]) && v[0] > 0 && v[0] < 1e6 && Number.isInteger(v[1]) && v[1] >= 0 && v[1] < 1e6
/** оставить лучшее время каждой комнаты, мусор пропустить. Счёт гибелей для рейтинга остаётся от первого прохождения */
export function merge(to: Runs, from: unknown): Runs {
  if (from && typeof from === 'object') for (const [k, v] of Object.entries(from)) {
    const n = Number(k); if (!Number.isInteger(n) || n < 1 || n > MAX_ROOM || !good(v)) continue
    const [t, d, h, f] = v, first = to[n]?.[3] ?? to[n]?.[1] ?? (Number.isInteger(f) && f! >= 0 && f! < 1e6 ? f! : d)
    if (!to[n] || t < to[n][0]) to[n] = [Math.round(t * 100) / 100, d, h ? 1 : 0, first]
  }
  return to
}
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** комната дня одна на всех: номер считается из даты, первые десять и финал не берём */
export function dayRoom(date: string) { let h = 2166136261; for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return 11 + (h >>> 0) % (MAX_ROOM - 11) }
/** в зачёт идёт только первый результат дня, храним последние 60 */
export function mergeDays(to: Record<string, Run>, from: unknown) {
  if (from && typeof from === 'object') for (const [k, v] of Object.entries(from)) if (/^20\d\d-[01]\d-[0-3]\d$/.test(k) && !to[k] && good(v)) to[k] = [Math.round(v[0] * 100) / 100, v[1], 0]
  for (const k of Object.keys(to).sort().slice(0, -60)) delete to[k]
  return to
}
export const rankDay = (list: Player[], date: string) => list.filter(p => p.days?.[date]).map(p => ({ nick: p.nick, time: p.days![date][0], deaths: p.days![date][1] })).sort((a, b) => a.deaths - b.deaths || a.time - b.time)
export function rank(list: Player[], by: 'time' | 'deaths' = 'time') {
  return list.map(p => { const r = Object.values(p.rooms); return { nick: p.nick, rooms: p.rooms, passed: r.length, far: Math.max(0, ...Object.keys(p.rooms).map(Number)), time: r.reduce((a, q) => a + q[0], 0), deaths: r.reduce((a, q) => a + (q[3] ?? q[1]), 0), hints: r.filter(q => q[2]).length } })
    .sort((a, b) => b.passed - a.passed || (by === 'deaths' ? a.deaths - b.deaths : 0) || a.time - b.time || a.nick.localeCompare(b.nick))
}
export const clock = (s: number) => { const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, q = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${q}` : `${m}:${q}` }
