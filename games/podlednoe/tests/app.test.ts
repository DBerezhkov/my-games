// @vitest-environment happy-dom
import { existsSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { seen, shell, wait } from '../../../shared/horror/testkit'
import { local } from '../src/sim/map'
import { LINES } from '../src/sim/text'
vi.mock('three', async l => (await import('../../../shared/horror/testkit')).mockThree(l as never))
import { Game } from '../src/sim/game'
import { View } from '../src/view/scene'
it('у каждой реплики есть голос в двух видах', () => { for (const k of Object.keys(LINES)) for (const e of ['ogg', 'm4a']) expect(existsSync(`public/snd/v_${k}.${e}`), k).toBe(true) })
it('вся оболочка: загрузка, меню, игра, записка, снег, пауза, поимка, продолжение, концовка', async () => {
  const s = shell(), start = vi.spyOn(View.prototype, 'start'); await import('../src/main'); await s.ready(); expect(s.errs).toEqual([]); expect(s.miss).toEqual([]); expect(document.querySelector('a.all')!.getAttribute('href')).toBe('/')
  s.press('Как играть'); expect(s.text()).toContain('силуэт'); s.press('Назад'); s.press('Новая игра'); expect(s.text()).toContain('Прям пиздец'); s.press('Сложно'); await s.go(); const g = start.mock.calls.at(-1)![0] as Game; expect(g.diff).toBe('norm'); expect(s.$('state').textContent).toContain('Выйдите'); expect(s.$('hud').classList.contains('on')).toBe(true)
  const on = g.lamp; s.key('KeyF'); expect(g.lamp).toBe(!on); const z = g.p.z, x = g.p.x; s.down('KeyW'); await wait(500); s.up('KeyW'); expect(Math.hypot(g.p.x - x, g.p.z - z)).toBeGreaterThan(0.2)
  const look = (x: number, y: number, z: number) => { const dx = x - g.p.x, dz = z - g.p.z; window.document.dispatchEvent(new MouseEvent('mousemove')); g.p.yaw = Math.atan2(-dx, -dz); g.p.pitch = Math.atan2(y - g.p.eye, Math.hypot(dx, dz)) }, q = g.papers[0], at = local(g.m.tents[0], -0.65, 0.1); g.p.x = at.x; g.p.z = at.z; look(q.x, q.y, q.z); const r = g.act(); expect(r && r.title).toContain('Картонка'); expect(g.seen.has('n0')).toBe(true)
  g.have.add('bucket'); await wait(80); expect(s.$('state').textContent).toContain('Снега: 0 из 5'); s.key('KeyP'); expect(s.text()).toContain('Пауза'); s.press('Записи'); s.press('Картонка'); s.press('Закрыть'); s.press('Назад'); s.press('Вернуться'); await wait(80)
  g.met = true; g.flares = 1; s.key('KeyG'); expect(g.fires.length).toBe(1); await wait(200); const n = seen.frames; g.take(); await wait(3200); expect(seen.frames).toBeGreaterThan(n); expect(g.lives).toBe(1); expect(g.tent?.i).toBe(0)
  s.key('KeyP'); s.press('Выйти'); expect(s.text()).toContain('Продолжить'); s.press('Продолжить'); await s.go(); const h = start.mock.calls.at(-1)![0] as Game; expect(h).not.toBe(g); expect(h.lives).toBe(1); expect(h.have.has('bucket')).toBe(true); h.take(); await wait(8200); expect(s.text()).toContain('Подо льдом'); s.press('В меню'); expect(s.text()).toContain('Открыто 1 из 5'); expect(s.text()).not.toContain('Продолжить'); expect(s.errs).toEqual([])
}, 120000)
