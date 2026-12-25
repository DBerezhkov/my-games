import { describe, expect, it } from "vitest";
import { offered } from "../../server/engine.ts";
import type { Role } from "../../shared/view.ts";
import { jump, run, solveScene, play, views, both } from "../../tests/kit.ts";
import { spanX, topY } from "./geo.ts";
import game from "./index.ts";
import { back, cells, candleX, stick, tall, torchX, type Stick } from "./models.ts";

const sees = (id: string, prep: (r: any) => void, role: Role) => { const r = jump(game, id); r.lines = []; prep(r); const v = views(game, r)[role]; return JSON.stringify([v.bg.alt, v.bg.svg.match(/<text.*?<\/text>/g)?.map((t) => t.replace(/<[^>]*>/g, "")), v.goal, v.zones, v.panel, v.items, v.album]); };
/** Поставить состояние, нажать решающую кнопку и узнать, решилось ли. */
const wins = (id: string, st: object, zone: string, act: string) => { const r = jump(game, id); Object.assign(r.st, structuredClone(st)); run(game, r, "B", `open:${zone}`, act); return r.fired; };

describe("тени считаются, обходов нет", () => {
  it("мостик: из 15 положений годится одно", () => {
    const ok: string[] = []; for (const t of ["ruler", "pencil", "pin"] as Stick[]) for (let m = 1; m < 6; m++) if (wins("t2", { thing: t, m }, "self", "go")) ok.push(t + m);
    expect(ok).toEqual(["ruler2"]);
    const len = (m: number) => { const [a, b] = spanX(stick("ruler", m)); return Math.round((b - a) * 100) / 100; }; expect([1, 2, 3].map(len)).toEqual([12, 6, 4]);
  });
  it("узел: ножницы и только справа от Аси", () => { const ok: string[] = []; for (const t of ["scissors", "spoon", "peg"]) for (const s of [-1, 0, 1]) if (wins("t1", { call: true, match: true, lit: true, thing: t, side: s }, "knot", "cut")) ok.push(t + s); expect(ok).toEqual(["scissors1"]); });
  it("ключ: из 24 сборок годится одна", () => { const ok: string[] = []; for (const top of ["ring", "button", "spool"]) for (const mid of ["pencil", "thimble"]) for (const low of ["comb", "fork"]) for (const dir of ["left", "right"]) if (wins("t3", { top, mid, low, dir }, "self", "turn")) ok.push([top, mid, low, dir].join()); expect(ok).toEqual(["ring,pencil,comb,right"]); });
  it("кот: одна высота и одна метка, и только пока его гладят", () => { const ok: string[] = []; for (let H = 3; H < 7; H++) for (let d = 2; d < 6; d++) for (const pet of [false, true]) if (wins("t4", { H, d, pet }, "self", "go")) ok.push(`${H}${d}${pet}`); expect(ok).toEqual(["33true"]); expect(back(1, 3, 3)).toEqual({ x: 2, y: 1 }); });
  it("две лампы: одно положение из девяти, и закрытый огонь дыру не закрывает", () => {
    const ok: string[] = []; for (const c of [-1, 0, 1]) for (const t of [-1, 0, 1]) for (const b of ["", "candle", "torch"]) if (wins("t5", { candle: c, torch: t, blink: b }, "self", "go")) ok.push(`${c},${t},${b}`);
    expect(ok).toEqual(["-1,1,"]); expect(cells(candleX({ candle: 0, torch: 0, chair: 0 }), 0)).toEqual([5, 6, 7]); expect(cells(torchX({ candle: 0, torch: 0, chair: 0 }), 0)).toEqual([2, 3, 4]);
  });
  it("лестница: одна расстановка из 750", () => {
    const ok: string[] = [], P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], r = jump(game, "t6"), s = game.scenes.find((x) => x.id === "t6")!;
    for (const [m, k, v] of P) for (let a = 1; a < 6; a++) for (let b = 1; b < 6; b++) for (let c = 1; c < 6; c++) { const st = { p: { mug: m, kettle: k, vase: v }, d: [a, b, c], ok: false }; s.act("B", "go", st, { ...ctx() }); if (st.ok) ok.push(JSON.stringify([m, k, v, a, b, c])); }
    expect(ok).toEqual(["[0,1,2,4,3,2]"]); expect(r.fired).toBe(false);
  });
  it("лодка: у каждой вещи одно место и один поворот", () => {
    const s = game.scenes.find((x) => x.id === "t7")!, G: any = { bowl: ["low", 0], funnel: ["high", 0], plate: ["left", 2] };
    for (const t of Object.keys(G)) { const ok: string[] = []; for (const sp of ["low", "high", "left", "right"]) for (const q of [0, 1, 2]) { const st: any = s.init(1, {}); for (const o of Object.keys(G)) { st.spot[o] = G[o][0]; st.rot[o] = G[o][1]; } st.spot[t] = sp; st.rot[t] = q; s.act("B", "board", st, ctx()); if (st.fit) ok.push(sp + q); } expect(ok).toEqual([G[t][0] + G[t][1]]); }
  });
  it("рост: стоп срабатывает на одной зарубке", () => { const ok: number[] = []; for (const cm of [115, 142, 145, 160, 163, 166, 169]) { const r = jump(game, "t8"); r.st.cm = cm; run(game, r, "B", "open:rod", "level"); if (r.st.seen) ok.push(cm); } expect(ok).toEqual([163]); });
  it("рост: метр ходит шагами и выставляется ровно на 163, имя только после «стоп»", () => {
    const r = jump(game, "t8"); run(game, r, "A", "open:rod", "cm:15", "cm:15", "cm:15"); expect(offered(game, r, "A")).toContain("cm:-15"); run(game, r, "A", "cm:3"); expect(r.st.cm).toBe(163);
    run(game, r, "A", "open:marks"); expect(offered(game, r, "A").some((a) => a.startsWith("name"))).toBe(false); run(game, r, "B", "open:rod", "level"); run(game, r, "A", "name:2"); expect(r.st.named).toBe(false); run(game, r, "A", "name:3"); expect(r.st.named).toBe(true);
  });
  it("кружка ниже огня: у лампы её тень садится, а у кофейника растёт", () => {
    const top = (t: "mug" | "kettle", d: number) => topY(tall(t, 0, d)); expect(top("mug", 2)).toBeLessThan(top("mug", 4)); expect(top("kettle", 2)).toBeGreaterThan(top("kettle", 4)); expect(Math.round(top("mug", 4) * 100)).toBe(200);
  });
  it("лодка: дорога одна, промах возвращает к началу", () => {
    const good = ["l", "u", "r", "d"], r = jump(game, "t7"); Object.assign(r.st, { spot: { bowl: "low", funnel: "high", plate: "left" }, rot: { bowl: 0, funnel: 0, plate: 2 } }); run(game, r, "B", "open:c0", "board"); run(game, r, "A", "open:lamp");
    for (let i = 0; i < 4; i++) { for (const w of good.filter((x) => x !== good[i])) { run(game, r, "A", `sway:${w}`); expect(r.st.pos).toBe(0); for (const x of good.slice(0, i)) run(game, r, "A", `sway:${x}`); } expect(r.st.pos).toBe(i); run(game, r, "A", `sway:${good[i]}`); }
    expect(r.st.ok).toBe(true);
  });
  it("закрытый огонь можно открыть обратно", () => { const r = jump(game, "t5"); run(game, r, "A", "open:candle", "cover:candle"); expect(r.st.blink).toBe("candle"); run(game, r, "A", "cover:candle"); expect(r.st.blink).toBe(""); });
  it("полоса моста считается по-русски", () => { const say = (m: number) => { const r = jump(game, "t2"); Object.assign(r.st, { thing: "ruler", m }); run(game, r, "B", "open:cast"); return JSON.stringify(views(game, r).B.panel); }; expect(say(2)).toContain("6 шагов"); expect(say(3)).toContain("4 шага"); expect(say(1)).toContain("12 шагов"); expect(say(5)).toContain("2,4 шага"); });
  it("рамки: номер принимают только в одном положении из ста", () => { const s = game.scenes.find((x) => x.id === "t9")!; let n = 0; for (let a = 1; a < 6; a++) for (let b = 1; b < 6; b++) for (const f of [false, true]) for (const g of [false, true]) { const st: any = { ...s.init(1, {}), d: [a, b], flip: [f, g] }; s.act("B", "num:417", st, ctx()); if (st.read) { n++; expect([a, b, f, g]).toEqual([2, 4, true, true]); } } expect(n).toBe(1); });
});
function ctx(): any { const f = () => undefined; return { role: "B", flags: {}, said: () => false, has: () => false, speak: f, line: f, give: f, drop: f, note: f, toast: f, miss: f, show: f, fx: f, flag: f }; }

describe("чужое не видно", () => {
  it("Ася не узнаёт, что вышло", () => {
    for (const m of [1, 2, 5]) expect(sees("t2", (r) => { Object.assign(r.st, { thing: "ruler", m, meas: true }); run(game, r, "A", "open:table"); }, "A")).not.toMatch(/шаг|провал|столбик/i);
    for (const z of ["stand", "drawer", "sheet"]) expect(sees("t3", (r) => run(game, r, "A", `open:${z}`), "A")).not.toMatch(/щел|скважин|смотрят/i);
    for (const z of ["candle", "torch", "chair"]) expect(sees("t5", (r) => run(game, r, "A", `open:${z}`), "A")).not.toMatch(/клетк|четв[её]рт/i);
    expect(sees("t6", (r) => run(game, r, "A", "open:table"), "A")).not.toMatch(/зарубк|высот/i);
    expect(sees("t7", (r) => { r.st.fit = true; run(game, r, "A", "open:lamp"); }, "A")).not.toMatch(/коряг|впереди|ветк|мель/i);
    expect(sees("t8", (r) => run(game, r, "A", "open:rod"), "A")).not.toMatch(/макушк|вровень|выше меня/i);
    expect(sees("t9", (r) => run(game, r, "A", "open:table"), "A")).not.toMatch(/417|звони/i);
  });
  it("Тень не знает, что это за вещи", () => {
    expect(sees("t1", (r) => { Object.assign(r.st, { call: true, match: true, lit: true, thing: "scissors", side: 1 }); run(game, r, "B", "open:shade"); }, "B")).not.toMatch(/ножниц|ложк|щипц/i);
    expect(sees("t2", (r) => { Object.assign(r.st, { thing: "ruler", m: 2 }); run(game, r, "B", "open:cast"); }, "B")).not.toMatch(/линейк|карандаш|скалк|метк/i);
    expect(sees("t3", (r) => { Object.assign(r.st, { top: "ring", mid: "pencil", low: "fork" }); run(game, r, "B", "open:cast"); }, "B")).not.toMatch(/кольцо|карандаш|гребен|гребн|вилк|пуговиц/i);
    expect(sees("t6", (r) => run(game, r, "B", "open:s1"), "B")).not.toMatch(/кружк|чайник|кофейник|ваз|метк/i);
    expect(sees("t7", (r) => run(game, r, "B", "open:c0"), "B")).not.toMatch(/миск|воронк|блюдц/i);
    expect(sees("t8", (r) => { r.st.cm = 163; run(game, r, "B", "open:rod"); }, "B")).not.toMatch(/163|Вера|17 лет/);
  });
});

describe("концовки и память", () => {
  it("четыре текста, выбор разный не проходит", () => {
    const outs = new Set<string>(); for (let v = 0; v < 4; v++) { const r = play(game); while (r.scene !== "credits") solveScene(game, r, v); outs.add(views(game, r).A.outro!); } expect(outs.size).toBe(4);
    const r = jump(game, "t10"); Object.assign(r.st, { out: true, cur: true, road: true }); run(game, r, "A", "open:sheet", "pick:go"); run(game, r, "B", "open:self", "pick:wait"); expect(r.fired).toBe(false); run(game, r, "B", "pick:go"); expect(r.fired).toBe(true); both(game, r); expect(r.scene).toBe("credits");
  });
  it("до признания телефон не звонит, и номер раньше времени не принимают", () => { const r = jump(game, "t9"); run(game, r, "B", "open:lines", "num:417"); expect(r.st.read).toBe(false); expect(offered(game, r, "A").some((a) => a.startsWith("tell"))).toBe(false); });
});
