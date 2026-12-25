/** Описания предметов, героев и их начальных мест. Тексты живут в словарях клиента. */
import type { Zone } from '@fifth/shared/map'
export type Hero = 'marcus' | 'emily' | 'jake' | 'sofia'
export const HEROES: Hero[] = ['marcus', 'emily', 'jake', 'sofia']
export type ItemKind = 'fuse' | 'note' | 'battery' | 'keys' | 'fuel' | 'motor' | 'cutter' | 'bandage' | 'calm' | 'cells' | 'bottle' | 'can' | 'chalk' | 'flare' | 'mirror'
/** Где искать. group: одна вещь на зону, чтобы запасная лежала в другом месте. far: от чего держать не меньше 12 м пути. */
export const ITEMS: Record<ItemKind, { n: number, zones: Zone[], vital?: boolean, far?: 'panel' | 'car' | 'boat', use?: 'self' | 'aim' }> = {
  fuse: { n: 2, zones: ['garage', 'cabinA', 'cabinB', 'pump'], vital: true, far: 'panel' },
  note: { n: 1, zones: ['radio'], vital: true, use: 'self' },
  battery: { n: 1, zones: ['pump', 'mess'], vital: true, far: 'car' },
  keys: { n: 1, zones: ['med', 'kpp'], vital: true, far: 'car' },
  fuel: { n: 3, zones: ['garage', 'pump', 'cabinB'], vital: true },
  motor: { n: 1, zones: ['garage', 'cabinA'], vital: true, far: 'boat' },
  cutter: { n: 1, zones: ['kpp', 'mess'], vital: true, far: 'boat' },
  bandage: { n: 5, zones: ['med', 'med', 'cabinA', 'cabinB', 'cabinA'], use: 'self' },
  calm: { n: 3, zones: ['med'], use: 'self' },
  cells: { n: 5, zones: ['yard', 'garage', 'radio', 'mess', 'pump', 'power'], use: 'self' },
  bottle: { n: 5, zones: ['mess', 'yard', 'yard', 'cabinA', 'kpp'], use: 'aim' },
  can: { n: 3, zones: ['mess', 'garage', 'pump', 'yard'], use: 'aim' },
  chalk: { n: 3, zones: ['mess', 'radio', 'cabinB', 'power'], use: 'aim' },
  flare: { n: 2, zones: ['kpp', 'power', 'radio', 'yard'], use: 'aim' },
  mirror: { n: 2, zones: ['cabinB', 'med', 'power', 'radio'], use: 'aim' },
}
export const KINDS = Object.keys(ITEMS) as ItemKind[]
