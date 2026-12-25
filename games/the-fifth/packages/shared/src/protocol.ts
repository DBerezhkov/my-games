/** Сообщения сети и их проверка. Клиент шлёт намерения, сервер отвечает личным снимком. Здесь нет ни одного поля, раскрывающего роль. */
import type { Hero, ItemKind } from '@fifth/content/index'
export type Pref = 'any' | 'human' | 'monster'
export type Phase = 'lobby' | 'countdown' | 'playing' | 'results'
export type Input = { q: number, x: number, z: number, a: number, r: 0 | 1, s: 0 | 1 }
export type JoinOptions = { name: string, training?: boolean }
export const cleanName = (v: unknown): string | null => { if (typeof v !== 'string') return null; const s = v.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>&"'`]/gu, '').replace(/\s+/g, ' ').trim(); const n = [...s].length; return n >= 2 && n <= 16 ? s : null }
export const CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const cleanCode = (v: string) => v.toUpperCase().split('').filter(c => CODE.includes(c)).join('').slice(0, 6)

const num = (v: unknown, a: number, b: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b
const int = (v: unknown, a: number, b: number): v is number => num(v, a, b) && Number.isInteger(v)
const obj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown, n: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= n
/** Разбор входящих сообщений. null: сообщение отброшено. */
export const parse = {
  input(m: unknown): Input | null { if (!obj(m) || !int(m.q, 0, 1e9) || !num(m.x, -1.5, 1.5) || !num(m.z, -1.5, 1.5) || !num(m.a, -10, 10)) return null; const l = Math.hypot(m.x, m.z), k = l > 1 ? 1 / l : 1; return { q: m.q, x: m.x * k, z: m.z * k, a: Math.atan2(Math.sin(m.a), Math.cos(m.a)), r: m.r ? 1 : 0, s: m.s ? 1 : 0 } },
  act: (m: unknown): { q: number, kind: string, id: string } | null => obj(m) && int(m.q, 0, 1e9) && str(m.kind, 16) && str(m.id, 24) ? { q: m.q, kind: m.kind, id: m.id } : null,
  hold: (m: unknown): { q: number } | null => obj(m) && int(m.q, 0, 1e9) ? { q: m.q } : null,
  slot: (m: unknown): { n: number, d: number } | null => obj(m) && int(m.n, 0, 1) && num(m.d ?? 0, 0, 200) ? { n: m.n, d: Number(m.d ?? 0) } : null,
  phrase: (m: unknown): number | null => obj(m) && int(m.n, 0, 5) ? m.n : null,
  code: (m: unknown): string | null => obj(m) && typeof m.c === 'string' && /^\d{4}$/.test(m.c) ? m.c : null,
  look: (m: unknown): string | null => obj(m) && str(m.id, 24) ? m.id : null,
  setup(m: unknown): { hero?: Hero, pref?: Pref, ready?: boolean } | null { if (!obj(m)) return null; const o: { hero?: Hero, pref?: Pref, ready?: boolean } = {}; if (['marcus', 'emily', 'jake', 'sofia'].includes(m.hero as string)) o.hero = m.hero as Hero; if (['any', 'human', 'monster'].includes(m.pref as string)) o.pref = m.pref as Pref; if (typeof m.ready === 'boolean') o.ready = m.ready; return o },
}

/** Облик, одинаковый у человека и его копии. */
export type Look = { h: Hero | 'monster', c: number, w: 0 | 1 }
export type Pose = 'idle' | 'walk' | 'run' | 'sneak' | 'hurt' | 'crawl' | 'down' | 'work' | 'heal' | 'vault' | 'windup' | 'hit' | 'stun' | 'dash' | 'morph' | 'sit' | 'dead' | 'point' | 'sample'
/** Видимая фигура. i: временный номер, выдан именно этому наблюдателю. */
export type Ent = { i: number, l: Look, n: string, x: number, z: number, a: number, p: Pose, k: ItemKind | '', t: 0 | 1, s?: 0 | 1, m?: number }
/** Действие, доступное рядом. d: длительность, no: причина отказа. */
export type Option = { kind: string, id: string, d: number, no?: string }
export type Me = {
  x: number, z: number, a: number, q: number, lock: 0 | 1, v: [number, number, number], rad: number, run: 0 | 1, role: 'human' | 'monster', st: 'ok' | 'hurt' | 'down' | 'dead' | 'out' | 'gone', l: Look, p: Pose,
  sta: number, fear: number, slots: [ItemKind | '', ItemKind | ''], sel: number, torch: 0 | 1, cell: number, cd: number, skill: number, opts: Option[], act: { kind: string, id: string, k: number, d: number } | null, self: 0 | 1, left: number, seat: '' | 'car' | 'boat', leave: number,
  mon?: { state: 'true' | 'sampling' | 'disguised' | 'revealing' | 'recovery', k: number, snap: Look | null, snapName: string, keep: number, mask: number, cd: number, dash: number, sab: 0 | 1, atk: 0 | 1, no: string },
  ghost?: { e: number, wait: number, mode: number, names: string[] },
}
export type Sound = { e: number, k: string, v: number, x?: number, z?: number, sec?: number, far?: 0 | 1 | 2, wall?: 0 | 1 }
/** Эффект в мире: свет, стрелка мелом, капля крови, проверка лампой. */
export type Fx = { e: number, k: 'flare' | 'chalk' | 'blood' | 'check' | 'mirror' | 'can' | 'item', x: number, z: number, a?: number, l?: number, i?: string, id?: string }
export type Steps = { fuse: 0 | 1, crank: number, code: string, gate: 0 | 1 | 2, battery: 0 | 1, fuelCar: 0 | 1, keys: 0 | 1, car: 0 | 1 | 2 | 3, motor: 0 | 1, chain: 0 | 1, fuelBoat: 0 | 1, boat: 0 | 1 | 2 | 3, carSeats: number, boatSeats: number, out: number }
export type Snap = { t: number, ph: number, me: Me, es: Ent[], fx: Fx[], o?: Record<string, number>, s?: Steps, snd?: Sound[], say?: { i: number, n: number }[], chase: 0 | 1, lit: number }
export type Member = { id: string, name: string, hero: Hero, pref: Pref, ready: boolean, host: boolean, on: boolean, ping: number }
export type Lobby = { code: string, phase: Phase, count: number, members: Member[], you: string, training: boolean }
export type Fate = 'escaped' | 'dead' | 'lost' | 'monster' | 'left'
export type Results = { win: 'team' | 'draw' | 'monster' | 'void', escaped: number, total: number, time: number, duel: boolean, people: { name: string, hero: Hero, fate: Fate, via: string, at: number }[], steps: Steps, seed: number }
