// Обязательные проверки для каждой игры. Одна игра: GAME=<id> npx vitest run tests/all.test.ts
import { describe, expect, it } from "vitest";
import * as E from "../server/engine.ts";
import { FAILED, GAMES } from "../server/games.ts";
import { ROLES, type GameDef, type Room } from "../server/types.ts";
import type { GameView, Shape } from "../shared/view.ts";
import { both, play, solveScene, views } from "./kit.ts";

const VOID = /^(rect|circle|ellipse|line|path|polygon|polyline|stop|image|use|animate|animateTransform|animateMotion|fe\w+)$/;
/** Разметка закрыта, id с приставкой игры (рисунки разных игр и сцен стоят на одной странице), без внешних ссылок и скриптов. */
function svgOk(g: GameDef, s: string, where: string) {
  const stack: string[] = [];
  for (const m of s.matchAll(/<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^"'>])*?)(\/?)>/g)) {
    if (m[1]) { const o = stack.pop(); if (o !== m[2]) throw new Error(`${where}: </${m[2]}> закрывает <${o}>`); } else if (!m[4]) stack.push(m[2]);
  }
  if (stack.length) throw new Error(`${where}: не закрыт <${stack.join(">, <")}>${VOID.test(stack[0]) ? " (нужен />)" : ""}`);
  expect(s, where).not.toMatch(/<script|<foreignObject|\bon\w+=|https?:|NaN|undefined|\[object/);
  for (const m of s.matchAll(/\sid="([^"]*)"/g)) if (!m[1].startsWith(`${g.id}-`)) throw new Error(`${where}: id "${m[1]}" должен начинаться с "${g.id}-"`);
}
const shapes = (c: Shape[]): Shape[] => c.flatMap((s) => (s.k === "g" ? [s, ...shapes(s.c)] : [s]));
function check(g: GameDef, r: Room, v: GameView, where: string) {
  const all = JSON.stringify(v);
  expect(all, `${where}: длинное или короткое тире`).not.toMatch(/[\u2013\u2014]/);
  expect(all.length, `${where}: экран весит больше 250 КБ`).toBeLessThan(250_000);
  expect(v.goal.length, `${where}: пустая цель`).toBeGreaterThan(3);
  svgOk(g, v.bg.svg, `${where} bg`);
  for (const x of [...v.items, ...v.album]) if (x.svg) svgOk(g, x.svg, `${where} вещь ${x.id}`);
  const ids = v.zones.map((z) => z.id); expect(new Set(ids).size, `${where}: повтор зоны`).toBe(ids.length);
  for (const z of v.zones) { expect(z.x >= -0.01 && z.y >= -0.01 && z.x + z.w <= 100.01 && z.y + z.h <= 100.01, `${where}: зона ${z.id} за краем`).toBe(true); expect(z.w >= 7 && z.h >= 10, `${where}: зона ${z.id} мала для пальца`).toBe(true); }
  for (const a of v.zones) for (const b of v.zones) if (a.id < b.id) { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 0 && h > 0) expect(w * h, `${where}: зоны ${a.id} и ${b.id} перекрыты`).toBeLessThan(0.4 * Math.min(a.w * a.h, b.w * b.h)); }
  if (v.panel) {
    expect(v.panel.ws.length, `${where}: пустой крупный план ${v.panel.id}`).toBeGreaterThan(0);
    for (const w of v.panel.ws) if (w.w === "draw") for (const s of shapes(w.c)) { if (s.k === "svg") svgOk(g, s.svg, `${where} схема`); if (s.k === "hit") expect(Math.min(s.w, s.h) * 360 / w.vw, `${where}: цель ${s.act} мала для пальца`).toBeGreaterThanOrEqual(44); }
  }
}
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

it("все игры загрузились", () => expect(FAILED).toEqual([]));
for (const g of GAMES.values()) describe(g.id, () => {
  it("описание заполнено, цвета читаются", () => {
    for (const x of [g.title, g.tagline, g.minutes, g.mood, g.roles.A.intro, g.roles.B.intro]) { expect(x.length).toBeGreaterThan(0); expect(x).not.toMatch(/[\u2013\u2014]/); }
    svgOk(g, g.cover, "обложка"); g.pairs.forEach((p) => { svgOk(g, p.svgA ?? "", p.title); svgOk(g, p.svgB ?? "", p.title); });
    for (const r of ROLES) { const t = g.theme[r]; for (const [a, b] of [[t.ink, t.bg], [t.ink, t.panel], [t.ink, t.btn], [t.acc, t.panel], [t.acc, t.bg], [t.paperInk ?? "#26241d", t.paper ?? "#D3C6AA"]]) expect(contrast(a, b), `${a} на ${b}`).toBeGreaterThanOrEqual(4.5); }
    expect(new Set(g.scenes.map((s) => s.id)).size).toBe(g.scenes.length); for (const s of g.scenes) expect(g.chapters[s.chapter - 1], s.id).toBeTruthy();
  });
  for (let v = 0; v < (g.variants ?? 1); v++) it(`проходится до титров, вариант ${v}`, () => {
    for (const seed of [1, 7, 12345]) {
      const r = play(g, seed), seen = new Set<string>();
      while (r.scene !== E.CREDITS) {
        const id = r.scene; if (seen.has(id)) throw new Error(`круг на сцене ${id}`); seen.add(id);
        for (const x of ROLES) { const s = g.scenes.find((q) => q.id === id)!; const h = s.hints(x, r.st, { flags: r.flags, said: () => false, has: () => false }); expect(h.length, `${id} подсказки ${x}`).toBe(3); expect(h.every(Boolean), `${id}: пустая подсказка ${x}`).toBe(true); }
        solveScene(g, r, v, () => { const w = views(g, r); check(g, r, w.A, `${r.scene} A`); check(g, r, w.B, `${r.scene} B`); expect(JSON.parse(JSON.stringify(r)), `${id}: состояние не переживёт сохранение`).toEqual(r); });
      }
      const w = views(g, r); expect(w.A.outro!.length).toBeGreaterThan(0); check(g, r, w.A, "титры");
    }
  });
  it("обе роли нужны в каждой сцене", () => { const w = g.walk(0); for (const s of g.scenes) if (w[s.id]) for (const x of ROLES) expect(w[s.id].some(([q]) => q === x), `${s.id}: роль ${x} ничего не делает`).toBe(true); });
  it("проходится одними пропусками", () => {
    const r = play(g); let i = 0;
    while (r.scene !== E.CREDITS) { if (i++ > 60) throw new Error("не кончается"); const id = r.scene; for (let k = 0; k < 3; k++) E.hint(r, "A"); E.skip(g, r, "A", true); E.skip(g, r, "B", true); expect(r.fired, `${id}: solve не решает сцену`).toBe(true); const w = views(g, r); check(g, r, w.A, `${id} пропуск A`); check(g, r, w.B, `${id} пропуск B`); both(g, r); expect(r.scene).not.toBe(id); }
  });
  it("случайные нажатия не ломают и не запирают", () => {
    let q = 99; const rnd = (n: number) => (q = (q * 16807) % 2147483647) % n;
    for (const s of g.scenes) for (let t = 0; t < 4; t++) {
      const r = play(g, 1 + t); while (r.scene !== s.id && r.scene !== E.CREDITS) { E.hint(r, "A"); E.hint(r, "A"); E.hint(r, "A"); E.skip(g, r, "A", true); E.skip(g, r, "B", true); both(g, r); }
      if (r.scene !== s.id) continue; // другая концовка
      for (let i = 0; i < 150 && r.scene === s.id && !r.fired; i++) { const x = ROLES[rnd(2)], o = E.offered(g, r, x); if (!o.length) continue; const a = o[rnd(o.length)].replace(/\*$/, "абв"); E.act(g, r, x, `z${s.id}${t}${i}`, r.scene, a); const v = views(g, r); if (i % 5 === 0) { check(g, r, v.A, `${s.id} A после ${a}`); check(g, r, v.B, `${s.id} B после ${a}`); } }
      if (r.scene === s.id && !r.fired) { for (let k = 0; k < 3; k++) E.hint(r, "A"); E.skip(g, r, "A", true); E.skip(g, r, "B", true); expect(r.fired, `${s.id}: после случайных нажатий solve не решает`).toBe(true); }
    }
  }, 120_000);
});
