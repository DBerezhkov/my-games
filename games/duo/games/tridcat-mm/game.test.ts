import { expect, it } from "vitest";
import * as E from "../../server/engine.ts";
import { both, jump, run, views } from "../../tests/kit.ts";
import { GRID } from "./art.ts";
import game from "./index.ts";

const openAll = (scene: string, role: "A" | "B", ...pre: string[]) => { const r = jump(game, scene); if (pre.length) run(game, r, role, ...pre); return views(game, r)[role].zones.map((z) => { run(game, r, role, `open:${z.id}`); return JSON.stringify(views(game, r)[role]); }).join("\n"); };
it("Майя не видит того, что знает Гриша", () => {
  const no: Record<string, RegExp> = { gde: /озеро|След от ногтя|борозд/i, girki: /Клеймо: \d|>11</, mosty: /Пять меня|Семь меня|три с половиной меня/i, shkatulka: /чуть выше пояса|барабан/i, ciferblat: /Буква выцарапана ровно|Так это выглядит с моего края/, yashiki: /Полки, сверху вниз|корзина с клубками|Комод: четыре/, strelki: /Карманные часы: без пятнадцати|Чёрная, тяжёлая/, stranicy: /Аптекарь заплатил|из большой кружки/, vint: /у линейки|острый/, shchepotka: /не к спеху|аптекаря/ };
  for (const [s, re] of Object.entries(no)) expect(openAll(s, "A"), s).not.toMatch(re);
});
it("Гриша не видит того, что знает Майя", () => {
  const no: Record<string, RegExp> = { gde: /жилет|Восковая|Катушка|кепка/i, girki: /ровно 7 г|Тетрадь мастера/, mosty: /\d+ мм|напёрсток/i, shkatulka: /каракул|\d+ мм\b.*поперечник|каждая восьмая/i, ciferblat: /11, 4, 9|Саквояж\./, yashiki: /На той же полке глобус|как раз на высоте моих глаз/i, strelki: /Стекло молочное|с изнанки/, stranicy: /Зазубрин|Линия дёргается|Линия ровная/, vint: /шесть углов|ещё половина|Дно ровное/, shchepotka: /Чемодан|девять писем/i };
  for (const [s, re] of Object.entries(no)) expect(openAll(s, "B"), s).not.toMatch(re);
});
it("у гирек ответ один", () => {
  const w = [3, 8, 5, 11, 2], p = w.flatMap((x, i) => w.slice(i + 1).map((y) => x + y)); expect(p.filter((x) => x === 7)).toHaveLength(1); expect(new Set(p).size).toBeGreaterThan(8);
});
it("мосты раскладываются одним способом, упавшее можно достать", () => {
  const len = { ruler: 120, knife: 160, lath: 220 }, gap = { sun: 105, anchor: 150, rose: 210 }; let n = 0;
  for (const a in len) for (const b in len) for (const d in len) if (a !== b && b !== d && a !== d && len[a as "lath"] > gap.sun && len[b as "lath"] > gap.anchor && len[d as "lath"] > gap.rose) n++;
  expect(n).toBe(1);
  const r = jump(game, "mosty"); run(game, r, "A", "open:rose", "put:rose:ribbon"); expect(r.st.fell).toBe("ribbon"); run(game, r, "A", "put:rose:lath"); expect(r.st.put.rose).toBeUndefined(); run(game, r, "A", "open:things", "fish", "open:rose", "put:rose:lath"); expect(r.st.put.rose).toBe("lath");
});
it("буквы на циферблате дают слово, а перепутанные часы не дают", () => {
  const r = jump(game, "ciferblat"), at: Record<number, string> = {}; for (let i = 0; i < 12; i++) { at[r.st.p] = /лицом ко мне: (.)\./.exec((run(game, r, "B", "open:here"), JSON.stringify(views(game, r).B)))![1]; run(game, r, "B", "open:left", "go:1"); }
  expect([11, 4, 9, 1, 6, 12, 7].map((h) => at[h]).join("")).toBe("МАЯТНИК"); expect([9, 6, 11, 1, 4, 12, 7].map((h) => at[h]).join("")).not.toBe("МАЯТНИК");
});
it("зеркальное время башня не примет, а крик с площади не называет время на башне", () => {
  const r = jump(game, "strelki"), ring = () => { run(game, r, "A", "open:latch", "latch"); run(game, r, "B", "open:brake", "ring"); };
  run(game, r, "B", "open:brake"); expect(E.offered(game, r, "B")).not.toContain("ring");
  r.st.t = 15; ring(); expect(r.st.ok).toBe(false); expect(r.st.latch).toBe(false);
  r.st.t = 560; run(game, r, "A", "open:latch", "latch"); expect(run(game, r, "B", "ring").toast).not.toMatch(/\d/);
  r.st.t = 705; ring(); expect(r.st.ok).toBe(true);
});
it("лупа ждёт, пока Гриша ощупает соседей", () => { const r = jump(game, "gde"); run(game, r, "A", "open:vest"); expect(E.offered(game, r, "A")).not.toContain("lens:vest"); run(game, r, "B", "open:lake", "feel:lake", "open:pole", "feel:pole"); run(game, r, "A", "lens:vest"); expect(r.fired).toBe(true); });
it("ящики не перебрать: после промаха Майя должна встать", () => {
  const r = jump(game, "yashiki"); run(game, r, "B", "open:com", "dr:0"); expect(E.offered(game, r, "B").some((a) => a.startsWith("dr:"))).toBe(false);
  run(game, r, "A", "open:hole", "up"); expect(E.offered(game, r, "B").filter((a) => a.startsWith("dr:"))).toHaveLength(12); run(game, r, "B", "dr:4"); expect(r.fired).toBe(true);
});
it("чайник у правого угла на стене один, и ящик под него один", () => { const hit = GRID.flatMap((q, j) => q.flatMap((k, i) => (k === "kettle" && q[i - 1] === "globe" && q[i + 1] === undefined ? [j * 4 + 3 - i] : []))); expect(hit).toEqual([4]); });
it("винты не перебрать: причину промаха видит только Майя, и отцепить винт может только она", () => {
  const r = jump(game, "vint"), k = run(game, r, "B", "open:row0", "sel:3", "scr:3"); expect(k.toast).not.toMatch(/остр|корот|длин|шляпк/i);
  run(game, r, "B", "sel:0"); expect(E.offered(game, r, "B").some((a) => a.startsWith("scr:"))).toBe(false); expect(JSON.stringify(views(game, r).B)).not.toContain("на носочке");
  run(game, r, "A", "open:top"); expect(JSON.stringify(views(game, r).A)).toContain("на носочке"); run(game, r, "A", "free"); run(game, r, "B", "open:row1", "sel:8", "scr:8"); expect(r.st.got).toBeTruthy();
});
it("шкатулка: после чужой шестерни Майя заводит её снова", () => { const r = jump(game, "shkatulka"); run(game, r, "B", "open:g12", "pull:12", "open:g8"); expect(E.offered(game, r, "B")).not.toContain("pull:8"); run(game, r, "A", "open:box", "play"); run(game, r, "B", "pull:8"); expect(r.st.out).toBe(8); });
it("трубка и ключ после обмена размерами у Гриши, и при пропуске тоже", () => { const r = jump(game, "gde"); expect(r.items.A).toContain("tube"); while (r.scene !== "yashiki") { for (let k = 0; k < 3; k++) E.hint(r, "A"); E.skip(game, r, "A", true); E.skip(game, r, "B", true); both(game, r); } expect(r.items).toEqual({ A: [], B: ["key", "tube"] }); expect(r.album.A.map((x) => x.id)).toEqual(["tin", "letter", "mm", "plate"]); expect(r.album.B).toHaveLength(4); });
const cuckoo = () => { const r = jump(game, "shchepotka"); run(game, r, "A", "open:bag", "saw", "open:me", "tell"); expect(JSON.stringify(views(game, r).A)).not.toContain("vote:"); run(game, r, "B", "open:queue", "saw", "open:me", "tell"); return r; };
it("кукушка: Майя не знает, что двигают нитки и какой нужен порядок, Гриша не видит узелков", () => {
  const r = cuckoo(); let a = "", b = "";
  for (let i = 0; i < 4; i++) { run(game, r, "A", `open:n${i}`, `tug:${i}`); a += JSON.stringify(views(game, r).A); for (const z of ["kuku", "me"]) { run(game, r, "B", `open:${z}`); b += JSON.stringify(views(game, r).B); } }
  expect(a).not.toMatch(/клюв|дверц|крыль|хвост/i); expect(b).not.toMatch(/узел/i);
});
it("кукушка: из 24 порядков подходит один, до починки голосовать нельзя", () => {
  const good: string[] = [];
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) { if (new Set([x, y, z]).size < 3) continue; const r = cuckoo(); for (const i of [x, y, z]) run(game, r, "A", `open:n${i}`, `hook:${i}`); run(game, r, "B", "open:kuku", "chime"); if (r.st.fixed) good.push(`${x}${y}${z}`); else { run(game, r, "B", "open:me"); expect(E.offered(game, r, "B")).not.toContain("vote:home"); } }
  expect(good).toEqual(["230"]);
});
it("в конце нужно одно решение на двоих", () => {
  const r = cuckoo(); for (const i of [2, 3, 0]) run(game, r, "A", `open:n${i}`, `hook:${i}`); run(game, r, "B", "open:kuku", "chime", "open:me", "vote:home"); run(game, r, "A", "open:me", "vote:stay"); expect(r.fired).toBe(false); run(game, r, "A", "vote:home"); expect(r.flags.ending).toBe("home");
});
