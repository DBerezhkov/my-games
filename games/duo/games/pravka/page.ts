// Страница рукописи: слова раскладываются по строкам, часть из них можно трогать.
import { hit, path, rect, txt } from "../../server/ui.ts";
import type { Shape, Widget } from "../../shared/view.ts";
export interface Tok { t: string; act?: string; label?: string; on?: boolean; red?: boolean; cut?: boolean; /** Знак после слова: остаётся, когда слово вычеркнуто. */ tail?: string }
// Ширина букв PT Serif в долях кегля, с небольшим запасом.
const GW: [number, string][] = [[0.24, " "], [0.3, ".,:;!"], [0.43, "г-"], [0.48, "зс?«»э"], [0.52, "етёауьГхвя"], [0.55, "бклоЗ"], [0.58, "дрчъЕ"], [0.62, "ийнпцВБРЬТЭ"], [0.67, "СЧЯКЛУХАД"], [0.74, "жфПЪмНЦИЙОы"], [0.84, "юФшщЫ"], [0.96, "МШЖЩЮ"]];
const wide = (t: string, z: number) => [...t].reduce((a, c) => a + (c === "\u0301" ? 0 : (GW.find((g) => g[1].includes(c))?.[0] ?? 0.6)), 0) * z * 1.08;
/** Абзацы из слов. Тронуть можно только слова с act: под ними пунктир. */
export function page(alt: string, paras: Tok[][], ink = "#26241d"): Widget {
  const c: Shape[] = [], Z = 19, W = 360; let y = 44;
  for (const p of paras) {
    let x = 20; const tall = p.some((t) => t.act), lh = tall ? 50 : 30;
    for (const t of p) {
      if (t.act && x > 20) x += 4; // поле слева от подчёркнутого слова не съедает пробел
      const w = wide(t.t, Z); const tw = t.tail ? wide(t.tail, Z) : 0; if (x + w + tw > W - 14) { x = 20; y += lh; }
      if (t.act) c.push(rect(x - 4, y - 21, w + 8, 29, t.on ? "#f0c9b8" : "#efe4c8", { rx: 3 }), path(`M${x - 2} ${y + 9}H${x + w + 2}`, "#b4402e", 1.5, undefined, { dash: "3 4" }));
      c.push(txt(x, y, t.t, Z, t.red ? "#a3301f" : ink, "start"));
      if (t.tail) c.push(txt(x + w + 3, y, t.tail, Z, ink, "start"));
      if (t.cut) c.push(path(`M${x - 3} ${y - 6}L${x + w + 3} ${y - 8}`, "#b4402e", 3));
      if (t.act) { const hw = Math.max(46, w + 8); c.push(hit(t.act, t.label ?? t.t, Math.min(x - 4 - (hw - w - 8) / 2, W - hw), y - 30, hw, 48, t.on)); }
      x += w + tw + (t.act ? 9 : 5);
    }
    y += lh + 4;
  }
  return { w: "draw", vw: W, vh: y - 14, alt, c: [rect(0, 0, W, y - 14, "#f6edd6"), rect(5, 5, W - 10, y - 24, undefined, { stroke: "#cbb98f", sw: 1 }), ...c] };
}
export const say = (t: string): Tok[] => t.split(" ").map((x) => ({ t: x }));
/** Обмен: первое касание выбирает, второе меняет местами. */
export function swapTap<T>(s: { sel: number | null }, arr: T[], i: number): boolean {
  if (s.sel === null) { s.sel = i; return false; }
  const j = s.sel; s.sel = null; if (i === j) return false;
  [arr[i], arr[j]] = [arr[j], arr[i]]; return true;
}
