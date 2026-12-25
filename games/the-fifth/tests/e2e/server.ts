/** Отдельный процесс для проверок: штатная комната, но seed известен, а реванши можно укоротить. В игру не попадает. */
import { start } from '../../apps/server/src/serve'
import { CampRoom } from '../../apps/server/src/room'
import { Match, type Player } from '../../apps/server/src/match'
const seed = Number(process.env.E2E_SEED ?? 11), short = Number(process.env.E2E_REMATCH ?? 0)
class Fixture extends CampRoom { private n = 0; protected seed() { return seed } protected make(s: number, p: Player[]) { const m = new Match(s, p, this.training); if (short && !this.training && this.n++) m.left = short; return m } }
await start(Fixture as typeof CampRoom)
