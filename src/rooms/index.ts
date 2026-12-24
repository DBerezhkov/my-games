import { LevelDef, Theme } from '../core/level'
import { LEVELS } from '../levels'
import { RoomDef, toLevel } from './kit'
import { Skin, styleOf } from './skins'
import { A } from './a'
import { B } from './b'
import { C } from './c'
import { D } from './d'
import { E } from './e'
import { F } from './f'
import { G } from './g'
import { H } from './h'
import { twisted } from './twists'
import { BOSSES } from './bosses'
const BASE: RoomDef[] = [...A, ...B, ...C, ...D, ...E, ...F, ...G, ...H]
/** Главу из двадцати комнат закрывает босс: семь встали на место обычных комнат (те остались в a.ts ... g.ts), старый босс 181 сдвинут на 180. 100 и 200 - большие финалы */
const at = (i: number): RoomDef => BOSSES[i + 1] ?? (i === 179 ? BASE[180] : i === 180 ? BASE[179] : BASE[i])
export const ROOM_DEFS: RoomDef[] = BASE.map((_, i) => twisted(at(i), i + 1))
/** Оформление берём у десяти павильонов, меняется каждые пять комнат. */
const theme = (i: number): Theme => ({ ...LEVELS[[0, 1, 2, 5, 6, 7, 4, 3, 0, 1][Math.floor(i / 5) % 10]].theme, ...(Math.floor(i / 5) % 10 === 7 ? { amb: 1.1 } : {}) })
/** Стиль графики поверх оформления. Чёрные стены в новых стилях светлеют, чтобы ямы были видны. */
function dressed(i: number): Theme {
  const t = theme(i), st = styleOf(i + 1); if (!st) return t
  const q: Theme = { ...t, wall: t.wall === 'dark' ? 'plaster' : t.wall, ceil: 'ceil', amb: t.amb * { real: 0.85, comic: 1, toy: 1, neon: 0.75 }[st] }
  q.look = new Skin(st, i + 1, q, t.ceil); return q
}
export const ROOMS: LevelDef[] = ROOM_DEFS.map((d, i) => toLevel(d, i + 1, dressed(i)))
