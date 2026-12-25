/** Раскладка предметов по тайникам. Проверяет достижимость; если seed дал негодную раскладку, берётся проверенная запасная. */
import { ANCHOR, MAP, cellPos, flood, near, pick, rng, shuffle } from '@fifth/shared/index'
import { ITEMS, KINDS, type ItemKind } from '@fifth/content/index'
export type Layout = { boxes: (ItemKind | '')[], seed: number, fallback: boolean }
const SAFE_SEED = 7
let fields: Record<string, Float32Array> | null = null
const from = () => fields ??= Object.fromEntries((['panel', 'car', 'boat'] as const).map(k => [k, flood(ANCHOR[k].x, ANCHOR[k].z)]))
export const pathTo = (k: 'panel' | 'car' | 'boat', x: number, z: number) => { const c = near(x, z); return c < 0 ? -1 : from()[k]![c]! }

function deal(seed: number): Layout {
  const r = rng(seed), boxes: (ItemKind | '')[] = MAP.boxes.map(() => '')
  const order = [...KINDS].sort((a, b) => Number(!!ITEMS[b].vital) - Number(!!ITEMS[a].vital))
  for (const kind of order) {
    const it = ITEMS[kind]; let zones = shuffle(r, it.zones)
    for (let i = 0; i < it.n; i++) {
      const fits = (z?: string) => MAP.boxes.filter(b => !boxes[b.id] && (z ? b.zone === z : it.zones.includes(b.zone)) && (!it.far || pathTo(it.far, b.x, b.z) >= 12)); let list: typeof MAP.boxes = []
      for (let k = 0; k < zones.length && !list.length; k++) list = fits(zones[(i + k) % zones.length]); if (!list.length) list = fits()
      if (!list.length && !it.vital) list = MAP.boxes.filter(b => !boxes[b.id])
      if (list.length) boxes[pick(r, list).id] = kind
    }
  }
  return { boxes, seed, fallback: false }
}
export function check(l: Layout): string[] {
  const bad: string[] = [], at = flood(48, 65)
  for (const k of KINDS) { const n = l.boxes.filter(b => b === k).length; if (n !== ITEMS[k].n) bad.push(`${k}: ${n} из ${ITEMS[k].n}`) }
  MAP.boxes.forEach(b => { const k = l.boxes[b.id]; if (!k) return; const c = near(b.x, b.z); if (c < 0 || at[c]! < 0) bad.push(`${k}: не дойти`); const f = ITEMS[k].far; if (f && pathTo(f, b.x, b.z) < 12) bad.push(`${k}: слишком близко к механизму`) })
  for (const [k, a] of Object.entries(ANCHOR)) { const c = near(a.x, a.z); if (c < 0 || at[c]! < 0) bad.push(`${k}: не дойти`) }
  return bad
}
export function layout(seed: number): Layout { const l = deal(seed); return check(l).length ? { ...deal(SAFE_SEED), fallback: true } : l }
/** Ближайшее сухое место, где предмет можно поднять. */
export function dry(x: number, z: number) { const c = near(x, z, 12); return c < 0 ? { x: 48, z: 65 } : Math.hypot(cellPos(c).x - x, cellPos(c).z - z) < 0.6 ? { x, z } : cellPos(c) }
