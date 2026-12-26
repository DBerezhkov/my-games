/** Полудница: 2.4 м, длинные руки, серп. Тени у неё нет, это заметно на земле */
import * as THREE from 'three'
import { Figure, type Pose, REACH, STAND } from '../../../../shared/horror/figure'
import type { Stage } from '../../../../shared/horror/stage'
import type { Game } from '../sim/game'
const J: Record<string, [string | null, number, number, number]> = { hips: [null, 0, 1.16, 0], torso: ['hips', 0, 0.1, 0], neck: ['torso', 0, 0.62, 0], head: ['neck', 0, 0.12, 0.01], armL: ['torso', 0.185, 0.54, 0], armR: ['torso', -0.185, 0.54, 0], foreL: ['armL', 0, -0.46, 0], foreR: ['armR', 0, -0.46, 0], handL: ['foreL', 0, -0.42, 0], handR: ['foreR', 0, -0.42, 0], thighL: ['hips', 0.1, 0, 0], thighR: ['hips', -0.1, 0, 0], shinL: ['thighL', 0, -0.4, 0], shinR: ['thighR', 0, -0.4, 0], footL: ['shinL', 0, -0.4, 0], footR: ['shinR', 0, -0.4, 0] }
const P = (o: Partial<Pose>): Pose => ({ ...STAND, swing: 0.12, sway: 0.25, ...o })
export const POSES = { stand: P({ spread: 0.07, foreR: -0.35 }), watch: P({ head: 0.12, tilt: 0.22, foreR: -0.6, armR: -0.1 }), walk: P({ lean: 0.06, foreR: -0.5 }), hunt: P({ lean: 0.24, head: -0.1, armL: -1.15, armR: -1.75, foreL: -0.45, foreR: -0.7, spread: 0.16, sway: 0.1 }), tear: P({ lean: 0.2, armL: -2.3, armR: -2.2, foreL: -0.7, foreR: -0.8, spread: 0.2, sway: 0 }), talk: P({ lean: 0.18, head: 0.2, tilt: -0.25, armL: -1.1, foreL: -1.5, foreR: -0.4 }) }
export class Her {
  f: Figure; jaw: THREE.Object3D; private open = 0; seen = 0; private t = 0
  constructor(stage: Stage) {
    this.f = new Figure(stage, 'pol', 1, J); const j = stage.make('pol_jaw'), s = stage.make('pol_serp'); this.jaw = j.g; this.f.n.head.add(j.g); s.g.position.set(0, -0.09, 0.02); s.g.rotation.set(1.35, 0, 0); this.f.n.handR.add(s.g); this.f.dyn.push(j.d, s.d); this.f.root.visible = false; this.f.root.traverse(o => { o.castShadow = false })
  }
  get head() { return this.f.n.head.getWorldPosition(new THREE.Vector3()) }
  private mouth(k: number, dt: number) { this.open += (k - this.open) * Math.min(1, dt * 9); this.jaw.position.set(0, -0.055 * this.open, 0.004 * this.open); this.jaw.rotation.x = 0.30 * this.open }
  frame(g: Game, dt: number, face: number, cam: THREE.PerspectiveCamera) {
    const h = g.her, f = this.f; this.t += dt; if (face > 0) { f.root.scale.setScalar(1); this.mouth(face > 0.12 ? 1 : 0, dt); f.grab(cam, g.p.yaw, face, dt, 0.46, 0.13); f.cur.lean = REACH.lean; return }
    const on = !['none', 'gone'].includes(h.st); this.seen = Math.max(0, Math.min(1, this.seen + (on ? dt * 1.6 : -dt * 3))); f.root.visible = this.seen > 0.01; if (!f.root.visible) return
    const q = h.st === 'hunt' ? POSES.hunt : h.st === 'tear' && h.speed < 0.3 ? POSES.tear : h.st === 'talk' ? POSES.talk : h.st === 'edge' || h.st === 'greet' || h.st === 'stare' ? POSES.watch : h.speed > 0.3 ? POSES.walk : POSES.stand
    f.pose(q, dt, Math.min(2.2, h.speed), 5); if (q === POSES.tear) { const b = Math.abs(Math.sin(this.t * 7)); f.n.armL.rotation.x += b * 0.5; f.n.armR.rotation.x += Math.abs(Math.cos(this.t * 6)) * 0.5 } if (h.st !== 'hunt' && Math.sin(this.t * 0.9) > 0.93) f.n.head.rotation.z += 0.25
    f.n.hips.rotation.x += Math.sin(this.t * 2.1) * 0.012 * (1 + h.speed); this.mouth(h.st === 'hunt' ? 0.55 : 0, dt); f.at(h.x, 0, h.z, h.yaw, dt); const v = this.seen; f.root.scale.set(0.15 + 0.85 * v, 1.25 - 0.25 * v, 0.15 + 0.85 * v)
  }
}
