/** Пальцы: слева стик, справа взгляд и кнопки. Свои кнопки игры встают по местам s2, s3... */
export interface Key { id: string; /** код клавиши */ code: string; /** как подписать в помощи */ cap: string; /** подпись на кнопке телефона */ touch: string; /** зачем */ help: string; /** её держат, а не нажимают */ hold?: boolean }
export interface Hooks { look(dx: number, dy: number): void; down(id: string): void; up(id: string): void }
const MAX = 60
export class Touch {
  on = matchMedia?.('(pointer: coarse)').matches ?? false; mx = 0; mf = 0; run = false; root = document.createElement('div'); private f = new Map<number, { k: string; x: number; y: number }>(); private ring = document.createElement('div'); private knob = document.createElement('i')
  constructor(private h: Hooks, keys: Key[], crouch: boolean) {
    const r = this.root; r.id = 'pad'; this.ring.className = 'ring'; this.ring.append(this.knob); r.append(this.ring)
    const l: [string, string, string, string][] = [['use', 'Взять', 'Взять, открыть, прочитать', 's0']]; if (crouch) l.push(['duck', 'Красться', 'Красться', 's1']); keys.forEach((k, i) => l.push([k.id, k.touch, k.help, 's' + (i + 2)])); l.push(['stop', 'II', 'Пауза', 'stop'])
    for (const [id, t, a, c] of l) { const b = document.createElement('button'); b.className = c + ' b-' + id; b.dataset.id = id; b.tabIndex = -1; b.textContent = t; b.setAttribute('aria-label', a); r.append(b) }
    r.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); r.addEventListener('contextmenu', e => e.preventDefault())
    r.addEventListener('pointerdown', e => { const id = (e.target as HTMLElement).dataset?.id; if (id) { this.f.set(e.pointerId, { k: id, x: 0, y: 0 }); h.down(id); return } const left = e.clientX < innerWidth * 0.42 && ![...this.f.values()].some(q => q.k === '*stick'); this.f.set(e.pointerId, { k: left ? '*stick' : '*look', x: e.clientX, y: e.clientY }); if (left) this.ring.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto` })
    r.addEventListener('pointermove', e => { const q = this.f.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; if (q.k === '*look') { h.look(dx, dy); q.x = e.clientX; q.y = e.clientY } else if (q.k === '*stick') { const d = Math.hypot(dx, dy), k = Math.min(1, MAX / Math.max(d, 1)); this.set(dx * k, dy * k, d) } })
    for (const t of ['pointerup', 'pointercancel'] as const) r.addEventListener(t, e => { const q = this.f.get(e.pointerId); if (!q) return; this.f.delete(e.pointerId); if (q.k === '*stick') { this.set(0, 0, 0); this.ring.removeAttribute('style') } else if (q.k !== '*look') h.up(q.k) })
    addEventListener('pointerdown', e => { if (e.pointerType) this.on = e.pointerType !== 'mouse' }, true)
  }
  private set(dx: number, dy: number, d: number) { const go = d > 10; this.mx = go ? dx / MAX : 0; this.mf = go ? -dy / MAX : 0; this.run = d > MAX * 1.25; this.knob.style.transform = `translate(${dx}px,${dy}px)`; this.ring.classList.toggle('run', this.run) }
  clear() { this.f.clear(); this.set(0, 0, 0); this.ring.removeAttribute('style') }
  /** lit - какие кнопки подсветить, hide - какие спрятать */
  draw(show: boolean, lit: string[] = [], hide: string[] = []) { this.root.style.display = show && this.on ? 'block' : 'none'; if (show && this.on) for (const b of this.root.querySelectorAll('button')) { b.classList.toggle('lit', lit.includes(b.dataset.id!)); b.style.display = hide.includes(b.dataset.id!) ? 'none' : '' } }
}
