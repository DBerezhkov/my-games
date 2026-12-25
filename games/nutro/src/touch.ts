/** Пальцы: слева стик, справа взгляд и кнопки */
export interface Hooks { look(dx: number, dy: number): void; down(id: string): void; up(id: string): void }
const MAX = 60
export class Touch {
  on = matchMedia?.('(pointer: coarse)').matches ?? false; mx = 0; mf = 0; run = false; root = document.createElement('div'); private f = new Map<number, { k: string; x: number; y: number }>(); private ring = document.createElement('div'); private knob = document.createElement('i')
  constructor(private h: Hooks) {
    const r = this.root; r.id = 'pad'; this.ring.className = 'ring'; this.ring.append(this.knob); r.append(this.ring)
    for (const [id, t, a] of [['use', 'Взять', 'Взять, поставить, крутить лебёдку'], ['hold', 'Не дышать', 'Держать: замереть и не дышать'], ['pump', 'Качать', 'Держать: качать фонарь'], ['lamp', 'Фонарь', 'Выключить или включить фонарь'], ['duck', 'Красться', 'Красться'], ['stone', 'Камень', 'Бросить камень'], ['drop', 'Положить', 'Положить вещь'], ['stop', 'II', 'Пауза']]) { const b = document.createElement('button'); b.className = 'b-' + id; b.dataset.id = id; b.tabIndex = -1; b.textContent = t; b.setAttribute('aria-label', a); r.append(b) }
    r.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); r.addEventListener('contextmenu', e => e.preventDefault())
    r.addEventListener('pointerdown', e => { const id = (e.target as HTMLElement).dataset?.id; if (id) { this.f.set(e.pointerId, { k: id, x: 0, y: 0 }); h.down(id); return } const left = e.clientX < innerWidth * 0.42 && ![...this.f.values()].some(q => q.k === 'stick'); this.f.set(e.pointerId, { k: left ? 'stick' : 'look', x: e.clientX, y: e.clientY }); if (left) this.ring.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto` })
    r.addEventListener('pointermove', e => { const q = this.f.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; if (q.k === 'look') { h.look(dx, dy); q.x = e.clientX; q.y = e.clientY } else if (q.k === 'stick') { const d = Math.hypot(dx, dy), k = Math.min(1, MAX / Math.max(d, 1)); this.set(dx * k, dy * k, d) } })
    for (const t of ['pointerup', 'pointercancel'] as const) r.addEventListener(t, e => { const q = this.f.get(e.pointerId); if (!q) return; this.f.delete(e.pointerId); if (q.k === 'stick') { this.set(0, 0, 0); this.ring.removeAttribute('style') } else if (q.k !== 'look') h.up(q.k) })
    addEventListener('pointerdown', e => { if (e.pointerType) this.on = e.pointerType !== 'mouse' }, true)
  }
  private set(dx: number, dy: number, d: number) { const go = d > 10; this.mx = go ? dx / MAX : 0; this.mf = go ? -dy / MAX : 0; this.run = d > MAX * 1.25; this.knob.style.transform = `translate(${dx}px,${dy}px)`; this.ring.classList.toggle('run', this.run) }
  clear() { this.f.clear(); this.set(0, 0, 0); this.ring.removeAttribute('style') }
  draw(show: boolean, s: { act: boolean; duck: boolean; hand: boolean; dim: boolean; hold: boolean }) { this.root.style.display = show && this.on ? 'block' : 'none'; const b = (i: string) => this.root.querySelector<HTMLElement>('.b-' + i)!; b('use').classList.toggle('lit', s.act); b('duck').classList.toggle('lit', s.duck); b('drop').style.display = s.hand ? '' : 'none'; b('pump').classList.toggle('lit', s.dim); b('hold').classList.toggle('lit', s.hold) }
}
