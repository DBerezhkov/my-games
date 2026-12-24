import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { addMats } from '../core/mats'
import { all, blobs, dots, fill, flat, image, lit, N, pbr, real, rnd, seams, specks, stripes, toon, toy } from './skins'

/** Материалы четырёх стилей: реализм, комикс, игрушка, неон */
addMats({
  'real:floor': () => real(all(fill('#a9a59a'), g => { for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '40,34,24' : '255,250,235'},${rnd() * 0.12})`; g.fillRect(x * 128, y * 128, 128, 128) } }, blobs(26, 30, 120, '60,48,30', 0.16), specks(5000, 0.12), seams(128, 128, 5, '#45423b')), all(fill('#c0c0c0'), blobs(20, 20, 70, '150,150,150', 0.1), seams(128, 128, 6, '#303030')), 3, all(fill('#484848'), blobs(24, 30, 110, '190,190,190', 0.4), seams(128, 128, 5, '#f0f0f0')), 0, 0.7),
  'real:wall': () => real(all(fill('#97928a'), blobs(60, 30, 150, '50,46,40', 0.13), blobs(40, 20, 100, '225,220,205', 0.12), specks(9000, 0.14), seams(512, 256, 5, '#4c4942')), all(fill('#a0a0a0'), blobs(90, 6, 40, '60,60,60', 0.18), specks(9000, 0.25), blobs(26, 3, 8, '0,0,0', 0.8), seams(512, 256, 7, '#202020')), 2.2, fill('#dcdcdc')),
  'real:ceil': () => real(all(fill('#55534f'), blobs(40, 30, 120, '20,20,20', 0.15), specks(6000, 0.12)), all(fill('#909090'), specks(8000, 0.3)), 1.6, fill('#e8e8e8')),
  'real:metal': () => real(all(fill('#8b9195'), blobs(30, 10, 60, '110,60,30', 0.22), specks(4000, 0.12)), all(fill('#808080'), specks(6000, 0.16)), 1.2, all(fill('#6a6a6a'), blobs(30, 10, 60, '220,220,220', 0.4)), 0.75, 1),
  'real:crate': () => real(all(fill('#94693f'), g => { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(40,20,5,${rnd() * 0.16})`; g.fillRect(rnd() * N, 0, 1 + rnd() * 3, N) } }, blobs(16, 20, 80, '40,25,10', 0.2), seams(64, 512, 5, '#2e1c0c')), all(fill('#a0a0a0'), g => { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.25})`; g.fillRect(rnd() * N, 0, 1 + rnd() * 2, N) } }, seams(64, 512, 7, '#101010')), 2.4, fill('#bcbcbc')),
  'real:hazard': () => real(all(fill('#cf9a1c'), stripes('#1b1a17'), blobs(40, 8, 50, '80,60,40', 0.35), specks(4000, 0.2)), all(fill('#909090'), blobs(40, 4, 24, '30,30,30', 0.4)), 1.8, fill('#8c8c8c'), 0.2),
  'real:door': () => real(all(fill('#cfccc0'), blobs(24, 20, 120, '90,80,60', 0.14), specks(3000, 0.08)), all(fill('#909090'), blobs(40, 10, 50, '70,70,70', 0.12)), 1, fill('#707070'), 0, 0.5),
  'real:red': () => pbr({ color: 0xa81710, roughness: 0.25, envMapIntensity: 0.8 }), 'real:trim': () => pbr({ color: 0x2f3233, roughness: 0.55, metalness: 0.4 }),
  'comic:floor': () => toon('#f4d35e', seams(256, 256, 8, '#1a1420')), 'comic:wall': () => toon('#3fa7d6', dots('#2479ad')), 'comic:ceil': () => toon('#e8f1f2'),
  'comic:metal': () => toon('#b9c6d3'), 'comic:crate': () => toon('#f79256', g => { g.fillStyle = '#1a1420'; for (let x = 0; x < N; x += 128) g.fillRect(x, 0, 6, N) }), 'comic:hazard': () => toon('#ffd400', stripes('#1a1420')),
  'comic:door': () => toon('#ffffff'), 'comic:red': () => toon('#ee2e31'), 'comic:trim': () => toon('#7b2d8b'), 
  'toy:floor': () => toy(0xf3dfc1), 'toy:wall': () => toy(0x8fd0c4), 'toy:wall2': () => toy(0xf6b8a8), 'toy:ceil': () => toy(0xfff6e6), 'toy:metal': () => toy(0x9db4e0), 'toy:crate': () => toy(0xf2a65a), 'toy:hazard': () => toy(0xffcf3f), 'toy:door': () => toy(0xffffff), 'toy:red': () => toy(0xf0524f), 'toy:trim': () => toy(0x7a6bb5),
  'neon:floor': () => pbr({ color: 0x0c0f1d, roughness: 0.22, metalness: 0.6, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: image(all(fill('#000'), seams(256, 256, 3, '#0d5a78'))) }),
  'neon:wall': () => pbr({ color: 0x14162c, roughness: 0.4, metalness: 0.4, emissive: 0xffffff, emissiveMap: image(all(fill('#000'), seams(256, 512, 2, '#2a1a5c'))) }), 'neon:ceil': () => pbr({ color: 0x090a14, roughness: 0.6 }),
  'neon:metal': () => pbr({ color: 0x3a3f66, roughness: 0.25, metalness: 0.9, envMapIntensity: 0.9 }), 'neon:crate': () => pbr({ color: 0x15182e, roughness: 0.35, metalness: 0.5 }), 'neon:hazard': () => pbr({ color: 0x1c1420, roughness: 0.35, emissive: 0xffffff, emissiveMap: image(all(fill('#000'), stripes('#d07a00'))) }),
  'neon:door': () => pbr({ color: 0x1b2145, roughness: 0.25, metalness: 0.5, envMapIntensity: 0.7 }), 'neon:red': () => flat(0xff2448), 
})

let env: THREE.Texture | null = null
/** то, для чего нужен экран: отражения и кто отбрасывает тень */
export function dress(root: THREE.Object3D, r: THREE.WebGLRenderer) {
  if (!env) { const p = new THREE.PMREMGenerator(r); env = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose() }
  for (const m of lit) if (!m.envMap) { m.envMap = env; m.needsUpdate = true }
  root.traverse(o => { const q = o as THREE.Mesh; if (!q.isMesh) return; const k = q.material as THREE.Material; q.receiveShadow = true; q.castShadow = !k.transparent && !(k instanceof THREE.MeshBasicMaterial) && !k.userData.ceil })
}
