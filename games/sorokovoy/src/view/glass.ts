/** Настоящие отражения. Плоское стекло: камера, отражённая в плоскости, рисует в буфер ровно тот кусок кадра, который занят стеклом.
 *  Ручное зеркальце: взгляд назад с широким углом, как в выпуклом. Чайник: взгляд из чайника в комнату, картинка лежит на боку по нормали, как в выпуклом металле, только крупнее настоящего.
 *  За кадр рисуется одно отражение. Если стёкол в кадре два, они обновляются по очереди */
import * as THREE from 'three'
import type { Mirror } from '../sim/map'
export interface Pass { slot: Slot; cam: THREE.PerspectiveCamera; /** что позади плоскости, рисовать нельзя */ plane: THREE.Plane | null }
export class Slot { rt: THREE.WebGLRenderTarget; cam = new THREE.PerspectiveCamera(70, 1, 0.04, 40); /** мир -> место на картинке */ m = new THREE.Matrix4(); pane: Pane | null = null; age = 0; constructor(n: number) { this.rt = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, samples: 0 }); this.cam.matrixAutoUpdate = true } }
export type Kind = 'flat' | 'hand' | 'kettle'
const VS = 'varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec4 vP; uniform mat4 M; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vP = M * w; gl_Position = projectionMatrix * viewMatrix * w; }'
const FS = `varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec4 vP; uniform sampler2D pic; uniform sampler2D frost; uniform mat4 M; uniform int mode; uniform float on, force, mist, warm; uniform vec3 tint;
void main(){ vec2 q; float f = 1.; if (mode == 0) q = vP.xy / vP.w; else if (mode == 1) q = vec2(1. - vUv.x, vUv.y); else q = (M * vec4(normalize(vN), 1.)).xy; 
 vec2 e = min(q, 1. - q); if (mode == 2) f *= smoothstep(0., .12, min(e.x, e.y)); vec3 c = texture2D(pic, clamp(q, .002, .998)).rgb * tint * f * on + tint * .006 * (1. - on);
 if (mist > 0.) { float r = length(vUv - .5) * 1.5, fr = texture2D(frost, vUv * .8).r, k = clamp(mist * 1.7 - (1. - r) * .75 + (fr - .5) * .5, 0., .97); c = mix(c, vec3(.05, .056, .062) * (.6 + fr), k); } gl_FragColor = vec4(c * force, mode == 2 ? .82 * f : 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
/** одно стекло: сетка с нужной раскраской */
export class Pane {
  mat: THREE.ShaderMaterial; slot: Slot | null = null; center = new THREE.Vector3(); n = new THREE.Vector3(0, 0, 1); corners: THREE.Vector3[] = []
  constructor(public mesh: THREE.Mesh, public kind: Kind, frost: THREE.Texture | null, tint = 0xffffff, force = 1, add = false, public src: Mirror | null = null) { this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { pic: { value: null }, frost: { value: frost }, M: { value: new THREE.Matrix4() }, mode: { value: kind === 'flat' ? 0 : kind === 'hand' ? 1 : 2 }, on: { value: 0 }, force: { value: force }, mist: { value: 0 }, warm: { value: 0 }, tint: { value: new THREE.Color(tint) } }, transparent: add || kind === 'kettle', blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !add }); mesh.material = this.mat; mesh.castShadow = false }
  /** плоскость в мире, после того как сетку поставили */
  settle() { this.mesh.updateWorldMatrix(true, false); const g = this.mesh.geometry; g.computeBoundingBox(); const b = g.boundingBox!; this.corners = [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.max.x, b.max.y], [b.min.x, b.max.y]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(this.mesh.matrixWorld)); this.center.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, 0).applyMatrix4(this.mesh.matrixWorld); this.n.set(0, 0, 1).transformDirection(this.mesh.matrixWorld) }
  /** откуда на картинке берётся точка p стекла: та же формула, что в шейдере. Для проверки без видеокарты */
  where(p: THREE.Vector3, normal: THREE.Vector3, uv: THREE.Vector2, eye: THREE.Vector3): [number, number] | null { if (this.kind === 'hand') return [1 - uv.x, uv.y]; const v = this.kind === 'flat' ? new THREE.Vector4(p.x, p.y, p.z, 1) : new THREE.Vector4(normal.x, normal.y, normal.z, 1); v.applyMatrix4(this.slot!.m); return v.w > 0 ? [v.x / v.w, v.y / v.w] : null }
}
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), clip = new THREE.Matrix4(), v = new THREE.Vector3(), v4 = new THREE.Vector4()
/** отражённая камера для плоского стекла. false, если стекла в кадре нет */
export function mirrorCam(eye: THREE.PerspectiveCamera, pane: Pane, S: Slot): boolean {
  const E = eye.getWorldPosition(new THREE.Vector3()), n = pane.n, side = v.subVectors(E, pane.center).dot(n); if (side < 0.02) return false
  // место стекла в кадре
  const vp = new THREE.Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse); let x0 = 1, x1 = -1, y0 = 1, y1 = -1, behind = 0; for (const c of pane.corners) { v4.set(c.x, c.y, c.z, 1).applyMatrix4(vp); if (v4.w < 0.05) { behind++; continue } x0 = Math.min(x0, v4.x / v4.w); x1 = Math.max(x1, v4.x / v4.w); y0 = Math.min(y0, v4.y / v4.w); y1 = Math.max(y1, v4.y / v4.w) } if (behind === 4) return false; if (behind) { x0 = y0 = -1; x1 = y1 = 1 } x0 = Math.max(-1, x0 - 0.02); x1 = Math.min(1, x1 + 0.02); y0 = Math.max(-1, y0 - 0.02); y1 = Math.min(1, y1 + 0.02); if (x1 - x0 < 0.03 || y1 - y0 < 0.03) return false
  const C = S.cam, R = new THREE.Matrix4().extractRotation(eye.matrixWorld), look = new THREE.Vector3(0, 0, -1).applyMatrix4(R).reflect(n); C.position.copy(E).addScaledVector(n, -2 * side); C.up.set(0, 1, 0).applyMatrix4(R).reflect(n); C.lookAt(v.copy(C.position).add(look)); C.updateMatrixWorld(true); C.matrixWorldInverse.copy(C.matrixWorld).invert()
  // отражённый кадр перевёрнут по x: вырезаем из него место стекла и растягиваем на весь буфер
  const a = -x1, b = -x0, sx = 2 / (b - a), sy = 2 / (y1 - y0), P = C.projectionMatrix.copy(eye.projectionMatrix).premultiply(clip.set(sx, 0, 0, -(a + b) / (b - a), 0, sy, 0, -(y0 + y1) / (y1 - y0), 0, 0, 1, 0, 0, 0, 0, 1)); S.m.copy(BIAS).multiply(P).multiply(C.matrixWorldInverse)
  // ближняя плоскость отсечения ложится на стекло (способ Ленгиела)
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, pane.center).applyMatrix4(C.matrixWorldInverse), cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant - 0.004), inv = new THREE.Matrix4().copy(P).invert(), q = new THREE.Vector4(Math.sign(cp.x), Math.sign(cp.y), 1, 1).applyMatrix4(inv), e = P.elements; cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x - e[3]; e[6] = cp.y - e[7]; e[10] = cp.z - e[11]; e[14] = cp.w - e[15]; C.projectionMatrixInverse.copy(P).invert(); return true
}
/** камера, которая смотрит из точки в сторону yaw */
export function wideCam(S: Slot, x: number, y: number, z: number, yaw: number, pitch: number, fov: number, aspect = 1) { const C = S.cam; C.up.set(0, 1, 0); C.fov = fov; C.aspect = aspect; C.near = 0.12; C.updateProjectionMatrix(); C.position.set(x, y, z); C.rotation.set(pitch, yaw, 0, 'YXZ'); C.updateMatrixWorld(true); C.matrixWorldInverse.copy(C.matrixWorld).invert(); S.m.copy(BIAS).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse) }
/** чайник: картинка на боку по нормали. lift - какая нормаль по высоте приходится на середину */
export function bodyMap(S: Slot, k: number, lift: number) { const e = S.cam.matrixWorld.elements; S.m.set(e[0] * k, e[1] * k, e[2] * k, 0.5, 0, k, 0, 0.5 - lift * k, 0, 0, 0, 0, 0, 0, 0, 1) }
