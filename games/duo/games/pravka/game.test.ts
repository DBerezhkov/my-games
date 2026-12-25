import { expect, it } from "vitest";
import { jump, run, views } from "../../tests/kit.ts";
import type { Role } from "../../shared/view.ts";
import g from "./index.ts";
const see = (r: any, x: Role) => JSON.stringify(views(g, r)[x]);
const openAll = (r: any, x: Role) => { let t = ""; for (const z of views(g, r)[x].zones) { run(g, r, x, `open:${z.id}`); t += see(r, x); } return t; };
/** Все перестановки четырёх слов и все вычёркивания: мир рисуется и отличается. */
const perms = <T,>(a: T[]): T[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

it("Сухарев не видит слов страницы, Дарья не видит мира", () => {
  const a = jump(g, "s1"); run(g, a, "A", "open:page", "fix"); expect(openAll(a, "B")).not.toMatch(/На двери висел|замок/); expect(openAll(a, "A")).not.toMatch(/запор|ржав/);
  expect(openAll(jump(g, "s2"), "B")).not.toMatch(/Сторож впускал|не раздумывая/); expect(openAll(jump(g, "s2"), "A")).not.toMatch(/с ладонь/);
  expect(openAll(jump(g, "s3"), "B")).not.toMatch(/Медведь спал у двери/); expect(openAll(jump(g, "s3"), "A")).not.toMatch(/шинел|поперёк/);
  expect(openAll(jump(g, "s4"), "B")).not.toMatch(/глухой|хлипк|чутк/); expect(openAll(jump(g, "s5"), "B")).not.toMatch(/Тропа шла/);
});
it("после разворота Дарья не видит листа, Сухарев не видит комнаты", () => { const r = jump(g, "s6"); expect(openAll(r, "A")).not.toMatch(/Чай был|Кот был/); expect(openAll(r, "B")).not.toMatch(/паутин|Свет бьёт/); });
it("приметы автора у Дарьи, речь у Сухарева; его последнее слово Дарье не показано", () => {
  expect(openAll(jump(g, "s7"), "B")).not.toMatch(/памятка|Полозов неисправим/); expect(openAll(jump(g, "s7"), "A")).not.toMatch(/Подкову|чернила: весь день/);
  const r = jump(g, "s10"), was = see(r, "A"); run(g, r, "B", "open:house", "l:2"); expect(see(r, "A").replace(/"id":\d+/g, "")).toBe(was.replace(/"id":\d+/g, ""));
});
it("слова на двоих: чужие слова не видны, обмен возвращает ровно те же четыре", () => { const r = jump(g, "s8"); expect(openAll(r, "A")).not.toMatch(/пуста\.|близка\./); run(g, r, "A", "open:page", "g:0"); run(g, r, "B", "open:sheet", "g:1"); expect([...r.st.A, ...r.st.B].sort()).toEqual(["empty", "far", "full", "near"]); expect(r.st.A[0]).toBe("near"); });

it("четыре слова: из 24 раскладов годится один", () => {
  const seen = new Set<string>(), ok: string[] = [];
  for (const w of perms(["deaf", "weak", "firm", "keen"])) { const r = jump(g, "s4"); r.st.w = w; run(g, r, "B", "open:chain", "tear", "open:cart", "ride"); seen.add(views(g, r).B.bg.svg); if (r.fired) ok.push(w.join()); }
  expect(ok).toEqual(["keen,firm,weak,deaf"]); expect(seen.size).toBe(24);
});
it("предлоги: из 24 раскладов годится один, у каждого своя тропа", () => {
  const seen = new Set<string>(), ok: string[] = [];
  for (const p of perms(["via", "past", "under", "over"])) { const r = jump(g, "s5"); r.st.p = p; seen.add(views(g, r).B.bg.svg); run(g, r, "B", "open:oak", "go"); if (r.fired) ok.push(p.join()); }
  expect(ok).toEqual(["past,over,under,via"]); expect(seen.size).toBe(24);
});
it("места вещей: из 24 раскладов сейф открывает один", () => {
  const ok: string[] = [];
  for (const p of perms(["desk", "top", "safe", "chair"])) { const r = jump(g, "s6"); r.st.p = p; const at = p[2]; if (at !== "safe") run(g, r, "A", `open:${at}`, "take"); run(g, r, "A", "open:safe", "unlock"); if (r.st.open) ok.push(p.join()); }
  expect(ok).toEqual(["desk,top,chair,safe"]);
});
it("вычёркивание: пять слов из десяти, спасает один набор", () => {
  const ids = ["not", "first", "alm", "out", "near", "stand", "alm2", "morn", "true", "grd"], ok: string[] = [];
  for (let m = 0; m < 1024; m++) { const cut = ids.filter((_, i) => m & (1 << i)); if (cut.length > 5) continue; const r = jump(g, "s9"); r.st.cut = cut; run(g, r, "B", "open:boat", "go"); if (r.fired) ok.push(cut.join()); }
  expect(ok).toEqual(["not,out,near,morn,grd"]);
});
it("точка и запятая: каждый вариант рисует свой мир", () => {
  const a = new Set<string>(); for (const p of [1, 2, 3]) for (const q of [1, 2]) { const r = jump(g, "s3"); Object.assign(r.st, { p, q }); a.add(views(g, r).B.bg.svg); } expect(a.size).toBe(6);
  const b = new Set<string>(); for (const c of [null, "0", "1", "2"]) { const r = jump(g, "s2"); r.st.c = c; b.add(views(g, r).B.bg.svg); } expect(b.size).toBe(4);
});
it("автор в трактире: перебором без разговора не взять", () => {
  const strip = (r: any) => see(r, "A").replace(/"(id|rev|seq)":\d+/g, "");
  const line = (q: string) => { const r = jump(g, "s7"); run(g, r, "A", "open:page", `q:${q}`); return JSON.stringify(views(g, r).A.lines.map((l: any) => l.t)); };
  for (const q of ["smith", "widow", "boat", "mus"]) expect(line(q), q).toBe(line("inn")); // Дарья по своему экрану не отличит верный знак
  const ids = ["L", "T", "K", "S", "H", "Q", "G", "E", "Z"].filter((k) => k !== "S"), ok: string[] = [];
  for (let m = 0; m < 256; m++) {
    const ev = ids.filter((_, i) => m & (1 << i)); if (ev.length !== 3) continue;
    const r = jump(g, "s7"); run(g, r, "A", "open:page", "q:inn"); run(g, r, "B", "open:inn", ...ev.map((k) => `e:${k}`)); const was = strip(r); expect(was).not.toMatch(/Чем его уличить/);
    run(g, r, "B", "ask"); if (r.fired) ok.push(ev.join()); else expect([r.st.q, r.st.ev]).toEqual([null, []]); // промах стоит обоим
  }
  expect(ok).toEqual(["L,T,K"]);
  const r = jump(g, "s7"); expect(openAll(r, "B")).not.toMatch(/уличить/); run(g, r, "A", "open:page", "q:boat"); expect(openAll(r, "B")).not.toMatch(/уличить/);
});
it("порванная цепь срастается, если ей дать другое слово: лес в конце всегда чуткий", () => {
  const r = jump(g, "s4"); r.st.w = ["keen", "firm", "weak", "deaf"]; run(g, r, "B", "open:chain", "tear"); run(g, r, "A", "open:page", "w:0", "w:2"); expect(r.st.broke).toBe(false);
  run(g, r, "B", "open:cart", "ride"); expect(r.fired).toBe(false); run(g, r, "A", "w:0", "w:2"); run(g, r, "B", "open:chain", "tear", "open:cart", "ride"); expect(r.fired).toBe(true); expect(r.st.w[0]).toBe("keen");
});
it("вычёркивание: каждое из десяти слов меняет картинку, точка в конце фразы остаётся", () => {
  const pic = (cut: string[]) => { const r = jump(g, "s9"); r.st.cut = cut; return views(g, r).B.bg.svg; }, base = ["not", "out", "near", "morn", "grd"];
  for (const id of base) expect(pic(base.filter((x) => x !== id)), id).not.toBe(pic(base));
  for (const id of ["first", "alm", "stand", "alm2", "true"]) expect(pic([...base, id]), id).not.toBe(pic(base));
});
