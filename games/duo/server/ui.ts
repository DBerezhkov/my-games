// Короткие конструкторы виджетов и фигур. Рабочая ширина всех схем 360, поэтому цель касания от 46 единиц.
import type { Btn, Shape, Widget } from "../shared/view.ts";

export const C = {
  dark: "#131B1F", metal: "#47585A", enamel: "#627975", paper: "#D3C6AA", fog: "#87979C", pale: "#C9D6D3",
  lamp: "#D69B5B", wood: "#674A39", red: "#812F32", plum: "#482D3C", ochre: "#C08A46", ink: "#2B2A26",
};

export const text = (t: string, style?: "plain" | "paper" | "note" | "warn"): Widget => ({ w: "text", t, style });
export const paper = (t: string) => text(t, "paper");
export const note = (t: string) => text(t, "note");
export const btns = (items: (Btn | false | undefined | null)[], label?: string): Widget => ({ w: "btns", label, items: items.filter(Boolean) as Btn[] });
export const btn = (act: string, t: string, on?: boolean, icon?: string): Btn => ({ act, t, on, icon });
export const main = (act: string, t: string): Btn => ({ act, t, kind: "main" });
export const say = (act: string, t: string): Btn => ({ act, t, kind: "say" });
/** Кнопка «Поделиться»: отправляет увиденное в чат напарнику. */
export const share = (t: string): Widget => ({ w: "share", t });
/** Третья ступень помощи: только то, что ещё не сделано. */
export const rest = (...steps: [done: boolean, t: string][]) => steps.filter((s) => !s[0]).map((s) => s[1]).join(" ");
export const dial = (act: string, label: string, value: number, min: number, max: number, names?: string[]): Widget => ({ w: "dial", act, label, value, min, max, names });
export const draw = (vh: number, alt: string, c: (Shape | Shape[])[], vw = 360): Widget => ({ w: "draw", vw, vh, alt, c: c.flat() });

export const rect = (x: number, y: number, w: number, h: number, fill?: string, o: object = {}): Shape => ({ k: "rect", x, y, w, h, fill, ...o });
export const circ = (x: number, y: number, r: number, fill?: string, o: object = {}): Shape => ({ k: "circle", x, y, r, fill, ...o });
export const line = (x1: number, y1: number, x2: number, y2: number, stroke: string = C.paper, sw = 2, o: object = {}): Shape =>
  ({ k: "path", d: `M${x1} ${y1}L${x2} ${y2}`, stroke, sw, ...o });
export const path = (d: string, stroke?: string, sw = 2, fill?: string, o: object = {}): Shape => ({ k: "path", d, stroke, sw, fill, ...o });
export const txt = (x: number, y: number, t: string | number, size = 16, fill: string = C.paper, anchor: "start" | "middle" | "end" = "middle", o: object = {}): Shape =>
  ({ k: "text", x, y, t: String(t), size, fill, anchor, ...o });
export const icon = (n: string, x: number, y: number, s: number, fill: string = C.paper, o: object = {}): Shape => ({ k: "icon", n, x, y, s, fill, ...o });
export const hit = (act: string, label: string, x: number, y: number, w: number, h: number, on?: boolean): Shape => ({ k: "hit", act, label, x, y, w, h, on });
export const grp = (c: (Shape | Shape[])[], o: object = {}): Shape => ({ k: "g", c: c.flat(), ...o });
/** Готовая SVG-разметка внутри схемы. */
export const svg = (markup: string, x = 0, y = 0, scale = 1, o: object = {}): Shape => ({ k: "svg", svg: markup, x, y, scale, ...o });
export const input = (act: string, label: string, ph?: string, max = 40): Widget => ({ w: "input", act, label, ph, max });
/** Куда положить вещь из кармана. items - вещи игры, ids - какие здесь примут попробовать. */
export const slot = (act: string, label: string, items: Record<string, { t: string; svg?: string; icon?: string }>, ids: string[]): Widget => ({ w: "slot", act, label, items: ids.map((id) => ({ id, t: items[id].t, svg: items[id].svg, icon: items[id].icon })) });

/** Детерминированное перемешивание: порядок одинаков при каждом обновлении. */
export const shuffled = <T>(a: T[], seed: number): T[] => {
  const r = [...a];
  let s = seed;
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
export const toggle = <T>(a: T[], x: T): T[] => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
export const same = <T>(a: T[], b: T[]) => a.length === b.length && a.every((x) => b.includes(x));
export const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
