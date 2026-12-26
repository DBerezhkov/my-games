// @vitest-environment happy-dom
import { existsSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { seen, shell, wait } from '../../../shared/horror/testkit'
import { LINES } from '../src/sim/text'
vi.mock('three', async l => (await import('../../../shared/horror/testkit')).mockThree(l as never))
import { Game } from '../src/sim/game'
import { NOTES_AT, SLOTS } from '../src/sim/map'
import { View } from '../src/view/scene'
it('у каждой реплики есть голос в двух видах', () => { for (const k of Object.keys(LINES)) for (const e of ['ogg', 'm4a']) expect(existsSync(`public/snd/v_${k}.${e}`), k).toBe(true) })
it('вся оболочка: загрузка, меню, игра, журнал, канистра, пауза, поимка, продолжение, концовка', async () => {
  const s = shell(), start = vi.spyOn(View.prototype, 'start'), { SOUNDS } = await import('../src/main'); await s.ready(); expect(s.errs).toEqual([]); expect(s.miss).toEqual([]); expect(document.querySelector('a.all')!.getAttribute('href')).toBe('/')
  const many: Record<string, number> = { step: 4, crust: 4, wood: 3, hwood: 3, ice: 3 }; for (const n of SOUNDS) for (const e of ['ogg', 'm4a']) for (let i = 0; i < (many[n] ?? 1); i++) expect(existsSync(`public/snd/${n}${many[n] ? i : ''}.${e}`), n).toBe(true)
  s.press('Как играть'); expect(s.text()).toContain('с опозданием'); s.press('Назад'); s.press('Новая игра'); expect(s.text()).toContain('Прям пиздец'); s.press('Сложно'); await s.go(); const g = start.mock.calls.at(-1)![0] as Game; expect(g.diff).toBe('norm'); expect(s.$('state').textContent).toContain('дизель'); expect(s.$('hud').classList.contains('on')).toBe(true)
  const z = g.p.z, x = g.p.x; s.down('KeyW'); await wait(400); s.up('KeyW'); expect(Math.hypot(g.p.x - x, g.p.z - z)).toBeGreaterThan(0.2)
  const stand = (q: { x: number; y: number; z: number }, dx: number, dz: number) => { g.p.x = q.x + dx; g.p.z = q.z + dz; g.p.yaw = Math.atan2(dx, dz); g.p.pitch = Math.atan2(q.y - 0.35 - g.p.eye, Math.hypot(dx, dz)) }
  let r = undefined as ReturnType<Game['act']>; for (let a = 0; a < 16 && !r; a++) { const q = NOTES_AT[0], dx = Math.cos(a / 16 * 6.283), dz = Math.sin(a / 16 * 6.283); if (g.w.fits(q.x + dx, q.z + dz, 0.26)) { stand(q, dx, dz); r = g.act() } } expect(r && r.title).toBe('Журнал дежурств')
  g.have.add('can'); await wait(80); expect(s.$('hud').textContent).toContain('Канистра'); s.key('KeyQ'); expect(g.have.has('can')).toBe(false); expect(g.drop).not.toBeNull(); s.key('KeyP'); expect(s.text()).toContain('Пауза'); s.press('Записи'); s.press('Журнал'); s.press('Закрыть'); s.press('Назад'); s.press('Вернуться'); await wait(80)
  for (const e of [{ t: 'cross', n: 9 }, { t: 'done', s: 'diesel', x: 60, y: 1, z: 56 }, { t: 'done', s: 'fire0', x: 60, y: 1, z: 56 }, { t: 'done', s: 'booth' }, { t: 'radio', n: 1, x: 50, y: 1, z: 47 }, { t: 'closed' }, { t: 'rise' }, { t: 'land', x: 60, y: 1, z: 80 }]) g.ev.push(e); await wait(200)
  const end = async () => { g.p.x = 44.25; g.p.z = 58; g.p.yaw = 0; for (let i = 0; i < 400 && !g.caught; i++) { g.h += 0.5; await wait(15) } expect(g.caught).toBeGreaterThan(0) }; await wait(100); await end(); const n = seen.frames; await wait(3300); expect(seen.frames).toBeGreaterThan(n); expect(g.lives).toBe(2)
  s.key('KeyP'); s.press('Выйти'); expect(s.text()).toContain('Продолжить'); s.press('Продолжить'); await s.go(); const h = start.mock.calls.at(-1)![0] as Game; expect(h).not.toBe(g); expect(h.lives).toBe(2)
  h.night = 3; h.have.add('ins'); await wait(80); h.night = 4; h.heli = 0; await wait(80); h.finish('zveno'); await wait(6600); expect(s.text()).toContain('Звено'); s.press('В меню'); expect(s.text()).toContain('Открыто 1 из 5'); expect(s.errs).toEqual([]); void SLOTS
}, 120000)
