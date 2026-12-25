import "@fontsource/pt-serif/cyrillic-400.css"; import "@fontsource/pt-serif/latin-400.css"; import "@fontsource/pt-serif/cyrillic-700.css"; import "@fontsource/pt-serif/latin-700.css";
import "@fontsource/pt-sans/cyrillic-400.css"; import "@fontsource/pt-sans/latin-400.css"; import "@fontsource/pt-sans/cyrillic-700.css"; import "@fontsource/pt-sans/latin-700.css";
import "./style.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import type { Cmd, GameInfo, Role, RoomView } from "../../shared/view.ts";
import { Game } from "./Game.tsx";
import { claim, cmd, create, join, savedSeat, saveSeat, socket, tabSeat, type JoinAck } from "./net.ts";
import { play, unlock } from "./sound.ts";
import { S } from "./strings.ts";
import { Svg } from "./svg.tsx";

const BASE = import.meta.env.BASE_URL;
function App() {
  const [room, setRoom] = useState<RoomView | null>(null);
  const [online, setOnline] = useState(socket.connected);
  const [kicked, setKicked] = useState(false);
  const [hello, setHello] = useState<{ games?: GameInfo[] }>({});
  const [toast, setToast] = useState("");
  const [flash, setFlash] = useState(0);
  const inside = useRef(false);

  const enter = useCallback(async (code: string, secret?: string): Promise<JoinAck | null> => {
    const a = await join(code, secret);
    if (a?.ok) { inside.current = true; setKicked(false); const sec = a.secret ?? secret; if (sec) saveSeat({ code: a.code!, secret: sec }); history.replaceState(null, "", `${BASE}r/${a.code}`); }
    return a;
  }, []);

  useEffect(() => {
    const onConnect = () => { setOnline(true); const s = tabSeat(); if (inside.current && s) void enter(s.code, s.secret); };
    socket.on("connect", onConnect); socket.on("disconnect", () => setOnline(false)); socket.on("hello", setHello); socket.on("view", setRoom);
    socket.on("fx", (n: string) => { play(n); if (n === "flash") setFlash((x) => x + 1); });
    socket.on("kicked", () => { inside.current = false; setKicked(true); });
    const first = () => unlock(); addEventListener("pointerdown", first); addEventListener("keydown", first);
    // Ссылка на свою же комнату после обновления страницы возвращает сразу в сцену.
    const code = location.pathname.match(/\/r\/(\w{5})$/)?.[1]?.toUpperCase(), s = tabSeat();
    if (code && s?.code === code) { inside.current = true; if (socket.connected) onConnect(); }
    return () => { socket.removeAllListeners(); removeEventListener("pointerdown", first); removeEventListener("keydown", first); };
  }, [enter]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), Math.max(4000, toast.length * 70)); return () => clearTimeout(t); }, [toast]);

  const send = useCallback(async (c: Cmd) => {
    const a = await cmd(c);
    if (!a) setToast(S.retry); else if (a.stale) setToast(S.stale); else if (a.toast ?? a.err) setToast((a.toast ?? a.err)!);
  }, []);
  const leave = () => { inside.current = false; history.replaceState(null, "", BASE); location.reload(); };

  return (
    <>
      {!room ? <Title games={hello.games ?? []} enter={enter} online={online} /> : room.phase === "lobby" ? <Lobby room={room} send={send} /> : <Game room={room} send={send} flash={flash} leave={leave} toast={setToast} />}
      {room?.claim && <div className="modal" role="dialog" aria-modal="true"><div><p>{S.claimAsk}</p><div className="btns"><button className="main" onClick={() => send({ type: "claim", ok: true })}>{S.yes}</button><button onClick={() => send({ type: "claim", ok: false })}>{S.no}</button></div></div></div>}
      {kicked && <div className="modal" role="dialog" aria-modal="true"><div><p>{S.kicked}</p><div className="btns"><button className="main" onClick={() => location.reload()}>{S.here}</button></div></div></div>}
      {!online && !kicked && <div className="banner" role="status">{S.meLost}</div>}
      <div className="toast-area" role="status" aria-live="polite">{toast && <button className="toast" onClick={() => setToast("")}>{toast}</button>}</div>
    </>
  );
}

function Title({ games, enter, online }: { games: GameInfo[]; enter: (c: string, s?: string) => Promise<JoinAck | null>; online: boolean }) {
  const link = location.pathname.match(/\/r\/(\w{5})$/)?.[1] ?? "";
  const only = new URLSearchParams(location.search).get("game"), one = games.find((g) => g.id === only), list = one ? [one] : games;
  const [code, setCode] = useState(link.toUpperCase()), [err, setErr] = useState(""), [can, setCan] = useState(false), [busy, setBusy] = useState(false);
  const saved = savedSeat(), off = busy || !online;
  const run = async (f: () => Promise<JoinAck | null>) => { setBusy(true); setErr(""); const a = await f(); setBusy(false); if (!a) setErr(S.meLost); else if (!a.ok) { setErr(a.err ?? ""); setCan(!!a.canClaim); } };
  const make = (id: string) => run(async () => { const a = await create(id); if (a?.ok && a.secret) { saveSeat({ code: a.code!, secret: a.secret }); return enter(a.code!, a.secret); } return a; });
  useEffect(() => { const f = (a: { code: string; secret: string } | null) => { if (!a) return setErr(S.claimNo); saveSeat(a); void enter(a.code, a.secret); }; socket.on("claimed", f); return () => { socket.off("claimed", f); }; }, [enter]);
  return (
    <main className="menu">
      <header><div><h1>{one ? one.title : S.title}</h1><p>{one ? S.oneline : S.tagline}</p><a className="all" href="/">Все игры</a></div>
        <form onSubmit={(e) => { e.preventDefault(); void run(() => enter(code)); }}>
          <label htmlFor="code">{S.codeLabel}</label><div><input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))} autoComplete="off" autoCapitalize="characters" spellCheck={false} /><button className="main" disabled={off || code.length < 5}>{S.enter}</button></div>
          {can && <button type="button" onClick={async () => { const a = await claim(code); setErr(a?.ok ? S.claimWait : a?.err ?? S.meLost); setCan(false); }}>{S.claim}</button>}
          {saved && <button type="button" disabled={off} onClick={() => run(() => enter(saved.code, saved.secret))}>{S.resume} {saved.code}</button>}
        </form></header>
      {err && <p className="err" role="alert">{err}</p>}
      {!link && <ul className={one ? "cards one" : "cards"}>{list.map((g) => <li key={g.id}><button disabled={off} onClick={() => make(g.id)}><Svg s={g.cover} vb="0 0 1600 900" /><b>{g.title}</b><span>{g.tagline}</span><i>{g.mood}, {g.minutes} {S.minutes}</i>{one && <em>{S.create}</em>}</button></li>)}</ul>}
      <p className="fine">{S.rules}</p>
    </main>
  );
}

function Lobby({ room, send }: { room: RoomView; send: (c: Cmd) => void }) {
  const url = `${location.origin}${BASE}r/${room.code}`;
  const link = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(""), [text, setText] = useState("");
  const copy = async () => { 
    try { await navigator.clipboard.writeText(url); setCopied(S.copied); } catch {
      // По http в локальной сети clipboard недоступен: копируем выделением поля.
      link.current?.focus(); link.current?.setSelectionRange(0, url.length); setCopied(document.execCommand("copy") ? S.copied : S.copyFail);
    }
  };
  const card = (r: Role, name: string, intro: string) => {
    const mine = room.role === r, theirs = room.otherRole === r;
    return <button key={r} className={`role ${r}${mine ? " on" : ""}`} aria-pressed={mine} onClick={() => send({ type: "role", role: r })}>
      <b>{name}</b><span>{intro}</span><i>{mine ? S.you : theirs ? S.mate : S.empty}{(mine && room.ready.me) || (theirs && room.ready.other) ? " ✓" : ""}</i></button>;
  };
  return (
    <main className="lobby">
      <header><div><span className="label">{S.roomCode}</span><strong className="code">{room.code}</strong></div><button onClick={copy}>{S.copy}</button><input ref={link} readOnly value={url} aria-label={S.copy} onFocus={(e) => e.target.select()} /><span role="status">{copied}</span></header>
      <p>{room.seats < 2 ? S.waitMate : room.online.other ? S.mateHere : S.mateAway}</p>
      <h2>{room.info.title}. {S.chooseRole}</h2>
      <div className="roles">{(["A", "B"] as const).map((r) => card(r, room.info.roles[r].name, room.info.roles[r].intro))}</div>
      <button className={`main wide${room.ready.me ? " on" : ""}`} disabled={!room.role} onClick={() => send({ type: "ready", on: !room.ready.me })}>{room.ready.me ? S.unready : S.ready}</button>
      <p role="status">{[room.ready.me && S.readyMe, room.ready.other && S.readyMate].filter(Boolean).join(". ")}</p>
      {room.role && <section className="lobbychat"><div className="msgs" aria-live="polite">{room.chat.map((m) => <p key={m.id}><b>{m.from === room.role ? S.you : S.mate}:</b> {m.t}</p>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send({ type: "chat", text }); setText(""); } }}><input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder={S.chatPh} aria-label={S.chatPh} /><button>{S.send}</button></form></section>}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
