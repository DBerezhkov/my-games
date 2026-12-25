import { describe, expect, it } from "vitest";
import * as E from "../server/src/engine.ts";
import { SCENES } from "../server/src/scenes/index.ts";
import { advance, fresh, go, must, solve, SOLVE } from "./walk.ts";

const MAIN = SCENES.filter((s) => s.chapter < 6).map((s) => s.id);
const until = (id: string) => { const r = fresh(); while (r.scene !== id) { solve(r); advance(r); } return r; };
let seed = 7;
const rnd = (k: number) => (seed = (seed * 48271) % 2147483647) % k;

describe("полное прохождение", () => {
  for (const [ending, path] of [["home", ["home"]], ["archive", ["archive"]]] as const)
    for (const truth of [true, false]) for (const bread of [true, false])
      it(`финал ${ending}, правда ${truth}, хлеб ${bread}`, () => {
        const r = fresh();
        for (const id of [...MAIN, ...path]) {
          expect(r.scene).toBe(id);
          solve(r, ending, truth, bread);
          expect(r.fired, `${id} не засчитана`).toBe(true);
          advance(r);
        }
        expect(r.scene).toBe("credits");
        expect(r.flags).toMatchObject({ ending, toldTruth: truth, boughtBread: bread });
        const texts = r.lines.map((l) => l.t).join("\n");
        expect(texts.includes("Поэтому ты меня и поведёшь")).toBe(truth);
        expect(texts.includes("двадцать лет хотела спросить")).toBe(truth && ending === "home");
        expect(texts.includes("так и не сказала, что было в газете")).toBe(!truth && ending === "home");
        expect(texts.includes("Опять без хлеба")).toBe(!bread && ending === "home");
        expect(texts.includes("И хлеб купила")).toBe(bread && ending === "home");
        E.credits(r, "A", "other", { ok: true, fx: [] }); E.credits(r, "B", "other", { ok: true, fx: [] });
        expect(r.scene).toBe(ending === "archive" ? "home" : "archive");
        solve(r, ending, truth, bread); advance(r);
        expect(r.scene).toBe("credits");
        expect(r.flags.ending).toBe(ending);
      });
});

describe("односторонняя связь времён", () => {
  for (const id of MAIN)
    it(`${id}: случайные действия Ани не меняют мир Веры`, () => {
      for (let pass = 0; pass < 2; pass++) {
        const r = until(id);
        if (pass) for (let i = 0; i < 60; i++) { const o = E.offered(r, "B"); go(r, "B", o[rnd(o.length)]); }
        if (r.fired) continue;
        const B = JSON.stringify(r.st.B), items = JSON.stringify(r.items.B), album = JSON.stringify(r.album.B);
        for (let i = 0; i < 400; i++) { const o = E.offered(r, "A"); expect(go(r, "A", o[rnd(o.length)]).ok).toBe(true); }
        expect([JSON.stringify(r.st.B), JSON.stringify(r.items.B), JSON.stringify(r.album.B)]).toEqual([B, items, album]);
      }
    });
  for (const id of MAIN)
    it(`${id}: случайные действия Веры ничего не ломают`, () => {
      const r = until(id);
      for (let i = 0; i < 400; i++) { const o = E.offered(r, "B"); expect(go(r, "B", o[rnd(o.length)]).ok).toBe(true); E.gameView(r, "A"); E.gameView(r, "B"); }
    });
});

describe("подсказки и пропуск", () => {
  for (const id of MAIN)
    it(`${id}: согласованный пропуск даёт награды, личный выбор остаётся`, () => {
      const r = until(id);
      expect(E.skip(r, "A", true).ok).toBe(false);
      E.hint(r, "A"); E.hint(r, "A"); E.hint(r, "A");
      E.skip(r, "A", true); expect(r.skipped).not.toContain(id);
      E.skip(r, "B", true); expect(r.skipped).toContain(id);
      if (id === "s03") { expect(r.fired).toBe(false); expect(r.open.A).toBe("folder"); must(r, "A", "truth"); }
      if (id === "s07") { expect(r.fired).toBe(false); expect(r.open.A).toBe("hatch"); must(r, "A", "buy"); }
      if (id === "s14") { expect(r.flags.ending).toBeUndefined(); must(r, "A", "open:fate", "vote:home"); must(r, "B", "open:fate", "vote:home"); must(r, "A", "open:grille", "smile"); must(r, "B", "open:seat", "click", "shoot"); must(r, "A", "open:niche", "save"); }
      expect(r.fired).toBe(true);
    });
  for (const id of MAIN)
    it(`${id}: после любых случайных действий пропуск не заводит в тупик`, () => {
      for (let pass = 0; pass < 12; pass++) {
        const r = until(id);
        for (let i = 0; i < pass * 25 && !r.fired; i++) { const role = rnd(2) ? "A" : "B", o = E.offered(r, role); go(r, role, o[rnd(o.length)]); }
        if (r.scene !== id || r.fired) continue;
        E.hint(r, "A"); E.hint(r, "A"); E.hint(r, "A"); E.skip(r, "A", true); E.skip(r, "B", true);
        if (id === "s03" && !r.fired) must(r, "A", "up");
        if (id === "s07" && !r.fired) must(r, "A", "self");
        if (id === "s14") {
          if (!r.flags.ending) { must(r, "A", "open:fate", "vote:home"); if (!r.flags.ending) must(r, "B", "open:fate", "vote:home"); }
          if (!r.said.includes("smile")) must(r, "A", "open:grille", "smile");
          if (r.st.B.prints < 4) { if (!r.st.B.click) must(r, "B", "open:seat", "click"); must(r, "B", "open:seat", "shoot"); }
          must(r, "A", "open:niche", "save");
        }
        expect(r.fired, `проход ${pass}`).toBe(true);
      }
    });
  it("все сцены подряд проходятся через пропуск", () => {
    const r = fresh();
    while (r.scene !== "s14") {
      E.hint(r, "B"); E.hint(r, "B"); E.hint(r, "B"); E.skip(r, "A", true); E.skip(r, "B", true);
      if (r.scene === "s03") must(r, "A", "up");
      if (r.scene === "s07") must(r, "A", "self");
      advance(r);
    }
    expect(r.items.B).toEqual(expect.arrayContaining(["pass", "mitten"])); expect(r.items.A).toEqual(expect.arrayContaining(["strip2", "negative", "folder"]));
    expect(r.album.B.map((e) => e.id)).toEqual(expect.arrayContaining(["refund", "alibi", "coat", "sheet", "voice", "spool"]));
    expect(r.lines.map((l) => l.t)).toEqual(expect.arrayContaining(["Мам.", "Я наверху. Лида тут. Ты дыши давай."]));
  });
});

describe("правила отдельных сцен", () => {
  it("повтор события не выполняется дважды, чужая сцена отклоняется", () => {
    const r = until("s08");
    must(r, "B", "open:wall", "door:31", "open:rec", "play:horn", "open:desk", "line:mail");
    E.act(r, "B", "same", "s08", "knock"); E.act(r, "B", "same", "s08", "knock");
    expect(r.st.B.knocks).toBe(1);
    expect(E.act(r, "B", "x", "s07", "knock").stale).toBe(true);
  });
  it("04: ошибки объяснимы, верные пары остаются, у Веры есть строка без данных", () => {
    const r = until("s04");
    must(r, "A", "open:stubs", "cur:port17", "mark", "cur:kosy17", "mark"); expect(go(r, "A", "check").toast).toContain("край цел");
    must(r, "A", "mark", "cur:port28", "mark"); expect(go(r, "A", "check").toast).toContain("возврата за него никто не оформлял");
    expect(r.st.A.marks).toContain("port17");
    must(r, "B", "open:safe", "use:cashkey", "open:book", "cur:ples08", "mark"); expect(go(r, "B", "check").toast).toContain("Нет данных"); expect(r.st.B.checked).toBe(false);
  });
  it("05: плюс восемь не подходит, ошибка называет гудок", () => {
    const r = until("s05");
    must(r, "B", "open:disc", "h1:1298", "h2:1308", "corr:8"); expect(go(r, "B", "fix").toast).toContain("оба гудка");
    must(r, "B", "h2:1309", "corr:-8"); expect(go(r, "B", "fix").toast).toContain("второй нет"); expect(r.st.B.fixed).toBe(false);
    must(r, "A", "open:photo", "at:1302", "verify"); expect(r.st.A.ok).toBe(false);
    expect(E.gameView(r, "A").scene.title).toBe("Вокзальные часы"); solve(r); expect(E.gameView(r, "A").scene.title).toBe("Восемь потерянных минут");
  });
  it("06: Аня видит пробу только после закладки", () => {
    const r = until("s06"); must(r, "B", "open:cuts", "put:4", "open:enl", "rot", "rot", "set", "hem", "hem");
    must(r, "A", "open:niche"); expect(JSON.stringify(E.gameView(r, "A").panel)).toContain("Пустой карман");
    expect(r.lines.filter((l) => l.t.includes("катушку пришила"))).toHaveLength(1);
    must(r, "B", "open:niche", "leave"); expect(JSON.stringify(E.gameView(r, "A").panel)).toContain("выцвела");
  });
  it("07: регуляторы независимы, цел один тайник из девяти, перепрятанное исчезает", () => {
    const r = until("s07");
    must(r, "B", "open:enl", "f:4", "proof"); must(r, "A", "open:frame"); const seen = () => JSON.stringify(E.gameView(r, "A").panel);
    expect(seen()).toContain("Подпись чёткая"); expect(seen()).toContain("Поле тёмное"); must(r, "B", "l:1", "proof"); expect(seen()).toContain("Подпись чёткая"); expect(seen()).toContain("почти белые");
    must(r, "B", "l:2", "proof", "big", "open:hatch"); must(r, "A", "open:hatch");
    for (const m of ["env", "frame", "tin"]) for (const s of ["house", "river", "bird"]) {
      must(r, "B", `mat:${m}`, `sec:${s}`, "hide"); expect(E.offered(r, "A")).not.toContain("lamp"); must(r, "A", "see");
      expect(E.offered(r, "A").includes("lamp")).toBe(m === "tin" && s === "bird");
    }
    must(r, "A", "lamp"); must(r, "B", "sec:river", "hide"); expect(E.offered(r, "A")).not.toContain("buy"); expect(r.fired).toBe(false);
  });
  it("08: последний интервал можно слушать первым, расшифровка Ани не обязательна", () => {
    const r = until("s08"); must(r, "B", "open:wall", "door:31", "open:rec", "play:horn", "play:keys", "who", "open:desk", "line:mail", "knock", "knock", "call", "open:safe", "safe"); expect(r.fired).toBe(true);
  });
  it("09: провал помечен у обеих, Вера остаётся на месте, варежка с ней", () => {
    const r = until("s09"); must(r, "B", "open:way", "go:e", "go:s", "go:e"); expect([r.st.B.x, r.st.B.y]).toEqual([1, 1]); expect(r.st.B.bad).toEqual(["2,1"]);
    must(r, "A", "open:map"); const red = (role: "A" | "B") => JSON.stringify(E.gameView(r, role).panel).split("#812F32").length; expect(red("A")).toBe(3); expect(red("B")).toBe(3);
    must(r, "B", "go:s", "go:e", "go:e", "go:n"); expect(r.items.B).toContain("mitten");
  });
  it("11: сразу закрепить нельзя, без упора щелчка нет, этапы не теряются", () => {
    const r = until("s11"); must(r, "B", "open:wheel", "lock"); expect(r.st.B.stage).toBe(0);
    must(r, "B", "right", "right"); expect([r.st.B.pos, r.st.B.stage]).toEqual([7, 0]); must(r, "B", "left", "stop:wave", "run:right"); expect(r.st.B.stage).toBe(1);
    must(r, "B", "lock"); expect(r.st.B.stage).toBe(1); must(r, "B", "unstop", "stop:moon", "run:left"); expect([r.st.B.pos, r.st.B.stage]).toEqual([3, 2]); must(r, "B", "run:right", "unstop", "left", "lock"); expect(r.st.B.stage).toBe(2);
  });
  it("12: наверх первой едет только Лида, ладонь ждёт слов Ани", () => {
    const r = until("s12"); must(r, "B", "open:cab"); expect(E.offered(r, "B")).not.toContain("enter"); must(r, "B", "send"); expect(E.offered(r, "B")).not.toContain("send"); must(r, "B", "ret", "enter", "open:wall"); must(r, "A", "open:wall", "chan:1"); expect(E.offered(r, "A")).not.toContain("tell"); must(r, "B", "open:lever", "reach", "open:wall");
    expect(E.offered(r, "B")).not.toContain("hand:small"); must(r, "A", "open:wall", "chan:0", "tell"); expect(r.st.A.told).toBe(false);
  });
  it("14: разные голоса не решают, выбор напарника скрыт до своего, согласие фиксируется один раз", () => {
    const r = until("s14"); for (const [role, ...acts] of SOLVE.s14("home").slice(0, 6)) must(r, role, ...acts.filter((x) => !x.startsWith("vote")));
    must(r, "B", "open:fate", "vote:archive"); expect(JSON.stringify(E.gameView(r, "A").panel)).not.toContain("Напарник выбрал"); must(r, "A", "vote:home"); expect(r.flags.ending).toBeUndefined();
    expect(JSON.stringify(E.gameView(r, "A").panel)).toContain("по-разному"); expect(E.gameView(r, "B").zones.some((z) => z.id === "grille")).toBe(false);
    must(r, "A", "vote:archive"); expect(r.flags.ending).toBe("archive"); expect(E.offered(r, "B")).not.toContain("vote:home");
  });
  it("титры: закрыть дело можно только вдвоём", () => {
    const r = fresh("credits"), x = () => ({ ok: true, fx: [] }); E.credits(r, "A", "close", x()); expect(r.phase).toBe("play"); E.credits(r, "B", "close", x()); expect(r.phase).toBe("closed");
  });
});

describe("переходы", () => {
  it("внутри главы идут дальше сами, когда обе закрыли крупный план; на границе ждут обеих", () => {
    const r = fresh(); solve(r); expect(r.fired).toBe(true); expect(r.scene).toBe("s01");
    go(r, "A", "close"); expect(r.scene).toBe("s01"); go(r, "B", "close"); expect(r.scene).toBe("s02");
    const q = until("s03"); solve(q); go(q, "A", "close"); go(q, "B", "close"); expect(q.scene).toBe("s03"); advance(q); expect(q.scene).toBe("s04");
  });
  it("комната, начатая в старой редакции, доигрывает её до титров", () => {
    const r = fresh("s01", 1), path: string[] = [];
    while (r.scene !== "credits") { path.push(r.scene); solve(r, "both"); expect(r.fired).toBe(true); advance(r); }
    expect(path).toHaveLength(20); expect(E.gameView(r, "A").pairs).toHaveLength(10);
  });
  it("подсказка называет только несделанное и загорается после трёх промахов", () => {
    const r = until("s04"); must(r, "B", "open:safe", "use:cashkey", "open:book", "cur:kosy17", "mark", "check", "check", "check");
    expect(E.gameView(r, "B").hint.nudge).toBe(true); expect(E.gameView(r, "A").hint.nudge).toBe(false);
    E.hint(r, "B"); E.hint(r, "B"); E.hint(r, "B"); expect(E.gameView(r, "B").hint.texts[2]).not.toContain("ключом");
  });
});

describe("осмотр", () => {
  for (const id of MAIN)
    it(`${id}: открыть зону безопасно`, () => {
      const r = until(id), B = JSON.stringify(r.st.B);
      for (const role of ["B", "A"] as const) for (const z of E.gameView(r, role).zones) expect(go(r, role, `open:${z.id}`).toast, `${role} ${z.id}`).toBeUndefined();
      expect(JSON.stringify(r.st.B)).toBe(B);
    });
});

describe("что уходит на клиент", () => {
  it("до узнавания нет имён и годов, после появляются", () => {
    const r = fresh();
    for (const role of ["A", "B"] as const) expect(JSON.stringify(E.gameView(r, role))).not.toMatch(/Аня|Вера|Анна|1986|2006|anna|vera/i);
    solve(r); advance(r); solve(r);
    expect(E.gameView(r, "A").names).toEqual({ me: "Аня", other: "Вера" });
  });
  it("нет чужого состояния, решения и длинных тире", () => {
    const r = fresh();
    while (r.scene !== "credits") {
      for (const role of ["A", "B"] as const) {
        for (const z of E.gameView(r, role).zones) {
          must(r, role, `open:${z.id}`);
          const v = E.gameView(r, role), s = JSON.stringify(v);
          expect(v.hint.solution).toBeUndefined(); expect(v.hint.texts).toEqual([]); expect(s).not.toMatch(/[\u2013\u2014]/); expect(s).not.toMatch(/undefined|NaN|\{\d\}/);
        }
      }
      solve(r); advance(r);
    }
  });
  it("цели касания не мельче 44 точек при ширине панели 330", () => {
    const r = fresh(); const bad = new Set<string>();
    while (r.scene !== "credits") {
      const look = () => { for (const role of ["A", "B"] as const) for (const w of E.gameView(r, role).panel?.ws ?? []) if (w.w === "draw") for (const c of w.c) if (c.k === "hit" && (c.w * 330 / w.vw < 43.9 || c.h * 330 / w.vw < 43.9)) bad.add(`${r.scene} ${c.label} ${c.w}x${c.h}`); };
      for (const role of ["A", "B"] as const) for (const z of E.gameView(r, role).zones) { must(r, role, `open:${z.id}`); look(); }
      solve(r); look(); advance(r);
    }
    expect([...bad]).toEqual([]);
  });
});
