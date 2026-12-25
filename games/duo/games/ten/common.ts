import type { Ctx, GameDef } from "../../server/types.ts";
import { zone } from "../../server/types.ts";
import { btn, btns, note, text } from "../../server/ui.ts";
import type { Widget, Zone } from "../../shared/view.ts";
import { TX, TY } from "./art.ts";

/** Место на картинке в её же пикселях 1600x900. */
export const at = (id: string, label: string, x: number, y: number, w: number, h: number): Zone => zone(id, label, x / 16, y / 9, w / 16, h / 9);
/** Лампа вместе с подставкой высотой h. */
export const zLamp = (label = "Лампа", h = 0) => at("lamp", label, TX(0), TY() - 60 - h / 2, 150, 190 + h);
export const zTable = (label = "Стол с метками") => at("table", label, 780, 650, 720, 210);
export const zSheet = (label = "Простыня") => at("sheet", label, 1440, 430, 250, 640);
export const blank = (t = "С моей стороны просто светлая ткань. Что легло на другую сторону, отсюда не видно."): Widget[] => [text(t), note("Спросите того, кто за простынёй.")];
export const marks = (act: string, cur: number, label: string, from = 1, to = 5): Widget => btns(Array.from({ length: to - from + 1 }, (_, i) => btn(`${act}:${i + from}`, `Метка ${i + from}`, cur === i + from)), label);
export const opened = (a: string) => a.startsWith("open:");
/** Упавшая Тень: звук и объяснение. */
export const fall = (c: Ctx, t: string) => { c.fx("thud", "both"); c.miss(t); };
export const ITEMS: GameDef["items"] = {
  match: { t: "Спички", d: "Полкоробка. Мама думает, что я не знаю, где они лежат.", svg: `<rect x="18" y="34" width="64" height="38" rx="3" fill="#c9513f"/><rect x="24" y="44" width="52" height="18" fill="#f0dfb8"/><path d="M30 26L70 14" stroke="#e2b45f" stroke-width="6"/><circle cx="72" cy="13" r="6" fill="#7d2a20"/>` },
  photo: { t: "Половина афиши", d: "Старый лист, цветные карандаши: «Театр теней. Играют Ася и...» Дальше оторвано.", svg: `<path d="M18 12H70L62 30L72 46L60 62L70 88H18Z" fill="#f0dfb8"/><path d="M26 28H54M26 40H50" stroke="#c9513f" stroke-width="5"/><circle cx="40" cy="62" r="12" fill="#6b6fae"/>` },
  rope: { t: "Хвостик верёвки", d: "Тень хвостика верёвки, если точно. Ношу как браслет.", svg: `<path d="M20 70Q30 20 50 48T82 28" fill="none" stroke="#d8c39a" stroke-width="10" stroke-linecap="round"/><path d="M78 24l12 -4M82 30l12 4" stroke="#d8c39a" stroke-width="4"/>` },
  key: { t: "Тень ключа", d: "Легла в ладонь и осталась. Весит как мысль о ключе.", svg: `<g fill="none" stroke="#d8c39a" stroke-width="9"><circle cx="50" cy="24" r="13"/><path d="M50 38V84M50 58H32M50 71H32M50 84H32"/></g>` },
};
