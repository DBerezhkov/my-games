/** Лист моделей без браузера: LOOK_OUT=лист.png npx tsx tools/lookmodels.ts "marcus@0" "marcus@90" "props:car" "top:item.fuse"
 *  Герой собирается из частей; "@градусы" - поворот, "+2" - аксессуар, "!" - поза бега. */
import { existsSync, readFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { draw, image, sheet } from './raster'
const P = 'apps/client/public/'; (globalThis as any).self = globalThis
const load = async (f: string) => { const b = readFileSync(P + 'models/' + f), out: Record<string, THREE.Object3D> = {}; const g = await new GLTFLoader().parseAsync(new Uint8Array(b).buffer, ''); g.scene.traverse(o => { if (o.userData.name) out[o.userData.name] = o }); return out }
const def = JSON.parse(readFileSync(P + 'models/materials.json', 'utf8')), mats: Record<string, THREE.Material> = {}, W = +(process.env.LOOK_W ?? 300), H = +(process.env.LOOK_H ?? 440)
for (const [k, m] of Object.entries<any>(def)) { const o: any = { color: m.color ?? '#ffffff', specular: new THREE.Color(1, 1, 1).multiplyScalar((1 - (m.rough ?? 1)) * 0.25), shininess: 2 + (1 - (m.rough ?? 1)) * 60 }; if (m.map && existsSync(P + m.map)) o.map = await image(k, P + m.map); if (m.alphaTest) o.alphaTest = m.alphaTest; if (m.double) o.side = THREE.DoubleSide; const q: any = m.emissive && k !== 'dial' ? new THREE.MeshBasicMaterial({ color: m.emissive }) : new THREE.MeshPhongMaterial(o); q.lightMap = { image: { width: 1, data: [0.3, 0.33, 0.4] } }; mats[k] = q }
// растеризатор читает v снизу вверх, в GLB он сверху вниз
const dress = (o: THREE.Object3D) => { o.traverse((c: any) => { if (c.isMesh) { const u = c.geometry.attributes.uv; if (!c.geometry.userData.f) { c.geometry.userData.f = 1; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)) } c.material = mats[c.material.name] ?? (console.log('нет материала', c.material.name), mats.flat); if (c.material.isMeshBasicMaterial) c.material = c.material } }); return o }
const chars = existsSync(P + 'models/characters.glb') ? await load('characters.glb') : {}, props = existsSync(P + 'models/props.glb') ? await load('props.glb') : {}
function hero(n: string, acc: string | undefined, run: boolean) {
  const big = n === 'monster', J = big ? { hip: 1.14, w: 0.12, L: [0.3, 0.6], R: [-0.26, 0.46], arm: 0.52, thigh: 0.57, neck: 0.66 } : { hip: 0.92, w: 0.1, L: [0.21, 0.42], R: [-0.21, 0.42], arm: 0.28, thigh: 0.43, neck: 0.48 }, get = (p: string) => chars[`${n}.${p}`]!.clone(), g = new THREE.Group(), pel = get('pelvis'), t = get('torso'), h = get('head'); pel.position.y = J.hip; g.add(pel); t.position.y = J.w; pel.add(t); h.position.y = J.neck; if (big) h.position.z = 0.04; t.add(h)
  for (const [s, k] of [['L', 1], ['R', -1]] as const) { const a = get('arm' + s), f = get('fore' + s), th = get('thigh' + s), sh = get('shin' + s); a.position.set(J[s][0]!, J[s][1]!, 0); f.position.y = -J.arm; a.add(f); t.add(a); th.position.set(0.1 * k, 0, 0); sh.position.y = -J.thigh; th.add(sh); pel.add(th); a.rotation.z = 0.12 * k; if (big) { f.rotation.x = -0.35 } if (run) { a.rotation.x = 0.8 * k; f.rotation.x = -1.5; th.rotation.x = -0.9 * k; sh.rotation.x = k > 0 ? 1.2 : 0.4; t.rotation.x = 0.15 } }
  if (acc) (acc === '0' || acc === '3' ? t : h).add(chars['acc.' + acc]!.clone()); return g
}
const tiles: Buffer[] = []
for (const q of process.argv.slice(2)) {
  const m = /^(?:(props|top|pic):)?([\w.]+)(?:\+(\d))?(!?)(?:@(-?\d+))?(\^?)$/.exec(q)!, s = new THREE.Scene(), o = dress(m[1] ? props[m[2]!]!.clone() : hero(m[2]!, m[3], !!m[4])); o.rotation.y = (+(m[5] ?? 0)) * Math.PI / 180; const w = new THREE.Group(); w.add(o); s.add(w); s.updateMatrixWorld(true)
  const b = new THREE.Box3().setFromObject(m[6] ? ((o as any).getObjectByProperty('isMesh', true), (() => { let f: any; o.traverse(c => { if (c.userData.name?.endsWith('.head')) f = c }); return f })()) : o), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2, k = new THREE.PerspectiveCamera(24, W / H, 0.01, 200), dir = m[1] === 'top' ? new THREE.Vector3(0.0, 1.4, 1) : m[1] ? new THREE.Vector3(0.6, 0.6, 1) : new THREE.Vector3(0, 0.12, 1)
  k.position.copy(c).add(dir.normalize().multiplyScalar(r / Math.sin(0.205) / Math.min(1, W / H * (m[1] ? 1 : 1.5)))); k.lookAt(c); k.updateProjectionMatrix(); const l = new THREE.PointLight(0xfff0dc, 1, r * 60, 2); l.position.copy(k.position).add(new THREE.Vector3(-r * 2, r * 2.4, 0)); l.intensity = 2.3 * l.position.distanceToSquared(c) * Math.PI * 0.5; s.add(l); tiles.push(draw(s, k, W, H, [l], 0, 0.85))
}
await sheet(tiles, W, H, Math.min(tiles.length, +(process.env.LOOK_COLS ?? 6)), process.env.LOOK_OUT!); process.exit(0)
