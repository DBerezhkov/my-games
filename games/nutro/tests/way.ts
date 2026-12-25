import { ItemId } from '../src/sim/game'
import { CAGE, floorY, POOL, POST, WATER } from '../src/sim/map'
import { Bot } from './bot'
const spot = { cage: [CAGE, floorY(CAGE.x, CAGE.z) + 1.1], pool: [POOL, WATER + 0.1], post: [{ x: POST.x - 1.1, z: POST.z - 1 }, floorY(POST.x - 1.1, POST.z - 1) + 0.9] } as const
export const has = (b: Bot, id: ItemId, k: 'cage' | 'pool' | 'post') => b.g[k].has(id)
/** найти вещь и отнести на место. false - по дороге поймали */
export function carry(b: Bot, id: ItemId, k: 'cage' | 'pool' | 'post') { const g = b.g, i = g.items.findIndex(q => q.id === id); if (g.items[i].st === 'lie' && !b.use('item', i, g.items[i], g.items[i].y + 0.08)) return false; return !!b.use(k, 0, spot[k][0], spot[k][1]) }
export function finish(b: Bot, k: 'cage' | 'pool' | 'post') { if (!b.use(k, 0, spot[k][0], spot[k][1])) return false; if (k === 'cage') for (let i = 0; i < 60 * 16 && !b.g.end && b.g.caught <= 0; i++) { b.g.holdAct(1 / 60); b.tick() } return !!b.g.end }
