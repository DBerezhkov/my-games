// Полное решение каждой сцены теми же действиями, что доступны игроку.
import * as E from "../server/src/engine.ts";
import type { Role } from "../shared/view.ts";
import type { Room } from "../server/src/types.ts";
import { SOLVE as OLD } from "./walk1.ts";

let n = 0;
export const fresh = (scene = "s01", v: 1 | 2 = 2): Room => {
  const r = E.newRoom("TEST0");
  r.v = v;
  r.seats = [{ hash: "", role: "A", ready: true }, { hash: "", role: "B", ready: true }];
  r.phase = "play";
  E.enter(r, scene, { ok: true, fx: [] });
  return r;
};
export const go = (r: Room, role: Role, act: string) => E.act(r, role, `t${n++}`, r.scene, act);
export const must = (r: Room, role: Role, ...acts: string[]) => {
  for (const a of acts) { const x = go(r, role, a); if (!x.ok) throw new Error(`${r.scene} ${role}: действие «${a}» не предложено. Доступно: ${E.offered(r, role).join(" ")}`); }
};
export type Step = [Role, ...string[]];
export const SOLVE: Record<string, (ending?: string, truth?: boolean, bread?: boolean) => Step[]> = {
  s01: () => [["A", "open:coin", "token:token", "open:tray"], ["B", "open:keys", "key:moon", "key:fish", "key:key"], ["A", "open:coin", "sh0:4", "sh2:3", "token:token"], ["B", "open:lever", "lever"]],
  s02: () => [["B", "open:board", "top:1", "bot:2", "print"], ["A", "open:glass", "flip", "fit", "open:niche", "put"], ["B", "open:drawer", "hide"], ["A", "take", "turn", "year"], ["B", "open:calendar", "year"], ["A", "open:grille", "ask"], ["B", "open:grille", "name"], ["A", "mom"], ["B", "sit", "click"]],
  s03: (_e, truth) => [["A", "open:folder", truth ? "truth" : "up"], ["B", "open:phone", "call", "open:desk", "press"], ["A", "open:shelf", "open:mirror", "read", "open:out", "go:hall", "open:sign"], ["B", "open:sign", "o:3"]],
  s04: () => [["B", "open:safe", "use:cashkey", "open:book", "cur:port17", "mark", "cur:ples31", "mark", "cur:bor42", "mark", "check"], ["A", "open:stubs", "cur:port17", "mark", "cur:ples31", "mark", "cur:bor42", "mark", "check"], ["B", "pass"], ["A", "open:photo", "back", "env"]],
  s05: () => [["B", "open:disc", "h1:1298", "h2:1308", "corr:-8", "fix"], ["A", "open:photo", "at:1302", "verify", "cut"]],
  s06: () => [["A", "open:three"], ["B", "open:cuts", "put:4", "open:enl", "rot", "rot", "set", "hem", "look", "cuff:lida", "open:niche", "leave"], ["A", "open:niche", "open:mount", "open:boxes", "box:cab"], ["B", "open:boxes", "open6:cab", "open:tank", "dev"], ["A", "open:act", "read"]],
  s07: (_e, _t, bread) => [["B", "open:enl", "proof", "f:4", "l:2", "proof"], ["A", "open:frame"], ["B", "big", "open:hatch", "sec:bird", "mat:tin", "hide"], ["A", "open:hatch", "see", "lamp", bread ? "buy" : "self"]],
  s08: () => [["A", "open:wall", "open:repair"], ["B", "open:wall", "door:31", "open:rec", ...["horn", "door", "keys"].map((k) => `play:${k}`), "who"], ["A", "open:sheet", "put:door", "put:keys", "put:horn", "check", "open:plan"], ["B", "open:desk", "line:mail", "knock", "knock", "call", "open:safe", "safe"]],
  s09: () => [["B", "open:way", "go:e", "go:s", "win"], ["A", "open:map", "plan:win"], ["B", "go:s", "go:e", "light", "go:e", "step:3:1", "go:n"]],
  s10: () => [["B", "open:pipes", "knock:2", "knock:1", "knock:0"], ["A", "open:plan", "lay:0", "lay:2", "open:carts"], ["B", "open:carts", "cart:12", "open:door", "pull"], ["A", "open:wheel"], ["B", "open:drive", "drive"]],
  s11: () => [["A", "open:draft", "disc:1"], ["B", "open:wheel", "stop:wave", "run:right"], ["A", "track:fork"], ["B", "unstop", "stop:moon", "run:left", "unstop", "right", "right", "lock"]],
  s12: () => [["B", "open:cab", "send", "ret", "enter", "open:lever", "reach", "open:plate"], ["A", "open:wall", "chan:1", "tell"], ["B", "open:wall", "hand:small", "finger:2", "slide", "press"]],
  s13: () => [["A", "open:folder", "look", "open:box", "put", "take"], ["B", "open:pocket", "mit", "open:grille", "ask1"], ["A", "open:grille", "now"], ["B", "ask2"], ["A", "tall"]],
  s14: (e = "home") => [["B", "open:seat", "shoot"], ["A", "open:niche", "save"], ["B", "lens:1", "shoot"], ["A", "chair:1", "save"], ["B", "curtain", "palm:1", "shoot"], ["A", "palm:1", "save", "open:fate", `vote:${e}`], ["B", "open:fate", `vote:${e}`], ["A", "open:grille", "smile"], ["B", "open:seat", "click", "shoot"], ["A", "open:niche", "save"]],
  home: (_e, _t, bread) => [["A", "open:album", "page", ...(bread ? ["open:table", "bread"] : [])], ["B", "open:album", "page", "open:milk", "cheek"], ["A", "open:mom", "horns"]],
  archive: () => [["A", "open:case", "cardigan", "open:glass", "palm"], ["B", "open:glass", "palmB"], ["A", "age"], ["B", "hat"]],
};
export const solve = (r: Room, e?: string, truth = true, bread = true) => { for (const [role, ...acts] of (r.v === 1 ? OLD : SOLVE)[r.scene](e, truth, bread)) must(r, role, ...acts); };
export const advance = (r: Room) => { const id = r.scene; E.next(r, "A", true); if (r.scene === id) E.next(r, "B", true); };
