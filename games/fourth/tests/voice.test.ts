import { describe, expect, it } from "vitest";
import * as E from "../server/src/engine.ts";
import { voice } from "../server/src/voice.ts";
import { voiceLines } from "../tools/voice.ts";
import { advance, fresh, solve } from "./walk.ts";

describe("озвучка", () => {
  it("у каждой реплики из сцен есть файл", () => {
    expect(voiceLines().filter((x) => !voice(x.who, x.t)).map((x) => `${x.scene} ${x.who}: ${x.t}`)).toEqual([]);
  });
  for (const yes of [true, false])
    it(`за прохождение ни одна героиня не молчит, правда и хлеб ${yes}`, () => {
      const r = fresh();
      while (r.scene !== "credits") { solve(r, yes ? "home" : "archive", yes, yes); advance(r); }
      expect(r.lines.filter((l) => l.who !== "sys" && !voice(l.who, l.t))).toEqual([]);
      for (const x of ["A", "B"] as const) E.credits(r, x, "other", { ok: true, fx: [] });
      solve(r, undefined, yes, yes);
      expect(r.lines.filter((l) => l.who !== "sys" && !voice(l.who, l.t))).toEqual([]);
      expect(E.gameView(r, "A").lines.some((l) => l.v?.startsWith("/fourth/v/"))).toBe(true);
    });
});
