import { io } from "socket.io-client";
import type { Ack, Cmd } from "../../shared/view.ts";

export const socket = io({ path: `${import.meta.env.BASE_URL}socket.io`, transports: ["websocket", "polling"] });
export interface Seat { code: string; secret: string }
const KEY = "duo-seat";
export const savedSeat = (): Seat | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; } };
/** Место этой вкладки: две вкладки одного браузера могут играть за двоих. */
export const tabSeat = (): Seat | null => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? "null"); } catch { return null; } };
export const saveSeat = (s: Seat) => { try { localStorage.setItem(KEY, JSON.stringify(s)); sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* приватный режим */ } };

const call = <T,>(ev: string, p: unknown): Promise<T | null> => new Promise((r) => socket.timeout(6000).emit(ev, p, (e: unknown, a: T) => r(e ? null : a)));
export type JoinAck = { ok: boolean; code?: string; secret?: string; err?: string; full?: boolean; canClaim?: boolean };
export const create = (game: string) => call<JoinAck>("create", { game });
export const join = (code: string, secret?: string) => call<JoinAck>("join", { code, secret });
export const claim = (code: string) => call<Ack>("claim", { code });
/** Без ответа действие повторяется с тем же actionId: сервер не выполнит его дважды. */
export const cmd = async (c: Cmd) => {
  let a = await call<Ack>("cmd", c);
  for (let i = 0; !a && c.type === "act" && i < 2; i++) a = await call<Ack>("cmd", c);
  return a;
};
let n = 0;
export const actionId = () => `${Date.now().toString(36)}-${(n++).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
