import type { Role, Shape } from "../../shared/view.ts";
import type { Ctx } from "../../server/types.ts";
import { grp, hit, path, rect, svg, txt } from "../../server/ui.ts";
import { glyph, SMELL } from "./art.ts";

/** Что пёс понимает из человеческой речи. Остальное для него «бу». */
const KNOWN = /^(компот\S*|гулять|гуляй|кушать|нельзя|фу|дай|домой|молодец|дед\S*|кат[яюеи]|колбас\S*|сосиск\S*|кот|мо[йя]|лен[ауыеочк]\S*|ириск\S*|гусь|гуся|хороший|место|кость)$/i;
export const bu = (t: string) => {
  const out: string[] = [];
  for (const p of t.match(/[а-яёА-ЯЁ0-9]+|[^а-яёА-ЯЁ0-9]+/g) ?? []) {
    if (!/[а-яёА-ЯЁ0-9]/.test(p)) { if (out.at(-1) !== p) out.push(p); continue; }
    if (KNOWN.test(p)) out.push(p); else if (/^бу(-бу)*$/i.test(out.at(-2) ?? "") && out.at(-1) === " ") { out.pop(); if (out.at(-1)!.length < 8) out[out.length - 1] += "-бу"; } else out.push(/^[А-ЯЁ]/.test(p) ? "Бу" : "бу");
  }
  return out.join("").replace(/\s+/g, " ").trim();
};
/** Реплика человека: Катя слышит слова, Компот слышит «бу-бу». */
export const hum = (c: Ctx, who: string, t: string) => { c.line(who, t, "A"); c.line(who, bu(t), "B"); };
/** Только для одного. */
export const only = (c: Ctx, r: Role, who: string, t: string) => c.line(who, t, r);

export const ticks = (x: number, y: number, n: number, h = 36): Shape => grp(Array.from({ length: 6 }, (_, i) => path(`M${x + i * 15} ${y + h}L${x + 4 + i * 15} ${y}`, i < n ? "#fff3c8" : "#4a5266", i < n ? 6 : 3)));
/** Крупно: знак запаха, его собачье имя и чёрточки свежести. */
export const smellRow = (y: number, k: string, n?: number): Shape[] => [rect(10, y, 340, 64, "#161a24", { rx: 12, stroke: SMELL[k].c }), svg(glyph(k), 46, y + 32, 0.72), txt(84, y + 38, SMELL[k].n, 18, "#e6ebf2", "start"), ...(n === undefined ? [] : [ticks(246, y + 14, n)])];
export const smellBtn = (act: string, k: string, x: number, y: number, on: boolean): Shape[] => [rect(x, y, 164, 58, on ? "#3b3350" : "#161a24", { rx: 12, stroke: on ? "#fff3c8" : SMELL[k].c, sw: on ? 3 : 1.5 }), svg(glyph(k), x + 30, y + 29, 0.56), txt(x + 56, y + 35, SMELL[k].n, 12.5, "#e6ebf2", "start"), hit(act, SMELL[k].n, x, y, 164, 58, on)];
