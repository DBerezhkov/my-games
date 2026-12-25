import type { GameDef, Ctx } from "../../server/types.ts";
import { text } from "../../server/ui.ts";
import type { Role } from "../../shared/view.ts";

export const NAME: Record<Role, string> = { A: "Панин", B: "Дёмина" };
/** В чьих глазах ошибка в сценах 1-6. Это же половина, куда дует вентиляция. */
export const WRONG: Role[] = ["A", "A", "B", "B", "A", "B"];
export const ROOMS = ["Кают-компания", "Склад топлива", "Кухня", "Раздевалка", "Тамбур", "Радиорубка"];
export const TIMES = ["7:00", "7:40", "8:30", "9:20", "10:10", "11:00"];
/** Стук Лыкова: ряд и место в ряду. Т Р У Б А. Нечётные слышит Панин, чётные Ольга. */
export const KNOCK: [Role, number, number][] = [["A", 3, 6], ["B", 3, 4], ["A", 4, 1], ["B", 1, 2], ["A", 1, 1]];
const dots = (n: number) => Array.from({ length: n }, () => "тук").join("-");
const lines = (n: number, y: number) => Array.from({ length: n }, (_, i) => `<path d="M${20 + i * 11} ${y}v22" stroke="#d9b65a" stroke-width="6" stroke-linecap="round"/>`).join("");
export function knock(c: Ctx, i: number) {
  const [r, a, b] = KNOCK[i];
  c.fx("knock2", r);
  c.line("sys", `Динамик на вашей половине трещит: ${dots(a)}... и ещё ${dots(b)}. Опять помехи.`, r);
  c.note(`kn${i}`, `Помехи в ${TIMES[i]}`, `${ROOMS[i]}, ${TIMES[i]}. В динамике ${a}, пауза, ${b}.`, `<rect x="4" y="14" width="92" height="72" rx="8" fill="#26353c"/>${lines(a, 22)}${lines(b, 56)}`, r);
}
/** Строка таблицы «кто что видел». Ведёт её Ольга: в сцене 7 у неё имена, у Панина время и ленты. */
export function proof(c: Ctx, i: number, saw: string, how: string) {
  const w = WRONG[i];
  c.note(`pr${i}`, `${ROOMS[i]}: ошиблись глаза ${w === "A" ? "Панина" : "Дёминой"}`, `${saw} Проверка: ${how}`, undefined, "B");
}
export const air = (on: boolean) => [text(on ? "Подношу ладонь к решётке. Тянет тёплым, ленточка летит." : "Подношу ладонь к решётке. Не дует, ленточка висит.")];
export const ITEMS: GameDef["items"] = {
  pliers: { t: "Пассатижи", d: "Рукоятки обмотаны изолентой. Руки их помнят лучше, чем голова.", svg: `<g stroke="#0b1217" stroke-width="4" stroke-linejoin="round"><path d="M46 44L24 90q-8 6 -12 -4L36 38Z" fill="#8e3d35"/><path d="M54 44L76 90q8 6 12 -4L64 38Z" fill="#8e3d35"/><path d="M36 40q-4 -28 12 -34v28ZM64 40q4 -28 -12 -34v28Z" fill="#93a3a6"/></g><circle cx="50" cy="42" r="8" fill="#5d6f76" stroke="#0b1217" stroke-width="4"/>` },
  matches: { t: "Коробок спичек", d: "Длина коробка ровно 5 см. Спичка толщиной 2 мм.", svg: `<rect x="12" y="30" width="76" height="44" rx="3" fill="#c2463a" stroke="#0b1217" stroke-width="4"/><rect x="24" y="40" width="52" height="24" fill="#e6dcc0" stroke="#0b1217" stroke-width="3"/><path d="M34 52h30" stroke="#0b1217" stroke-width="4"/><circle cx="66" cy="52" r="5" fill="#8e3d35"/>` },
  steth: { t: "Фонендоскоп", d: "Холодный. Зато слышит то, чего не слышу я.", svg: `<path d="M26 12v24q0 22 24 22t24 -22V12M50 58v14q0 14 14 14" fill="none" stroke="#0b1217" stroke-width="13"/><path d="M26 12v24q0 22 24 22t24 -22V12M50 58v14q0 14 14 14" fill="none" stroke="#7a8c90" stroke-width="6"/><circle cx="74" cy="82" r="13" fill="#b89455" stroke="#0b1217" stroke-width="4"/>` },
  rope: { t: "Моток троса", d: "Второй конец держит тот, кто остался.", svg: `<g fill="none" stroke="#0b1217" stroke-width="13"><ellipse cx="50" cy="54" rx="36" ry="24"/><ellipse cx="50" cy="48" rx="28" ry="17"/></g><g fill="none" stroke="#b89455" stroke-width="7"><ellipse cx="50" cy="54" rx="36" ry="24"/><ellipse cx="50" cy="48" rx="28" ry="17"/><path d="M84 60q12 12 4 28"/></g>` },
};
