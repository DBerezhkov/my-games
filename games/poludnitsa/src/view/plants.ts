/** Листва и рожь: плоские рисунки, поставленные густо. Крона - набор веток внутри того же эллипсоида, который бросает тень */
import * as THREE from 'three'
import type { Part } from '../../../../shared/things'
import { Rng } from '../../../../shared/horror/world'
/** один лист рисунка: середина, стороны u и v, нормаль для света */
function card(p: { pos: number[]; nor: number[]; uv: number[]; col: number[]; idx: number[] }, c: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, n: THREE.Vector3, k = 1, low = 1) { const s = p.pos.length / 3, face = new THREE.Vector3().crossVectors(u, v), f = face.dot(n) < 0; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.pos.push(c.x + u.x * a + v.x * b, c.y + u.y * a + v.y * b, c.z + u.z * a + v.z * b); p.nor.push(n.x, n.y, n.z); p.uv.push((a + 1) / 2, (b + 1) / 2); const q = b < 0 ? k * low : k; p.col.push(q, q, q) } p.idx.push(...(f ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]).map(i => i + s)) }
const empty = () => ({ pos: [] as number[], nor: [] as number[], uv: [] as number[], col: [] as number[], idx: [] as number[] }), part = (m: string, p: ReturnType<typeof empty>): Part => ({ m, pos: new Float32Array(p.pos), nor: new Float32Array(p.nor), uv: new Float32Array(p.uv), col: new Float32Array(p.col), idx: new Uint16Array(p.idx) })
export function crown(m: string, n: number, size: number, r: number, y0: number, y1: number, seed: number): Part {
  const R = new Rng(seed), p = empty(), cy = (y0 + y1) / 2, ry = (y1 - y0) / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z); for (let i = 0; i < n; i++) { const t = Math.acos(1 - 2 * (i + 0.5) / n), a = i * 2.39996, q = 0.55 + 0.33 * R.next(), o = V(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)), c = V(o.x * r * q, cy + o.y * ry * q, o.z * r * q), g = V(o.x + (R.next() - 0.5) * 1.3, o.y * 0.6 + (R.next() - 0.5) * 1.1, o.z + (R.next() - 0.5) * 1.3).normalize(), u = V(0, 1, 0).cross(g).normalize(), v = V(0, 0, 0).crossVectors(g, u); card(p, c, u.multiplyScalar(size * (0.8 + R.next() * 0.4)), v.multiplyScalar(size * (0.8 + R.next() * 0.4)), V(o.x, o.y * 0.7 + 0.45, o.z).normalize(), 0.62 + 0.38 * q + 0.1 * o.y) } return part(m, p)
}
/** пучок: crosses рисунков крест-накрест от земли, ширина w, высота h */
export function tuft(m: string, crosses: number, w: number, h: number): Part { const p = empty(); for (let i = 0; i < crosses; i++) { const a = i / crosses * Math.PI + 0.3, u = new THREE.Vector3(Math.cos(a) * w / 2, 0, Math.sin(a) * w / 2); card(p, new THREE.Vector3(Math.sin(i * 2) * 0.1, h / 2, Math.cos(i * 2) * 0.1), u, new THREE.Vector3(0, h / 2, 0), new THREE.Vector3(-Math.sin(a) * 0.25, 0.97, Math.cos(a) * 0.25), 1, 0.45) } return part(m, p) }
/** материал травы: качается, расступается, с изнанки не чернеет */
export const wind = { uT: { value: 0 }, uA: { value: new THREE.Vector3(0, 0, -99) }, uB: { value: new THREE.Vector3(0, 0, -99) } }
export function plant(map: THREE.Texture | undefined, sway: number) {
  const q = new THREE.MeshPhongMaterial({ map: map ?? null, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, specular: 0x0a0806, shininess: 4 }); q.customProgramCacheKey = () => 'plant' + sway
  q.onBeforeCompile = s => { Object.assign(s.uniforms, wind); s.vertexShader = 'attribute vec3 glow; varying vec3 vGlow; uniform float uT; uniform vec3 uA; uniform vec3 uB;\nvec2 aside(vec3 who, vec2 at) { vec2 d = at - who.xy; float l = length(d); return d / max(l, 0.05) * who.z * max(0.0, 1.0 - l / 1.3); }\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vGlow = glow;
#ifdef USE_INSTANCING
vec2 at = instanceMatrix[3].xz; float up = max(0.0, position.y); vec2 sw = vec2(sin(uT * 1.7 + at.x * 0.45 + at.y * 0.3) + 0.4 * sin(uT * 4.1 + at.x * 1.7), 0.5 * sin(uT * 1.3 + at.y * 0.5)) * ${sway.toFixed(3)} * up; sw += (aside(uA, at) + aside(uB, at)) * up * 0.55; transformed += transpose(mat3(instanceMatrix)) * vec3(sw.x, -0.35 * dot(sw, sw), sw.y);
#endif`); s.fragmentShader = 'varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nirradiance += vGlow * PI;') }
  return q
}
