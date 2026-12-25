import { LevelDef, Theme } from '../core/level'
import { RoomDef, toLevel } from './kit'
import { Skin } from './skins'
import { worldOf } from './worlds'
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
/** вид комнаты целиком задаёт её мир: свет и туман отсюда, стены и пол из worlds.ts */
function dressed(n: number): Theme { const q: Theme = { floor: 'wfloor', wall: 'wwall', ceil: 'ceil', ...worldOf(n).light }; q.look = new Skin(n, q); return q }
export const ROOMS: LevelDef[] = ROOM_DEFS.map((d, i) => toLevel(d, i + 1, dressed(i + 1)))
