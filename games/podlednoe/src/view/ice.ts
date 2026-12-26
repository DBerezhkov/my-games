/** Лёд, снег и вода: сетка кусками 12x12 м, перестраиваем только то, что изменилось. Клетки ровные только в правилах, на вид края рваные */
import * as THREE from 'three'
import type { Stage } from '../../../../shared/horror/stage'
import { hyp, Rng } from '../../../../shared/horror/world'
import { cell, CRACKED, type Floe, N, noise, THIN, WATER } from '../sim/map'
const B = 12, K = N / B
class Bag { pos: number[] = []; nor: number[] = []; uv: number[] = []; glow: number[] = []; idx: number[] = []
  v(x: number, y: number, z: number, n: number[], u: number, w: number, g: number[]) { this.pos.push(x, y, z); this.nor.push(n[0], n[1], n[2]); this.uv.push(u, w); this.glow.push(g[0], g[1], g[2]); return this.pos.length / 3 - 1 }
  q(a: number, b: number, c: number, d: number) { this.idx.push(a, b, c, a, c, d) } }
/** сторона рисунка в метрах */
const REP: Record<string, number> = { snow: 3.2, ice: 2.6, thin: 2.8, water: 3.4, 'fissure!': 2.4, iceside: 1.4 }
export class Ice {
  root = new THREE.Group(); private chunks: THREE.Mesh[][] = []; private mats = new Map<string, THREE.Material>(); private bump: (x: number, z: number) => number; private wx: (x: number, z: number) => number; private wz: (x: number, z: number) => number; private bub: (x: number, z: number) => number; private cracks = new Map<number, number[][]>(); private lamp = [0, 0, 0]; private memo = new Float32Array((N * 2 + 3) ** 2 * 3).fill(-1)
  /** полупрозрачные верхние слои: их прячет проверка кадров */ glass: THREE.Mesh[] = []
  constructor(private s: Stage, private m: Floe) {
    this.bump = noise(m.seed + 3, 2.3); this.wx = noise(m.seed + 11, 1.3); this.wz = noise(m.seed + 12, 1.3); this.bub = noise(m.seed + 13, 4); const r = new Rng(m.seed + 77)
    // трещины в толще: ломаные, каждый кусок лежит в своей клетке
    for (let i = 0; i < 1150; i++) { let x = r.next() * N, z = r.next() * N, a = r.next() * 6.283; const n = 5 + r.int(16), deep = 0.3 + r.next() * r.next() * 1.1; let tilt = (r.next() - 0.5) * 0.5, u = r.next(); for (let j = 0; j < n; j++) { const L = 0.3 + r.next() * 0.35, x1 = x + Math.cos(a) * L, z1 = z + Math.sin(a) * L, k = cell((x + x1) / 2, (z + z1) / 2), l = this.cracks.get(k) ?? [], t = Math.min(1, (j + 1) / 3, (n - j) / 3); l.push([x, z, x1, z1, deep * t, tilt, u, L]); this.cracks.set(k, l); u += L / 1.1; x = x1; z = z1; a += (r.next() - 0.5) * (r.next() < 0.14 ? 2.4 : 0.6) } }
    for (let k = 0; k < K * K; k++) this.chunks.push([]); s.scene.add(this.root)
  }
  /** сдвиг узла: рваные края вместо квадратов */
  private warp(x: number, z: number): [number, number] { if (this.m.home[cell(x - 0.01, z - 0.01)] || this.m.home[cell(x + 0.01, z + 0.01)]) return [x, z]; return [x + (this.wx(x, z) - 0.5) * 0.85, z + (this.wz(x, z) - 0.5) * 0.85] }
  private snowy(i: number, j: number) { return i >= 0 && j >= 0 && i < N && j < N && this.m.snow[j * N + i] && !this.m.home[j * N + i] && this.m.kind[j * N + i] !== WATER ? 1 : 0 }
  /** высота снега в узле полуметровой сетки */
  private top(x: number, z: number) { const c = (u: number, v: number) => this.snowy(Math.floor(u), Math.floor(v)); const e = 0.01, full = c(x - e, z - e) && c(x + e, z - e) && c(x - e, z + e) && c(x + e, z + e); if (!full) return 0.012; return 0.045 + 0.2 * this.bump(x, z) ** 1.6 }
  /** высота пола под ногами */
  floor(x: number, z: number) { const i = Math.floor(x * 2), j = Math.floor(z * 2), u = x * 2 - i, w = z * 2 - j, t = (a: number, b: number) => this.top(a / 2, b / 2); if (!this.m.snow[cell(x, z)] || this.m.home[cell(x, z)]) return 0; return (t(i, j) * (1 - u) + t(i + 1, j) * u) * (1 - w) + (t(i, j + 1) * (1 - u) + t(i + 1, j + 1) * u) * w }
  private light(x: number, z: number, n: number[]) { const M = N * 2 + 3, o = (Math.max(0, Math.min(M - 1, Math.round(z * 2) + 1)) * M + Math.max(0, Math.min(M - 1, Math.round(x * 2) + 1))) * 3, c = this.memo; if (c[o] < 0) { this.s.probe(x, 0.25, z, this.lamp); c[o] = this.lamp[0]; c[o + 1] = this.lamp[1]; c[o + 2] = this.lamp[2] } const d = Math.max(0, n[0] * 0.5 + n[1] * 0.62 + n[2] * 0.6), g = 0.55 + d * 0.62; return [c[o] * g, c[o + 1] * g, c[o + 2] * g] }
  mat(n: string): THREE.Material {
    let q = this.mats.get(n); if (q) return q; if (n !== 'ice' && n !== 'thin' && n !== 'water') { q = this.s.stuff(n, true); this.mats.set(n, q); return q }
    // верхний слой: вблизи прозрачный, вдаль зеркалит небо
    const a = { ice: 0.16, thin: 0.62, water: 0.5 }[n]; const p = new THREE.MeshPhongMaterial({ map: this.s.tex[n] ?? null, transparent: true, depthWrite: false, opacity: a, specular: n === 'thin' ? 0x33404a : 0x8fa8b8, shininess: n === 'water' ? 60 : 120 }); p.userData.a = a
    p.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 glow; varying vec3 vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;'); s.fragmentShader = 'varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nirradiance += vGlow * PI;').replace('#include <opaque_fragment>', `#include <opaque_fragment>\nfloat fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 4.0); gl_FragColor.rgb += vec3(0.030, 0.042, 0.058) * fr; gl_FragColor.a = clamp(mix(opacity, 0.94, fr) + dot(reflectedLight.directSpecular, vec3(0.6)), 0.0, 1.0);`) }
    this.mats.set(n, p); return p
  }
  build(cx: number, cz: number) {
    const m = this.m, bags = new Map<string, Bag>(), bag = (n: string) => { let b = bags.get(n); if (!b) bags.set(n, b = new Bag()); return b }, up = [0, 1, 0]
    for (let j = cz * B; j < cz * B + B; j++) for (let i = cx * B; i < cx * B + B; i++) {
      const k = j * N + i, kd = m.kind[k], sn = m.snow[k] && !m.home[k], flat = (mat: string, y: number) => { const b = bag(mat), rep = REP[mat], ids: number[] = []; for (let v = 0; v <= 2; v++) for (let u = 0; u <= 2; u++) { const [x, z] = this.warp(i + u / 2, j + v / 2); ids.push(b.v(x, y, z, up, x / rep, z / rep, this.light(x, z, up))) } for (const c of [0, 1, 3, 4]) b.q(ids[c], ids[c + 3], ids[c + 4], ids[c + 1]) }
      if (kd === WATER) flat('water', -0.12); else if (kd === 4) flat('water', -0.12); else if (sn) { const b = bag('snow'), rep = REP.snow, ids: number[] = []; for (let v = 0; v <= 2; v++) for (let u = 0; u <= 2; u++) { const X = i + u / 2, Z = j + v / 2, [x, z] = this.warp(X, Z), h = this.top(X, Z), n = [this.top(X - 0.5, Z) - this.top(X + 0.5, Z), 0.62, this.top(X, Z - 0.5) - this.top(X, Z + 0.5)], l = Math.hypot(n[0], n[1], n[2]); n[0] /= l; n[1] /= l; n[2] /= l; ids.push(b.v(x, h, z, n, x / rep, z / rep, this.light(x, z, n))) } for (const c of [0, 1, 3, 4]) b.q(ids[c], ids[c + 3], ids[c + 4], ids[c + 1]) }
      else { flat(kd === THIN ? 'thin' : 'ice', 0); if (kd === CRACKED) flat('fissure!', 0.006)
        for (const [x, z, x1, z1, d, tilt, u, L] of this.cracks.get(k) ?? []) { const n = [-(z1 - z) / L, 0.25, (x1 - x) / L], g = this.light(x, z, up), g2 = g.map(q => q * 1.25), b = bag('crack!'), ox = -(z1 - z) / L * tilt * d, oz = (x1 - x) / L * tilt * d, dn = g.map(q => q * 0.4); b.q(b.v(x, -0.005, z, n, u, 0.97, g2), b.v(x + ox, -d, z + oz, n, u, 0.05, dn), b.v(x1 + ox, -d, z1 + oz, n, u + L / 1.1, 0.05, dn), b.v(x1, -0.005, z1, n, u + L / 1.1, 0.97, g2)); const w = 0.006 + 0.012 * d, px = -(z1 - z) / L * w, pz = (x1 - x) / L * w, t = bag('iceside'); t.q(t.v(x - px, 0.004, z - pz, up, u, 0, g2), t.v(x + px, 0.004, z + pz, up, u, 0.04, g2), t.v(x1 + px, 0.004, z1 + pz, up, u + L, 0.04, g2), t.v(x1 - px, 0.004, z1 - pz, up, u + L, 0, g2)) }
        if (this.bub(i, j) > 0.6) { const b = bag('bubbles!'), y = -0.1 - this.wx(i * 3, j * 3) * 0.45, g = this.light(i, j, up).map(q => q * 0.8), u0 = i / 2, v0 = j / 2; b.q(b.v(i, y, j, up, u0, v0, g), b.v(i, y, j + 1, up, u0, v0 + 0.5, g), b.v(i + 1, y, j + 1, up, u0 + 0.5, v0 + 0.5, g), b.v(i + 1, y, j, up, u0 + 0.5, v0, g)) } }
      // обрыв в воду: толща льда
      if (kd !== WATER && kd !== 4) for (const [di, dj, ax, az, bx, bz] of [[1, 0, 1, 1, 1, 0], [-1, 0, 0, 0, 0, 1], [0, 1, 0, 1, 1, 1], [0, -1, 1, 0, 0, 0]]) { const u = i + di, v = j + dj, o = u < 0 || v < 0 || u >= N || v >= N ? WATER : m.kind[v * N + u]; if (o !== WATER && o !== 4) continue; const b = bag('iceside'), n = [di * 0.9, 0.3, dj * 0.9], pts = [0, 0.5, 1].map(t => this.warp(i + ax + (bx - ax) * t, j + az + (bz - az) * t)), H = 0.42 + this.wz(i, j) * 0.16; for (let e = 0; e < 2; e++) { const [x0, z0] = pts[e], [x1, z1] = pts[e + 1], g = this.light(x0, z0, n), d = g.map(q => q * 0.35), h = sn ? 0.012 : 0; b.q(b.v(x0, h, z0, n, (x0 + z0) / 1.4, 0.5, g), b.v(x0, -H, z0, n, (x0 + z0) / 1.4, 0.1, d), b.v(x1, -H, z1, n, (x1 + z1) / 1.4, 0.1, d), b.v(x1, h, z1, n, (x1 + z1) / 1.4, 0.5, g)) } }
    }
    const at = cz * K + cx; for (const o of this.chunks[at]) { this.root.remove(o); o.geometry.dispose(); const i = this.glass.indexOf(o); if (i >= 0) this.glass.splice(i, 1) } this.chunks[at] = []
    for (const [n, b] of bags) { const g = new THREE.BufferGeometry(), c = new Float32Array(b.pos.length).fill(1); for (const [a, d, w] of [['position', b.pos, 3], ['normal', b.nor, 3], ['uv', b.uv, 2], ['glow', b.glow, 3]] as [string, number[], number][]) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(d), w)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(b.idx); const o = new THREE.Mesh(g, this.mat(n)); o.matrixAutoUpdate = false; const see = n === 'ice' || n === 'thin' || n === 'water'; o.receiveShadow = !see; if (see) { o.renderOrder = 2; this.glass.push(o) } this.root.add(o); this.chunks[at].push(o) }
  }
  all() { for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.build(i, j); this.m.dirty.clear() }
  /** перестроить тронутое, не больше max кусков за кадр */
  update(x: number, z: number, max = 5) { if (!this.m.dirty.size) return; const l = new Set<number>(); for (const k of this.m.dirty) { const i = k % N, j = Math.floor(k / N); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = Math.floor((i + a) / B), v = Math.floor((j + b) / B); if (u >= 0 && v >= 0 && u < K && v < K) l.add(v * K + u) } } const s = [...l].sort((a, b) => hyp((a % K + 0.5) * B - x, (Math.floor(a / K) + 0.5) * B - z) - hyp((b % K + 0.5) * B - x, (Math.floor(b / K) + 0.5) * B - z)), now = s.slice(0, max); for (const c of now) this.build(c % K, Math.floor(c / K)); if (s.length <= max) this.m.dirty.clear(); else { const left = new Set(s.slice(max)); for (const k of [...this.m.dirty]) { const c = Math.floor(Math.floor(k / N) / B) * K + Math.floor(k % N / B); if (!left.has(c)) this.m.dirty.delete(k) } } }
  drop() { for (const l of this.chunks) for (const o of l) o.geometry.dispose(); this.s.scene.remove(this.root) }
}
