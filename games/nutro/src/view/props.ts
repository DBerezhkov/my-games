import * as THREE from 'three'
import { CAGE, CLAY, edge, FIRE, floorY, HOLE, noise, POOL, POST, roofY, rooms, room, W, wallAt } from '../sim/map'
import { Geo, geo, lightUV } from './cave'
import { Rng } from '../sim/game'
import type { Things } from '../../../../shared/things'
type V3 = [number, number, number]
/** повторов рисунка на метр у деталей из примитивов */
const DENSE: Record<string, number> = { rope: 6, cloth: 2.2 }
const lim = (v: number) => Math.max(0.1, Math.min(W - 0.1, v))
/** Складывает вещи по материалам и кускам пещеры 16 м: свет с той же карты, что у камня. Вылепленные вещи берутся из things.bin через put */
export class Kit {
  m = new Map<string, Geo>(); private M = new THREE.Matrix4(); private base = new THREE.Matrix4(); private c = new THREE.Color(); private mat = 'flat'; /** цвет детали -> материал, если он не общий */ pal: Record<number, string> = {}
  constructor(private things: Things) {}
  private to(m: string, x: number, z: number) { const k = `${m}|${Math.floor(x / 16)},${Math.floor(z / 16)}`; let g = this.m.get(k); if (!g) this.m.set(k, g = { ...geo(), idx: [] }); return g }
  /** материал для следующих деталей из примитивов */
  of(m: string) { this.mat = m; return this }
  /** вылепленная вещь */
  put(name: string, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 | number = 1, tint = 0xffffff) {
    const t = this.things.get(name); if (!t) throw new Error('нет вещи ' + name); this.M.compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)).premultiply(this.base)
    const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(this.M), e = this.M.elements, c = new THREE.Color(tint), up = floorY(lim(e[12]), lim(e[14])) + 1.7
    for (const q of t) { const o = this.to(q.m, e[12], e[14]), b = o.pos.length / 3; for (let i = 0; i < q.pos.length; i += 3) { v.fromArray(q.pos, i).applyMatrix4(this.M); const { x, y, z } = v; v.fromArray(q.nor, i).applyMatrix3(nm).normalize(); o.pos.push(x, y, z); o.nor.push(v.x, v.y, v.z); o.col.push(q.col[i] * c.r, q.col[i + 1] * c.g, q.col[i + 2] * c.b); o.uv1.push(...lightUV(lim(x), lim(z), y > up)) } for (const u of q.uv) o.uv.push(u); for (const i of q.idx) o.idx!.push(b + i) }
    return this
  }
  /** начало координат для следующих деталей */
  at(x: number, y: number, z: number, yaw = 0, tilt: V3 = [0, 0, 0]) { this.base.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], yaw + tilt[1], tilt[2], 'YXZ')), new THREE.Vector3(1, 1, 1)); return this }
  add(b: THREE.BufferGeometry, col: number, p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1], rough = 0) {
    const q = b.index ? b.toNonIndexed() : b; this.M.compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)).premultiply(this.base)
    const P = q.attributes.position, N = q.attributes.normal, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(this.M), mt = this.pal[col] ?? this.mat, w = DENSE[mt] ?? 0.8, o = this.to(mt, this.M.elements[12], this.M.elements[14]), n0 = o.pos.length / 3; this.c.set(col)
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); if (rough) { const k = 1 + rough * noise(v.x * 9 + v.z * 4 + 3, v.y * 9 - v.z * 5 + 7); v.multiplyScalar(k) } v.applyMatrix4(this.M); const x = v.x, y = v.y, z = v.z; v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); const k = 0.82 + 0.3 * noise(x * 7, z * 7 + y * 5)
      o.idx!.push(n0 + i); o.pos.push(x, y, z); o.nor.push(v.x, v.y, v.z); o.col.push(this.c.r * k, this.c.g * k, this.c.b * k); Math.abs(v.y) > 0.6 ? o.uv.push(x * w, z * w) : o.uv.push((x + z) * w, y * w); o.uv1.push(...lightUV(lim(x), lim(z), y > floorY(x, z) + 1.7))
    } return this
  }
  sheet(m: string, b: THREE.BufferGeometry, uv: number[]) { const P = b.attributes.position, N = b.attributes.normal, o = this.to(m, P.getX(0), P.getZ(0)), n0 = o.pos.length / 3; for (let i = 0; i < P.count; i++) { o.pos.push(P.getX(i), P.getY(i), P.getZ(i)); o.nor.push(N.getX(i), N.getY(i), N.getZ(i)); o.col.push(1, 1, 1); o.uv1.push(...lightUV(lim(P.getX(i)), lim(P.getZ(i)), false)) } o.uv.push(...uv); for (const i of b.index!.array) o.idx!.push(n0 + i) }
  box(w: number, h: number, d: number, col: number, p: V3, r?: V3) { return this.add(new THREE.BoxGeometry(w, h, d), col, p, r) }
  cyl(r: number, r2: number, h: number, col: number, p: V3, q?: V3, n = 9) { return this.add(new THREE.CylinderGeometry(r2, r, h, n), col, p, q) }
  ball(s: V3, col: number, p: V3, r?: V3, rough = 0, n = 10) { return this.add(new THREE.SphereGeometry(1, n, Math.max(5, n - 3)), col, p, r, s, rough) }
}
const skull = (k: Kit, p: V3, yaw: number, tilt = 0) => k.put(yaw * 7 % 1 > 0.5 ? 'skull' : 'skull2', p, [tilt, yaw, 0])
function heap(k: Kit, r: Rng, x: number, z: number, n: number, rad: number, skulls: number) {
  const y = floorY(x, z); k.at(0, 0, 0); for (let i = 0; i < n; i++) { const a = r.next() * 6.28, d = Math.sqrt(r.next()) * rad, h = Math.max(0, 1 - d / rad) * rad * 0.45, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, p: V3 = [X, Math.max(y, floorY(X, Z)) + h * r.next(), Z], yaw = r.next() * 6.28, t = (r.next() - 0.5) * 0.5; i % 18 === 5 ? k.put('ribs', p, [t * 0.6, yaw, t]) : i % 15 === 7 ? k.put('pelvis', p, [t, yaw, 0]) : k.put('bone' + i % 3, p, [0, yaw, t]) }
  for (let i = 0; i < skulls; i++) { const a = r.next() * 6.28, d = r.next() * rad * 0.8, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; skull(k, [X, floorY(X, Z) + Math.max(0, 1 - d / rad) * rad * 0.4, Z], r.next() * 6.28, (r.next() - 0.5) * 0.7) }
}
/** ладонь с растопыренными пальцами, плоская */
function hand(k: Kit, col: number, s: number, lost: number) { const f = (x: number, y: number, a: number, l: number, w: number) => k.add(new THREE.CircleGeometry(1, 9), col, [(x + Math.sin(a) * l) * s, (y + Math.cos(a) * l) * s, 0], [0, 0, -a], [w * s, l * s, 1]); k.add(new THREE.CircleGeometry(1, 11), col, [0, 0, 0], undefined, [0.043 * s, 0.05 * s, 1]); [[-0.032, 0.03, -0.28, 0.038], [-0.012, 0.042, -0.09, 0.045], [0.011, 0.042, 0.08, 0.043], [0.031, 0.03, 0.26, 0.034]].forEach(([x, y, a, l], i) => { if (i !== lost) f(x, y, a, l, 0.0095) }); f(-0.036, -0.015, -1.0, 0.032, 0.011) }

/** ray - луч до камня: точка и куда смотрит стена */
export function props(things: Things, ray: (o: V3, d: V3) => { p: THREE.Vector3; n: THREE.Vector3 } | null): Kit {
  const k = new Kit(things), r = new Rng(19311011), y = (x: number, z: number) => floorY(x, z), on = (x: number, z: number, yaw = 0, tilt?: V3) => k.at(x, y(x, z), z, yaw, tilt)
  // Котёл: очаг, тренога с чаном, кости вокруг
  on(FIRE.x, FIRE.z).put('hearth').put('cauldron'); heap(k, r, 26.1, 29.4, 22, 0.6, 2); heap(k, r, 29.6, 26.2, 14, 0.45, 1); heap(k, r, 21, 30, 40, 0.8, 5)
  // столб: клинья и верёвки
  on(POST.x, POST.z); for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.35; k.put('wedge', [Math.cos(a) * 1.22, 0, Math.sin(a) * 1.22], [Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12], [1, 0.9 + r.next() * 0.26, 1]) } k.of('rope'); for (const h of [0.5, 0.54, 1.3, 1.34]) k.add(new THREE.TorusGeometry(1.26, 0.022, 6, 28), 0xffffff, [0, h, 0], [Math.PI / 2, 0, 0])
  // Кладовая: кости, короб с тряпьём, инструмент тех, кто не вышел
  for (const [a, g] of [[1.2, 0.2], [2.7, 0.2], [5.4, 0.2]]) { const e = edge('pantry', a, g); heap(k, r, e.x, e.z, 12, 0.4, 1) } { const e = edge('pantry', 0.4, 0.25); on(e.x, e.z, 0.5).put('chest') } { const e = edge('pantry', 3.6, 0.3); on(e.x, e.z, 1).put('lantern', [0, 0, 0]).put('helmet', [0.35, 0, 0.1], [0, 2, 0.1]) }
  // Лежбище: тряпьё и шкуры
  for (const [x, z] of [[26, 7.2], [30.4, 8], [28.6, 12.6]]) on(x, z, x).put('bedding'); for (const a of [0.2, 1.9, 3.1, 4.2]) { const e = edge('nest', a, 0.2); heap(k, r, e.x, e.z, 10, 0.4, 1) }
  // Костница
  for (const [a, n, R, s] of [[0.2, 60, 1, 9], [2.1, 45, 0.8, 7], [3.9, 60, 1, 8], [5.9, 30, 0.7, 5]]) { const e = edge('bones', a, 0.3); heap(k, r, e.x, e.z, n, R, s) } { const R = room('bones'), e = edge('bones', 2.9, 0.05), A = Math.atan2(e.x - R.x, e.z - R.z); for (let i = 0; i < 15; i++) { const a = A + (i % 5 - 2) * 0.055, q = ray([R.x, e.y + 0.75 + Math.floor(i / 5) * 0.17, R.z], [Math.sin(a), 0, Math.cos(a)]); if (q) skull(k.at(q.p.x - Math.sin(a) * 0.02, q.p.y, q.p.z - Math.cos(a) * 0.02), [0, 0, 0], a + Math.PI + (r.next() - 0.5) * 0.3) } }
  // Колодец: осыпь, обрывок верёвки на недосягаемой высоте, рюкзаки
  { on(56.6, 12.4); for (let i = 0; i < 26; i++) { const a = r.next() * 6.28, d = Math.sqrt(r.next()) * 0.62, s = 0.24 + r.next() ** 2 * 0.34; k.put('stone' + i % 3, [Math.cos(a) * d, (0.62 - d) * 0.75 - 0.05, Math.sin(a) * d], [a, a * 3, 0], s, 0xa8a098) } k.put('cut_rope', [-0.5, 8.4, 0.5]).put('coil', [-1.3, 0, 1]) }
  for (const [x, z, n] of [[53.6, 14.8, 0], [54.2, 11, 1]]) if (wallAt(x, z) > 0) on(x, z, x).put('pack' + n, [0, 0, 0], [0.12, 0, 0])
  // Ладони: сорок одна белая, остальные красные
  for (let i = 0; i < 110; i++) { const R = room('paint'), a = r.next() * 6.283, h = 0.5 + r.next() * 1.7, q = ray([R.x, R.f + h, R.z], [Math.cos(a), (r.next() - 0.5) * 0.3, Math.sin(a)]); if (!q || Math.abs(q.n.y) > 0.75) continue; const yaw = Math.atan2(q.n.x, q.n.z), s = i < 41 ? 1.5 : 1.1 + r.next() * 0.5; k.at(q.p.x + q.n.x * 0.035, q.p.y + q.n.y * 0.035, q.p.z + q.n.z * 0.035, yaw, [-Math.asin(q.n.y), 0, (r.next() - 0.5) * 0.8]); hand(k, i < 41 ? 0x9a9184 : 0x5c1410, s, i % 3 ? -1 : i % 4) }
  mural(k, ray)
  // Штрек и двор: рельсы и крепь
  const way: V3[] = [[51, 0, 38.5], [51.5, 0, 41], [54.5, 0, 44], [57, 0, 47], [56.4, 0, 51.5]]; for (let s = 0; s < way.length - 1; s++) { const [ax, , az] = way[s], [bx, , bz] = way[s + 1], l = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az), n = Math.ceil(l / 0.62); for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (wallAt(x, z) < 0.5) continue; k.at(x, y(x, z), z, yaw).put('sleeper').put('rail') } }
  for (const [x, z, yaw, w] of [[53.9, 34.8, 0.4, 1.5], [54.6, 44.2, 0.75, 1.75], [57, 48.4, 0, 1.7], [50, 57.8, 1.3, 1.35], [45.3, 47, -0.3, 1]]) { const h = Math.min(2.35, roofY(x, z) - y(x, z) - 0.1); on(x, z, yaw); for (const s of [-1, 1]) k.put('timber', [s * (w + h * 0.03), 0, 0], [0, s * 2, s * 0.06], [1, h, 1]); k.put('beam', [0, h, 0], [x, 0, 0], [w * 2 + 0.4, 1, 1]) }
  // вагонетка вросла в стену, рядом кирка и каска
  { const e = edge('mine', 4.0, 0.1); on(e.x, e.z, 0.9, [0, 0, 0.12]).put('cart') } { const e = edge('mine', 4.7, 0.4); on(e.x, e.z, 1.9).put('pickaxe').put('helmet', [0.1, 0, 0.42], [0, 1, 0]) } { const e = edge('lift', 2.2, 0.35); on(e.x, e.z).put('lantern') }
  // клеть с лебёдкой
  on(CAGE.x, CAGE.z, Math.atan2(57 - CAGE.x, 54 - CAGE.z)).put('cage').put('winch', [0.62, 0, 1])
  // Пороховая
  for (const [a, n] of [[0.95, 3], [2.5, 2], [4.4, 3]]) { const e = edge('store', a, 0.22); for (let i = 0; i < n; i++) on(e.x, e.z, a + Math.PI + i * 0.15).put('tnt', [0, i * 0.33, 0]) } for (const a of [1.5, 5.1]) { const e = edge('store', a, 0.2); on(e.x, e.z, a).put('keg') }
  // глина: мокрая куча у стены
  on(CLAY.x, CLAY.z).put('clay_heap')
  // край сифона и щель сухого хода
  on(POOL.x, POOL.z); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; k.put('stone' + i % 3, [Math.cos(a) * 1.17, -0.02, Math.sin(a) * 1.17], [0, a * 2, 0], [0.42, 0.34, 0.38], 0x9aa8a4) } k.of('flat'); { const c = room('dry'), dx = HOLE.x - c.x, dz = HOLE.z - c.z, l = Math.hypot(dx, dz), q = ray([c.x, floorY(HOLE.x, HOLE.z) + 1.1, c.z], [dx / l, 0, dz / l]); if (q) { const a = Math.atan2(-dx, -dz); k.at(q.p.x - dx / l * 0.10, floorY(HOLE.x, HOLE.z) + 0.95, q.p.z - dz / l * 0.10, a).ball([0.30, 0.85, 0.06], 0x000000, [0, 0, 0], [0, 0, 0.12], 0.25, 16); for (let i = 0; i < 9; i++) k.box(0.016, 0.28, 0.01, 0x5c1410, [(i % 2 ? 1 : -1) * (0.36 + 0.02 * (i % 3)), -0.6 + i * 0.15, 0.03], [0, 0, 0.3 * Math.sin(i * 5)]) } }
  // сосульки камня: свисают там, где не заденут голову, растут у стен
  k.at(0, 0, 0); for (let i = 0; i < 2600; i++) { const x = 1.5 + r.next() * 61, z = 1.5 + r.next() * 61, d = wallAt(x, z), f = y(x, z), h = roofY(x, z) - f, a = r.next(), b = r.next(); if (d > 0.45 && h > 2.5 && a < 0.55) { const l = Math.min(h - 2.2, 0.25 + b * b * 1.6), w = (0.05 + l * 0.09) / 0.15; k.put('stalac' + i % 4, [x, roofY(x, z) + 0.12, z], [0, a * 9, 0], [w, l, w]) } else if (d > 0.02 && d < 0.24 && h > 0.5) { const l = 0.15 + b * 0.55, w = (0.07 + l * 0.12) / 0.2; k.put('stalag' + i % 4, [x, f - 0.06, z], [0, a * 9, 0], [w, l, w]) } }
  void rooms; return k
}
/** рисунок углём в зале ладоней: ложится по неровностям камня там, где стена ровнее всего */
function mural(k: Kit, ray: Parameters<typeof props>[1]) {
  const R = room('paint'), N = 10, o: V3 = [R.x, R.f + 1.5, R.z], cast = (a: number, u: number, v: number, D: number) => { const s = (u - 0.5) * 2.1, h = (v - 0.5) * 1.9; return ray(o, [Math.sin(a) * D + Math.cos(a) * s, h, Math.cos(a) * D - Math.sin(a) * s]) }
  let best = 1e9, A = 0, D = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, m = cast(a, 0.5, 0.5, 3); if (!m) continue; const d = m.p.distanceTo(new THREE.Vector3(...o)); let e = 0; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0, 0.5], [1, 0.5]]) { if (e >= best) break; const q = cast(a, u, v, d); e += q ? Math.abs((q.p.x - o[0]) * Math.sin(a) + (q.p.z - o[2]) * Math.cos(a) - d) : 9 } if (e < best) { best = e; A = a; D = d } }
  const P: number[] = [], U: number[] = [], I: number[] = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const q = cast(A, 1 - i / N, j / N, D); if (!q) return; P.push(q.p.x + q.n.x * 0.025, q.p.y + q.n.y * 0.025, q.p.z + q.n.z * 0.025); U.push(i / N, j / N) }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; I.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); k.sheet('drawing', g, U)
}
/** часть тела от точки до точки, с округлыми концами */
const limb = (k: Kit, a: V3, b: V3, r: number, r2: number, col: number) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); k.cyl(r, r2, l, col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z], 12).ball([r, r, r], col, a).ball([r2, r2, r2], col, b) }
/** Костя: сидит у стены, голова упала набок, рация примотана к груди */
export function kostya(k: Kit) {
  const O = 0xe07838, D = 0x505a68, S = 0x5e5348, R = 0x3a0e0a; k.pal = { [S]: 'skin', [R]: 'wet', 0x101010: 'gloss', 0x0c0b0a: 'gloss', 0x050303: 'wet', 0x6a645c: 'iron' }; k.of('cloth').put('helmet', [0.52, 0, 0.42], [0, 0.6, 0.12]).ball([0.2, 0.17, 0.17], D, [0, 0.14, 0.02]); limb(k, [0, 0.2, 0], [0, 0.56, -0.02], 0.17, 0.16, O); limb(k, [-0.15, 0.58, -0.02], [0.15, 0.6, -0.02], 0.085, 0.085, O); limb(k, [0.02, 0.62, 0], [0.05, 0.74, 0.05], 0.055, 0.05, S)
  k.ball([0.082, 0.11, 0.095], S, [0.075, 0.82, 0.10], [0.5, 0.2, -0.35], 0.06, 14).ball([0.105, 0.12, 0.105], 0x201c18, [0.07, 0.845, 0.055], [0.4, 0.2, -0.35], 0.05, 14); for (const s of [-1, 1]) k.ball([0.017, 0.014, 0.01], 0x050303, [0.085 + s * 0.032, 0.825 - s * 0.012, 0.188], undefined, 0, 7); k.ball([0.026, 0.03, 0.012], 0x050303, [0.098, 0.765, 0.17], [0, 0, -0.35], 0, 8)
  limb(k, [-0.2, 0.57, -0.01], [-0.3, 0.32, 0.06], 0.062, 0.05, O); limb(k, [-0.3, 0.32, 0.06], [-0.16, 0.21, 0.27], 0.05, 0.036, O); k.ball([0.034, 0.024, 0.05], S, [-0.14, 0.2, 0.31]); limb(k, [0.2, 0.59, -0.01], [0.33, 0.33, 0], 0.062, 0.05, O); limb(k, [0.33, 0.33, 0], [0.36, 0.06, 0.12], 0.05, 0.036, O); k.ball([0.034, 0.02, 0.05], S, [0.365, 0.035, 0.17])
  limb(k, [0.1, 0.12, 0.08], [0.17, 0.3, 0.44], 0.085, 0.062, D); limb(k, [0.17, 0.3, 0.44], [0.2, 0.06, 0.74], 0.062, 0.045, D); k.ball([0.05, 0.05, 0.12], 0x0c0b0a, [0.205, 0.05, 0.82]); limb(k, [-0.1, 0.1, 0.08], [-0.17, 0.085, 0.5], 0.085, 0.066, D); k.ball([0.072, 0.066, 0.06], R, [-0.172, 0.085, 0.53], undefined, 0.2) // второй ноги ниже колена нет
  k.box(0.07, 0.13, 0.045, 0x101010, [-0.07, 0.48, 0.155]).cyl(0.005, 0.005, 0.16, 0x101010, [-0.045, 0.62, 0.155]); for (const h of [0.445, 0.5]) k.add(new THREE.TorusGeometry(0.185, 0.005, 5, 24), 0x6a645c, [0, h, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) k.ball([0.16 - i * 0.02, 0.006, 0.13], R, [-0.17 + i * 0.05, 0.02, 0.6 + (i % 2) * 0.12], [0, i, 0], 0.3)
}
