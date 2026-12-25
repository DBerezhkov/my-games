/** Модели и материалы по манифесту. Нет файла или вещи: рисуется простая замена, игра идёт дальше. */
import { PROP, type PropKind } from '@fifth/shared/map'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { lit, type Lit } from './light'
type Desc = { map?: string, color?: string, emissive?: string, rough?: number, metal?: number, opacity?: number, alphaTest?: number, double?: boolean }
export const FILES = { props: 'models/props.glb', characters: 'models/characters.glb', materials: 'models/materials.json' }
const at = (p: string) => new URL(p, document.baseURI).href
let desc: Record<string, Desc> = {}; const nodes = new Map<string, T.Object3D>(), texs = new Map<string, T.Texture>(), mats = new Map<string, T.Material>()
export const failed: string[] = [], pivots: number[][] = []
export async function load(step: (k: number) => void) {
  let n = 0; const done = () => step(++n / 3); const gl = new GLTFLoader()
  await Promise.all([fetch(at(FILES.materials)).then(r => r.json()).then(j => { desc = j }).catch(() => failed.push(FILES.materials)).then(done), ...[FILES.props, FILES.characters].map(f => gl.loadAsync(at(f)).then(g => { for (const c of [...g.scene.children]) nodes.set(c.userData.name ?? c.name, c); const p = nodes.get('panel'); if (p && f === FILES.props) for (const c of [...p.children]) { const n = String(c.userData.name ?? c.name); if (/crank/.test(n)) { pivots.push(c.position.toArray()); c.removeFromParent(); c.position.set(0, 0, 0); nodes.set('panel.crank' + (pivots.length - 1), c) } } }).catch(() => failed.push(f)).then(done))])
}
export function tex(file: string, srgb = true): T.Texture { let t = texs.get(file); if (!t) { t = new T.TextureLoader().load(at(file)); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.flipY = false; if (srgb) t.colorSpace = T.SRGBColorSpace; texs.set(file, t) } return t }
/** Материал по имени из модели. Один и тот же набор свойств переиспользуется. */
export function mat(name: string, o: Lit = {}, key = ''): T.Material {
  const id = name + '|' + key; let m = mats.get(id); if (m) return m; const d = desc[name] ?? {}, shiny = (d.rough ?? 0.9) < 0.6
  const p: T.MeshPhongMaterialParameters = { color: d.color ?? 0xffffff, vertexColors: true, side: d.double ? T.DoubleSide : T.FrontSide, transparent: (d.opacity ?? 1) < 1, opacity: d.opacity ?? 1, alphaTest: d.alphaTest ?? 0 }; if (d.map) p.map = tex(d.map); if (d.emissive) { p.emissive = new T.Color(d.emissive); p.emissiveIntensity = name === 'dial' ? 0.6 : 1.1 }
  m = shiny ? new T.MeshPhongMaterial({ ...p, specular: 0x55666c, shininess: 12 + 70 * (1 - (d.rough ?? 0.5)) }) : new T.MeshLambertMaterial(p); m.name = name; mats.set(id, lit(m, { ...o, always: o.always || name === 'glow' || name === 'red' })); return m
}
export type Piece = { g: T.BufferGeometry, m: string, at: T.Matrix4 }
const pieces = new Map<string, Piece[]>()
/** Вещь как список сеток по материалам. */
export function parts(name: string): Piece[] {
  let l = pieces.get(name); if (l) return l; l = []; const n = nodes.get(name) ?? nodes.get(name.replace(/\./g, '')); if (n) { n.updateMatrixWorld(true); const inv = n.matrixWorld.clone().invert(); n.traverse(o => { const s = o as T.Mesh; if (s.isMesh) l!.push({ g: s.geometry, m: (s.material as T.Material).name, at: inv.clone().multiply(s.matrixWorld) }) }) } else l = fallback(name); pieces.set(name, l); return l
}
export const has = (name: string) => nodes.has(name) || nodes.has(name.replace(/\./g, ''))
export const node = (name: string) => nodes.get(name) ?? nodes.get(name.replace(/\./g, ''))
function paint(g: T.BufferGeometry, c: number) { const k = new T.Color(c), n = g.attributes.position!.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g }
const box = (w: number, h: number, d: number, y: number, c: number, x = 0, z = 0) => paint(new T.BoxGeometry(w, h, d).translate(x, y, z), c)
function fallback(name: string): Piece[] {
  const one = (g: T.BufferGeometry): Piece => ({ g, m: 'flat', at: new T.Matrix4() }), s = PROP[name.split('.')[0] as PropKind]; if (s) return [one(box(s.w, s.h, s.d, s.h / 2, 0x776658))]; if (name.startsWith('item.')) return [one(box(0.28, 0.16, 0.2, 0.08, 0xc8a060))]; if (name.startsWith('tree')) return [one(box(0.3, 2, 0.3, 1, 0x4a3a2c)), one(paint(new T.ConeGeometry(1.6, 5, 8).translate(0, 4, 0), 0x14292b))]; if (name === 'door') return [one(box(1.6, 2.1, 0.07, 1.05, 0x776658, 0.8))]; if (name === 'gateleaf') return [one(box(3, 2.4, 0.08, 1.2, 0x55605e, 1.5))]; if (name === 'window') return [one(box(1.5, 1.1, 0.06, 0, 0x34454d))]
  const h = { marcus: 0xb0502c, emily: 0xd8d0bc, jake: 0x34588c, sofia: 0x2c4c38, monster: 0x9a9488 }[name.split('.')[0]!]; if (h !== undefined) { const p = name.split('.')[1]!, big = name.startsWith('monster') ? 1.35 : 1, limb = (l: number, r: number, c = h) => one(paint(new T.CapsuleGeometry(r, l * big, 4, 10).translate(0, -l * big / 2, 0), c)); if (p === 'head') return [one(paint(new T.SphereGeometry(0.16, 16, 12).translate(0, 0.17, 0), name.startsWith('monster') ? 0x141414 : 0xc89878))]; if (p === 'torso') return [one(paint(new T.CapsuleGeometry(0.2, 0.24 * big, 4, 12).translate(0, 0.24 * big, 0), h))]; if (p === 'pelvis') return [one(paint(new T.SphereGeometry(0.19, 12, 8), 0x2c3438))]; if (p.startsWith('arm')) return [limb(0.28, 0.07)]; if (p.startsWith('fore')) return [limb(0.3, 0.06)]; if (p.startsWith('thigh')) return [limb(0.43, 0.09, 0x2c3438)]; return [limb(0.42, 0.075, 0x22282a)] } return []
}
/** Обычная группа сеток, для одиночных вещей. */
export function thing(name: string, o: Lit = {}, key = ''): T.Group { const g = new T.Group(); for (const p of parts(name)) { const m = new T.Mesh(p.g, mat(p.m, o, key)); m.applyMatrix4(p.at); m.castShadow = true; g.add(m) } return g }
