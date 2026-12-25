import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { floorY, roofY } from '../sim/map'
import type { Hunter } from '../sim/game'
import { probe } from './cave'
/** всё, что двигается: свет берём из карты под ногами */
export class Dyn {
  light = new THREE.DataTexture(new Float32Array([0, 0, 0, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); private cur = [0, 0, 0]; private goal = [0, 0, 0]; private mats = new Map<THREE.Material, THREE.Material>(); first = true
  constructor(root: THREE.Object3D) { this.light.needsUpdate = true; root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const q = m.material as THREE.MeshPhongMaterial; if (!q.isMeshPhongMaterial) return; let c = this.mats.get(q) as THREE.MeshPhongMaterial; if (!c) { c = q.clone(); c.lightMap = this.light; c.lightMapIntensity = Math.PI; this.mats.set(q, c) } m.material = c; m.castShadow = m.receiveShadow = true; const g = m.geometry; if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)) }) }
  at(x: number, z: number, dt = 1) { probe(x, z, this.goal); const k = this.first ? 1 : Math.min(1, dt * 6), d = this.light.image.data as Float32Array; this.first = false; let ch = false; for (let i = 0; i < 3; i++) { const v = this.cur[i] + (this.goal[i] - this.cur[i]) * k; if (Math.abs(v - this.cur[i]) > 1e-5) ch = true; this.cur[i] = v; d[i] = v } if (ch) this.light.needsUpdate = true }
}
const NODES = ['hips', 'torso', 'neck', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR']
let model: THREE.Object3D | null = null
export async function loadEater(url: string) {
  const g = await new GLTFLoader().loadAsync(url), M = new Map<string, THREE.Material>()
  g.scene.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const n = (m.material as THREE.Material).name; if (!M.has(n)) M.set(n, new THREE.MeshPhongMaterial({ vertexColors: true, color: n === 'cloth' ? 0xffffff : 0x9c948c, side: n === 'cloth' ? THREE.DoubleSide : THREE.FrontSide, shininess: n === 'cloth' ? 2 : 26, specular: n === 'cloth' ? 0 : 0x2a2622 })); m.material = M.get(n)! })
  for (const k of NODES) if (!g.scene.getObjectByName(k)) throw new Error('в модели нет узла ' + k); model = g.scene
}
interface Pose { drop: number; lean: number; head: number; arm: number; fore: number; spread: number; thigh: number; shin: number; swing: number; roll: number }
const STAND: Pose = { drop: 0.04, lean: 0.22, head: -0.25, arm: -0.35, fore: -0.35, spread: 0.10, thigh: -0.22, shin: 0.35, swing: 0.5, roll: 0 }
/** на четвереньках: так лазят в низких ходах и так гонятся */
const CRAWL: Pose = { drop: 0.36, lean: 1.28, head: -1.05, arm: -1.35, fore: -0.25, spread: 0.22, thigh: -1.15, shin: 1.75, swing: 0.75, roll: 0 }
const SNIFF: Pose = { drop: -0.02, lean: 0.24, head: -0.45, arm: -0.75, fore: -0.9, spread: 0.25, thigh: -0.3, shin: 0.5, swing: 0, roll: 0 }
const LISTEN: Pose = { ...STAND, lean: 0.4, head: -0.5, arm: -0.2, fore: -0.7 }
const SQUAT: Pose = { drop: 0.44, lean: 0.75, head: -0.55, arm: -0.95, fore: -0.6, spread: 0.12, thigh: -1.75, shin: 2.35, swing: 0, roll: 0 }
const GRAB: Pose = { drop: 0, lean: 0.12, head: -0.1, arm: -1.45, fore: -0.35, spread: 0.3, thigh: -0.1, shin: 0.2, swing: 0, roll: 0 }
export class Eater {
  root = new THREE.Group(); n: Record<string, THREE.Object3D> = {}; private y0 = 0; private dyn: Dyn; private cur: Pose = { ...STAND }; private ph = Math.random() * 6; private t = Math.random() * 9; private tw = 0; private tilt = 0; private twt = 0; private face: THREE.Mesh; private open = 0
  constructor() { const m = model!.clone(true); this.root.add(m); for (const k of NODES) this.n[k] = m.getObjectByName(k)!; this.y0 = this.n.hips.position.y; this.face = this.n.head as THREE.Mesh; if (this.face.morphTargetInfluences) this.face.morphTargetInfluences = [...this.face.morphTargetInfluences]; this.dyn = new Dyn(m); this.root.traverse(o => { o.frustumCulled = false }) }
  private morph(v: number) { this.open = v; if (this.face.morphTargetInfluences) this.face.morphTargetInfluences[0] = v }
  private pose(P: Pose, dt: number, speed: number, k = 7) {
    const c = this.cur, q = Math.min(1, dt * k); for (const i of Object.keys(c) as (keyof Pose)[]) c[i] += (P[i] - c[i]) * q; const N = this.n, w = Math.min(1, speed / 1.2), s = Math.sin(this.ph) * c.swing * w, s2 = Math.cos(this.ph) * w, br = Math.sin(this.t * 1.7) * 0.02
    N.hips.position.y = this.y0 - c.drop + Math.abs(s2) * 0.03; N.hips.rotation.set(c.lean * 0.25, 0, s * 0.12); N.torso.rotation.set(c.lean * 0.75 + br, s * 0.12, -s * 0.10)
    if ((this.twt -= dt) < 0) { this.twt = 0.15 + Math.random() * 1.8; this.tw = (Math.random() - 0.5) * 0.9; this.tilt = (Math.random() - 0.5) * 0.7 } const h = N.head.rotation, e = Math.min(1, dt * 16); h.x += (c.head + br - h.x) * e; h.y += (this.tw * (1 - w * 0.5) - h.y) * e; h.z += (this.tilt - h.z) * e; N.neck.rotation.x = c.head * 0.4
    N.armL.rotation.set(c.arm + s, 0, c.spread); N.armR.rotation.set(c.arm - s, 0, -c.spread); N.foreL.rotation.x = c.fore - Math.max(0, s) * 0.5; N.foreR.rotation.x = c.fore - Math.max(0, -s) * 0.5; N.handL.rotation.x = N.handR.rotation.x = c.lean > 1 ? -0.5 : 0
    N.thighL.rotation.x = c.thigh - c.lean * 0.25 - s; N.thighR.rotation.x = c.thigh - c.lean * 0.25 + s; N.shinL.rotation.x = c.shin + Math.max(0, s2) * 0.5; N.shinR.rotation.x = c.shin + Math.max(0, -s2) * 0.5
  }
  frame(h: Hunter, dt: number, seen: boolean) {
    this.t += dt; this.ph += h.speed * dt * (h.speed > 3 ? 3 : 4.2); this.root.visible = seen; if (!seen) return
    const low = h.low || roofY(h.x, h.z) - floorY(h.x, h.z) < 1.9, P = h.st === 'hunt' || low || h.st === 'trail' ? CRAWL : h.st === 'sniff' ? SNIFF : h.st === 'listen' || h.st === 'search' ? LISTEN : STAND; this.pose(P, dt, h.speed, h.st === 'hunt' ? 14 : 7); this.morph(this.open + ((h.st === 'hunt' ? 0.55 : h.st === 'sniff' ? 0.12 + 0.12 * Math.sin(this.t * 9) : 0) - this.open) * Math.min(1, dt * 9)); this.root.position.set(h.x, floorY(h.x, h.z), h.z); this.root.rotation.set(0, h.yaw, 0); this.dyn.at(h.x, h.z, dt)
  }
  /** лицо в лицо: раскрывает рот перед глазами */
  grab(cam: THREE.PerspectiveCamera, yaw: number, t: number, dt: number) {
    this.t += dt; this.root.visible = true; this.cur = { ...GRAB }; this.tw = this.tilt = 0; this.twt = 9; this.pose(GRAB, 1, 0); const N = this.n, d = 0.95 - 0.58 * Math.min(1, t * 5), f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); this.morph(t < 0.25 ? t * 4 : t < 2.4 ? 0.9 + 0.1 * Math.sin(this.t * 40) : 0.4); N.head.rotation.set(-0.1 + Math.sin(this.t * 39) * 0.04, Math.sin(this.t * 31) * 0.05, Math.sin(this.t * 25) * 0.12); this.root.rotation.set(0, Math.atan2(-f.x, -f.z), 0); this.root.position.set(cam.position.x, cam.position.y - 1.6, cam.position.z); this.root.updateMatrixWorld(true)
    const p = new THREE.Vector3(0, 0.10, 0.15).applyMatrix4(this.face.matrixWorld); this.root.position.x += cam.position.x + f.x * d - p.x; this.root.position.y += cam.position.y - 0.02 - p.y; this.root.position.z += cam.position.z + f.z * d - p.z; this.dyn.at(cam.position.x, cam.position.z, dt)
  }
  /** спит, свернувшись на боку */
  sleep(x: number, z: number, yaw: number) { const N = this.n; this.pose({ drop: 0, lean: 0.9, head: 0.35, arm: -0.9, fore: -1.6, spread: 0.05, thigh: -1.7, shin: 2.1, swing: 0, roll: 0 }, 9, 0); N.head.rotation.set(0.35, 0, 0); this.root.rotation.set(0, yaw, Math.PI / 2, 'YXZ'); const y = floorY(x, z) + 0.24; this.root.position.set(x + Math.cos(yaw) * this.y0 * 0.95, y, z - Math.sin(yaw) * this.y0 * 0.95); this.root.userData.y = y; this.dyn.at(x, z) }
  breathe(t: number, i: number) { this.n.torso.scale.setScalar(1 + 0.022 * Math.sin(t * 1.1 + i * 2)) }
  /** сидит у огня на заставке */
  squat(x: number, z: number, yaw: number, dt: number) { this.t += dt; this.root.visible = true; this.pose(SQUAT, dt, 0); this.morph(0.05); this.root.position.set(x, floorY(x, z), z); this.root.rotation.set(0, yaw, 0); this.dyn.at(x, z, dt) }
}
