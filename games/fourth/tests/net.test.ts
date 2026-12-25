import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createApp } from "../server/src/app.ts";
import { Store } from "../server/src/store.ts";
import { fresh } from "./walk.ts";
import type { RoomView } from "../shared/view.ts";
import { SOLVE } from "./walk.ts";

const db = join(tmpdir(), `fourth-${process.pid}.sqlite`);
let app: ReturnType<typeof createApp>, port = 0;
const start = async (p = 0) => { app = createApp(db); await new Promise<void>((r) => app.http.listen(p, r)); port = (app.http.address() as AddressInfo).port; };
beforeAll(() => start());
afterAll(async () => { await app.close(); for (const x of ["", "-wal", "-shm"]) rmSync(db + x, { force: true }); });

class Player {
  s: Socket; v!: RoomView; n = 0; kicked = false; claimed: any;
  constructor() { this.s = io(`http://localhost:${port}`, { transports: ["websocket"], reconnection: false, forceNew: true }); this.s.on("view", (v) => (this.v = v)); this.s.on("kicked", () => (this.kicked = true)); this.s.on("claimed", (x) => (this.claimed = x)); }
  ask(ev: string, p: unknown = {}): Promise<any> { return this.s.timeout(3000).emitWithAck(ev, p); }
  cmd(c: object) { return this.ask("cmd", c); }
  act(act: string, id = `${this.s.id}-${this.n++}`) { return this.cmd({ type: "act", actionId: id, sceneId: this.v.game!.scene.id, rev: this.v.rev, act }); }
}
const wait = async (f: () => unknown) => { for (let i = 0; i < 150; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 20)); } throw new Error("не дождались"); };
const pair = async () => {
  const a = new Player(), b = new Player(), c = await a.ask("create"), j = await b.ask("join", { code: c.code });
  await wait(() => a.v?.online.other && b.v);
  await a.cmd({ type: "role", role: "A" }); await wait(() => b.v.role === "B");
  await a.cmd({ type: "ready", on: true }); await b.cmd({ type: "ready", on: true }); await wait(() => a.v.game && b.v.game);
  return { a, b, code: c.code as string, sa: c.secret as string, sb: j.secret as string };
};
const solve = async (a: Player, b: Player) => {
  for (const [r, ...acts] of SOLVE[a.v.game!.scene.id]("home", true, true)) for (const x of acts) { const p = r === "A" ? a : b, k = await p.act(x); if (!k.ok) throw new Error(`${p.v.game!.scene.id} ${r} ${x} ${JSON.stringify(k)}`); await new Promise((q) => setTimeout(q, 22)); }
};
const next = async (a: Player, b: Player) => { const id = a.v.game!.scene.id; await wait(() => a.v.game!.done); await a.cmd({ type: "next", on: true }); await b.cmd({ type: "next", on: true }); await wait(() => a.v.game!.scene.id !== id && b.v.game!.scene.id !== id); };

it("третий не входит, одновременный вход отдаёт одно место", async () => {
  const a = new Player(), x = new Player(), y = new Player(), { code } = await a.ask("create");
  const r = await Promise.all([x.ask("join", { code }), y.ask("join", { code })]);
  expect(r.filter((q) => q.ok)).toHaveLength(1); expect(r.find((q) => !q.ok).err).toBe("В комнате уже двое.");
  expect((await x.ask("join", { code: "ZZZZZ" })).ok).toBe(false);
  [a, x, y].forEach((p) => p.s.close());
});

it("тайник 02 переживает обновление обеих страниц и перезапуск сервера", async () => {
  let { a, b, code, sa, sb } = await pair();
  await solve(a, b); await next(a, b);
  for (const x of ["open:board", "top:1", "bot:2", "print"]) await b.act(x);
  for (const x of ["open:glass", "flip", "fit", "open:niche", "put"]) await a.act(x);
  for (const x of ["open:drawer", "hide"]) await b.act(x);
  a.s.close(); await wait(() => !b.v.online.other); b.s.close();
  const p = port; await app.close(); await start(p);
  a = new Player(); b = new Player();
  expect((await a.ask("join", { code, secret: sa })).ok).toBe(true); expect((await b.ask("join", { code, secret: sb })).ok).toBe(true);
  await wait(() => a.v?.game && b.v?.game);
  expect(a.v.game!.scene.id).toBe("s02"); expect(b.v.game!.panel!.id).toBe("drawer"); expect(JSON.stringify(b.v.game!.panel)).not.toContain('"hide"');
  await a.act("take", "once"); await a.act("take", "once"); await wait(() => a.v.game!.album.length);
  expect(a.v.game!.album).toHaveLength(1); expect((await a.act("take")).stale).toBe(true);
  [a, b].forEach((q) => q.s.close());
});

it("роль возвращается с согласия напарника, старый секрет больше не действует", async () => {
  const { a, b, code, sb } = await pair(); b.s.close(); await wait(() => !a.v.online.other);
  const c = new Player(); expect((await c.ask("join", { code })).canClaim).toBe(true);
  await c.ask("claim", { code }); await wait(() => a.v.claim); await a.cmd({ type: "claim", ok: true }); await wait(() => c.claimed && c.v?.role === "B");
  const old = new Player(); expect((await old.ask("join", { code, secret: sb })).ok).toBe(false);
  [a, c, old].forEach((q) => q.s.close());
});

it("вторая вкладка забирает место, чужие действия и пауза отклоняются", async () => {
  const { a, b, code, sa } = await pair(), a2 = new Player(); await a2.ask("join", { code, secret: sa }); await wait(() => a.kicked && a2.v);
  expect((await a2.act("key:moon")).stale).toBe(true);
  await b.cmd({ type: "pause", on: true }); expect((await a2.act("open:coin")).ok).toBe(false);
  await a2.cmd({ type: "chat", text: "<b>привет</b>" }); await wait(() => b.v.chat.length); expect(b.v.chat[0]).toMatchObject({ from: "A", t: "<b>привет</b>" });
  [a2, b].forEach((q) => q.s.close());
});

it("вся игра по сети двумя клиентами, с обрывом после отъезда Лиды", async () => {
  let { a, b, code, sb } = await pair();
  while (a.v.game!.scene.id !== "credits") {
    if (a.v.game!.scene.id === "s12") {
      for (const x of ["open:cab", "send", "ret"]) await b.act(x);
      b.s.close(); await wait(() => !a.v.online.other); b = new Player(); await b.ask("join", { code, secret: sb }); await wait(() => b.v?.game);
      expect((await b.act("ret")).stale).toBe(true);
      for (const x of ["enter", "open:lever", "reach"]) await b.act(x);
      for (const x of ["open:wall", "chan:1", "tell"]) await a.act(x); for (const x of ["open:wall", "hand:small", "finger:2", "slide", "press"]) await b.act(x);
    } else await solve(a, b);
    await next(a, b);
  }
  await b.act("end:other"); await a.act("end:other"); await wait(() => a.v.game!.scene.id === "archive"); await solve(a, b); await next(a, b);
  await a.act("end:close"); await b.act("end:close"); await wait(() => b.v.phase === "closed");
  [a, b].forEach((q) => q.s.close());
}, 60000);

it("рабочий переход к сцене закрыт вне режима разработки, файлы сервера не отдаются", async () => {
  const a = new Player(); await a.ask("create"); await expect(a.s.timeout(400).emitWithAck("dev", { scene: "s14" })).rejects.toThrow(); a.s.close();
  for (const u of ["/docs/SCENARIO.md", "/..%2fdocs/SCENARIO.md", "/server/src/engine.ts"]) expect(await (await fetch(`http://localhost:${port}${u}`)).text()).not.toMatch(/Задание Клоду|newRoom/);
});

it("создатель повторно входит на том же сокете и не выбивается", async () => {
  const a = new Player(), c = await a.ask("create"); expect((await a.ask("join", c)).ok).toBe(true);
  expect((await a.cmd({ type: "role", role: "A" })).ok).toBe(true); expect(a.kicked).toBe(false); a.s.close();
});
it("новая вкладка единственного игрока остаётся в той же живой комнате", async () => {
  const a = new Player(), c = await a.ask("create"), a2 = new Player(); await a2.ask("join", c); await wait(() => a.kicked);
  expect((await a2.cmd({ type: "role", role: "A" })).ok).toBe(true); const b = new Player(); await b.ask("join", { code: c.code }); await wait(() => a2.v?.online.other && b.v?.online.other);
  [a2, b].forEach((q) => q.s.close());
});
it("битый адрес не роняет сервер", async () => {
  expect((await fetch(`http://localhost:${port}/%`)).status).toBe(400); const a = new Player(); expect((await a.ask("create")).ok).toBe(true); a.s.close();
});

it("партия, начатая в старой редакции, после обновления сервера открывается на своём месте", async () => {
  let { a, b, code, sa, sb } = await pair(); a.s.close(); b.s.close(); const p = port; await app.close();
  const st = new Store(db), room = st.load(code)!, old = fresh("s14", 1); expect(room.v).toBe(2);
  st.save({ ...old, code, seats: room.seats, flags: { recognized: true, toldTruth: true }, miss: undefined }); st.close();
  await start(p); a = new Player(); b = new Player(); await a.ask("join", { code, secret: sa }); await b.ask("join", { code, secret: sb }); await wait(() => a.v?.game && b.v?.game);
  expect(a.v.game!.scene).toMatchObject({ id: "s14", title: "По одному зубцу", chapter: "Вода доходит до букв" });
  for (const x of ["open:model", "l:7", "right"]) expect((await a.act(x)).ok).toBe(true);
  [a, b].forEach((q) => q.s.close());
});
