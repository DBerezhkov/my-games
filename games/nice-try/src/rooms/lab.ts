import { easeIn, LevelDef, smooth, tween } from '../core/level'
import type { Body } from '../core/world'
import { room, RoomDef, toLevel } from './kit'
import { ROOMS } from './index'
import { costume } from './worlds'
/** Пробные сцены: лежат отдельно от двухсот комнат, в зачёт не идут, открываются из настроек в режиме разработчика */
const box = room('Коробка', { L: 12, W: 3 }, r => {
  // стены складываются внутрь по нижнему сгибу; в левом клапане окошко, оно накроет ровно след на полу
  const why = 'Коробка закрылась. Вместе с содержимым.', H = 3.6, X = [0.9, 3.1], Z = [5, 6.5]; r.whys.push(why)
  const flap = (side: -1 | 1) => {
    const b = r.s.body(side * 3, 0, 0); b.crusher = false; const t0 = side < 0 ? -0.12 : 0, t1 = t0 + 0.12, cols = side < 0 ? [b.box(t0, t1, 0, X[0], 0.1, 11.9, 'crate', { kill: why }), b.box(t0, t1, X[1], H, 0.1, 11.9, 'crate', { kill: why }), b.box(t0, t1, X[0], X[1], 0.1, Z[0], 'crate', { kill: why }), b.box(t0, t1, X[0], X[1], Z[1], 11.9, 'crate', { kill: why })] : [b.box(t0, t1, 0, 6 - H, 0.1, 11.9, 'crate', { kill: why })]
    b.solid = b.visible = false; return { b, cols, side }
  }
  const flaps = [flap(-1), flap(1)]
  for (const [x, h] of [[-2.99, H], [2.97, 6 - H]]) { r.s.box(x, x + 0.02, h, h + 0.05, 0.1, 11.9, 'black', { ghost: true }); for (const f of [0.1, 11.85]) r.s.box(x, x + 0.02, 0, h, f, f + 0.05, 'black', { ghost: true }) }
  for (const [y0, y1, f0, f1] of [[X[0], X[0] + 0.04, ...Z], [X[1] - 0.04, X[1], ...Z], [X[0], X[1], Z[0], Z[0] + 0.04], [X[0], X[1], Z[1] - 0.04, Z[1]]]) r.s.box(-2.99, -2.97, y0, y1, f0, f1, 'yellow', { ghost: true })
  const x0 = -1.65, x1 = -0.95; // стоя в полный рост проходишь в окошко только отсюда
  for (const q of [[x0, x1, Z[0], Z[0] + 0.05], [x0, x1, Z[1] - 0.05, Z[1]], [x0, x0 + 0.03, ...Z], [x1 - 0.03, x1, ...Z]]) r.paint(q as [number, number, number, number], 'yellow')
  steps(r.s.body(), (x0 + x1) / 2, 5.45, 1, 1); r.sign('НЕ КАНТОВАТЬ', 0, 2.2, 11.9, 2, 0.45)
  const back = r.s.body(0, -7, 0); back.box(-0.9, 0.9, 0, 3, -0.15, 0, 'crate'); back.crusher = false; let open = false
  r.s.run(function* () {
    yield () => r.f > 3.2; back.y = 0; r.sfx('squeal', 0, 6, 3); yield 0.5; r.sfx('relay', 0, 6, 3); for (const { b } of flaps) b.visible = true
    yield* tween(1.3, k => { for (const { b, side } of flaps) b.roll = side * 0.06 * Math.abs(Math.sin(k * 14)) * k }); for (const { b } of flaps) b.solid = true
    yield* tween(0.8, k => { for (const { b, side } of flaps) b.roll = side * Math.PI / 2 * k }, easeIn); r.sfx('boom', 0, 6, 0); yield 0.05; for (const { cols } of flaps) for (const c of cols) c.o.kill = undefined; yield 0.6; open = true; r.sfx('clack', 0, 12, 1)
  })
  r.gate([-0.7, 0.7, 11.9, 12], () => open)
}, [['', 'g -1.3 5.75;w 3.2']])

/** следы обуви вдоль коридора на теле: dir 1 - к выходу */
function steps(b: Body, x: number, f: number, n: number, dir: number, y = 0, m = 'black') { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const g = f + dir * (i * 0.9 + (s > 0 ? 0.45 : 0)), h = y ? -0.01 : 0.01; b.box(x + s * 0.13 - 0.04, x + s * 0.13 + 0.04, y, y + h, g, g + 0.2, m, { ghost: true }); b.box(x + s * 0.13 - 0.035, x + s * 0.13 + 0.035, y, y + h, g - 0.1, g - 0.03, m, { ghost: true }) } }

const flip = (): LevelDef => {
  const H = 4.2, L = 12, D = 20, cp = { x: 0, y: 0, f: -1.1 }, theme = ROOMS[185].theme
  return { n: 2, title: 'Потолок следующей комнаты', theme, wide: 2, start: cp, end: [D - 0.7, D + 0.7, L + 0.45, L + 1.3, 0], scenes: [{ id: '2', title: 'Переворот', at: [0, 0, 0], cp, route: [], build(s) {
    const W = 3, a = { h: H, floor: 'carpet', ceil: 'wood', wall: 'plaster' }, b = { h: H, floor: 'wood', ceil: 'carpet', wall: 'plaster' }
    s.room(-0.9, 0.9, -2, 0, { h: 2.7, wall: 'brass', floor: 'rubber' }); s.room(-W, W, 0, L, a); s.room(D - W, D + W, 0, L, b); s.room(D - 0.7, D + 0.7, L, L + 1.3, { h: 2.6 })
    // вторая комната - это первая вверх ногами: x зеркально, потолок стал полом
    const both = (x0: number, x1: number, y0: number, y1: number, f0: number, f1: number, m: string, ghost = false) => { s.box(x0, x1, y0, y1, f0, f1, m, { ghost }); s.box(D - x1, D - x0, H - y1, H - y0, f0, f1, m, { ghost }) }
    both(-2.6, -1.8, 0, 0.8, 2, 3, 'crate'); both(1.7, 2.6, 0, 0.75, 4.5, 6, 'wood'); both(1.9, 2.2, 0.75, 1, 5, 5.2, 'yellow'); for (const x of [-0.78, 0.7]) both(x, x + 0.08, H - 2.6, H, L - 0.05, L, 'doorwhite', true); s.box(-0.7, 0.7, H - 2.6, H, L - 0.02, L, 'yellow', { ghost: true }); both(-0.7, 0.7, H - 2.68, H - 2.6, L - 0.05, L, 'doorwhite', true)
    steps(s.body(), 0, 8.2, 4, 1, H); steps(s.body(), D, 8.2, 4, 1); const up = s.exitSign(0, H - 3, L - 0.06, true); up.rotation.z = Math.PI; s.exitSign(D, 3, L - 0.06, true)
    for (const x of [0, D]) for (const f of [3, 9]) s.lamp(x + 2.4, H / 2, f, 0xffe8c8, 11, 11); s.box(-0.6, 0.6, 0, 0.012, 7.1, 8.1, 'yellow', { ghost: true }); s.sign('ВЫХОД ВЫШЕ', 0, 1.6, L - 0.04, 1.8, 0.45)
    s.run(function* () {
      yield () => s.inside(-0.6, 0.6, 7.1, 8.1, -0.1, 0.2); const c = s.L.core, v = c.view; c.frozen = true; s.sfx('whoosh', 0, 2, 8); const calm = c.calm, eye = 1.63
      if (calm) yield* tween(0.3, k => { v.dark = k }); else yield* tween(1.2, k => { v.roll = Math.PI * k; v.lift = (H - 2 * eye) * k }, smooth)
      const p = s.P, x = s.x, f = s.f, yaw = -p.yaw, pitch = -p.pitch; p.place(s.ox + D - x, s.oy + 0.001, -(s.of + f), yaw); v.roll = v.lift = 0; c.onTurn(yaw, pitch); s.sfx('thud', D - x, 0, f)
      if (calm) yield* tween(0.3, k => { v.dark = 1 - k }); v.dark = 0; c.frozen = false
    })
  } }] }
}

const mama = room('Мама босса', { L: 14, W: 4.5, h: 9 }, r => {
  // то же лицо, что у боссов: жёлтая плита, красные глаза, чёрный рот
  const face = (x: number, f: number, k: number) => { const b = r.s.body(x, 0, f); b.crusher = false; b.box(-1.3 * k, 1.3 * k, 0, 3 * k, 0, k, 'hazard', { ghost: true }); for (const e of [-0.8, 0.3]) b.box(e * k, (e + 0.5) * k, 2 * k, 2.4 * k, -0.05 * k, 0, 'redlamp', { ghost: true }); b.box(-0.9 * k, 0.9 * k, 1.2 * k, 1.4 * k, -0.05 * k, 0, 'black', { ghost: true }); return b }
  const kid = face(0, 9.4, 0.55), mom = face(0, 10.6, 1.75), c = r.s.L.core; kid.roll = 0.12; mom.y = 9.2; for (const x of [-0.42, 0.2]) mom.box(x * 1.75, (x + 0.24) * 1.75, 3 * 1.75, 3.35 * 1.75, 0.2, 0.9, 'red', { ghost: true }) // бигуди
  let over = false; const skip = () => c.input.use && r.t > 0.4, end = () => { over = true; kid.visible = mom.visible = false; c.hint('') }
  r.s.tick(() => { if (!over && skip()) end() }); r.sign('СЛУЖЕБНЫЙ ВЫХОД', 0, 2.6, 13.9, 2.4, 0.45)
  const go = function* (t: number, fn: (k: number) => void) { let u = 0; while (u < 1 && !over) { u = Math.min(1, u + 1 / 120 / t); fn(smooth(u)); yield 0 } }
  r.s.run(function* () {
    yield () => r.f > 0.6; if (over) return; c.hint('E: пропустить'); r.sfx('rumble', 0, 10, 6); yield* go(1.6, k => { mom.y = 9.2 * (1 - k) }); if (over) return; r.sfx('boom', 0, 10, 0); yield* go(0.5, () => {}); if (over) return
    c.onLine('mama'); yield* go(3, k => { kid.f = 9.4 + 0.5 * k; kid.roll = 0.12 * Math.cos(k * 20); mom.pitch = 0.08 * k }); if (over) return; r.sfx('squeal', 0, 10, 6); yield* go(1.6, k => { mom.y = kid.y = 9.6 * k }); if (!over) end()
  })
  r.gate([-0.7, 0.7, 13.9, 14], () => over)
}, [['', 'g 0 2;w 9.5']])

const again = room('Продолжить', { L: 12 }, r => {
  // пол притворяется меню: крупная кнопка ненастоящая
  const why = 'Кнопка была нарисована.', a: [number, number, number, number] = [-2.5, 0.5, 4, 6.2]; r.drop(why, a, { m: 'yellow' }); r.scar(why, a); r.pad([0.5, 2.5, 4, 6.2], 'steel')
  r.sign('ПРОДОЛЖИТЬ', -1, 0.02, 3.4, 2, 0.5, 'up'); r.sign('НАСТРОЙКИ', 1.5, 0.02, 3.4, 1.5, 0.4, 'up'); r.sign('ГЛАВНОЕ МЕНЮ', 0, 2.6, 11.9, 2.4, 0.5)
}, [['g -1 3;g -1 8', 'g 1.5 3;g 1.5 7']])
const show = room('Витрина', { L: 14, W: 4 }, r => {
  // облик ловушек по мирам вблизи, стоят неподвижно и не бьют
  ([['ward', 'side', [1.2, 1.9, 1.7], -2.4, 5, 0], ['toy', 'top', [2.4, 2, 1.8], 0.9, 6.4, 0], ['temple', 'long', [1.5, 2.96, 1.5], -2, 10, 0]] as const).forEach(([id, kind, sz, x, f]) => { const b = r.s.body(x, sz[1] / 2, f); b.yaw = 0; costume(id, kind, (m, g) => b.geo(m, g), [...sz], r.s.L.st.k) })
}, [['', 'g 3 4;g 3 12;g 0 13']])
const make = (d: RoomDef, n: number, like: number) => toLevel(d, n, ROOMS[like].theme)
export const LAB: LevelDef[] = [make(box, 1, 45), flip(), make(mama, 3, 19), make(again, 4, 0), make(show, 5, 0)]
export const LAB_DEFS = [box, null, mama, again, show]
