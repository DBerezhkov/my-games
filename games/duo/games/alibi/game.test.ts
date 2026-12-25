import { expect, it } from "vitest";
import { gameView } from "../../server/engine.ts";
import { both, jump, run, views } from "../../tests/kit.ts";
import g from "./index.ts";
const see = (r: any, x: "A" | "B") => JSON.stringify(views(g, r)[x]);
const openAll = (scene: string, x: "A" | "B", flags = {}) => { const r = jump(g, scene, 7, flags); let t = ""; for (const z of views(g, r)[x].zones) { run(g, r, x, `open:${z.id}`); t += see(r, x); } return t; };

it("анкета: свои данные видит только хозяин", () => { expect(openAll("s1", "A")).not.toMatch(/Ильинична|14 сентября/); expect(openAll("s1", "B")).not.toMatch(/Осипович|боится чаек/i); });
it("время и зонт поделены между комнатами", () => { expect(openAll("s2", "A")).not.toMatch(/22:00|шляпке/); expect(openAll("s2", "B")).not.toMatch(/22:10/); expect(openAll("s3", "A")).not.toMatch(/перо|вышита/); expect(openAll("s3", "B")).not.toMatch(/21:45|в руке/); });
it("тайны про корзину не видны напарнику, пока их не рассказали", () => {
  const r = jump(g, "s2"); expect(see(r, "B")).not.toMatch(/Адмирал|пёс/); expect(see(r, "A")).not.toMatch(/Зин/);
  for (const s of ["s5", "s6", "s9", "s10a"]) { expect(openAll(s, "B"), s).not.toMatch(/Адмирал|\bпёс/); expect(openAll(s, "A"), s).not.toMatch(/Зин/); }
  const q = jump(g, "s5"); run(g, q, "A", "open:pipe", "opt:tell"); expect(see(q, "B")).toMatch(/Адмирал/);
});
it("слова Рябова слышит Марк, записку ювелира видит Соня", () => { const r = jump(g, "s6"); run(g, r, "A", "open:ry", "talk", "talk", "talk"); run(g, r, "B", "open:envelope", "open"); expect(see(r, "B")).not.toMatch(/Замочек на нём/); expect(see(r, "A")).not.toMatch(/ювелир|половине девятого/); });
it("столбы у Марка, схема и слабости у Сони, вес по описи у Марка", () => { expect(openAll("s7", "B")).not.toMatch(/упал|порваны/); expect(openAll("s7", "A")).not.toMatch(/МОИ СЛАБОСТИ|КУДА ЕСТЬ/); expect(openAll("s8", "B")).not.toMatch(/150 г|7 граммов/); });
it("подпись под бумагой до конца сцены остаётся тайной", () => {
  const r = jump(g, "s9"); run(g, r, "A", "open:table", "m:1", "m:3", "check"); run(g, r, "B", "open:papers", "m:0", "m:4", "check");
  expect(views(g, r).B.zones.some((z) => z.id === "ry"), "Рябов не может быть в двух комнатах").toBe(false); run(g, r, "A", "open:ry", "sign");
  expect(see(r, "B")).not.toMatch(/Вы подписали|signA|ваш пианист подписал/); run(g, r, "B", "open:ry", "no"); expect(see(r, "B")).toMatch(/ваш пианист подписал/); both(g, r); expect(r.scene).toBe("s10b");
});
it("щелчок в тишине не соединяет, неверный обыск ничего не отбирает", () => {
  const r = jump(g, "s7"); run(g, r, "B", "open:board", "n:water"); expect(r.st.path).toEqual([]);
  const q = jump(g, "s4"); run(g, q, "A", "open:door", "ready"); run(g, q, "B", "open:door", "ready"); expect(q.fired).toBe(false); expect(q.items.A.length + q.items.B.length).toBe(7);
});
it("текст подписанной бумаги подстраивается под того, кто подписал", () => { expect(openAll("s10b", "A", { signA: true })).toMatch(/Крылова вскрыла/); expect(openAll("s10b", "B", { signB: true })).toMatch(/Вельский вскрыл/); });

const opts = (r: any, x: "A" | "B") => gameView(g, r, x).panel!.ws.flatMap((w) => (w.w === "btns" ? w.items.map((b) => b.act) : [])).filter((a) => a.startsWith("a:"));
/** Перебрать все пары ответов на вопрос. Возвращает принятые пары и отказы Рябова. */
function pairs(scene: string, q: number) {
  const mk = () => { const r = jump(g, scene); Object.assign(r.st, { q, at: "A", ...(scene === "s1" ? { pipe: 2 } : {}) }); run(g, r, "A", "open:ry"); return r; };
  const good: string[] = [], bad: [string, string][] = [];
  for (const a of opts(mk(), "A")) {
    const p = mk(); run(g, p, "A", a, "close"); run(g, p, "B", "open:ry");
    for (const b of opts(p, "B")) {
      const r = structuredClone(p), from = r.seq; run(g, r, "B", b); const key = `${a.slice(2)}+${b.slice(2)}`;
      if (r.st.q === q + 1) good.push(key); else bad.push([key, r.lines.filter((l) => l.id >= from && l.who === "R").map((l) => l.t).join(" ")]);
    }
  }
  return { good, bad };
}
it("допрос: из двадцати пяти пар подходит одна, на остальные Рябов отвечает по делу", () => {
  const want: Record<string, string[]> = { s1: ["il+os", "nav+gull", "sep+sep"], s2: ["pier+pier", "hat+hat"], s3: ["s+mark", "gull+after", "gull+gull"], s5: ["school+gram", "watch+b2"] };
  for (const [s, w] of Object.entries(want)) w.forEach((x, q) => {
    const { good, bad } = pairs(s, q); expect(good, `${s}/${q}`).toEqual([x]); expect(bad.length).toBe(24);
    for (const [k, t] of bad) { expect(t.length, `${s}/${q} ${k}`).toBeGreaterThan(20); expect(t, k).not.toMatch(/undefined|null/); if (process.env.SHOW) console.log(s, q, k, t); }
  });
});
it("спица: снимком с целым зонтом нельзя опровергнуть поломку после него", () => { const m = new Map(pairs("s3", 1).bad); expect(m.get("gull+hotel")).not.toMatch(/целёхонек/); expect(m.get("wind+after")).toMatch(/Время верное/); });
it("отложенный вопрос не запирает: Рябов вернулся, ответ можно сменить", () => {
  const r = jump(g, "s2"); run(g, r, "A", "open:ry", "a:kino"); run(g, r, "B", "open:ry", "wait"); expect(views(g, r).A.goal).toMatch(/вернулся ко мне/);
  run(g, r, "A", "open:ry", "a:pier"); run(g, r, "B", "open:ry", "a:pier"); expect(r.st.q).toBe(1);
});
it("обыск: каждый читает опись чужой комнаты", () => { expect(openAll("s4", "A")).not.toMatch(/новые шары|ОПИСЬ БИЛЬЯРДНОЙ/); expect(openAll("s4", "B")).not.toMatch(/ОПИСЬ КАБИНЕТА|лисьего/); });
it("жестянку не вскрыть без веса по описи, на столик возвращают всё", () => {
  const r = jump(g, "s8"); run(g, r, "A", "open:table", "take:tin", "take:hat", "open:lift", "send:tin", "send:hat"); run(g, r, "B", "open:scale", "weigh:tin", "norm:150", "norm:абв"); expect(r.st.open).toBe(false);
  run(g, r, "B", "norm:190"); expect(r.items.B).toContain("necklace"); run(g, r, "A", "open:piano", "sugar:99", "sugar:11"); run(g, r, "B", "open:lift", "send:tin"); run(g, r, "A", "open:table", "put:tin"); expect(r.fired).toBe(false);
  run(g, r, "A", "take:tin", "open:lift", "send:tin", "open:piano", "sugar:12"); run(g, r, "B", "open:lift", "send:tin"); run(g, r, "A", "open:table", "put:tin"); expect(r.fired, "шляпа ещё у Сони").toBe(false);
  run(g, r, "B", "send:hat"); run(g, r, "A", "put:hat"); expect(r.fired).toBe(true);
});
const sign = (a: string, b: string) => { const r = jump(g, "s9"); Object.assign(r.st, { A: true, B: true }); run(g, r, "A", "open:ry", a); run(g, r, "B", "open:ry", b); both(g, r); return r; };
it("подписавший выдаёт свою тайну, и титры об этом помнят", () => {
  for (const [a, b] of [["sign", "no"], ["no", "sign"], ["sign", "sign"], ["no", "no"]]) {
    const r = sign(a, b); expect([!!r.flags.toldA, !!r.flags.toldB]).toEqual([a === "sign", b === "sign"]); expect(r.scene).toBe(a === "no" && b === "no" ? "s10a" : "s10b");
    expect(/Адмирал/.test(JSON.stringify(r.album.B)), "альбом Сони").toBe(a === "sign"); expect(/тёте Зине/.test(JSON.stringify(r.album.A)), "альбом Марка").toBe(b === "sign");
    const seen = new Set<string>(); for (const ending of ["true", "lie"]) seen.add(g.outro({ ...r.flags, ending })); expect(seen.size).toBe(2);
    if (a === "sign") expect(g.outro({ ...r.flags, ending: "lie" })).not.toMatch(/узнала через неделю|спросила наконец/); if (b === "sign") expect(g.outro({ ...r.flags, ending: "lie" })).not.toMatch(/узнал только весной|спросила наконец/);
  }
});
it("финал: концовку дают только две пары ответов", () => {
  const mk = () => { const r = jump(g, "s11"); r.items.B.push("necklace"); run(g, r, "A", "open:fake", "sugar", "open:insp"); run(g, r, "B", "open:insp", "give:necklace"); return r; }, ok: string[] = [];
  const start = mk(); for (const a of opts(start, "A")) for (const b of opts(start, "B")) { const r = structuredClone(start), from = r.seq; run(g, r, "A", a); run(g, r, "B", b); if (r.fired) { ok.push(r.flags.ending); expect(a).toBe(b); } else if (process.env.SHOW) console.log("s11", a, b, r.lines.filter((l) => l.id >= from && l.who === "T").map((l) => l.t).join()); }
  expect(ok.sort()).toEqual(["lie", "true"]);
});
