import { expect, it } from 'vitest'
import { Room } from '../src/rooms/kit'
import { ROOMS } from '../src/rooms'
import { Core } from '../src/core/core'
/** после промаха большая плита торчит из потолка или стены на полметра и уже не убивает */
it('плита после удара остаётся видна на полметра', () => {
  const got: { q: any; sz: number[]; a: number[]; r: any }[] = [], shot = Room.prototype.shot
  Room.prototype.shot = function (this: any, why: string, a: any, b: any, o: any = {}) { const q = shot.call(this, why, a, b, o); if (o.sz && !o.stay && !o.show && !o.again && q.cols.length) got.push({ q, sz: o.sz, a, r: this }); return q } as never
  let top = 0, side = 0; const bad: string[] = []
  try {
    for (let n = 1; n <= 200; n += 3) {
      got.length = 0; const c = new Core(ROOMS); c.god = true; c.load(n); const inp = { mx: 0, mf: 0, run: false, crouch: false, jump: false, use: false, yaw: 0, pitch: 0 }, L = c.level
      for (let f = 0.5; f < got[0]?.r.L; f += 0.8) { c.player.pos.set(0, 0, -f); for (let i = 0; i < 90; i++) { c.tick(inp); if (c.level !== L) break } if (c.level !== L) break }
      if (c.level !== L) continue; c.player.pos.set(0, 0, -0.3); for (let i = 0; i < 360; i++) c.tick(inp)
      for (const { q, sz, a, r } of got) { if (!q.visible || Math.max(...sz) < 1) continue; if (q.cols[0].on) { bad.push(`${n}: ещё бьёт`); continue }
        const down = r.h - (q.y - sz[1] / 2), out = Math.min(r.W - (q.x - sz[0] / 2), r.W + (q.x + sz[0] / 2)); if (a[1] - sz[1] / 2 >= r.h - 0.3) { top++; if (Math.abs(down - Math.min(0.5, sz[1] * 0.6)) > 0.01) bad.push(`${n}: из потолка ${down.toFixed(2)}`) } else { side++; if (out > 0.26 || out < 0.02) bad.push(`${n}: из стены ${out.toFixed(2)}`) } }
    }
  } finally { Room.prototype.shot = shot }
  console.log('из потолка', top, 'из стен', side); expect(bad).toEqual([]); expect(top).toBeGreaterThan(20); expect(side).toBeGreaterThan(3)
})
