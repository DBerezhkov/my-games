/** Материалы без картинки и с картинкой -> apps/client/public/models/materials.json. npx tsx tools/materials.ts */
import { writeFileSync } from 'node:fs'
type Mat = { map?: string, color?: string, emissive?: string, rough?: number, opacity?: number, metal?: number, alphaTest?: number, double?: boolean, flipY?: false }
const m: Record<string, Mat> = {}
const rough: Record<string, number> = { planks: 0.75, boards: 0.85, boards2: 0.85, plaster: 0.95, concrete: 0.8, shingle: 0.55, rooftin: 0.5, needles: 0.95, gravel: 0.8, mud: 0.7, bark: 0.95, rust: 0.8, paintmetal: 0.45, cloth: 0.95, knit: 1, leather: 0.65, skin: 0.75, hair: 0.85, pale: 0.6, pierwood: 0.6, wood: 0.85, evac: 0.7, notice: 0.9, notches: 0.6 }
for (const [k, r] of Object.entries(rough)) m[k] = { map: `tex/${k}.webp`, rough: r }
m.spruce = { map: 'tex/spruce.webp', rough: 0.9, alphaTest: 0.4, double: true }
Object.assign(m, { iron: { map: 'tex/paintmetal.webp', color: '#8a8c90', rough: 0.4, metal: 0.4 }, chrome: { color: '#c8ccd0', rough: 0.2, metal: 0.7 }, flat: { rough: 0.9 }, gloss: { rough: 0.3 }, glass: { color: '#5a7480', rough: 0.08, opacity: 0.45 }, dark: { color: '#0c1418', rough: 0.1 }, glow: { color: '#ffffff', emissive: '#ffbc72', rough: 0.5 }, red: { color: '#d04c3c', emissive: '#d04c3c', rough: 0.4 }, dial: { color: '#e8dcb8', emissive: '#6a5a34', rough: 0.4 }, grass: { rough: 0.95, double: true } } satisfies Record<string, Mat>)
writeFileSync(new URL('../apps/client/public/models/materials.json', import.meta.url), JSON.stringify(m, null, 1))
