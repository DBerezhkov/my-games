// Чистая логика партии: без сети и базы, поэтому прохождение проверяется тестами.
import type { GameInfo, GameView, Role, RoomView, Widget, Zone } from "../shared/view.ts";
import { other, ROLES, type Ctx, type GameDef, type Look, type Room, type SavedLine, type Scene } from "./types.ts";

export type Fx = { to: Role | "both"; name: string };
export interface Result { ok: boolean; stale?: boolean; toast?: string; fx: Fx[] }
const res = (): Result => ({ ok: true, fx: [] });
export const CREDITS = "credits";

export const info = (g: GameDef): GameInfo => ({ id: g.id, title: g.title, tagline: g.tagline, minutes: g.minutes, mood: g.mood, cover: g.cover, roles: g.roles });
export const newRoom = (game: string, code: string, seed = Math.floor(Math.random() * 1e9) + 1): Room => ({
  game, code, seed, seats: [], phase: "lobby", scene: "", st: {}, flags: {}, said: [], lines: [], items: { A: [], B: [] }, album: { A: [], B: [] }, open: { A: null, B: null }, hints: { A: 0, B: 0 },
  skip: { A: false, B: false }, next: { A: false, B: false }, rev: { A: 1, B: 1 }, fired: false, miss: { A: 0, B: 0 }, skipped: [], seen: [], chat: [], seq: 1, paused: false, time: {},
});
const freeze = <T>(x: T): T => {
  const c = structuredClone(x);
  const deep = (o: any) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(deep); } };
  deep(c); return c;
};
const sceneOf = (g: GameDef, room: Room, id = room.scene): Scene => { const s = g.scenes.find((x) => x.id === id); if (!s) throw new Error(`${g.id}: нет сцены ${id}`); return s; };
const look = (room: Room, role: Role): Look => ({ flags: freeze(room.flags), said: (k) => room.said.includes(k), has: (i, r = role) => room.items[r].includes(i) });
const bump = (room: Room) => { room.rev.A++; room.rev.B++; };

function ctx(g: GameDef, room: Room, role: Role, r: Result): Ctx {
  const push = (who: SavedLine["who"], t: string, to: Role | "both") => { room.lines.push({ id: room.seq++, who, t, to }); };
  const need = (i: string) => { if (!g.items[i]) throw new Error(`${g.id}: нет вещи ${i}`); };
  return {
    role, get flags() { return room.flags; }, said: (k) => room.said.includes(k), has: (i, x = role) => room.items[x].includes(i),
    speak(t, key) { push(role, t, "both"); if (key && !room.said.includes(key)) room.said.push(key); },
    line(who, t, to = "both") { push(who, t, to); },
    give(i, to = role) { need(i); if (!room.items[to].includes(i)) room.items[to].push(i); },
    drop(i, from = role) { room.items[from] = room.items[from].filter((x) => x !== i); },
    note(id, t, x, svg, to = role) { const a = room.album[to], e = { id, t, x, svg }, k = a.findIndex((n) => n.id === id); if (k >= 0) a[k] = e; else a.push(e); },
    toast(t) { r.toast = t; }, miss(t) { r.toast = t; room.miss[role]++; }, show(z, to = role) { room.open[to] = z; }, fx(name, to = role) { r.fx.push({ to, name }); }, flag(f) { Object.assign(room.flags, f); },
  };
}
export function enter(g: GameDef, room: Room, id: string, r: Result) {
  Object.assign(room, { scene: id, said: room.said.filter((k) => k.startsWith("keep:")), open: { A: null, B: null }, hints: { A: 0, B: 0 }, skip: { A: false, B: false }, next: { A: false, B: false }, fired: false, miss: { A: 0, B: 0 } });
  room.lines = room.lines.slice(-300);
  if (id !== CREDITS) { const s = sceneOf(g, room); room.st = s.init(room.seed, freeze(room.flags)); s.start?.(ctx(g, room, "A", r)); }
  bump(room);
}
export const start = (g: GameDef, room: Room, r: Result) => { room.phase = "play"; enter(g, room, g.scenes[0].id, r); };
const following = (g: GameDef, room: Room) => g.follow?.(room.scene, freeze(room.flags)) ?? g.scenes[g.scenes.findIndex((s) => s.id === room.scene) + 1]?.id ?? CREDITS;

const zonesOf = (g: GameDef, room: Room, role: Role): Zone[] => (room.scene === CREDITS ? [] : sceneOf(g, room).zones(role, freeze(room.st), look(room, role)));
const panelOf = (g: GameDef, room: Room, role: Role, z: string): Widget[] => sceneOf(g, room).panel(role, z, freeze(room.st), look(room, role));
const hits = (c: any[]): string[] => c.flatMap((s) => (s.k === "hit" ? [s.act] : s.k === "g" ? hits(s.c) : []));
/** Все действия, которые сейчас реально показаны игроку. Остальное сервер не принимает. input даёт шаблон `act:*`. */
export function offered(g: GameDef, room: Room, role: Role): string[] {
  const zs = zonesOf(g, room, role), out = zs.map((z) => `open:${z.id}`), id = room.open[role];
  if (!id || !zs.some((z) => z.id === id)) return out;
  for (const w of panelOf(g, room, role, id)) {
    if (w.w === "btns") out.push(...w.items.map((b) => b.act));
    if (w.w === "dial") for (let v = w.min; v <= w.max; v++) out.push(`${w.act}:${v}`);
    if (w.w === "slot") out.push(...w.items.map((i) => `${w.act}:${i.id}`));
    if (w.w === "input") out.push(`${w.act}:*`);
    if (w.w === "draw") out.push(...hits(w.c));
  }
  return out;
}
const allowed = (list: string[], a: string) => list.includes(a) || list.some((x) => x.endsWith(":*") && a.startsWith(x.slice(0, -1)));

function finish(g: GameDef, room: Room, r: Result) {
  const s = sceneOf(g, room);
  if (room.fired || !s.done(freeze(room.st), look(room, "A"))) return;
  room.fired = true; s.onDone?.(ctx(g, room, "A", r)); bump(room);
}
/** Мягкий переход: внутри главы закрытый крупный план значит «я готов», открытый - «ещё смотрю». */
function soft(g: GameDef, room: Room) {
  if (room.scene === CREDITS || !room.fired) return false;
  const s = sceneOf(g, room), f = following(g, room);
  return !s.linger && !room.skipped.includes(s.id) && f !== CREDITS && sceneOf(g, room, f).chapter === s.chapter;
}
export function act(g: GameDef, room: Room, role: Role, actionId: string, sceneId: string, name: string): Result {
  const r = res();
  if (room.seen.includes(actionId)) return r;
  if (room.phase !== "play" || room.paused) return { ...r, ok: false, toast: "Партия на паузе." };
  if (room.scene === CREDITS) { if (name === "end:close") { room.phase = "closed"; bump(room); } return r; }
  if (sceneId !== room.scene || (name !== "close" && !allowed(offered(g, room, role), name))) return { ...r, ok: false, stale: true };
  room.seen = [...room.seen.slice(-299), actionId];
  if (name === "close") room.open[role] = null; else if (name.startsWith("open:")) room.open[role] = name.slice(5);
  // opt: - необязательные разговоры, они доступны и после решения.
  if (room.fired && !name.startsWith("open:") && name !== "close" && !name.startsWith("opt:")) { r.toast = "Здесь уже всё сделано. Можно идти дальше."; return r; }
  if (name !== "close") sceneOf(g, room).act(role, name, room.st, ctx(g, room, role, r));
  for (const x of ROLES) if (room.open[x] && !zonesOf(g, room, x).some((z) => z.id === room.open[x])) room.open[x] = null; // место исчезло из-за напарника
  bump(room);
  const before = room.fired;
  finish(g, room, r);
  if (soft(g, room)) {
    for (const x of before ? [role] : ROLES) room.next[x] = room.open[x] === null;
    if (room.next.A && room.next.B) { r.fx.push({ to: "both", name: "relay" }); enter(g, room, following(g, room), r); }
  }
  return r;
}
export function hint(room: Room, role: Role): Result { room.hints[role] = Math.min(3, room.hints[role] + 1); bump(room); return res(); }
const canSkip = (room: Room) => room.scene !== CREDITS && !room.fired && Math.max(room.hints.A, room.hints.B) >= 3;
export function skip(g: GameDef, room: Room, role: Role, on: boolean): Result {
  const r = res();
  if (!canSkip(room)) return { ...r, ok: false, stale: true };
  room.skip[role] = on;
  if (room.skip.A && room.skip.B) { room.skipped.push(room.scene); sceneOf(g, room).solve(room.st, ctx(g, room, "A", r)); finish(g, room, r); }
  bump(room); return r;
}
export function next(g: GameDef, room: Room, role: Role, on: boolean): Result {
  const r = res();
  if (!room.fired || room.scene === CREDITS) return { ...r, ok: false, stale: true };
  room.next[role] = on;
  if (room.next.A && room.next.B) { r.fx.push({ to: "both", name: "relay" }); enter(g, room, following(g, room), r); } else bump(room);
  return r;
}
export function gameView(g: GameDef, room: Room, role: Role): GameView {
  const o = other(role), end = room.scene === CREDITS, s = end ? null : sceneOf(g, room), l = look(room, role), st = freeze(room.st), zones = zonesOf(g, room, role), open = zones.find((z) => z.id === room.open[role]);
  const amb = s?.amb ?? "none", skipped = !!s && room.skipped.includes(s.id);
  return {
    scene: { id: room.scene, n: s ? g.scenes.indexOf(s) + 1 : 0, title: s?.title ?? g.title, chapter: s ? g.chapters[s.chapter - 1] : "", final: end },
    names: { me: g.roles[role].name, other: g.roles[o].name }, theme: g.theme[role], keepStage: g.keepStage, amb: typeof amb === "string" ? amb : amb[role],
    bg: s ? { svg: s.bg(role, st, l), alt: s.bgAlt(role) } : { svg: g.cover, alt: g.title }, zones,
    panel: open ? { id: open.id, title: open.label, ws: panelOf(g, room, role, open.id) } : null,
    goal: !s ? "Дело сделано." : room.fired ? (soft(g, room) ? (room.open[role] ? "Дочитайте и закройте окно: дальше пойдём сами." : "Напарник ещё смотрит. Сейчас пойдём дальше.") : "Дочитайте и переходите дальше вместе.") : s.goal(role, st, l),
    lines: room.lines.filter((x) => x.to === "both" || x.to === role).slice(-80).map(({ id, who, t }) => ({ id, who, side: who === "A" || who === "B" || who === "sys" ? who : "x", name: who === "sys" ? "" : who === "A" || who === "B" ? g.roles[who].name : g.voices?.[who] ?? who, t })),
    items: room.items[role].map((id) => ({ id, ...g.items[id] })), album: room.album[role],
    hint: { level: room.hints[role], texts: s ? s.hints(role, st, l).slice(0, room.hints[role]) : [], nudge: !!s && !room.fired && ((room.time[s.id] ?? 0) > s.minutes * 60000 || room.miss[role] >= 3), canSkip: canSkip(room), skipMe: room.skip[role], skipOther: room.skip[o], solution: skipped ? s!.solution : undefined },
    done: room.fired, next: { me: room.next[role], other: room.next[o] },
    quick: ["Я тебя слышу.", "Подожди, смотрю.", "Опиши, что у тебя перед глазами.", "Повтори, пожалуйста.", "Попробуй ещё раз.", "Готово, проверяй у себя."],
    pairs: end ? g.pairs : undefined, outro: end ? g.outro(freeze(room.flags)) : undefined,
  };
}
export function roomView(g: GameDef, room: Room, seat: number, online: boolean[], claim: boolean): RoomView {
  const me = room.seats[seat], ot = room.seats[1 - seat];
  return {
    code: room.code, info: info(g), role: me.role, otherRole: ot?.role ?? null, ready: { me: me.ready, other: !!ot?.ready }, seats: room.seats.length, online: { me: true, other: !!online[1 - seat] }, phase: room.phase, paused: room.paused,
    rev: me.role ? room.rev[me.role] : 0, chat: room.chat.slice(-200), claim, game: room.phase !== "lobby" && me.role ? gameView(g, room, me.role) : undefined,
  };
}
