// Помощники для проверок любой игры. В тестах игры: import { play, run, solveScene } from "../../../tests/kit.ts".
import * as E from "../server/engine.ts";
import type { GameDef, Room } from "../server/types.ts";
import type { GameView, Role } from "../shared/view.ts";

let n = 0;
export const play = (g: GameDef, seed = 7): Room => { const r = E.newRoom(g.id, "TESTS", seed); r.seats = [{ hash: "a", role: "A", ready: true }, { hash: "b", role: "B", ready: true }]; E.start(g, r, { ok: true, fx: [] }); return r; };
export const jump = (g: GameDef, scene: string, seed = 7, flags: Record<string, any> = {}): Room => { const r = play(g, seed); r.flags = flags; E.enter(g, r, scene, { ok: true, fx: [] }); return r; };
export const run = (g: GameDef, r: Room, role: Role, ...acts: string[]) => { let k: E.Result = { ok: true, fx: [] }; for (const a of acts) { k = E.act(g, r, role, `t${n++}`, r.scene, a); if (!k.ok) throw new Error(`${g.id}/${r.scene} ${role} ${a}: действие сейчас не показано. Есть: ${E.offered(g, r, role).join(", ")}`); } return k; };
export const both = (g: GameDef, r: Room) => { E.next(g, r, "A", true); E.next(g, r, "B", true); };
export const views = (g: GameDef, r: Room): Record<Role, GameView> => ({ A: E.gameView(g, r, "A"), B: E.gameView(g, r, "B") });
/** Пройти сцену по walk. Возвращает id сцены, где оказались. */
export function solveScene(g: GameDef, r: Room, variant = 0, each?: () => void): string {
  const id = r.scene, steps = g.walk(variant)[id];
  if (!steps) throw new Error(`${g.id}: в walk нет сцены ${id}`);
  for (const [role, ...acts] of steps) for (const a of acts) { if (r.scene !== id) throw new Error(`${g.id}/${id}: сцена кончилась раньше шага ${role} ${a}`); run(g, r, role, a); each?.(); }
  if (r.scene === id) { if (!r.fired) throw new Error(`${g.id}/${id}: walk пройден, а сцена не решена`); both(g, r); }
  return r.scene;
}
