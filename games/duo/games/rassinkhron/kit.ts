// Общие приборы: дорожка со звуком для Олега, просмотр кадров для Иры, места обеих комнат.
import { zone } from "../../server/types.ts";
import { circ, draw, hhmm, hit, line, path, rect, svg, txt } from "../../server/ui.ts";
import type { Role, Shape, Widget } from "../../shared/view.ts";
import { cut, F, film, snd, thumb } from "./art.ts";

export const ZA = { screen: () => zone("screen", "Экран стола", 50, 39, 30, 42), strip: () => zone("strip", "Плёнка на столе", 50, 76, 40, 11), basket: () => zone("basket", "Корзина с обрезками", 9, 85, 12, 24), poster: () => zone("poster", "Афиша", 14, 28, 16, 38), door: () => zone("door", "Дверь", 89, 43, 12, 58) };
export const ZB = { scope: () => zone("scope", "Экран с дорожкой", 50, 29, 30, 32), deck: () => zone("deck", "Магнитофон", 47.500, 64, 30, 18), shelf: () => zone("shelf", "Полка с коробками", 15, 41, 21, 58), phone: () => zone("phone", "Телефон", 75, 73, 11, 11), speaker: () => zone("speaker", "Селектор", 78, 23, 9, 20), hall: () => zone("hall", "Окошко в коридор", 91, 27, 11, 32), cards: () => zone("cards", "Картотека", 94, 68, 10, 40) };
export const ALT = (r: Role) => (r === "A" ? "Монтажная в красном свете: стол с экраном, афиша фокусника, корзина с обрезками, дверь" : "Аппаратная: зелёный экран с волной, магнитофон, полка с коробками, телефон, картотека");
export const roomA = cut, roomB = snd;
export const poster = "Афиша 1971 года. «Орландо входит и не выходит». Внизу мелко: режиссёр, оркестр, дрессировщик. Помощников не указали.";

/** Просмотр: большой кадр и лента маленьких. Время подписано на кадре. */
export function viewer(alt: string, fr: { t: string; f: string; d: string }[], sel: number, act = (i: number) => `f:${i}`): Widget {
  const rows = Math.ceil(fr.length / 3), c: Shape[] = [svg(film(fr[sel].f, fr[sel].t))];
  fr.forEach((x, i) => { const px = 6 + (i % 3) * 117, py = 300 + Math.floor(i / 3) * 104; c.push(rect(px - 2, py - 2, 118, 101, i === sel ? "#f0b07a" : "#1a1010", { rx: 3 }), svg(thumb(x.f, 114), px, py), txt(px + 57, py + 96, x.t, 12, i === sel ? "#1a1010" : "#e6cdb8"), hit(act(i), `Кадр ${x.t}: ${x.d}`, px - 2, py - 2, 118, 101, i === sel)); });
  return { ...draw(300 + rows * 104, `${alt}. На экране: ${fr[sel].d}`, c) };
}
/** Дорожка: волна, линейка и подписи звуков по времени. shift уже учтён в линейке. */
export function track(alt: string, from: number, to: number, ev: [number, string][], o: { shift?: number; fmt?: (n: number) => string } = {}): Widget {
  const sh = o.shift ?? 0, X = (s: number) => 14 + ((s - from) / (to - from)) * 332, fmt = o.fmt ?? hhmm, H = 118;
  let d = "M14 56"; for (let i = 0; i <= 166; i++) { const s = from + (i / 166) * (to - from), a = ev.reduce((m, [e]) => Math.max(m, Math.exp(-(((X(s) - X(e + sh)) / 5) ** 2))), 0.07); d += `L${14 + i * 2} ${(56 + (i % 2 ? -1 : 1) * a * 30).toFixed(1)}`; }
  const step = to - from > 60 ? 15 : to - from > 24 ? 5 : to - from > 9 ? 2 : 1, c: Shape[] = [rect(0, 0, 360, H + ev.length * 27 + 8, "#0a1712"), path(d, "#7dffb0", 2)];
  for (let s = Math.ceil(from / step) * step; s <= to; s += step) c.push(line(X(s), 104, X(s), 110, "#6fa389", 1), ...((s / step) % 2 && (to - from) / step > 6 ? [] : [txt(Math.min(338, Math.max(20, X(s))), 101, fmt(s), 11, "#9cc7b2")]));
  ev.forEach(([e, t], i) => { const x = X(e + sh); if (x >= 14 && x <= 346) c.push(circ(x, 12, 8, "#ffb84a"), txt(x, 16, i + 1, 11, "#1a1206")); c.push(txt(14, H + 18 + i * 27, `${i + 1}`, 14, "#ffb84a", "start"), txt(34, H + 18 + i * 27, fmt(e + sh), 14, "#7dffb0", "start"), txt(80, H + 18 + i * 27, t, 14, "#dff2e6", "start")); });
  return draw(H + ev.length * 27 + 8, `${alt}: ${ev.map(([e, t]) => `${fmt(e + sh)} ${t}`).join("; ")}`, c);
}
export { F };
