import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import type { Scene } from '../core/level'
/** Плоское зеркало. yaw = 0 смотрит навстречу игроку. */
export function mirror(s: Scene, x: number, y: number, f: number, w: number, h: number, yaw = 0) {
  const m = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: 512, textureHeight: Math.round((512 * h) / w), color: 0xb8c4c0, clipBias: 0.003 })
  m.position.copy(s.w(x, y, f)); m.rotation.y = yaw; s.L.root.add(m); m.updateMatrixWorld()
  // дальние зеркала не рисуются
  s.L.frames.push(() => { m.visible = m.position.distanceTo(s.P.pos) < 24 })
  return m
}
