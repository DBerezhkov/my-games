/** Человекоподобная фигура из вещей things.bin: каждая часть лежит в файле отдельной вещью с началом в суставе, перёд смотрит на +z.
 *  Имена: <кто>_hips _torso _neck _head _arm _fore _hand _thigh _shin _foot. Правая сторона зеркалится из общей вещи, если нет своих _armL и _armR. Лишние части (_jaw, _hat) вешайте сами на figure.n.head */
import * as THREE from 'three'
import type { Dyn, Stage } from './stage'
/** суставы относительно родителя, рост около 1.75. scale меняет всё сразу */
export const HUMAN: Record<string, [string | null, number, number, number]> = { hips: [null, 0, 0.95, 0], torso: ['hips', 0, 0.1, 0], neck: ['torso', 0, 0.46, 0], head: ['neck', 0, 0.09, 0.01], armL: ['torso', 0.19, 0.4, 0], armR: ['torso', -0.19, 0.4, 0], foreL: ['armL', 0, -0.29, 0], foreR: ['armR', 0, -0.29, 0], handL: ['foreL', 0, -0.26, 0], handR: ['foreR', 0, -0.26, 0], thighL: ['hips', 0.1, -0.04, 0], thighR: ['hips', -0.1, -0.04, 0], shinL: ['thighL', 0, -0.43, 0], shinR: ['thighR', 0, -0.43, 0], footL: ['shinL', 0, -0.42, 0], footR: ['shinR', 0, -0.42, 0] }
/** углы в радианах. lean вперёд +, рука вперёд -, локоть -, бедро вперёд -, колено +. drop - присесть, м. swing - размах шага */
export interface Pose { drop: number; lean: number; head: number; look: number; tilt: number; armL: number; armR: number; foreL: number; foreR: number; spread: number; thigh: number; shin: number; swing: number; /** рука ходит при шаге */ sway: number }
export const STAND: Pose = { drop: 0, lean: 0.03, head: 0, look: 0, tilt: 0, armL: 0, armR: 0, foreL: -0.12, foreR: -0.12, spread: 0.06, thigh: 0, shin: 0, swing: 0.5, sway: 0.7 }
export const SIT: Pose = { ...STAND, drop: 0.48, thigh: -1.5, shin: 1.5, armL: -0.5, armR: -0.5, foreL: -0.9, foreR: -0.9, swing: 0 }
export const REACH: Pose = { ...STAND, lean: 0.12, armL: -1.45, armR: -1.45, foreL: -0.3, foreR: -0.3, spread: 0.18, swing: 0.6, sway: 0 }
export class Figure {
  root = new THREE.Group(); n: Record<string, THREE.Object3D> = {}; cur: Pose = { ...STAND }; dyn: Dyn[] = []; t = Math.random() * 9; private ph = 0; private y0: number
  constructor(private stage: Stage, who: string, public scale = 1, joints = HUMAN) {
    for (const [k, [up, x, y, z]] of Object.entries(joints)) { const g = this.n[k] = new THREE.Group(); g.position.set(x, y, z); (up ? this.n[up] : this.root).add(g); const own = `${who}_${k}`, both = own.replace(/[LR]$/, ''), name = stage.lib.has(own) ? own : stage.lib.has(both) ? both : ''; if (!name) continue; const m = stage.make(name); if (name === both && k.endsWith('R')) m.g.scale.x = -1; g.add(m.g); this.dyn.push(m.d) }
    this.y0 = this.n.hips.position.y; this.root.scale.setScalar(scale); this.root.traverse(o => { o.frustumCulled = false }); stage.scene.add(this.root)
  }
  /** плавно перейти в позу. speed м/с двигает ноги, k - быстрота перехода */
  pose(P: Pose, dt: number, speed = 0, k = 7) {
    this.t += dt; this.ph += speed / this.scale * dt * (speed > 3 ? 3 : 4.2); const c = this.cur, q = Math.min(1, dt * k); for (const i of Object.keys(c) as (keyof Pose)[]) c[i] += (P[i] - c[i]) * q; const N = this.n, w = Math.min(1, speed / 1.2), s = Math.sin(this.ph) * c.swing * w, s2 = Math.cos(this.ph) * w, br = Math.sin(this.t * 1.6) * 0.015
    N.hips.position.y = this.y0 - c.drop + Math.abs(s2) * 0.02; N.hips.rotation.set(c.lean * 0.25, 0, s * 0.08); N.torso.rotation.set(c.lean * 0.75 + br, s * 0.12, -s * 0.06); N.neck.rotation.x = c.head * 0.4; N.head.rotation.set(c.head * 0.6, c.look, c.tilt); N.armL.rotation.set(c.armL + s * c.sway, 0, c.spread); N.armR.rotation.set(c.armR - s * c.sway, 0, -c.spread); N.foreL.rotation.x = c.foreL - Math.max(0, s) * 0.4 * c.sway; N.foreR.rotation.x = c.foreR - Math.max(0, -s) * 0.4 * c.sway
    N.thighL.rotation.x = c.thigh - c.lean * 0.25 - s; N.thighR.rotation.x = c.thigh - c.lean * 0.25 + s; N.shinL.rotation.x = c.shin + Math.max(0, s2) * c.swing; N.shinR.rotation.x = c.shin + Math.max(0, -s2) * c.swing; N.footL.rotation.x = -(N.thighL.rotation.x + N.shinL.rotation.x) * 0.8; N.footR.rotation.x = -(N.thighR.rotation.x + N.shinR.rotation.x) * 0.8
  }
  at(x: number, y: number, z: number, yaw: number, dt = 1) { this.root.position.set(x, y, z); this.root.rotation.set(0, yaw, 0); for (const d of this.dyn) d.at(x, y + 1, z, dt) }
  /** поимка: лицо в лицо. t - секунд с поимки, gap - расстояние до глаз, up - где лицо относительно сустава головы */
  grab(cam: THREE.PerspectiveCamera, yaw: number, t: number, dt: number, gap = 0.4, up = 0.1) {
    this.root.visible = true; this.pose(REACH, dt, 0, 30); const N = this.n, d = 1.1 - (1.1 - gap) * Math.min(1, t * 5), fx = -Math.sin(yaw), fz = -Math.cos(yaw); N.head.rotation.set(Math.sin(this.t * 39) * 0.04, Math.sin(this.t * 31) * 0.05, Math.sin(this.t * 25) * 0.1); this.root.rotation.set(0, Math.atan2(-fx, -fz), 0); this.root.position.set(0, 0, 0); this.root.updateMatrixWorld(true); const p = new THREE.Vector3(0, up, 0.1).applyMatrix4(N.head.matrixWorld); this.root.position.set(cam.position.x + fx * d - p.x, cam.position.y - 0.02 - p.y, cam.position.z + fz * d - p.z); for (const q of this.dyn) q.at(cam.position.x, cam.position.y, cam.position.z, dt)
  }
}
