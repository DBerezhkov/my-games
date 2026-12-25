/** Клавиатура, мышь и отдельный слой касаний. Наружу выходит одно и то же состояние. */
import { S, type KeyName } from './settings'
export type Tap = Exclude<KeyName, 'up' | 'down' | 'left' | 'right' | 'run' | 'sneak' | 'act'> | 'actDown' | 'actUp' | 'fire' | 'fireUp' | 'alt' | 'altUp' | 'next' | 'prev' | 'esc'
export class Input {
  down = new Set<string>(); mouse = { x: innerWidth / 2, y: innerHeight / 2 }; stick = { x: 0, z: 0 }; aim: number | null = null; touch = false; active = false; runT = false
  private lift: (() => void)[] = []
  constructor(private el: HTMLElement, private tap: (k: Tap) => void, private halt: () => void) {
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => { addEventListener(k, f, o); this.lift.push(() => removeEventListener(k, f, o)) }
    on('keydown', e => { if (e.code === 'Escape') { this.tap('esc'); return } if ((e.target as HTMLElement).closest?.('input:not([type=range],[type=checkbox])')) return; if (!this.active) return; const k = this.name(e.code); if (k || e.code === 'Tab') e.preventDefault(); if (e.repeat || !k) return; this.down.add(k); if (k === 'act') this.tap('actDown'); else if (!['up', 'down', 'left', 'right', 'run', 'sneak'].includes(k)) this.tap(k as Tap) })
    on('keyup', e => { const k = this.name(e.code); if (!k) return; this.down.delete(k); if (k === 'act') this.tap('actUp'); if (k === 'wheel') this.tap('wheel') }); on('mousemove', e => { this.mouse = { x: e.clientX, y: e.clientY }; this.aim = null })
    on('blur', () => this.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear() }); on('contextmenu', e => { if (this.active) e.preventDefault() })
    el.addEventListener('mousedown', e => { if (!this.active || this.touch) return; e.preventDefault(); this.tap(e.button === 2 ? 'alt' : 'fire') }); on('mouseup', e => { if (this.active && !this.touch) this.tap(e.button === 2 ? 'altUp' : 'fireUp') }); on('wheel', e => { if (this.active) this.tap(e.deltaY > 0 ? 'next' : 'prev') }, { passive: true }); on('touchstart', () => { if (!this.touch) { this.touch = true; document.documentElement.classList.add('touch') } }, { passive: true })
  }
  private name(c: string): KeyName | null { for (const k in S.keys) if (S.keys[k as KeyName] === c) return k as KeyName; return c === 'ControlLeft' ? 'sneak' : c === 'ShiftRight' ? 'run' : null }
  clear() { this.down.clear(); this.stick = { x: 0, z: 0 }; this.halt() // автобег остаётся: его видно на кнопке
  }
  get move() { const d = this.down, x = (d.has('right') ? 1 : 0) - (d.has('left') ? 1 : 0) + this.stick.x, z = (d.has('down') ? 1 : 0) - (d.has('up') ? 1 : 0) + this.stick.z, l = Math.hypot(x, z); return l > 1 ? { x: x / l, z: z / l } : { x, z } }
  get run() { return this.down.has('run') || this.runT } get sneak() { return this.down.has('sneak') }
  /** Стики и кнопки. pointercancel и потеря захвата отпускают всё, что держали. */
  layer(root: HTMLElement) {
    this.runT = false
    const stick = (n: HTMLElement, f: (x: number, y: number, on: boolean) => void) => { let id = -1, cx = 0, cy = 0; const knob = n.firstElementChild as HTMLElement, end = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; knob.style.transform = ''; f(0, 0, false) }; n.addEventListener('pointerdown', e => { if (id >= 0) return; id = e.pointerId; n.setPointerCapture(id); const r = n.getBoundingClientRect(); cx = r.x + r.width / 2; cy = r.y + r.height / 2; e.preventDefault() }); n.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = (e.clientX - cx) / 48 * S.sense, y = (e.clientY - cy) / 48 * S.sense; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; f(l < 0.18 ? 0 : x, l < 0.18 ? 0 : y, true) }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) n.addEventListener(k, end) }
    stick(root.querySelector('.st-move')!, (x, y) => { this.stick = { x, z: y } }); stick(root.querySelector('.st-look')!, (x, y, on) => { if (on && (x || y)) this.aim = Math.atan2(x, y) })
    for (const b of root.querySelectorAll<HTMLElement>('[data-tap]')) { const k = b.dataset.tap as string; let held = false; const up = () => { if (!held) return; held = false; if (k === 'act') this.tap('actUp'); else if (k === 'fire') this.tap('fireUp'); else if (k === 'alt') this.tap('altUp') }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); held = true; if (k === 'run') { this.runT = !this.runT; b.classList.toggle('on', this.runT) } else this.tap(k === 'act' ? 'actDown' : k as Tap) }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) b.addEventListener(n, up) }
  }
}
