import * as THREE from 'three'
import { expect, test } from 'vitest'
import { Core } from '../src/core/core'
import { mat } from '../src/core/mats'
import { ROOMS } from '../src/rooms'
import { Skin, styleOf } from '../src/rooms/skins'
test('двести комнат в своих стилях: материалы на месте, отделка не выдаёт ловушки, сборка быстрая', () => {
  const c = new Core(ROOMS), cnt: Record<string, number> = {}, ms: number[] = [], trim = new Set(['comic:ink', 'neon:trim'].map(mat)); let same = 0
  for (let n = 1; n <= 200; n++) {
    const st = styleOf(n); expect(st).not.toBeUndefined(); cnt[st ?? 'std'] = (cnt[st ?? 'std'] ?? 0) + 1; if (n > 1 && st === styleOf(n - 1)) same++
    c.load(n); const t = performance.now(); c.respawn(); ms.push(performance.now() - t)
    const look = c.level.def.theme.look as Skin | undefined; expect(look?.st ?? null).toBe(st)
    for (const b of c.level.bodies) {
      b.group.traverse(o => { const g = (o as THREE.Mesh).geometry; if (g) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) throw new Error('битая геометрия ' + n) } })
      // плита вровень с полом, которая может исчезнуть, выглядит как соседний пол
      if (b !== c.level.st && b.cols.length && b.cols.every(q => Math.abs(q.c.y + q.h.y) < 0.02 && !q.o.pitch)) expect(b.group.children.some(o => trim.has((o as THREE.Mesh).material as THREE.Material)), 'комната ' + n).toBe(false)
    }
  }
  console.log(cnt, 'соседних одинаковых', same, 'пересборка, мс: средняя', (ms.reduce((a, b) => a + b) / 200).toFixed(1), 'худшая', Math.max(...ms).toFixed(1))
  expect(Object.keys(cnt).length).toBe(5); expect(Math.max(...ms)).toBeLessThan(250)
})
