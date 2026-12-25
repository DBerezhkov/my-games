import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import type { RoomView } from "../shared/view.ts";
process.env.GAME = "_demo";
let app: any, port = 0;
beforeAll(async () => { const { createApp } = await import("../server/app.ts"); app = createApp(":memory:"); await new Promise<void>((r) => app.http.listen(0, r)); port = (app.http.address() as AddressInfo).port; });
afterAll(() => app.close());
class Player {
  s: Socket; v!: RoomView; n = 0;
  constructor() { this.s = io(`http://localhost:${port}`, { transports: ["websocket"], reconnection: false, forceNew: true }); this.s.on("view", (v) => (this.v = v)); }
  ask(ev: string, p: unknown = {}): Promise<any> { return this.s.timeout(3000).emitWithAck(ev, p); }
  cmd(c: object) { return this.ask("cmd", c); }
  act(act: string) { return this.cmd({ type: "act", actionId: `${this.s.id}-${this.n++}`, sceneId: this.v.game!.scene.id, rev: this.v.rev, act }); }
}
const wait = async (f: () => unknown) => { for (let i = 0; i < 150; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 20)); } throw new Error("не дождались"); };
it("двое проходят образец по сети, обрыв возвращает в сцену", async () => {
  const a = new Player(), b = new Player(); expect((await a.ask("create", { game: "нет" })).ok).toBe(false);
  const c = await a.ask("create", { game: "_demo" }), j = await b.ask("join", { code: c.code }); await wait(() => a.v?.online.other && b.v);
  await a.cmd({ type: "role", role: "A" }); await a.cmd({ type: "ready", on: true }); await b.cmd({ type: "ready", on: true }); await wait(() => a.v.game && b.v.game);
  await a.act("open:board"); expect((await b.act("sw:2")).stale).toBe(true); await a.act("sw:2");
  await wait(() => b.v.game!.zones.some((z) => z.id === "shelf")); // действие A изменило мир B
  b.s.close(); await wait(() => !a.v.online.other); await a.act("send");
  const b2 = new Player(); expect((await b2.ask("join", { code: c.code, secret: j.secret })).ok).toBe(true); await wait(() => b2.v?.game?.items.length);
  await b2.act("open:shelf"); await b2.act("lock:key"); await wait(() => a.v.game!.done);
  await a.cmd({ type: "next", on: true }); await b2.cmd({ type: "next", on: true }); await wait(() => a.v.game!.scene.id === "d2");
  for (const p of [a, b2]) { await p.act("open:door"); await p.act("stay"); } await wait(() => a.v.game!.done); await a.cmd({ type: "next", on: true }); await b2.cmd({ type: "next", on: true });
  await wait(() => a.v.game!.scene.final); expect(a.v.game!.outro).toBe("Вы остались."); await a.act("end:close"); await wait(() => b2.v.phase === "closed"); [a, b2].forEach((p) => p.s.close());
});
