import { expect, it } from "vitest";
import { jump, run, views, both } from "../../tests/kit.ts";
import * as E from "../../server/engine.ts";
import game from "./index.ts";
import { SMELL } from "./art.ts";
import { bu } from "./common.ts";

const openAll = (scene: string, role: "A" | "B") => { const r = jump(game, scene); return views(game, r)[role].zones.map((z) => { run(game, r, role, `open:${z.id}`); return JSON.stringify(views(game, r)[role]); }).join("\n"); };
const inner = SMELL.tar.g.slice(9, 40);
it("Катя не видит ни запахов, ни чёрточек", () => {
  for (const s of game.scenes) { const v = openAll(s.id, "A"); expect(v, s.id).not.toContain(inner); for (const k of ["Чёрное липкое", "Холодная трава", "Речка с хвостом", "Горький дым"]) expect(v, `${s.id} ${k}`).not.toContain(k); expect(v, s.id).not.toMatch(/чёрточек [2-6] из/); }
});
it("Компот не читает надписи", () => {
  const no: Record<string, string[]> = { sled: ["Рыбу в дом", "Дёготь берёзовый", "ДЁГОТЬ"], ploshad: ["ПРОДУКТЫ", "АВТОБУС", "под навесом, у двери"], kluch: ["не цветёт", "Сменщику", "Герань"], zhurnal: ["Матвеев", "1989"], doroga: ["ДРАКОН", "ЗАМОК", "ВЕЛИКАНА"], truby: ["СТОЛОВАЯ", "МЕДПУНКТ", "Схема"], vorota: ["КОСТЁР", "Одинаково улыбается"], kuhnya: ["доброе утро", "Разбуди Катю"] };
  for (const [s, ws] of Object.entries(no)) { const v = openAll(s, "B"); for (const w of ws) expect(v, `${s}: ${w}`).not.toContain(w); }
});
it("тайны не утекают напарнику", () => {
  expect(openAll("gus", "B")).not.toMatch(/Гусь стоит|Смотрит туда/); expect(openAll("gus", "A")).not.toContain("Отсюда можно проползти");
  expect(openAll("doroga", "A")).not.toMatch(/ПАСТЬ|Петух|Медведь/i); expect(openAll("truby", "A")).not.toMatch(/Бензин|Старая зола|Пролезу/);
  expect(openAll("vorota", "A")).not.toMatch(/Колючек/); expect(openAll("kuhnya", "A")).not.toMatch(/Стоял у стекла/);
});
it("речь людей для пса превращается в бу-бу", () => { const t = bu("Компот, пойдём скорее гулять, пока светло!"); expect(t).toContain("Компот"); expect(t).toContain("гулять"); expect(t).not.toContain("светло"); });
it("гусь ловит, а с курткой под тачку нельзя", () => {
  const r = jump(game, "gus"); run(game, r, "B", "open:barrel", "go:barrel", "open:barrow", "go:barrow"); expect(r.st.at).toBe("hole"); expect(r.st.hits).toBe(1);
  run(game, r, "B", "open:barrel", "go:barrel"); run(game, r, "A", "open:door", "noise:door"); run(game, r, "B", "open:barrow", "go:barrow", "open:scare", "go:scare", "open:barrow"); expect(r.st.coat).toBe(true);
  expect(JSON.stringify(views(game, r).B.panel)).not.toContain("go:barrow"); run(game, r, "A", "noise:door"); expect(r.st.last).toBe("door"); expect(r.fired).toBe(false);
});
it("из труб есть ровно одна дорога в пять ходов", () => {
  const r = jump(game, "truby"); let n = 0;
  const go = (at: string, k: number) => { if (at === "T") { n++; return; } if (!k) return; r.st.at = at; const v = views(game, r).B.zones; const outs: string[] = []; for (const z of v) { r.st.at = at; r.open.B = z.id; const p = JSON.stringify(views(game, r).B.panel), m = p.match(/"go:(\w+)"/); if (m) outs.push(m[1]); } outs.forEach((o) => go(o, k - 1)); };
  go("S", 5); expect(n).toBe(1);
});
it("деда можно успокоить даже после всех неудачных фраз", () => {
  const r = jump(game, "vorota"); run(game, r, "A", "open:ded", "say:year", "say:all", "say:home"); run(game, r, "B", "open:ded", "near", "near"); expect(r.st.near).toBe(0);
  run(game, r, "A", ...Array(9).fill("say:sit")); run(game, r, "B", "near", "near", "near", "head"); expect(r.st.pat).toBe(true); void both;
});
it("без дедовых вещей пёс по нитке не идёт, даже если угадал", () => {
  const r = jump(game, "sled"); run(game, r, "B", "open:nose", "nose:tar", "nose:mint", "go"); expect(r.fired).toBe(false);
  run(game, r, "A", "open:shelf", "smell:tar", "smell:mint"); run(game, r, "B", "go"); expect(r.st.ok).toBe(true);
});
it("проходы в огороде можно узнать заранее, с курткой тачка из них исчезает", () => {
  const r = jump(game, "gus"), text = () => JSON.stringify(views(game, r).B.panel);
  run(game, r, "B", "open:glass"); expect(text()).toContain("Дальше оттуда лазы: смородина, пугало"); expect(JSON.stringify(views(game, r).A)).not.toContain("лазы");
  Object.assign(r.st, { at: "scare", coat: true }); run(game, r, "B", "open:scare"); expect(text()).toContain("Отсюда можно проползти: парник."); expect(text()).not.toContain("тачка");
});
it("куртку можно донести из любого положения у пугала, маршрут просчитывается по правилам гуся", () => {
  for (const last of ["pail", "door", "can"]) {
    const r = jump(game, "gus"); Object.assign(r.st, { at: "scare", coat: true, last, hold: 0 });
    if (last === "pail") run(game, r, "A", "open:door", "noise:door");
    run(game, r, "A", "open:pail", "noise:pail"); run(game, r, "B", "open:glass", "go:glass", "open:bush", "go:bush", "open:hole", "go:hole"); expect(r.st.hits, last).toBe(0); expect(r.st.ok, last).toBe(true);
  }
});
it("код телефона: пёс видит места без цифр, Катя цифры без следов", () => {
  const r = jump(game, "zhurnal"); run(game, r, "A", "open:phone"); expect(JSON.stringify(views(game, r).A.panel)).not.toContain("key:");
  run(game, r, "A", "open:log", "row:4", "open:phone"); run(game, r, "B", "open:phone");
  const a = JSON.stringify(views(game, r).A.panel), b = JSON.stringify(views(game, r).B.panel); expect(a).not.toMatch(/липк/i); expect(a).not.toContain(inner); expect(b).not.toContain("1989"); expect(b).not.toContain("Цифра");
  run(game, r, "A", "key:1", "key:9", "key:8", "key:3", "call"); expect(r.st.pin).toBe(""); expect(r.st.call).toBe(false);
  run(game, r, "A", "key:1", "key:8", "key:del", "key:9", "key:8", "key:9", "call"); expect(r.st.call).toBe(true);
});
it("сапог под столом не мешает письму, молчание с дедом не повторяется слово в слово", () => {
  const r = jump(game, "kuhnya"); run(game, r, "B", "open:door", "opt:boot"); expect(r.st.boot).toBe(true); expect(JSON.stringify(views(game, r).B.panel)).not.toContain("opt:boot");
  const q = jump(game, "vorota"); run(game, q, "A", "open:ded", "say:sit"); const one = q.lines.at(-2)!.t; run(game, q, "A", "say:sit"); expect(q.lines.at(-2)!.t).not.toBe(one);
});
it("после пропуска правило и ириски записаны", () => {
  for (const [id, who, note] of [["chert", "B", "rule"], ["chert", "A", "rule"], ["doroga", "A", "toffee"]] as const) { const r = jump(game, id); for (let i = 0; i < 3; i++) E.hint(r, "A"); E.skip(game, r, "A", true); E.skip(game, r, "B", true); expect(r.album[who].some((n) => n.id === note), `${id} ${who}`).toBe(true); }
});
