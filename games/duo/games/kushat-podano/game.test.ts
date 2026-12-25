import { expect, it } from "vitest";
import { jump, run, views } from "../../tests/kit.ts";
import game from "./index.ts";

const openAll = (scene: string, role: "A" | "B") => { const r = jump(game, scene); return views(game, r)[role].zones.map((z) => { run(game, r, role, `open:${z.id}`); return JSON.stringify(views(game, r)[role]); }).join("\n"); };
it("Лёва не видит пьесы и подсказок Тамары", () => {
  const no: Record<string, RegExp> = { vyhod: /кланяется\. ГЕРЦОГИНЕ|Не расстаётся с веером/, verevki: /НОЧЬ В ЗАМКЕ|Верёвка \d/, shumy: /ШУМЫ|по удару на каждую|Буфетный гонг/, yad: /как у быка|Клинок чист/, shchel: /Рокотов|Кузьмич|Люся/, antrakt: /Гардеробная|Ключ \d/, kladbishe: /Ворон на кресте смотрит на часовню|Тележка/, finale: /отпечатком каблука|биркой/, poklon: /ПОКЛОНЫ|Кинешме/ };
  for (const [s, re] of Object.entries(no)) expect(openAll(s, "A"), s).not.toMatch(re);
});
it("Тамара не видит того, что на сцене", () => {
  const no: Record<string, RegExp> = { vyhod: /кожаная перчатка|двумя пальцами/, verevki: /Качнулось|Качается|>БУФЕТ</, shumy: /Две жёлтые молнии|заслоняют друг друга/, yad: /при всех минуту назад|балкон нарисован/, shchel: /лаковые|валенки/i, antrakt: /Склад|до 22:00/, kladbishe: /на нём кусок|кованые ворота\./, poklon: /под локоть|только после Изольды/ };
  for (const [s, re] of Object.entries(no)) expect(openAll(s, "B"), s).not.toMatch(re);
});
it("какой груз качнулся, узнаёт только Лёва", () => {
  const r = jump(game, "verevki"); run(game, r, "B", "open:r1", "tug:1"); const v = views(game, r); expect(JSON.stringify(v.A)).toContain("Качнулось наверху: луна"); expect(JSON.stringify(v.B)).not.toContain("луна");
});
it("накладку надо обыграть, и спектакль идёт дальше", () => {
  const r = jump(game, "verevki"); run(game, r, "B", "open:r0", "pull:0"); expect(r.flags.gaffes).toEqual(["oak"]); expect(r.open.A).toBe("hall"); run(game, r, "B", "open:r1", "pull:1"); expect(r.st.down.moon).toBe(false);
  run(game, r, "A", "fix:1"); expect(r.st.mess).toBe("oak"); run(game, r, "B", "open:lamp", "beam:bar", "open:r1", "pull:1"); expect(r.st.mess).toBe(""); expect(r.st.down.moon).toBe(true);
});
it("порядок поклонов единственный", () => {
  const all = ["non", "sem", "iz", "bar"], perm = (a: string[]): string[][] => (a.length < 2 ? [a] : a.flatMap((x) => perm(a.filter((y) => y !== x)).map((p) => [x, ...p])));
  const ok = perm(all).filter((p) => p[0] !== "iz" && Math.abs(p.indexOf("iz") - p.indexOf("non")) > 1 && p.indexOf("sem") === p.indexOf("non") + 1 && p.indexOf("bar") > p.indexOf("iz")); expect(ok).toEqual([all]);
});
it("в финале нужен общий выбор", () => { const r = jump(game, "finale"); r.st.r = 3; run(game, r, "A", "open:me", "vote:expose"); run(game, r, "B", "open:stand", "vote:leave"); expect(r.fired).toBe(false); run(game, r, "B", "vote:expose"); expect(r.flags.ending).toBe("expose"); });

it("в накладке нужны оба, порядок любой, точный луч радует зал больше", () => {
  const r = jump(game, "yad"); run(game, r, "A", "open:me", "die:heart"); expect(r.open.B).toBe("lamp");
  const b = JSON.stringify(views(game, r).B.panel); expect(b).not.toMatch(/льстил|Отпустило/); // Тамара не видит, что говорить и кто ответит
  run(game, r, "B", "beam:sem"); expect(r.st.mess).toBe("heart"); run(game, r, "B", "beam:non"); run(game, r, "A", "fix:0"); expect(r.st).toMatchObject({ mess: "", mood: 3 });
  run(game, r, "A", "open:me", "die:love", "fix:0"); expect(r.st.mess).toBe("love"); run(game, r, "B", "beam:bar"); expect(r.st).toMatchObject({ mess: "", mood: 2 });
});
it("кладбище складывается одним способом, и промах говорит, что не так", () => {
  const ids = ["gate", "chapel", "raven", "willow"], perm = (a: string[]): string[][] => (a.length < 2 ? [a] : a.flatMap((x) => perm(a.filter((y) => y !== x)).map((p) => [x, ...p])));
  const fits = (p: string[]) => p[3] === "willow" && p.indexOf("raven") === p.indexOf("chapel") + 1 && Math.abs(p.indexOf("gate") - 3) > 1; expect(perm(ids).filter(fits)).toEqual([ids]);
  for (const p of perm(ids)) { const r = jump(game, "kladbishe"); r.st.w = p.map((id) => ({ id, side: 2 })); run(game, r, "A", "open:me", "boo"); expect(r.st.ok, p.join()).toBe(fits(p)); if (!fits(p)) expect(r.lines.at(-1)!.t).toMatch(p[3] !== "willow" ? /моя ива/ : p.indexOf("raven") !== p.indexOf("chapel") + 1 ? /Ворон глядит/ : /вцепилась в ворота/); }
});
it("верёвки на телефоне шириной 360 не уже 44 точек", () => { for (const z of views(game, jump(game, "verevki")).B.zones.filter((z) => /^r\d/.test(z.id))) expect(z.w * 3.6).toBeGreaterThanOrEqual(44); });
