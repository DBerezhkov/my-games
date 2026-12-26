import { expect, it } from 'vitest'
import { Game, HIS } from '../src/sim/game'
import { Bot } from './bot'
/** все концовки честно, обычными нажатиями: ищем зерно, на котором бот доживает */
const reach = (want: string, play: (b: Bot) => void, seeds = 14) => { const got: string[] = []; for (let s = 1; s <= seeds; s++) { const b = new Bot(new Game(s * 7, 'norm')); play(b); got.push(String(b.g.end)); if (b.g.end === want) return b } throw new Error(`не дошёл до ${want}: ${got}`) }
it('сорок дней: накрыто обоим, балкон на рассвете', () => { const b = reach('both', b => { b.all(true) }); expect(HIS.every(i => b.g.table.has(i))).toBe(true); expect(b.g.clock).toBeGreaterThanOrEqual(1) }, 300000)
it('на его месте: второму не накрыли', () => { const b = reach('place', b => { b.all(false) }); expect(HIS.some(i => b.g.table.has(i))).toBe(false) }, 300000)
it('шесть зеркал: все открыты разом', () => { const b = reach('sheets', b => { b.six() }); expect(b.g.mir.filter(m => m.kind === 'wall').every(m => m.open)).toBe(true) }, 300000)
it('раньше срока: ушли до утра', () => { const b = reach('early', b => { b.evening(); b.use('front') }); expect(b.g.part).toBe(2) }, 120000)
it('седьмая простыня: поймали все разы', () => { const b = new Bot(new Game(7, 'hard'), false); b.all(true); expect(b.g.end).toBe('taken'); expect(b.g.lives).toBe(0) }, 120000)
