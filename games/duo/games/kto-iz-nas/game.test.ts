import { expect, it } from "vitest";
import { act, offered } from "../../server/engine.ts";
import { jump, run, solveScene, views } from "../../tests/kit.ts";
import game from "./index.ts";
import { TIMES, WRONG } from "./common.ts";

const see = (scene: string, open: [("A" | "B"), string][], role: "A" | "B", flags = {}) => { const r = jump(game, scene, 7, flags); const out: string[] = [JSON.stringify(views(game, r)[role])]; for (const [q, z] of open) { run(game, r, q, `open:${z}`); out.push(JSON.stringify(views(game, r)[role])); } return out.join("\n"); };
it("ошибка всегда у одного и совпадает с тем, куда дует", () => {
  expect(WRONG).toEqual(["A", "A", "B", "B", "A", "B"]);
  for (let i = 0; i < 6; i++) for (const r of ["A", "B"] as const) expect(see(`k${i + 1}`, [[r, "vent"]], r)).toContain(WRONG[i] === r ? "Тянет тёплым" : "Не дует");
});
it("k1: Панин не видит семи часов и записи о свече, Ольга не знает остатка", () => {
  const a = see("k1", [["A", "clock"], ["A", "candle"], ["A", "panel"]], "A"), b = see("k1", [["B", "clock"], ["B", "book"], ["B", "window"]], "B");
  expect(a).not.toMatch(/Семь часов|20 сантиметров|2 сантиметра/); expect(b).not.toMatch(/шесть зарубок|Четыре часа/);
});
it("k2: густоту знает рука Панина, иглу знает справочник Ольги", () => { expect(see("k2", [["A", "b1"], ["A", "b2"], ["A", "therm"]], "A")).not.toMatch(/Игла|мутнеет/); expect(see("k2", [["B", "far"], ["B", "stove"], ["B", "book"]], "B")).not.toMatch(/Плещет|кисель\. Наклон|тридцати/); });
it("k3: у Ольги две кружки и нет счёта, у Панина нет прихода", () => { expect(see("k3", [["B", "buffet"], ["B", "book"], ["B", "lock"]], "B")).not.toMatch(/три кружки|14 января|синяя/i); expect(see("k3", [["A", "buffet"], ["A", "cal"], ["A", "shelf"]], "A")).not.toMatch(/40 банок|Норма/); });
it("k4: веса вещей у Ольги, вес площадки у Панина", () => { expect(see("k4", [["A", "who"], ["A", "scale"]], "A")).not.toMatch(/4,5|6,5|74 кг|Мужчина/); expect(see("k4", [["B", "who"], ["B", "list"], ["B", "wall"]], "B")).not.toMatch(/Пустая 8|25 кг|вешалк[аи] с/); });
it("k5: Панин не видит ведомости, Ольга не знает размера", () => { expect(see("k5", [["A", "chain"], ["A", "print"], ["A", "door"]], "A")).not.toMatch(/28,5|1 миллиметр|Каблук узкий/); expect(see("k5", [["B", "chain"], ["B", "book"]], "B")).not.toMatch(/шесть раз|две её толщины/); });
it("k6: буквы только у Ольги, у каждого своя часть стука", () => { expect(see("k6", [["A", "board"], ["A", "head"]], "A")).not.toMatch(/ТРУБА|пара 2|пара 4|Дальняя будка/); const b = see("k6", [["B", "grid"], ["B", "book"], ["B", "lamps"], ["B", "call"]], "B"); expect(b).not.toMatch(/ТРУБА|пара 1|пара 3|пара 5/); });
it("k7: время у Панина, имена у Ольги", () => { const a = see("k7", [["A", "tapes"], ["A", "log"]], "A"); expect(a).not.toMatch(/Чьи глаза ошиблись|Угарный/); const b = see("k7", [["B", "table"], ["B", "books"]], "B"); for (const t of TIMES) expect(b).not.toContain(t); expect(b).not.toContain("Электрогрелка"); });
it("k8: под выхлопом показания чужие, на чистом воздухе верные", () => {
  const r = jump(game, "k8"); run(game, r, "A", "open:valves"); run(game, r, "B", "open:gauges");
  const st = () => { const v = views(game, r); return [JSON.stringify(v.A), JSON.stringify(v.B)]; };
  let [a, b] = st(); expect(a).toContain("вентиль 1 ведёт к манометру Б"); expect(b).toContain("Б 7, В 2"); expect(b).not.toContain("вентиль 1 ведёт");
  run(game, r, "A", "open:lever", "air:B", "open:valves"); [a, b] = st(); expect(a).toContain("вентиль 1 ведёт к манометру Г"); expect(b).toContain("Б 2, В 7"); expect(a).not.toMatch(/Манометры:/);
  run(game, r, "A", "shut:3"); expect(r.st.shut).toEqual([]);
});
it("k10: карта и памятка только у того, кто остался", () => { for (const w of ["A", "B"] as const) { const g = w === "A" ? "B" : "A"; expect(see("k10", [[w, "r0"], [w, "r2"]], w, { walker: w })).not.toMatch(/Памятка Лыкова|к мачте с проволокой|северный, 24/i); expect(see("k10", [[g, "map"], [g, "memo"], [g, "reel"]], g, { walker: w })).not.toMatch(/колет через|Гладкий, ни узла|жёлтое окно/); } });
it("концовки: кто шёл и успели ли", () => {
  const seen = new Set<string>();
  for (let v = 0; v < 4; v++) { const r = jump(game, "k9"); while (r.scene !== "credits") solveScene(game, r, v); seen.add(`${r.flags.walker}${r.flags.late}`); expect(game.outro(r.flags)).toContain(r.flags.late ? "обморозил" : "насморком"); }
  expect(seen).toEqual(new Set(["Afalse", "Bfalse", "Atrue", "Btrue"]));
});
it("k4: 17 кг набираются из ведомости единственным способом", () => { const w = [3, 4.5, 5.5, 6, 6.5]; let n = 0; for (let m = 0; m < 32; m++) if (w.reduce((q, x, i) => q + (m >> i & 1 ? x : 0), 0) === 17) n++; expect(n).toBe(1); });
it("скрытые действия сервер не принимает", () => { const r = jump(game, "k1"); expect(offered(game, r, "B")).not.toContain("set:7"); expect(act(game, r, "B", "x", "k1", "set:7").ok).toBe(false); });
it("без проверки не решить: угаданный ответ не принимают, пока глаза не проверили", () => {
  let r = jump(game, "k1"); run(game, r, "B", "open:book", "log:7"); run(game, r, "A", "open:panel", "set:7", "go"); expect(r.st.ok).toBe(false); run(game, r, "A", "open:candle", "feel", "open:panel", "go"); expect(r.fired).toBe(true);
  r = jump(game, "k2"); run(game, r, "A", "open:b2", "pour:1"); expect(r.st.full).toBe(false); run(game, r, "A", "tilt:1", "pour:1"); expect(r.st.full).toBe(true);
  r = jump(game, "k5"); run(game, r, "A", "open:print", "f:far"); run(game, r, "B", "open:book", "who:3", "dir:1", "h:4", "sign"); expect(r.st.ok).toBe(false);
  r = jump(game, "k6"); run(game, r, "B", "open:book", "word:труба", "open:call", "ring:3", "call"); expect(r.st.ok).toBe(false); run(game, r, "A", "open:board", "pull:3"); run(game, r, "B", "call"); expect(r.st.ok).toBe(true);
});
it("цель и окна не выдают, чьи глаза врут", () => {
  const txt = (scene: string, role: "A" | "B", ...zones: string[]) => { const r = jump(game, scene), v = views(game, r)[role]; return [v.goal, v.bg.alt, ...zones.map((z) => { run(game, r, role, `open:${z}`); return JSON.stringify(views(game, r)[role].panel); })].join("\n"); };
  expect(txt("k4", "B", "who", "list", "wall")).not.toMatch(/вешал|вися?т/i); expect(txt("k4", "A", "who", "scale")).not.toMatch(/человек/i);
  expect(txt("k2", "B", "far", "stove", "book")).not.toContain("на самом деле"); expect(txt("k6", "B", "book", "call", "grid")).not.toMatch(/труб/i);
});
it("таблицу ошибок ведёт только Ольга", () => { const r = jump(game, "k1"); for (let i = 0; i < 6; i++) solveScene(game, r, 0); expect(r.album.B.filter((e) => e.id.startsWith("pr")).length).toBe(6); expect(r.album.A.filter((e) => e.id.startsWith("pr"))).toEqual([]); });
it("k5: глаза Панина не исправляются и после разгадки", () => { const r = jump(game, "k5"); run(game, r, "A", "open:chain", "open:print", "f:far", "f:near", "f:len", "f:frost", "open:chain"); run(game, r, "B", "open:book", "who:3", "dir:1", "h:4", "sign"); expect(r.fired).toBe(true); expect(JSON.stringify(views(game, r).A.panel)).toContain("Носки смотрят внутрь"); });
it("k11: при разном времени оба видят, что ответы разошлись", () => { const r = jump(game, "k11"); run(game, r, "A", "open:clock", "t:5"); run(game, r, "B", "open:clock", "t:7"); for (const x of ["A", "B"] as const) expect(JSON.stringify(views(game, r)[x].panel)).toContain("разное время"); });
it("k10: у будки трос не спрашивают, карта показывает будку", () => { const r = jump(game, "k10", 7, { walker: "B" }); r.st.leg = 5; run(game, r, "A", "open:reel"); expect(offered(game, r, "A").some((a) => a.startsWith("rope:"))).toBe(false); expect(views(game, r).A.goal).toContain("Дождаться"); });
