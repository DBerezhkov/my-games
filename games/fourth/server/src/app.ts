// Комнаты и соединения. Все команды обрабатываются по одной в одном процессе, поэтому место нельзя занять дважды.
import { createHash, randomBytes, randomInt } from "node:crypto";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { Server, type Socket } from "socket.io";
import { t } from "../../content/i18n.ts";
import type { Ack, Cmd } from "../../shared/view.ts";
import { art, artFile } from "./art.ts";
import * as E from "./engine.ts";
import { Store } from "./store.ts";
import { voiceFile } from "./voice.ts";
import { other, type Room, type Seat } from "./types.ts";

const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const MIME: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp3": "audio/mpeg" };
const dist = fileURLToPath(new URL("../../../../dist/fourth/", import.meta.url));

interface Live { room: Room; socks: (Socket | null)[]; claim: Socket | null; tick: number }

export interface Host { http: ReturnType<typeof createServer>; base: string }
/** host - общий сервер всех игр: игра живёт по адресу base и сама порт не занимает */
/** Где лежат комнаты: файл sqlite или база общего сервера */
export type Rooms = Pick<Store, "load" | "save" | "close">;
export function createApp(at: string | Rooms, dev = false, host?: Host) {
  const store: Rooms = typeof at === "string" ? new Store(at) : at;
  const live = new Map<string, Live>();

  const handle = async (req: IncomingMessage, res: ServerResponse) => {
    const send = (file: string, age: number) => {
      res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream", "Cache-Control": age ? `public, max-age=${age}, immutable` : "no-cache", "X-Content-Type-Options": "nosniff" });
      createReadStream(file).pipe(res);
    };
    try {
      const path = decodeURIComponent((req.url ?? "/").split("?")[0]).slice(host?.base.length ?? 0) || "/";
      if (path.startsWith("/v/")) {
        const f = voiceFile(path.slice(3));
        if (f) return send(f, 31536000);
        return void res.writeHead(404).end();
      }
      if (path.startsWith("/a/")) {
        const f = await artFile(path.slice(3));
        if (f) return send(f, 31536000);
        return void res.writeHead(404).end();
      }
      const f = normalize(join(dist, path));
      if ((f + sep).startsWith(dist) && existsSync(f) && statSync(f).isFile()) return send(f, path.startsWith("/assets/") ? 31536000 : 0);
      if (existsSync(dist + "index.html")) return send(dist + "index.html", 0);
      res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" }).end("Сначала npm run build");
    } catch { res.writeHead(400).end(); }
  };
  const http = host?.http ?? createServer(handle);
  const io = new Server(http, { path: `${host?.base ?? ""}/socket.io`, destroyUpgrade: !host, maxHttpBufferSize: 20_000, pingInterval: 5000, pingTimeout: 6000 });

  const get = (code: string): Live | null => {
    const have = live.get(code);
    if (have) return have;
    const room = store.load(code);
    if (!room) return null;
    const l: Live = { room, socks: [null, null], claim: null, tick: Date.now() };
    live.set(code, l);
    return l;
  };
  const both = (l: Live) => !!l.socks[0] && !!l.socks[1];
  /** Активное время сцены: только когда оба на связи и партия не на паузе. */
  const clock = (l: Live) => {
    const now = Date.now();
    if (both(l) && l.room.phase === "play" && !l.room.paused && !l.room.fired) l.room.time[l.room.scene] = (l.room.time[l.room.scene] ?? 0) + Math.min(now - l.tick, 60000);
    l.tick = now;
  };
  const push = (l: Live) => l.socks.forEach((s, i) => s?.emit("view", E.roomView(l.room, i, l.socks.map(Boolean), !!l.claim)));
  const commit = (l: Live) => { clock(l); store.save(l.room); push(l); };

  function seat(l: Live, i: number, s: Socket) {
    const old = l.socks[i];
    clock(l);
    // Сначала занимаем место: отключение старого сокета синхронно и не должно выгрузить комнату.
    l.socks[i] = s;
    if (old && old !== s) { old.emit("kicked"); old.disconnect(true); }
    s.data.code = l.room.code; s.data.seat = i;
    push(l);
  }

  io.on("connection", (s) => {
    s.emit("hello", { coin: art("obj_coin"), bg: art("hall_A"), dev });
    let budget = 40, at = Date.now();
    const allow = () => { const n = Date.now(); budget = Math.min(40, budget + (n - at) / 50); at = n; return (budget -= 1) > 0; };
    const on = (name: string, fn: (p: any, ack: (a: any) => void) => void) => s.on(name, (p, ack) => {
      if (typeof ack !== "function") return;
      if (!allow()) return ack({ ok: false, err: t`Слишком часто. Подождите секунду.` });
      try { fn(p ?? {}, ack); } catch (e) { console.error(name, e); ack({ ok: false, err: t`Что-то сломалось на сервере. Попробуйте ещё раз.` }); }
    });

    on("create", (_p, ack) => {
      let code = "";
      do code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join(""); while (get(code));
      const secret = randomBytes(24).toString("base64url"), room = E.newRoom(code);
      room.seats.push({ hash: hash(secret), role: null, ready: false });
      const l: Live = { room, socks: [null, null], claim: null, tick: Date.now() };
      live.set(code, l); store.save(room); ack({ ok: true, code, secret }); seat(l, 0, s);
    });

    on("join", (p, ack) => {
      const code = String(p.code ?? "").toUpperCase().trim(), l = get(code);
      if (!l) return ack({ ok: false, err: t`Такой комнаты нет. Проверьте код.` });
      const known = typeof p.secret === "string" ? l.room.seats.findIndex((x) => x.hash === hash(p.secret)) : -1;
      if (known >= 0) { ack({ ok: true, code }); return seat(l, known, s); }
      if (l.room.seats.length >= 2) return ack({ ok: false, full: true, canClaim: l.socks.filter(Boolean).length === 1, err: t`В комнате уже двое.` });
      const secret = randomBytes(24).toString("base64url"), taken = l.room.seats[0].role;
      l.room.seats.push({ hash: hash(secret), role: taken ? other(taken) : null, ready: false });
      store.save(l.room); ack({ ok: true, code, secret }); seat(l, 1, s);
    });

    // Потерян секрет места: вернуть роль может только оставшийся напарник.
    on("claim", (p, ack) => {
      const l = get(String(p.code ?? "").toUpperCase().trim());
      if (!l || l.room.seats.length < 2 || l.socks.filter(Boolean).length !== 1) return ack({ ok: false, err: t`Сейчас восстановить роль нельзя: напарник должен быть в комнате.` });
      l.claim = s; push(l); ack({ ok: true });
    });

    on("cmd", (c: Cmd, ack: (a: Ack) => void) => {
      const l = s.data.code && live.get(s.data.code), i = s.data.seat as number;
      if (!l || l.socks[i] !== s) return ack({ ok: false, err: t`Линия оборвалась. Обновите страницу.` });
      const room = l.room, me = room.seats[i], mate = room.seats[1 - i];
      clock(l);
      const fin = (r: E.Result) => {
        commit(l); ack({ ok: r.ok, toast: r.toast, stale: r.stale });
        for (const f of r.fx) room.seats.forEach((x: Seat, k: number) => { if (f.to === "both" || x.role === f.to) l.socks[k]?.emit("fx", f.name); });
      };
      const fine: E.Result = { ok: true, fx: [] };
      if (c.type === "claim") {
        const w = l.claim; l.claim = null;
        if (w && c.ok && !l.socks[1 - i]) { const secret = randomBytes(24).toString("base64url"); mate.hash = hash(secret); w.emit("claimed", { code: room.code, secret }); seat(l, 1 - i, w); } else w?.emit("claimed", null);
        return fin(fine);
      }
      if (c.type === "chat") {
        const text = String(c.text ?? "").trim().slice(0, 500);
        if (!text || !me.role) return ack({ ok: false });
        room.chat = [...room.chat.slice(-499), { id: room.seq++, from: me.role, t: text }];
        return fin(fine);
      }
      if (room.phase === "lobby") {
        if (c.type === "role" && (c.role === "A" || c.role === "B")) {
          if (mate?.role === c.role && mate.ready) return ack({ ok: false, err: t`Эту роль уже подтвердил напарник.` });
          if (mate?.role === c.role) mate.role = other(c.role);
          me.role = c.role; me.ready = false;
          if (mate && !mate.role) mate.role = other(c.role);
        }
        if (c.type === "ready") {
          if (!me.role) return ack({ ok: false, err: t`Сначала выберите роль.` });
          me.ready = !!c.on;
          if (me.ready && mate?.ready && mate.role !== me.role) { room.phase = "play"; E.start(room, fine); fine.fx.push({ to: "both", name: "relay" }); }
        }
        return fin(fine);
      }
      if (!me.role) return ack({ ok: false });
      if (c.type === "act" && typeof c.act === "string" && typeof c.actionId === "string") {
        if (c.act.startsWith("end:") && room.scene === "credits") { const r: E.Result = { ok: true, fx: [] }; E.credits(room, me.role, c.act.slice(4), r); return fin(r); }
        return fin(E.act(room, me.role, c.actionId.slice(0, 64), String(c.sceneId), c.act.slice(0, 80)));
      }
      if (c.type === "hint") return fin(E.hint(room, me.role));
      if (c.type === "skip") return fin(E.skip(room, me.role, !!c.on));
      if (c.type === "next") return fin(E.next(room, me.role, !!c.on));
      if (c.type === "pause") { room.paused = !!c.on; return fin(fine); }
      ack({ ok: false });
    });

    // Только для разработки: перейти к любой сцене. В релизе обработчик не регистрируется.
    if (dev) on("dev", (p, ack) => { const l = live.get(s.data.code); if (!l) return ack({ ok: false }); if (p.recognized) l.room.flags.recognized = true; l.room.phase = "play"; E.enter(l.room, p.scene, { ok: true, fx: [] }); commit(l); ack({ ok: true }); });

    s.on("disconnect", () => {
      const l = live.get(s.data.code);
      for (const x of live.values()) if (x.claim === s) { x.claim = null; push(x); }
      if (!l || l.socks[s.data.seat] !== s) return;
      clock(l); l.socks[s.data.seat] = null; try { store.save(l.room); } catch (e) { console.error(e); } push(l);
      if (!l.socks[0] && !l.socks[1]) live.delete(l.room.code);
    });
  });

  return { http, io, handle, close: () => new Promise<void>((r) => { io.close(() => { store.close(); r(); }); }) };
}
