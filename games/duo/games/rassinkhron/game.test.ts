import { expect, it } from "vitest";
import { jump, run, views } from "../../tests/kit.ts";
import type { Role } from "../../shared/view.ts";
import g from "./index.ts";
const see = (r: any, x: Role) => JSON.stringify(views(g, r)[x]);
const openAll = (id: string, x: Role) => { const r = jump(g, id); let t = ""; for (const z of views(g, r)[x].zones) { run(g, r, x, `open:${z.id}`); t += see(r, x); } return t; };
const perms = <T,>(a: T[]): T[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

it("звук не попадает к Ире, картинка не попадает к Олегу", () => {
  const A: [string, RegExp][] = [["s1", /0:52|дубль один/], ["s2", /люк|занавес»|марш/], ["s3", /каблук|аплодисменты/], ["s4", /см\/с|Последний раз/], ["s5", /дамский|Ассистентка|тапочки/], ["s6", /щелчк|чайник|4-20-97/], ["s7", /Рита|трибуны|вокзала|Люба/], ["s8", /арфа, каблуки|скрип петель|уличный шум/], ["s9", /Микрофон \d|отговорк|сроду не была/]];
  for (const [id, no] of A) expect(openAll(id, "A"), id).not.toMatch(no);
  const B: [string, RegExp][] = [["s1", /0:40|закрыта/], ["s2", /2:10|2:14|зевает|лямках/], ["s3", /168 кадр|кланяется/], ["s4", /палочки|репетиция 3/i], ["s5", /десяти|[Вв]осьм|2 м\b|силач/], ["s6", /Кеша|попугай|отверстии|пять лампочек/], ["s7", /потом широко|пропуск 1: растянут/i], ["s8", /трибунами|лестниц|кланяется/], ["s9", /сантиметр|опилках следы/]];
  for (const [id, no] of B) expect(openAll(id, "B"), id).not.toMatch(no);
});
it("имя Риты не звучит до сцены с губами", () => { for (const id of ["s1", "s2", "s3", "s4", "s5", "s6"]) for (const x of ["A", "B"] as const) expect(openAll(id, x), id).not.toMatch(/Рит[аыуе]|Маргарит/); });
it("сдвиг: подходит только -12, чужие дубли не проходят", () => { const ok: number[] = []; for (let sh = -60; sh <= 60; sh++) { const r = jump(g, "s1"); r.st.sh = sh; run(g, r, "B", "open:scope", "run"); if (r.fired) ok.push(sh); } expect(ok).toEqual([-12]); });
it("подписи голосов: из 1296 вариантов верен один", () => { let n = 0; for (let i = 0; i < 1296; i++) { const r = jump(g, "s2"); r.st.w = [0, 1, 2, 3].map((k) => (Math.floor(i / 6 ** k) % 6) + 1); run(g, r, "B", "open:scope", "run"); if (r.fired) n++; } expect(n).toBe(1); });
it("обрезок: вещь возвращается, подходит один", () => {
  const r = jump(g, "s3"); run(g, r, "A", "open:basket", "take", "open:strip", "ins:sA"); run(g, r, "A", "ins:sB"); expect(views(g, r).A.items.map((i) => i.id).filter((i) => i.startsWith("s")).sort()).toEqual(["sA", "sC", "sD"]);
  run(g, r, "B", "open:scope", "run"); expect(r.fired).toBeFalsy(); run(g, r, "A", "out", "ins:sC"); run(g, r, "B", "run"); expect(r.fired).toBeTruthy();
});
it("порядок планов: из 120 верен один", () => { let n = 0; for (const o of perms(["hatch", "enter", "bow", "stairs", "door"])) { const r = jump(g, "s8"); r.st.o = o; run(g, r, "B", "open:scope", "run"); if (r.fired) n++; } expect(n).toBe(1); });
it("губы: каждое ложное слово отличается от верного по пособию", () => {
  const V: Record<string, string> = { а: "wide", о: "ring", у: "tube", ю: "tube", и: "smile", ы: "smile", м: "shut", п: "shut", б: "shut" }, L = (w: string) => [...w.toLowerCase()].map((c) => V[c]).filter(Boolean).join();
  expect(["Рома", "Люба", "Рита", "Дима", "Тома", "Юра"].filter((w) => L(w) === "smile,wide")).toEqual(["Рита"]);
  expect(["под куполом", "под трибуны", "под скамейку", "под лестницу", "за кулисы"].map((w) => w.split(" ")[1]).filter((w) => L(w) === "smile,shut,tube,smile")).toEqual(["трибуны"]);
  expect(["ворот", "вокзала", "моста", "трамвая", "поезда"].filter((w) => L(w) === "ring,wide,wide")).toEqual(["вокзала"]);
});

// Главное правило: Олег не проходит сцену перебором, пока Ира ничего не сделала или не рассказала.
const pass = (id: string, set: (st: any) => void, x: Role, ...a: string[]) => { const r = jump(g, id); set(r.st); run(g, r, x, ...a); return r; };
it("скорость: без нужной репетиции на экране Иры не подходит ни одна, с ней ровно одна из 36", () => {
  for (let t = 0; t < 4; t++) { const ok: number[] = []; for (let v = 5; v <= 40; v++) if (pass("s4", (s) => { s.g = t; s.v = v; }, "B", "open:deck", "run").fired) ok.push(v); expect(ok, `репетиция ${t + 1}`).toEqual(t === 2 ? [12] : []); }
});
it("картотека: из 204 отделений верно одно, и оно ещё не конец сцены", () => {
  let n = 0; for (let h = 140; h <= 190; h++) for (let b = 0; b < 4; b++) { const r = pass("s5", (s) => { s.h = h; s.b = b; }, "B", "open:cards", "pick"); expect(r.fired).toBeFalsy(); if (r.st.card) n++; } expect(n).toBe(1);
  const who = Array.from({ length: 10 }, (_, i) => pass("s5", (s) => { s.card = true; }, "A", "open:screen", `p:${i}`).fired); expect(who.map((x, i) => x && i).filter((x) => x !== false && x !== undefined)).toEqual([2]);
  const r = jump(g, "s5"); expect(see(r, "A")).not.toContain("p:2"); r.st.card = true; run(g, r, "A", "open:screen"); expect(see(r, "A")).not.toMatch(/между силачом|152/);
});
it("телефон: по одним щелчкам номер не набрать, а без вопроса Орлова не ответить", () => {
  let n = 0; for (let i = 0; i < 100; i++) { const r = pass("s6", (s) => { s.n = [4, Math.floor(i / 10), 0, i % 10, 7]; }, "B", "open:phone", "ring"); expect(r.fired).toBeFalsy(); if (r.st.call) n++; } expect(n).toBe(1);
  const r = jump(g, "s6"); r.st.n = [4, 2, 0, 9, 7]; run(g, r, "B", "open:phone", "ring"); run(g, r, "A", "open:screen");
  expect(see(r, "A")).not.toMatch(/птицы на лапе|А лампочки у зеркала/); expect(see(r, "B")).toMatch(/птицы на лапе/); expect(see(r, "B")).not.toMatch(/бубенчик|жёрдочк/);
  run(g, r, "A", "a:4"); expect(r.st.q).toBe(0); run(g, r, "A", "a:2", "a:2"); expect(r.st.q).toBe(1); run(g, r, "A", "a:4"); expect(r.fired).toBeTruthy();
});
it("Павловна: на каждую отговорку одна пара из 36, слова слышит только Олег", () => {
  for (let d = 0; d < 3; d++) { let n = 0; for (let i = 0; i < 36; i++) { const r = pass("s9", (s) => Object.assign(s, { talk: true, d, p: i % 6, u: Math.floor(i / 6) }), "B", "open:speaker", "show"); if (r.st.d > d || r.st.found) n++; } expect(n).toBe(1); }
  const r = jump(g, "s9"); r.st.n = 4; run(g, r, "B", "open:hall", "call", "open:speaker"); run(g, r, "A", "open:screen"); expect(see(r, "B")).toMatch(/сроду не была/); expect(see(r, "A")).not.toMatch(/сроду не была/);
});
