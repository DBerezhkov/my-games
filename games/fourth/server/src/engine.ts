// Чистая логика партии: без сети и базы, поэтому всё прохождение проверяется тестами.
import { t } from "../../content/i18n.ts";
import type { GameView, Role, RoomView, Widget, Zone } from "../../shared/view.ts";
import { art } from "./art.ts";
import { voice } from "./voice.ts";
import { ITEMS } from "./items.ts";
import * as V2 from "./scenes/index.ts";
import * as V1 from "./scenes/v1/index.ts";
import { other, type Ctx, type Flags, type Look, type Room, type SavedLine, type Scene } from "./types.ts";

export type Fx = { to: Role | "both"; name: string };
export interface Result { ok: boolean; stale?: boolean; toast?: string; fx: Fx[] }

/** Комната играет ту редакцию, в которой начата. Последняя глава в обеих - эпилог. */
const BOOKS: Record<1 | 2, { SCENES: Scene[]; PAIRS: typeof V2.PAIRS; CHAPTERS: string[]; CLOCKS: string[] }> = {
  1: { SCENES: V1.SCENES, PAIRS: V1.PAIRS, CHAPTERS: [t`За стеной`, t`Последний рейс`, t`В красном свете`, t`Под залом ожидания`, t`Вода доходит до букв`, t`Четыре секунды на улыбку`, t`Эпилог`], CLOCKS: ["22:04", "22:07", "22:11", "22:15", "22:18", "22:22", ""] },
  2: { SCENES: V2.SCENES, PAIRS: V2.PAIRS, CHAPTERS: [t`За стеной`, t`Последний рейс`, t`В красном свете`, t`Под залом ожидания`, t`Четыре секунды на улыбку`, t`Эпилог`], CLOCKS: [] },
};
export const book = (room: Room) => BOOKS[room.v];
const sceneOf = (room: Room, id = room.scene): Scene => {
  const s = book(room).SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`нет сцены ${id}`);
  return s;
};
export const start = (room: Room, r: Result) => enter(room, book(room).SCENES[0].id, r);
const ROLE_TITLES: Record<Role, string> = { A: t`Перед объективом`, B: t`За стеной` };
const NAMES: Record<Role, string> = { A: t`Аня`, B: t`Вера` };

export function newRoom(code: string): Room {
  return {
    v: 2, code, seats: [], phase: "lobby", scene: "", st: { A: {}, B: {} }, flags: { recognized: false }, votes: {}, said: [], lines: [],
    items: { A: [], B: [] }, album: { A: [], B: [] }, open: { A: null, B: null }, hints: { A: 0, B: 0 }, skip: { A: false, B: false },
    next: { A: false, B: false }, rev: { A: 1, B: 1 }, fired: false, skipped: [], replay: false, seen: [], chat: [], seq: 1, paused: false, time: {},
  };
}

const freeze = <T>(x: T): T => {
  const c = structuredClone(x);
  const deep = (o: any) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(deep); } };
  deep(c);
  return c;
};

function look(room: Room, role: Role): Look {
  return { flags: room.flags, said: (k) => room.said.includes(k), has: (i) => room.items[role].includes(i), votes: room.votes };
}

function ctx(room: Room, role: Role, r: Result): Ctx {
  const push = (who: SavedLine["who"], text: string, to: Role | "both") => room.lines.push({ id: room.seq++, who, t: text, to });
  return {
    ...look(room, role),
    get flags() { return room.flags; },
    speak(text, key) { push(role, text, "both"); if (key && !room.said.includes(key)) room.said.push(key); },
    line(who, text, to = "both") { push(who, text, to); },
    give(i) { if (!room.items[role].includes(i)) room.items[role].push(i); },
    drop(i) { room.items[role] = room.items[role].filter((x) => x !== i); },
    note(id, title, x, img) {
      const list = room.album[role], e = { id, t: title, x, img }, k = list.findIndex((n) => n.id === id);
      if (k >= 0) list[k] = e; else list.push(e);
    },
    toast(text) { r.toast = text; },
    miss(text) { r.toast = text; room.miss ??= { A: 0, B: 0 }; room.miss[role]++; mark(room, `промах ${role}`); },
    show(z) { room.open[role] = z; },
    fx(name, to = role) { r.fx.push({ to, name }); },
    flag(f: Partial<Flags>) { Object.assign(room.flags, f); },
    vote(v) { room.votes[role] = v; },
  };
}

export function enter(room: Room, id: string, r: Result) {
  const s = sceneOf(room, id);
  Object.assign(room, {
    scene: id, st: s.init(), said: room.said.filter((k) => k.startsWith("keep:")), open: { A: null, B: null }, hints: { A: 0, B: 0 },
    skip: { A: false, B: false }, next: { A: false, B: false }, fired: false, miss: { A: 0, B: 0 },
  });
  room.lines = room.lines.slice(-400);
  s.start?.(ctx(room, "A", r));
  bump(room);
}
const mark = (room: Room, e: string) => { room.log = [...(room.log ?? []).slice(-999), [room.scene, e, Math.round((room.time[room.scene] ?? 0) / 1000)]]; };
const bump = (room: Room) => { room.rev.A++; room.rev.B++; };

function zonesOf(room: Room, role: Role): Zone[] {
  const s = sceneOf(room), l = look(room, role);
  return role === "A" ? s.zonesA(room.st.A, room.st.B, l) : s.zonesB(room.st.B, l);
}
function panelOf(room: Room, role: Role, z: string): Widget[] {
  const s = sceneOf(room), l = look(room, role);
  return role === "A" ? s.panelA(z, room.st.A, room.st.B, l) : s.panelB(z, room.st.B, l);
}

/** Все действия, которые сейчас реально показаны игроку. Остальное сервер не принимает. */
export function offered(room: Room, role: Role): string[] {
  const res = zonesOf(room, role).map((z) => `open:${z.id}`);
  const id = room.open[role];
  if (!id || !zonesOf(room, role).some((z) => z.id === id)) return res;
  for (const w of panelOf(room, role, id)) {
    if (w.w === "btns") res.push(...w.items.map((b) => b.act));
    if (w.w === "dial") for (let v = w.min; v <= w.max; v++) res.push(`${w.act}:${v}`);
    if (w.w === "slot") res.push(...w.items.map((i) => `${w.act}:${i.id}`));
    if (w.w === "draw") res.push(...w.c.flatMap((c) => (c.k === "hit" ? [c.act] : [])));
  }
  return res;
}

function finish(room: Room, r: Result) {
  const s = sceneOf(room);
  if (room.fired || !s.done(room.st.A, room.st.B, look(room, "A"))) return;
  room.fired = true; mark(room, "решена");
  s.onDone?.(ctx(room, "A", r));
  bump(room);
}

export function act(room: Room, role: Role, actionId: string, sceneId: string, name: string): Result {
  const r: Result = { ok: true, fx: [] };
  if (room.seen.includes(actionId)) return r;
  if (room.phase !== "play" || room.paused) return { ...r, ok: false, toast: t`Партия на паузе.` };
  if (sceneId !== room.scene || (name !== "close" && !offered(room, role).includes(name))) return { ...r, ok: false, stale: true };
  room.seen = [...room.seen.slice(-299), actionId];
  if (name === "close") room.open[role] = null;
  else if (name.startsWith("open:")) room.open[role] = name.slice(5);
  const s = sceneOf(room);
  // opt: - необязательные разговоры, они доступны и после решения.
  if (room.fired && !name.startsWith("open:") && name !== "close" && !name.startsWith("opt:")) {
    r.toast = t`Здесь уже всё сделано. Можно идти дальше.`;
    return r;
  }
  if (name !== "close") {
    const c = ctx(room, role, r);
    if (role === "A") s.actA(name, room.st.A, freeze(room.st.B), c);
    else s.actB(name, room.st.B, c);
  }
  bump(room);
  const before = room.fired;
  finish(room, r);
  if (soft(room)) {
    // Внутри главы идут дальше сами: закрытый крупный план значит «я готов», открытый - «ещё смотрю».
    for (const x of before ? [role] : (["A", "B"] as const)) room.next[x] = room.open[x] === null;
    if (room.next.A && room.next.B) { r.fx.push({ to: "both", name: "relay" }); enter(room, following(room), r); }
  }
  return r;
}
/** Мягкий переход: вторая редакция, та же глава, сцену решили сами. */
function soft(room: Room): boolean {
  const s = sceneOf(room);
  return room.v === 2 && room.fired && !s.linger && !room.skipped.includes(s.id) && s.chapter < book(room).CHAPTERS.length && sceneOf(room, following(room)).chapter === s.chapter;
}

export function hint(room: Room, role: Role): Result {
  room.hints[role] = Math.min(3, room.hints[role] + 1); mark(room, `подсказка ${role} ${room.hints[role]}`);
  bump(room);
  return { ok: true, fx: [] };
}

const canSkip = (room: Room) => !room.fired && !room.skipped.includes(room.scene) && room.scene !== "credits" && Math.max(room.hints.A, room.hints.B) >= 3;

export function skip(room: Room, role: Role, on: boolean): Result {
  const r: Result = { ok: true, fx: [] };
  if (!canSkip(room)) return { ...r, ok: false, stale: true };
  room.skip[role] = on;
  if (room.skip.A && room.skip.B) {
    const s = sceneOf(room);
    room.skipped.push(room.scene); mark(room, "пропуск");
    s.solve(room.st.A, room.st.B, ctx(room, "A", r), ctx(room, "B", r));
    finish(room, r);
  }
  bump(room);
  return r;
}

export function next(room: Room, role: Role, on: boolean): Result {
  const r: Result = { ok: true, fx: [] };
  if (!room.fired) return { ...r, ok: false, stale: true };
  room.next[role] = on;
  if (room.next.A && room.next.B) {
    r.fx.push({ to: "both", name: "relay" });
    enter(room, following(room), r);
  } else bump(room);
  return r;
}

function following(room: Room): string {
  const e = room.flags.ending;
  if (room.scene === (room.v === 1 ? "s18" : "s14")) return e === "archive" ? "archive" : "home";
  if (room.scene === "home") return e === "both" && !room.replay ? "archive" : "credits";
  if (room.scene === "archive" || (room.scene === "home" && room.v === 2)) return "credits";
  const { SCENES } = book(room);
  return SCENES[SCENES.findIndex((s) => s.id === room.scene) + 1].id;
}

/** Из титров: другой эпилог показываем, основной выбор в flags.ending остаётся прежним. */
export function credits(room: Room, role: Role, name: string, r: Result) {
  room.end = { ...room.end, [role]: name };
  if (room.end.A !== room.end.B) { r.toast = t`Ждём, пока напарник выберет то же самое.`; return; }
  room.end = {};
  if (name === "other") { room.replay = true; enter(room, room.flags.ending === "archive" ? "home" : "archive", r); }
  if (name === "close") room.phase = "closed";
}

export function gameView(room: Room, role: Role): GameView {
  const s = sceneOf(room), l = look(room, role), o = other(role), { SCENES, PAIRS, CHAPTERS, CLOCKS } = book(room);
  const n = SCENES.indexOf(s) + 1, hints = typeof s.hints === "function" ? s.hints(room.st.A, room.st.B, l) : s.hints;
  const names = room.flags.recognized ? NAMES : ROLE_TITLES;
  const zones = zonesOf(room, role);
  const open = zones.find((z) => z.id === room.open[role]);
  const epilogue = s.chapter === CHAPTERS.length;
  const bg = s.bg(role, room.st[role], room.st.B);
  const who = { A: names.A, B: names.B, lida: t`Лида`, sys: "" };
  const last = (room.album[role] ?? []).slice(-4).map((e) => e.t);
  return {
    scene: {
      id: s.id, n, title: typeof s.title === "string" ? s.title : s.title(room.st.A, room.st.B), chapter: CHAPTERS[s.chapter - 1], final: s.id === "credits",
      clock: room.flags.recognized ? CLOCKS[s.chapter - 1] ?? "" : "", era: !room.flags.recognized ? "" : epilogue || role === "A" ? "2006" : "1986",
    },
    names: { me: names[role], other: names[o] },
    bg: {
      src: art(bg), alt: t`Место действия`, water: role === "B" ? (typeof s.water === "function" ? s.water(room.st.B) : s.water) ?? 0 : 0,
      tone: bg.startsWith("kitchen") ? "warm" : bg.startsWith("museum") ? "museum" : role === "A" ? "future" : "past",
    },
    zones,
    panel: open ? { id: open.id, title: open.label, ws: panelOf(room, role, open.id) } : null,
    goal: room.fired ? (soft(room) ? (room.open[role] ? t`Дочитайте и закройте крупный план: дальше пойдём сами.` : t`Напарник ещё смотрит. Сейчас пойдём дальше.`) : t`Дочитайте и переходите дальше вместе.`) : role === "A" ? s.goalA(room.st.A, room.st.B, l) : s.goalB(room.st.B, l),
    lines: room.lines.filter((x) => x.to === "both" || x.to === role).slice(-80).map(({ id, who: w, t: text, to }) => ({ id, who: w, name: who[w], t: text, v: voice(w, text), both: to === "both" })),
    items: room.items[role].map((id) => ({ id, t: ITEMS[id].t, d: ITEMS[id].d, src: art(ITEMS[id].img), icon: ITEMS[id].icon })),
    album: room.album[role].map(({ img, ...e }) => ({ ...e, src: img && art(img) })),
    hint: {
      level: room.hints[role], texts: hints.slice(0, room.hints[role]), nudge: !room.fired && ((room.time[s.id] ?? 0) > s.minutes * 60000 || (room.miss?.[role] ?? 0) >= 3),
      canSkip: canSkip(room), skipMe: room.skip[role], skipOther: room.skip[o], solution: room.skipped.includes(s.id) ? s.solution : undefined,
    },
    done: room.fired && s.id !== "credits",
    next: { me: room.next[role], other: room.next[o] },
    quick: [t`Я тебя слышу.`, t`Подожди, смотрю.`, t`Опиши, что у тебя перед глазами.`, t`Повтори, пожалуйста.`, t`Попробуй ещё раз.`, t`Готово, проверяй у себя.`, ...last.map((x) => t`У меня есть находка: ${x}. Рассказать?`)],
    pairs: s.id === "credits" ? PAIRS.map((p) => ({ title: p.title, a: p.a, b: p.b, srcA: art(p.imgA ?? p.bg + "_A"), srcB: art(p.imgB ?? p.bg + "_B") })) : undefined,
  };
}

export function roomView(room: Room, seat: number, online: boolean[], claim: boolean): RoomView {
  const me = room.seats[seat], ot = room.seats[1 - seat];
  return {
    code: room.code, role: me.role, otherRole: ot?.role ?? null, ready: { me: me.ready, other: !!ot?.ready }, seats: room.seats.length,
    online: { me: true, other: !!online[1 - seat] }, phase: room.phase, paused: room.paused, rev: me.role ? room.rev[me.role] : 0,
    chat: room.chat.slice(-200), claim, game: room.phase !== "lobby" && me.role ? gameView(room, me.role) : undefined,
  };
}
