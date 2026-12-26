/** Сцена: камера с фонарём, материалы, вещи из things.bin, стены и пол из плиток, свет ламп запечён в вершины (с тенями от стен).
 *  Порядок: load() -> box()/place()/lamp -> bakeAll() -> каждый кадр camera() и render() */
import * as THREE from 'three'
import { loadThings, type Part, type Things } from '../things'
import type { Walker } from './play'
import type { World } from './world'
export interface Lamp { x: number; y: number; z: number; color: number; /** сила, около 1 для комнатной лампы */ power: number; far: number; /** светит сквозь стены: небо, зарево */ through?: boolean }
export interface Put { name: string; x: number; y?: number; z: number; yaw?: number; pitch?: number; roll?: number; scale?: number | [number, number, number]; tint?: number }
interface Bucket { pos: number[]; nor: number[]; uv: number[]; col: number[]; idx: number[] }
export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o }
/** всё, что двигается: берёт запечённый свет в той точке, где стоит */
export class Dyn {
  light = new THREE.DataTexture(new Float32Array([0, 0, 0, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); private cur = [0, 0, 0]; private goal = [0, 0, 0]; private mats = new Map<THREE.Material, THREE.Material>(); first = true
  constructor(root: THREE.Object3D, private stage: Stage) { this.light.needsUpdate = true; root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const q = m.material as THREE.MeshPhongMaterial; if (!q.isMeshPhongMaterial) return; let c = this.mats.get(q) as THREE.MeshPhongMaterial; if (!c) { c = q.clone(); c.lightMap = this.light; c.lightMapIntensity = Math.PI; this.mats.set(q, c) } m.material = c; m.castShadow = m.receiveShadow = true; const g = m.geometry; if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)) }) }
  at(x: number, y: number, z: number, dt = 1) { this.stage.probe(x, y, z, this.goal); const k = this.first ? 1 : Math.min(1, dt * 6), d = this.light.image.data as Float32Array; this.first = false; let ch = false; for (let i = 0; i < 3; i++) { const v = this.cur[i] + (this.goal[i] - this.cur[i]) * k; if (Math.abs(v - this.cur[i]) > 1e-5) ch = true; this.cur[i] = v; d[i] = v } if (ch) this.light.needsUpdate = true }
}
/** блеск материалов: цвет и острота. Игра дописывает свои */
export const SPEC: Record<string, [number, number]> = { iron: [0x3a342c, 26], brass: [0x8a7040, 40], glass: [0x9aa4a8, 90], gloss: [0x4a4a4a, 50], wet: [0x6a5a52, 70], ice: [0x9fb4c0, 90] }
export class Stage {
  scene = new THREE.Scene(); cam: THREE.PerspectiveCamera; gl: THREE.WebGLRenderer; scale = 1; bright = 1; shadows = true; tex: Record<string, THREE.Texture> = {}; lib: Things = new Map(); lamps: Lamp[] = []; /** рассеянный свет: сверху и снизу, линейный цвет */ sky = [0.02, 0.022, 0.03]; ground = [0.01, 0.01, 0.01]
  /** фонарь в руке, силу ведёт camera() */ torch = new THREE.SpotLight(0xffe2b8, 0, 20, 0.56, 0.8, 1.5); hand = new THREE.Group(); me = new THREE.PointLight(0x7f90b0, 0.06, 3.5, 1.5); t = 0; bob = 0; private shake = 0; private roll = 0; private aim = new THREE.Object3D(); private mats = new Map<string, THREE.Material>(); private buckets = new Map<string, Bucket>(); readonly fog: number
  constructor(canvas: HTMLCanvasElement, public world: World, o: { back: number; fog: number; fov?: number; far?: number }, gl?: THREE.WebGLRenderer) {
    this.gl = gl ?? new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFShadowMap; this.gl.toneMapping = THREE.ACESFilmicToneMapping; this.fog = o.fog; this.fov = o.fov ?? 72; this.cam = new THREE.PerspectiveCamera(this.fov, 1, 0.04, o.far ?? 70); this.scene.background = new THREE.Color(o.back); this.scene.fog = new THREE.FogExp2(o.back, o.fog); this.cam.rotation.order = 'YXZ'; this.scene.add(this.cam)
    this.cam.add(this.torch, this.aim, this.hand, this.me); at(this.torch, 0.2, -0.2, 0.03); at(this.aim, -0.04, 0, -4); this.torch.target = this.aim; this.torch.castShadow = true; const s = this.torch.shadow; s.mapSize.set(512, 512); s.camera.near = 0.2; s.camera.far = 16; s.bias = -0.003; s.normalBias = 0.04; at(this.hand, 0.27, -0.25, -0.5)
  }
  private fov: number
  /** текстуры public/tex/<имя>.webp и вещи public/things.bin. smooth - имена карт рельефа */
  async load(tex: string[], tick: (k: number) => void, things = true, smooth: string[] = []) { const L = new THREE.TextureLoader(), n = tex.length + (things ? 1 : 0); let k = 0; await Promise.all([...tex.map(async f => { const t = await L.loadAsync(`tex/${f}.webp`); if (!smooth.includes(f)) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; this.tex[f] = t; tick(++k / n) }), ...(things ? [loadThings('things.bin').then(t => { this.lib = t; tick(++k / n) })] : [])]) }
  /** материал по имени текстуры; still - стоит на месте, свет лежит в точках. Имя glow светится само, имя с ! на конце прозрачное по рисунку */
  stuff(m: string, still: boolean): THREE.Material {
    const key = (still ? '=' : '~') + m; let q = this.mats.get(key); if (q) return q; const cut = m.endsWith('!'), n = cut ? m.slice(0, -1) : m, [specular, shininess] = SPEC[n] ?? [0x0c0b0a, 6]
    if (n === 'glow') q = new THREE.MeshBasicMaterial({ vertexColors: true }); else { q = new THREE.MeshPhongMaterial({ map: this.tex[n] ?? null, vertexColors: true, specular, shininess, dithering: true, alphaTest: cut ? 0.4 : 0, side: cut ? THREE.DoubleSide : THREE.FrontSide }); if (still) q.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 glow; varying vec3 vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;'); s.fragmentShader = 'varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nirradiance += vGlow * PI;') } }
    this.mats.set(key, q); return q
  }
  private bucket(m: string, x: number, z: number) { const k = `${m}|${Math.floor(x / 10)}|${Math.floor(z / 10)}`; let b = this.buckets.get(k); if (!b) this.buckets.set(k, b = { pos: [], nor: [], uv: [], col: [], idx: [] }); return b }
  /** прямоугольник из плиток: угол o, стороны a и b, нормаль a x b. rep - размер рисунка в метрах, step - мелкость для света */
  quad(o: number[], a: number[], b: number[], m: string, rep = 2, tint = 0xffffff, step = 0.6) {
    const la = Math.hypot(...a), lb = Math.hypot(...b), na = Math.max(1, Math.ceil(la / step)), nb = Math.max(1, Math.ceil(lb / step)), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map(v => v / la / lb), c = new THREE.Color(tint), side = Math.abs(n[1]) > 0.5 ? [0, 2] : Math.abs(n[0]) > 0.5 ? [2, 1] : [0, 1]
    for (let i0 = 0; i0 < na; i0 += 16) for (let j0 = 0; j0 < nb; j0 += 16) { const i1 = Math.min(na, i0 + 16), j1 = Math.min(nb, j0 + 16), P = (i: number, j: number) => [0, 1, 2].map(k => o[k] + a[k] * i / na + b[k] * j / nb), mid = P((i0 + i1) / 2, (j0 + j1) / 2), B = this.bucket(m, mid[0], mid[2]), s = B.pos.length / 3, w = j1 - j0 + 1; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const p = P(i, j); B.pos.push(...p); B.nor.push(...n); B.uv.push(p[side[0]] / rep, p[side[1]] / rep); B.col.push(c.r, c.g, c.b) } for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < j1 - j0; j++) { const q = s + i * w + j; B.idx.push(q, q + w, q + w + 1, q, q + w + 1, q + 1) } }
  }
  /** ящик со сторонами по осям. skip: какие грани не нужны, буквы из xXyYzZ (малая - меньшая координата) */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: string, rep = 2, tint = 0xffffff, skip = '') {
    const X = x1 - x0, Y = y1 - y0, Z = z1 - z0, q = (f: string, o: number[], a: number[], b: number[]) => { if (!skip.includes(f)) this.quad(o, a, b, m, rep, tint) }; q('Y', [x0, y1, z0], [0, 0, Z], [X, 0, 0]); q('y', [x0, y0, z0], [X, 0, 0], [0, 0, Z]); q('X', [x1, y0, z0], [0, Y, 0], [0, 0, Z]); q('x', [x0, y0, z0], [0, 0, Z], [0, Y, 0]); q('Z', [x0, y0, z1], [X, 0, 0], [0, Y, 0]); q('z', [x0, y0, z0], [0, Y, 0], [X, 0, 0])
  }
  part(name: string): Part[] { const l = this.lib.get(name); if (!l) throw new Error('нет вещи ' + name); return l }
  /** поставить вещь насовсем: сольётся с остальными, свет запечётся */
  place(p: Put) { const M = new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y ?? 0, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch ?? 0, p.yaw ?? 0, p.roll ?? 0, 'YXZ')), new THREE.Vector3(...(Array.isArray(p.scale) ? p.scale : [p.scale ?? 1, p.scale ?? 1, p.scale ?? 1]))), N = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(), c = new THREE.Color(p.tint ?? 0xffffff); for (const q of this.part(p.name)) { const B = this.bucket(q.m, p.x, p.z), s = B.pos.length / 3; for (let i = 0; i < q.pos.length; i += 3) { v.fromArray(q.pos, i).applyMatrix4(M); B.pos.push(v.x, v.y, v.z); v.fromArray(q.nor, i).applyMatrix3(N).normalize(); B.nor.push(v.x, v.y, v.z); B.col.push(q.col[i] * c.r, q.col[i + 1] * c.g, q.col[i + 2] * c.b) } for (const u of q.uv) B.uv.push(u); for (const i of q.idx) B.idx.push(s + i) } }
  /** вещь, которая двигается или исчезает: свой узел и свой свет */
  make(name: string) { const g = new THREE.Group(); for (const q of this.part(name)) { const b = new THREE.BufferGeometry(); for (const [k, d, n] of [['position', q.pos, 3], ['normal', q.nor, 3], ['uv', q.uv, 2], ['color', q.col, 3]] as [string, Float32Array, number][]) b.setAttribute(k, new THREE.BufferAttribute(d, n)); b.setIndex(new THREE.BufferAttribute(q.idx, 1)); g.add(new THREE.Mesh(b, this.stuff(q.m, false))) } return { g, d: new Dyn(g, this) } }
  /** запечённый свет в точке. Без нормали - среднее для того, что двигается */
  private shine(x: number, y: number, z: number, n: number[] | null, out: number[]) {
    const up = n ? n[1] * 0.5 + 0.5 : 0.6; for (let i = 0; i < 3; i++) out[i] = this.ground[i] * (1 - up) + this.sky[i] * up; const c = new THREE.Color()
    for (const l of this.lamps) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz); if (d > l.far) continue; const k = n ? (dx * n[0] + dy * n[1] + dz * n[2]) / Math.max(0.01, d) : 0.45; if (k <= 0) continue; const ex = n ? x + n[0] * 0.08 : x, ez = n ? z + n[2] * 0.08 : z; if (!l.through && !this.world.sight(ex, ez, l.x, l.z, Math.max(0.3, (y + l.y) / 2))) continue; const f = l.power * k * (1 - (d / l.far) ** 2) ** 2 / (0.6 + d * d * 0.35); c.set(l.color); out[0] += c.r * f; out[1] += c.g * f; out[2] += c.b * f }
  }
  probe(x: number, y: number, z: number, out: number[]) { this.shine(x, y, z, null, out) }
  /** собрать всё поставленное в сетки. Двери (off у стен) должны стоять так, как при старте */
  async bakeAll(rest: () => Promise<void> = async () => {}, tick: (k: number) => void = () => {}) {
    let n = 0, clock = Date.now(); const e = [0, 0, 0]; for (const [k, b] of this.buckets) { const m = k.split('|')[0], N = b.pos.length / 3, glow = new Float32Array(N * 3); if (m !== 'glow') for (let i = 0; i < N; i++) { this.shine(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2], [b.nor[i * 3], b.nor[i * 3 + 1], b.nor[i * 3 + 2]], e); glow.set(e, i * 3); if (!(i & 511) && Date.now() - clock > 40) { await rest(); clock = Date.now() } }
      const g = new THREE.BufferGeometry(); for (const [a, d, s] of [['position', b.pos, 3], ['normal', b.nor, 3], ['uv', b.uv, 2], ['color', b.col, 3]] as [string, number[], number][]) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(d), s)); g.setAttribute('glow', new THREE.BufferAttribute(glow, 3)); g.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(b.idx) : new Uint16Array(b.idx), 1)); const o = new THREE.Mesh(g, this.stuff(m, true)); o.castShadow = o.receiveShadow = m !== 'glow'; o.matrixAutoUpdate = false; this.scene.add(o); tick(++n / this.buckets.size) } this.buckets.clear()
  }
  size(w: number, h: number) { this.gl.setPixelRatio(Math.min(devicePixelRatio, 2) * this.scale); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? Math.min(100, this.fov + 14) : this.fov; this.cam.updateProjectionMatrix() }
  kick(k: number) { this.shake = Math.max(this.shake, k) }
  /** камера в глазах игрока. floor - высота пола, light - сила фонаря (около 30, 0 выключен), tilt - крен */
  camera(p: Walker, dt: number, floor = 0, light = 0, tilt = 0) {
    this.t += dt; if (p.moving) this.bob += dt * (p.crouch ? 5 : p.running ? 11.5 : 7.8); this.shake = Math.max(0, this.shake - dt * 1.5); const j = this.shake ** 2 * 0.03, r = () => (Math.random() - 0.5) * j; this.roll += (tilt - this.roll) * Math.min(1, dt * 5); this.cam.position.set(p.x + r(), floor + p.eye + Math.sin(this.bob) * (p.running ? 0.035 : 0.02) + Math.sin(this.t * 1.6) * 0.005 + r(), p.z + r()); this.cam.rotation.set(p.pitch, p.yaw, Math.sin(this.bob / 2) * 0.005 + this.roll)
    this.torch.intensity += (light - this.torch.intensity) * Math.min(1, dt * 22); this.torch.castShadow = this.shadows; this.torch.shadow.autoUpdate = this.torch.intensity > 0.1; this.gl.toneMappingExposure = 1.15 * this.bright
  }
  render() { this.gl.render(this.scene, this.cam) }
}
