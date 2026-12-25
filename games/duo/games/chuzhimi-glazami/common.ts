import type { Ctx, GameDef, Look } from "../../server/types.ts";
import { other, zone } from "../../server/types.ts";
import { btn, btns, note, text } from "../../server/ui.ts";
import type { Role, Widget, Zone } from "../../shared/view.ts";
import { reach, screen, slotX, type Slot } from "./art.ts";

export type Two<T> = Record<Role, T>;
/** Куда каждый повернул голову и к чему сейчас прикасается: и то и другое видит только напарник. */
export interface Base { look: Two<number>; hand: Two<string> }
export const base = (a = 1, b = 1): Base => ({ look: { A: a, B: b }, hand: { A: "", B: "" } });
/** Мои места внизу экрана. */
export const handZones = (slots: Slot[], names: Record<string, string>): Zone[] => slots.map(([id], i) => zone(id, names[id], slotX(i, slots.length) / 16, 86.6, 17.4, 22));
/** Место на большой картинке, координаты 1600x664. */
export const eye = (id: string, label: string, x: number, y: number, w: number, h: number): Zone => zone(id, label, x / 16, y / 9, w / 16, h / 9);
export function paint(me: Role, s: Base, view: (owner: Role) => string, slots: Slot[], at: Record<string, [number, number]>, sat: number, places: Two<string>) {
  const o = other(me), p = at[s.hand[o]];
  return screen(me, view(o) + (p ? reach(o, p[0], p[1]) : ""), slots, s.hand[me], sat, places[o], places[me]);
}
/** Общее для всех сцен: запомнить, к чему тянется рука, и повернуть голову. true - действие обработано. */
export function basic(r: Role, a: string, s: Base, c: Ctx): boolean {
  if (a.startsWith("open:")) { s.hand[r] = a.slice(5).startsWith("h_") ? a.slice(5) : ""; return true; }
  if (a.startsWith("look:")) { s.look[r] = +a[5]; c.fx("step"); return true; }
  return false;
}
export const headPanel = (r: Role, s: Base, names = ["Повернуться влево", "Смотреть прямо", "Повернуться вправо"]): Widget[] => [
  text(r === "A" ? "Поворачиваю голову. У меня картинка не меняется, зато у Глеба меняется." : "Верчу головой. Сам вижу всё то же, а Нина теперь видит другое."),
  btns(names.map((t, i) => (t ? btn(`look:${i}`, t, s.look[r] === i) : null))), note("Куда повернуться, скажет тот, кто видит вашими глазами."),
];
export const told = (l: Look) => !!l.flags.told;
const B = "#0b1015";
export const ITEMS: GameDef["items"] = {
  band: { t: "Браслет", d: "Клеёнчатый, на левой руке. Цифры на нём выдавлены: два и шесть.", svg: `<ellipse cx="50" cy="52" rx="38" ry="24" fill="none" stroke="#d9b7a0" stroke-width="16"/><rect x="30" y="62" width="40" height="22" rx="4" fill="#f2ead4"/><g fill="${B}"><circle cx="40" cy="70" r="2.5"/><circle cx="40" cy="77" r="2.5"/><circle cx="55" cy="70" r="2.5"/><circle cx="61" cy="70" r="2.5"/><circle cx="55" cy="77" r="2.5"/></g>` },
  paper: { t: "Расписка", d: "«Получил 40 рублей за участие в опыте. Претензий не имею». Претензии как раз появились.", svg: `<path d="M22 10H68L82 24V90H22Z" fill="#f2ead4"/><path d="M68 10V24H82" fill="#cbbf9f"/><path d="M32 36H72M32 48H72M32 60H60" stroke="#7a705a" stroke-width="4"/><path d="M50 76q8 -10 12 0t14 -2" stroke="#3d5f8c" stroke-width="4" fill="none"/>` },
  keys: { t: "Ключи Глеба", d: "Два ключа и брелок-троллейбус. На ощупь знаю каждый зубец.", svg: `<circle cx="34" cy="32" r="18" fill="none" stroke="#b9c2c4" stroke-width="7"/><path d="M44 46L74 84M66 74l10 -8M58 64l8 -7" stroke="#d8b25c" stroke-width="8" stroke-linecap="round"/><rect x="8" y="54" width="34" height="24" rx="5" fill="#4a78a8"/><path d="M14 60h22v8H14Z" fill="#dfe6ea"/>` },
  card: { t: "Карточка № 26", d: "Моя. Что в ней написано, я знаю и без глаз.", svg: `<rect x="12" y="20" width="76" height="60" rx="4" fill="#efe4c6"/><rect x="20" y="28" width="24" height="30" fill="#a9a48f"/><path d="M52 34H80M52 44H80M52 54H72" stroke="#7a705a" stroke-width="4"/>` },
};
