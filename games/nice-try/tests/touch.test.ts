// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest'
vi.mock('three', async load => { const T = await load<typeof import('three')>(); return { ...T, PMREMGenerator: class { fromScene() { return { texture: new T.Texture() } } dispose() {} }, WebGLRenderer: class { domElement: HTMLCanvasElement; shadowMap = {}; info = { render: {}, memory: {} }; constructor(o: { canvas: HTMLCanvasElement }) { this.domElement = o.canvas } setPixelRatio() {} setSize() {} render() {} } } })
import { Core } from '../src/core/core'
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
it('телефон без захвата мыши: стик, бег, взгляд, прыжок, присед, рестарт, пауза', async () => {
  const px = new Uint8ClampedArray(4 * 1024 * 1024), pen: unknown = new Proxy(function () {}, { get: (_, k) => k === 'data' ? px : k === Symbol.toPrimitive ? () => 0 : pen, apply: () => pen, set: () => true })
  HTMLCanvasElement.prototype.getContext = (() => pen) as never; HTMLCanvasElement.prototype.requestPointerLock = undefined as never // как в Safari на iPhone
  document.body.innerHTML = '<canvas id="c"></canvas>' + ['dot', 'use', 'blood', 'why', 'num', 'say', 'count', 'tip', 'tiptext', 'tippos', 'ui', 'dev'].map(i => `<div id="${i}"></div>`).join('')
  localStorage.setItem('minuta-do-vyhoda-nick', 'гость'); vi.stubGlobal('fetch', async (u: string) => ({ ok: true, json: async () => u === 'api/config' ? { dev: false } : [] })); vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => setTimeout(() => f(performance.now()), 16))
  const load = vi.spyOn(Core.prototype, 'load'); await import('../src/main'); await wait(50); const core = load.mock.contexts[0] as Core, ui = document.getElementById('ui')!, pad = document.getElementById('pad')!
  const at = (t: string, el: Element, id: number, x: number, y: number) => el.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true })), b = (c: string) => pad.querySelector('.' + c)!, R = innerWidth - 200
  const go = ui.querySelector<HTMLElement>('.play')!; at('pointerdown', go, 1, 5, 5); go.click(); await wait(100); expect(pad.style.display).toBe('block'); expect(ui.classList.contains('on')).toBe(false)
  const i = () => core.input, z = core.player.pos.z
  at('pointerdown', pad, 2, 100, 300); at('pointermove', pad, 2, 100, 265); await wait(150); expect([i().mf, i().mx, i().run]).toEqual([1, 0, false]); expect(core.player.pos.z).toBeLessThan(z - 0.05)
  at('pointermove', pad, 2, 150, 250); await wait(60); expect([i().mf, i().mx, i().run]).toEqual([1, 1, true])
  const yaw = i().yaw; at('pointerdown', pad, 3, R, 200); at('pointermove', pad, 3, R + 50, 200); await wait(60); expect(i().yaw).toBeCloseTo(yaw - 0.25); expect(i().mf).toBe(1) // два пальца сразу
  at('pointerdown', b('jump'), 4, R, 300); await wait(60); expect(i().jump).toBe(true); at('pointerup', b('jump'), 4, R, 300); await wait(60); expect(i().jump).toBe(false)
  at('pointerdown', b('duck'), 5, R, 300); at('pointerup', b('duck'), 5, R, 300); await wait(60); expect(i().crouch).toBe(true)
  core.respawn(); await wait(80); expect([i().mf, i().mx, i().run, i().crouch]).toEqual([0, 0, false, false]) // палец не отпускали, но сам не бежит
  at('pointermove', pad, 2, 150, 250); at('pointermove', pad, 2, 150, 220); await wait(60); expect(i().mf).toBe(1); at('pointerup', pad, 2, 150, 220); await wait(60); expect(i().mf).toBe(0)
  at('pointerdown', b('stop'), 6, R, 10); expect(ui.textContent).toContain('Пауза'); await wait(300); expect(pad.style.display).toBe('none')
}, 60000)
