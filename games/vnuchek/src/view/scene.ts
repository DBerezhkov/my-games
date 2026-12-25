import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { boxes, doors, DRAWINGS, floorY, GATE, GRATE, hides, HOUSE, inStair, LY, NOTES, outside, panes, ROCK, SAFE, TV, WINCH } from '../sim/map'
import type { Game, ItemId } from '../sim/game'
import { loadThings, Things } from '../../../../shared/things'
import { Atlas, probe, SH, SW } from './bake'
import { GrannyView } from './granny'
import { crayon, noteArt } from './art'

const COL: Record<string, number> = { black: 0x0c0c0c }
const GLOW: Record<string, number> = { bulb: 0xffd9a0, flame: 0xffa040, redlamp: 0xff2a14, void: 0x000000 }
/** блеск вылепленных вещей: цвет и острота; у остальных блеска нет */
const SPEC: Record<string, [number, number]> = { oak: [0x2a2118, 28], brass: [0xa08550, 60], gloss: [0x6a6a6a, 80], glass: [0xaaaaaa, 120], enamel: [0x5a5a58, 50], stovetile: [0x4a4a4a, 50], iron: [0x343434, 24], tile: [0x333333, 40], picture: [0x181818, 30], icon: [0x2a2010, 30], lumps: [0x303034, 20] }, PLAIN = ['flat', 'gloss', 'glass', 'brass']
/** вещь, которая двигается: своя копия материалов и свой свет */
export class Dyn {
  light = new THREE.DataTexture(new Float32Array([0, 0, 0, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); private mats = new Map<THREE.Material, THREE.Material>(); private last = new THREE.Vector3(1e9, 0, 0); private cur = [0, 0, 0]; private goal = [0, 0, 0]
  constructor(public root: THREE.Object3D) { this.light.needsUpdate = true; root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const q = m.material as THREE.MeshLambertMaterial; if (!('lightMap' in q) || (q as THREE.Material as THREE.MeshBasicMaterial).isMeshBasicMaterial) return; let c = this.mats.get(q) as THREE.MeshLambertMaterial; if (!c) { c = q.clone(); c.lightMap = this.light; c.lightMapIntensity = Math.PI; this.mats.set(q, c) } m.material = c; m.castShadow = m.receiveShadow = true; const g = m.geometry; if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)) }) }
  at(l: number, x: number, y: number, z: number, dt = 1) { if (Math.hypot(x - this.last.x, y - this.last.y, z - this.last.z) > 0.25) { this.last.set(x, y, z); this.goal = probe(l, x, y, z) } const k = Math.min(1, dt * 6), d = this.light.image.data as Float32Array; let ch = false; for (let i = 0; i < 3; i++) { const v = this.cur[i] + (this.goal[i] - this.cur[i]) * k; if (Math.abs(v - this.cur[i]) > 1e-5) ch = true; this.cur[i] = v; d[i] = v } if (ch) this.light.needsUpdate = true }
}

export class View {
  things: Things = new Map(); private geo = new Map<string, THREE.BufferGeometry>(); /** вещи отдельно от стен: чего точно не видно, то не рисуем */ private room = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; private yard = new THREE.Group()
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(72, 1, 0.05, 90); gl: THREE.WebGLRenderer; granny!: GrannyView
  private tex: Record<string, THREE.Texture> = {}; private mat = new Map<string, THREE.Material>(); private lvl = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
  private doors: { g: THREE.Group; d: Dyn }[] = []; private items = new Map<ItemId, { g: THREE.Group; d: Dyn }>(); private hand = new THREE.Group(); private torch = new THREE.SpotLight(0xffe2b8, 0, 17, 0.5, 0.75, 1.7); private aim = new THREE.Object3D(); private fx = new THREE.PointLight(0x9fc4ff, 0, 7, 1.8); private me = new THREE.PointLight(0x8fa4d0, 0.10, 4, 1.5)
  private snow: THREE.Points; private flakes: Float32Array; private feet: THREE.InstancedMesh; private rock = new THREE.Group(); private rockD!: Dyn; private tvm: THREE.Mesh; private boards: THREE.Object3D[] = []; private chain!: THREE.Object3D; private padlock!: THREE.Object3D; private crank!: THREE.Object3D; private bars = new THREE.Group(); private safeHole!: THREE.Mesh; private traps: { g: THREE.Group; jaw: THREE.Object3D[]; d: Dyn }[] = []; private planks!: THREE.Object3D; private flying: { g: THREE.Object3D; a: THREE.Vector3; b: THREE.Vector3; t: number } | null = null
  private t = 0; private bob = 0; private shake = 0; private fog = new THREE.FogExp2(0x05060a, 0.05); private n = 0; scale = 1; bright = 1; private gcount = 0; private lampOn = true; paper: THREE.Mesh[] = []; drawArt: HTMLCanvasElement[] = []
  constructor(canvas: HTMLCanvasElement, gl?: THREE.WebGLRenderer) {
    this.gl = gl ?? new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFShadowMap; this.gl.toneMapping = THREE.ACESFilmicToneMapping
    this.scene.fog = this.fog; this.scene.background = new THREE.Color(0x05060a); this.scene.add(...this.lvl, this.cam); this.cam.rotation.order = 'YXZ'
    this.cam.add(this.torch, this.aim, this.hand, this.me); this.torch.position.set(0.2, -0.24, 0.02); this.aim.position.set(-0.05, 0.02, -4); this.torch.target = this.aim; this.torch.castShadow = true; this.torch.shadow.mapSize.set(512, 512); this.torch.shadow.camera.near = 0.15; this.torch.shadow.camera.far = 14; this.torch.shadow.bias = -0.002; this.torch.shadow.normalBias = 0.03; this.scene.add(this.fx); this.hand.position.set(0.27, -0.25, -0.52)
    const n = 1400; this.flakes = new Float32Array(n * 3); for (let i = 0; i < n; i++) { this.flakes[i * 3] = Math.random() * 24; this.flakes[i * 3 + 1] = Math.random() * 9; this.flakes[i * 3 + 2] = Math.random() * 24 }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9fb0d0, size: 0.045, transparent: true, opacity: 0.75, depthWrite: false })); this.snow.frustumCulled = false; this.scene.add(this.snow)
    const f = new THREE.PlaneGeometry(0.13, 0.3); f.rotateX(-Math.PI / 2); this.feet = new THREE.InstancedMesh(f, new THREE.MeshBasicMaterial({ color: 0x0a0e1a, transparent: true, opacity: 0.55, depthWrite: false }), 260); this.feet.count = 0; this.feet.frustumCulled = false; this.lvl[1].add(this.feet); this.tvm = new THREE.Mesh()
  }
  async loadThings() { this.things = await loadThings('things.bin') }
  async load(tick: (k: number) => void) {
    const L = new THREE.TextureLoader(), names = [...new Set([...boxes.filter(b => b.ghost === undefined).map(b => b.m), 'snow', 'grey', 'photos', ...[...this.things.values()].flat().map(p => p.m).filter(m => !PLAIN.includes(m))])].filter(m => COL[m] === undefined && GLOW[m] === undefined); let k = 0
    await Promise.all(names.map(async n => { const t = await L.loadAsync(`tex/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; this.tex[n] = t; tick(++k / names.length) }))
  }
  private material(m: string, lm?: THREE.Texture) {
    const key = m + (lm ? '+' : ''); let q = this.mat.get(key); if (q) return q
    if (GLOW[m] !== undefined) q = new THREE.MeshBasicMaterial({ color: GLOW[m] })
    else { const p: THREE.MeshLambertMaterialParameters = this.tex[m] ? { map: this.tex[m] } : { color: COL[m] ?? 0x888888 }; q = new THREE.MeshLambertMaterial(p); if (lm) { const l = q as THREE.MeshLambertMaterial; lm.channel = 1; l.lightMap = lm; l.lightMapIntensity = Math.PI; } }
    q.dithering = true; this.mat.set(key, q); return q
  }
  /** материал вылепленной вещи; still - стоит на месте, свет лежит в точках (glow) */
  private stuff(m: string, still: boolean) {
    const key = (still ? '=' : '~') + m; let q = this.mat.get(key) as THREE.MeshPhongMaterial; if (q) return q; const [specular, shininess] = SPEC[m] ?? [0, 1]
    q = new THREE.MeshPhongMaterial({ map: this.tex[m] ?? null, vertexColors: true, specular, shininess, dithering: true }); if (m === 'lace') q.alphaTest = 0.4
    if (still) q.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 glow; varying vec3 vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;'); s.fragmentShader = 'varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nirradiance += vGlow * PI;') }
    this.mat.set(key, q); return q
  }
  /** вещь, которую двигает игра */
  private thing(name: string) {
    const g = new THREE.Group()
    this.things.get(name)!.forEach((p, i) => { const k = name + i; let b = this.geo.get(k); if (!b) { b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3)); b.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2)); b.setAttribute('color', new THREE.BufferAttribute(p.col, 3)); b.setIndex(new THREE.BufferAttribute(p.idx, 1)); this.geo.set(k, b) } g.add(new THREE.Mesh(b, this.stuff(p.m, false))) }); return g
  }
  /** дом одним махом: по мешу на материал и этаж */
  build(a: Atlas) {
    const half = new Uint16Array(a.data.length); for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(Math.min(60, a.data[i]))
    const lm = new THREE.DataTexture(half, a.w, a.h, THREE.RGBAFormat, THREE.HalfFloatType); lm.minFilter = lm.magFilter = THREE.LinearFilter; lm.needsUpdate = true
    const G = new Map<string, { p: number[]; n: number[]; u: number[]; w: number[]; i: number[] }>()
    for (const q of a.quads) {
      const k = q.l + '|' + q.m; let g = G.get(k); if (!g) G.set(k, g = { p: [], n: [], u: [], w: [], i: [] }); const b = g.p.length / 3
      for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const P = [0, 1, 2].map(d => q.o[d] + q.u[d] * s + q.v[d] * t); g.p.push(...P); g.n.push(...q.n); g.w.push((q.cx + 0.5 + s * (q.cw - 1)) / a.w, (q.cy + 0.5 + t * (q.ch - 1)) / a.h)
        if (q.fit) g.u.push(s, t); else if (Math.abs(q.n[0]) > 0.7) g.u.push(P[2] / 2, P[1] / 2); else if (Math.abs(q.n[1]) > 0.5) g.u.push(P[0] / 2, -P[2] / 2); else g.u.push(P[0] / 2, P[1] / 2)
      }
      g.i.push(b, b + 1, b + 2, b, b + 2, b + 3)
    }
    const mesh = (l: number, m: string, g: THREE.BufferGeometry) => { const o = new THREE.Mesh(g, this.material(m, lm)); o.castShadow = GLOW[m] === undefined; o.receiveShadow = true; o.matrixAutoUpdate = false; this.lvl[l].add(o) }
    for (const [k, g] of G) { const [l, m] = k.split('|'), b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); b.setAttribute('uv1', new THREE.Float32BufferAttribute(g.w, 2)); b.setIndex(g.i); mesh(+l, m, b) }
    const S = new Map<string, THREE.BufferGeometry[]>()
    for (const { s, cx, cy } of a.shapes) {
      const g = s.kind === 'cyl' ? new THREE.CylinderGeometry(s.r2 ?? s.r, s.r, s.h, s.r > 0.25 ? 16 : 10) : s.kind === 'ball' ? new THREE.SphereGeometry(s.r, 14, 10) : new THREE.PlaneGeometry(s.r * 2, s.h * 2)
      if (s.uv) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, s.uv[0] + u.getX(i) * (s.uv[2] - s.uv[0]), s.uv[1] + u.getY(i) * (s.uv[3] - s.uv[1])) }
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(s.x, s.y, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0, 'YXZ')), new THREE.Vector3(1, 1, 1)))
      const n = g.attributes.normal, w = new Float32Array(n.count * 2); for (let i = 0; i < n.count; i++) { let az = Math.atan2(n.getX(i), n.getZ(i)); if (az < 0) az += 2 * Math.PI; const el = Math.asin(Math.max(-1, Math.min(1, n.getY(i)))); w[i * 2] = (cx + 0.5 + az / (2 * Math.PI) * (SW - 1)) / a.w; w[i * 2 + 1] = (cy + 0.5 + (el / Math.PI + 0.5) * (SH - 1)) / a.h } g.setAttribute('uv1', new THREE.BufferAttribute(w, 2))
      const k = s.l + '|' + s.m; if (!S.has(k)) S.set(k, []); S.get(k)!.push(g)
    }
    for (const [k, g] of S) { const [l, m] = k.split('|'); mesh(+l, m, mergeGeometries(g)!) }
    for (const g of a.things) { const b = new THREE.BufferGeometry(); for (const [n, d, k] of [['position', g.pos, 3], ['normal', g.nor, 3], ['uv', g.uv, 2], ['color', g.col, 3], ['glow', g.glow, 3]] as [string, Float32Array, number][]) b.setAttribute(n, new THREE.BufferAttribute(d, k)); b.setIndex(new THREE.BufferAttribute(g.idx, 1)); const o = new THREE.Mesh(b, this.stuff(g.m, true)); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; (g.cell === 2 ? this.yard : this.room[g.l]).add(o) } this.lvl.forEach((q, i) => { q.add(this.room[i]) }); this.lvl[1].add(this.yard)
    // стёкла и лунные столбы света
    const glass = new THREE.MeshBasicMaterial({ color: 0x18243c, side: THREE.DoubleSide }), ray = new THREE.MeshBasicMaterial({ color: 0x24365c, transparent: true, opacity: 0.10, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    for (const p of panes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), glass); m.position.set(p.x, p.y, p.z); if (p.axis === 'z') m.rotation.y = Math.PI / 2; this.lvl[p.l].add(m); if (p.axis === 'x' && p.out === 1 && p.z === HOUSE.z1) { const q = new THREE.Mesh(new THREE.PlaneGeometry(p.w * 0.9, 2.6), ray); q.position.set(p.x + 0.5, p.y - 0.75, p.z - 0.85); q.rotation.x = 0.75; this.lvl[p.l].add(q) } }
    this.props()
  }
  private props() {
    doors.forEach(d => { const g = this.thing(['front', 'back', 'shed', 'cellar', 'banya'].includes(d.id) ? 'door_old' : 'door'); const cx = d.x - (d.axis === 'x' ? d.w / 2 - 0.01 : 0), cz = d.z + (d.axis === 'z' ? d.w / 2 - 0.01 : 0); g.position.set(cx, LY[d.l], cz); if (d.axis === 'z') g.rotation.y = Math.PI / 2; g.userData.y = g.rotation.y; this.lvl[d.l].add(g); const q = new Dyn(g); q.at(d.l, d.x + (d.axis === 'z' ? 0.4 : 0), LY[d.l] + 1.2, d.z + (d.axis === 'x' ? 0.4 : 0)); this.doors.push({ g, d: q }) })
    // предметы
    for (const id of ['houseKey', 'cellarKey', 'shedKey', 'gateKey', 'crowbar', 'cutters', 'fuse', 'crank', 'pills', 'alarm', 'bear'] as ItemId[]) { const g = this.thing(id) as THREE.Group; this.scene.add(g); this.items.set(id, { g, d: new Dyn(g) }) }
    const r = this.rock; r.add(this.thing('rocker')); r.position.set(ROCK.x, 0, ROCK.z); r.rotation.order = 'YXZ'; r.rotation.y = ROCK.yaw; this.lvl[1].add(r); this.rockD = new Dyn(r); this.rockD.at(1, ROCK.x, 0.9, ROCK.z)
    // экран телевизора
    const nc = document.createElement('canvas'); nc.width = nc.height = 64; const ng = nc.getContext('2d')!, id = ng.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const v = Math.random() * 255; id.data.set([v * 0.8, v * 0.9, v, 255], i * 4) } ng.putImageData(id, 0, 0); const nt = new THREE.CanvasTexture(nc); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.NearestFilter; this.tvm = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.37), new THREE.MeshBasicMaterial({ map: nt })); this.tvm.position.set(TV.x - 0.012, TV.y, TV.z + 0.07); this.tvm.rotation.y = Math.PI / 2; this.tvm.visible = false; this.lvl[1].add(this.tvm)
    // калитка: доски, цепь, замок
    const gt = new THREE.Group(); gt.position.set(GATE.x, 0, GATE.z - 0.07); for (const [y, a] of [[0.7, 0.12], [1.25, -0.16], [1.75, 0.08]]) { const b = this.thing('board'); b.position.y = y; b.rotation.z = a; gt.add(b); this.boards.push(b) } this.chain = this.thing('chain'); const pl = this.thing('padlock'); gt.add(this.chain, pl); this.padlock = pl; this.lvl[1].add(gt); new Dyn(gt).at(1, GATE.x, 1.2, GATE.z - 0.6)
    const cr = this.thing('winch_crank'); cr.position.set(WINCH.x - 0.32, WINCH.y, WINCH.z); this.crank = cr; this.lvl[0].add(cr); new Dyn(cr).at(0, WINCH.x - 0.5, WINCH.y, WINCH.z)
    for (let i = 0; i < 9; i++) { const b = this.thing('bar'); b.position.z = -0.56 + i * 0.14; this.bars.add(b) } for (const y of [0.4, 1, 1.6]) { const b = this.thing('bar'); b.scale.set(1.3, 0.6, 1.3); b.rotation.x = Math.PI / 2; b.position.set(0, y, -0.6); this.bars.add(b) } this.bars.position.set(GRATE.x - 0.12, LY[0], GRATE.z); this.lvl[0].add(this.bars); new Dyn(this.bars).at(0, GRATE.x - 0.5, LY[0] + 1.2, GRATE.z)
    this.safeHole = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.6), new THREE.MeshBasicMaterial({ color: 0 })); this.safeHole.position.set(SAFE.x - 0.062, SAFE.y - 0.04, SAFE.z); this.safeHole.rotation.y = -Math.PI / 2; this.safeHole.visible = false; this.lvl[2].add(this.safeHole)
    for (let i = 0; i < 8; i++) { const g = this.thing('trap_base') as THREE.Group, jaw: THREE.Object3D[] = []; for (const s of [-1, 1]) { const j = new THREE.Group(), t = this.thing('trap_jaw'); t.scale.z = s; j.add(t); j.userData.s = s; j.position.y = 0.02; g.add(j); jaw.push(j) } g.visible = false; this.scene.add(g); this.traps.push({ g, jaw, d: new Dyn(g) }) }
    const pk = new THREE.Group(); for (const [y, a] of [[0.7, 0.2], [1.15, -0.15], [1.55, 0.1]]) { const b = this.thing('board'); b.scale.set(0.587, 0.82, 0.86); b.position.y = y; b.rotation.z = a; pk.add(b) } this.planks = pk; pk.visible = false; this.scene.add(pk); new Dyn(pk).at(1, 13, 1.2, 14.5)
    const sheet = (t: THREE.Texture, p: { l: number; x: number; y: number; z: number }, w: number, h: number, a: number) => { const g = new THREE.PlaneGeometry(w, h); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t })); m.position.set(p.x, p.y + 0.006, p.z); m.rotation.y = a; this.lvl[p.l].add(m); new Dyn(m).at(p.l, p.x, p.y + 0.35, p.z); m.castShadow = false; this.paper.push(m) }
    NOTES.forEach((n, i) => sheet(noteArt(i), n, 0.17, 0.23, i * 0.9)); DRAWINGS.forEach((d, i) => { const c = crayon(i, '0'); this.drawArt.push(c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sheet(t, d, 0.3, 0.22, 0.3 - i * 0.5) })
  }
  /** новая партия: цифры на рисунках */
  setCode(code: string) { [...code].forEach((n, i) => { const c = crayon(i, n), m = this.paper[NOTES.length + i].material as THREE.MeshLambertMaterial; this.drawArt[i] = c; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m.map?.dispose(); m.map = t; m.needsUpdate = true }) }
  size(w: number, h: number) { this.gl.setPixelRatio(Math.min(devicePixelRatio, 2) * this.scale); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 84 : 70; this.cam.updateProjectionMatrix() }
  throwItem(id: string, x: number, y: number, z: number) { const g = this.items.get(id as ItemId)!.g; this.flying = { g, a: this.cam.localToWorld(new THREE.Vector3(0.2, -0.2, -0.5)), b: new THREE.Vector3(x, y, z), t: 0 } }
  kick(k: number) { this.shake = Math.max(this.shake, k) }
  frame(g: Game, dt: number, face: number) {
    this.t += dt; this.n++; const p = g.p, y = floorY(p.l, p.x, p.z), c = this.cam, out = outside(p.l, p.x, p.z)
    if (p.moving) this.bob += dt * (p.crouch ? 5 : p.run < 1 && !p.tired ? 11 : 7.6); const bob = p.hide < 0 ? Math.sin(this.bob) * 0.022 : Math.sin(this.t * 1.3) * 0.006; this.shake = Math.max(0, this.shake - dt * 1.6)
    let ey = p.hide >= 0 ? LY[p.l] + p.eye : y + p.eye; const j = this.shake * this.shake * 0.03
    c.position.set(p.x + (Math.random() - 0.5) * j, ey + bob + (Math.random() - 0.5) * j, p.z + (Math.random() - 0.5) * j); c.rotation.set(p.pitch, p.yaw, Math.sin(this.bob / 2) * 0.004)
    if (p.hide >= 0 && p.eye > 1) { c.position.x -= Math.sin(p.hideYaw) * 0.36; c.position.z -= Math.cos(p.hideYaw) * 0.36 }
    if (face > 0 && p.hide >= 0 && p.eye < 0.5) { const h = hides[p.hide]; c.position.set(h.sx, LY[p.l] + 1.15, h.sz) }
    this.lvl[0].visible = p.l === 0 || inStair(p.x, p.z) || (p.l === 1 && Math.hypot(p.x - 15.7, p.z - 9) < 5); this.lvl[1].visible = p.l > 0 || inStair(p.x, p.z); this.lvl[2].visible = p.l > 0
    { const inn = p.x > HOUSE.x0 && p.x < HOUSE.x1 && p.z > HOUSE.z0 && p.z < HOUSE.z1, hall = inn && p.x > 14.5 && p.x < 19.5, ajar = g.doors[0].open > 0.02 || g.doors[1].open > 0.02; this.room[1].visible = p.l === 1 ? inn || ajar : hall; this.room[2].visible = p.l === 2 || hall; this.yard.visible = p.l === 1 && (!inn || ajar) }
    const k = Math.min(1, dt * 2); this.fog.density += ((out ? 0.034 : 0.055) - this.fog.density) * k; const bg = this.scene.background as THREE.Color; bg.lerp(new THREE.Color(out ? 0x0a1020 : 0x040509), k); this.fog.color.copy(bg); this.gl.toneMappingExposure = 1.05 * this.bright
    this.torch.intensity += ((p.torch && !(p.hide >= 0 && p.eye < 1) ? 26 * (Math.random() < 0.004 ? 0.35 : 1) : 0) - this.torch.intensity) * Math.min(1, dt * 30); this.torch.shadow.autoUpdate = this.torch.intensity > 0.1
    g.doors.forEach((d, i) => { const q = this.doors[i], a = d.open * d.open * (3 - 2 * d.open) * 1.75 * doors[i].swing; q.g.rotation.y = q.g.userData.y - a; q.d.at(doors[i].l, doors[i].x + (doors[i].axis === 'z' ? doors[i].swing * 0.45 : 0), LY[doors[i].l] + 1.2, doors[i].z + (doors[i].axis === 'x' ? doors[i].swing * 0.45 : 0), dt) })
    for (const it of g.items) {
      const v = this.items.get(it.id)!; v.g.visible = it.st === 'lie' || it.st === 'hand'; if (!v.g.visible) continue
      if (it.st === 'hand') { if (v.g.parent !== this.hand) this.hand.add(v.g); v.g.position.set(0, Math.sin(this.bob) * 0.008, 0); v.g.rotation.set(0.5, it.id === 'bear' ? 0.4 : 0.9, 0.2); v.d.at(p.l, p.x, ey, p.z, dt); v.g.visible = p.hide < 0 || p.eye > 0.5 }
      else { if (v.g.parent !== this.scene) this.scene.add(v.g); const f = this.flying?.g === v.g ? this.flying : null; if (f) { f.t += dt * 2.2; const u = Math.min(1, f.t); v.g.position.lerpVectors(f.a, f.b, u); v.g.position.y += Math.sin(u * Math.PI) * 0.5; v.g.rotation.set(u * 7, u * 4, 0); if (u >= 1) this.flying = null } else { v.g.position.set(it.x, it.y, it.z); v.g.rotation.set(0, it.x * 3 + it.z, 0); if (it.ring !== undefined && it.ring < 0) v.g.position.x += Math.sin(this.t * 90) * 0.006 } v.d.at(it.l, it.x, it.y + 0.15, it.z, dt); v.g.visible = Math.abs(it.l - p.l) < 2 && this.lvl[it.l].visible }
    }
    this.traps.forEach((v, i) => { const q = g.traps[i]; v.g.visible = !!q && this.lvl[q.l].visible; if (!q) return; v.g.position.set(q.x, LY[q.l], q.z); v.d.at(q.l, q.x, LY[q.l] + 0.2, q.z, dt); for (const jw of v.jaw) jw.rotation.x += (-(q.shut ? 1.2 : 0) * jw.userData.s - jw.rotation.x) * Math.min(1, dt * 25) })
    this.boards.forEach((b, i) => { b.visible = i < g.boards }); this.chain.visible = g.chain; this.padlock.visible = g.gateLock; this.crank.visible = g.crank; this.crank.rotation.x = g.winch * 60; this.bars.position.y = LY[0] + g.winch * 1.85; this.safeHole.visible = g.safe
    this.planks.visible = g.nailed >= 0; if (g.nailed >= 0) { const h = g.nailedHide()!; this.planks.position.set(h.x + (h.sx - h.x) * 0.45, LY[h.l], h.z + (h.sz - h.z) * 0.45); this.planks.rotation.y = Math.atan2(h.sx - h.x, h.sz - h.z) }
    const rk = g.g.st === 'sit' || g.rock > 0; this.rock.rotation.x += ((rk ? Math.sin(this.t * (g.rock > 0 ? 3.4 : 1.5)) * 0.13 : 0) - this.rock.rotation.x) * Math.min(1, dt * 4)
    this.tvm.visible = g.tv > 0; if (g.tv > 0) { (this.tvm.material as THREE.MeshBasicMaterial).map!.offset.set(Math.random(), Math.random()); this.fx.position.set(TV.x + 0.5, TV.y + 0.1, TV.z); this.fx.intensity = 1.5 + Math.random() } else this.fx.intensity = 0
    this.steps(g); this.flurry(p.x, y, p.z, dt, out || (p.l === 1 && g.doors[0].open > 0.2 && Math.hypot(p.x - 17.5, p.z - 19) < 5) || (p.l === 1 && g.doors[1].open > 0.2 && Math.hypot(p.x - 24.5, p.z - 6) < 5))
    this.granny.frame(g, dt, c, face, this.n); this.gl.render(this.scene, c)
  }
  private steps(g: Game) { const T = g.tracks, m = new THREE.Matrix4(), q = new THREE.Quaternion(), u = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1); if (T.length === this.gcount && this.n % 60) return; this.gcount = T.length; const s = Math.max(0, T.length - 260); this.feet.count = T.length - s; for (let i = s; i < T.length; i++) { const t = T[i], d = i % 2 ? 0.09 : -0.09; m.compose(new THREE.Vector3(t.x + Math.cos(t.a) * d, -0.012, t.z - Math.sin(t.a) * d), q.setFromAxisAngle(u, t.a), one.setScalar(Math.min(1, (92 - (g.time - t.t)) / 20))); this.feet.setMatrixAt(i - s, m) } this.feet.instanceMatrix.needsUpdate = true }
  private flurry(x: number, y: number, z: number, dt: number, on: boolean) {
    this.snow.visible = on; if (!on) return; const F = this.flakes, P = this.snow.geometry.attributes.position as THREE.BufferAttribute, w = (v: number, n: number) => ((v % n) + n) % n
    for (let i = 0; i < P.count; i++) { F[i * 3] += dt * (1.6 + Math.sin(i) * 0.5); F[i * 3 + 1] -= dt * (1.3 + (i % 7) * 0.12); F[i * 3 + 2] += dt * (0.5 + Math.cos(i * 1.7 + this.t) * 0.4); const X = x - 12 + w(F[i * 3] - x + 12, 24), Z = z - 12 + w(F[i * 3 + 2] - z + 12, 24); P.setXYZ(i, X, outside(1, X, Z) ? w(F[i * 3 + 1], 9) : -60, Z) } P.needsUpdate = true; void y
  }
  /** заставка меню: дом со двора */
  menu(dt: number) { this.t += dt; for (const l of this.lvl) l.visible = true; this.yard.visible = true; this.lvl[0].visible = false; this.cam.position.set(20.5 + Math.sin(this.t * 0.08) * 0.8, 1.75, 29.8); this.cam.lookAt(16.6 + Math.sin(this.t * 0.06) * 0.6, 2.7, 18); this.torch.intensity = 0; this.fog.density = 0.026; (this.scene.background as THREE.Color).set(0x0a1020); this.fog.color.set(0x0a1020); this.gl.toneMappingExposure = 1.15 * this.bright; this.flurry(this.cam.position.x, 0, this.cam.position.z - 6, dt, true); this.items.forEach(i => { i.g.visible = false }); this.traps.forEach(t => { t.g.visible = false }); this.granny.menu(this.t); this.gl.render(this.scene, this.cam) }
}
