import "@fontsource/pt-serif/cyrillic-400.css"; import "@fontsource/pt-serif/latin-400.css"; import "@fontsource/pt-serif/cyrillic-700.css"; import "@fontsource/pt-serif/latin-700.css";
import "@fontsource/pt-sans/cyrillic-400.css"; import "@fontsource/pt-sans/latin-400.css"; import "@fontsource/pt-sans/cyrillic-700.css"; import "@fontsource/pt-sans/latin-700.css";
import "./style.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import type { Cmd, Role, RoomView } from "../../shared/view.ts";
import { Game } from "./Game.tsx";
import { claim, cmd, create, join, savedSeat, saveSeat, socket, tabSeat, type JoinAck } from "./net.ts";
import { play, unlock } from "./sound.ts";
import { S } from "./strings.ts";

const BASE = import.meta.env.BASE_URL;
function App() {
  const [room, setRoom] = useState<RoomView | null>(null);
  const [online, setOnline] = useState(socket.connected);
  const [kicked, setKicked] = useState(false);
  const [hello, setHello] = useState<{ coin?: string; bg?: string }>({});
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
      {!room ? <Title hello={hello} enter={enter} online={online} /> : room.phase === "lobby" ? <Lobby room={room} send={send} /> : <Game room={room} send={send} flash={flash} leave={leave} toast={setToast} />}
      {room?.claim && <div className="modal" role="dialog" aria-modal="true"><div><p>{S.claimAsk}</p><div className="btns"><button className="main" onClick={() => send({ type: "claim", ok: true })}>{S.yes}</button><button onClick={() => send({ type: "claim", ok: false })}>{S.no}</button></div></div></div>}
      {kicked && <div className="modal" role="dialog" aria-modal="true"><div><p>{S.kicked}</p><div className="btns"><button className="main" onClick={() => location.reload()}>{S.here}</button></div></div></div>}
      {!online && !kicked && <div className="banner" role="status">{S.meLost}</div>}
      <div className="toast-area" role="status" aria-live="polite">{toast && <button className="toast" onClick={() => setToast("")}>{toast}</button>}</div>
    </>
  );
}

function Title({ hello, enter, online }: { hello: { coin?: string; bg?: string }; enter: (c: string, s?: string) => Promise<JoinAck | null>; online: boolean }) {
  const link = location.pathname.match(/\/r\/(\w{5})$/)?.[1] ?? "";
  const [byCode, setByCode] = useState(!!link), [code, setCode] = useState(link.toUpperCase()), [err, setErr] = useState(""), [can, setCan] = useState(false), [busy, setBusy] = useState(false);
  const saved = savedSeat();
  const run = async (f: () => Promise<JoinAck | null>) => { setBusy(true); setErr(""); const a = await f(); setBusy(false); if (!a) setErr(S.meLost); else if (!a.ok) { setErr(a.err ?? ""); setCan(!!a.canClaim); } };
  const make = () => run(async () => { const a = await create(); if (a?.ok && a.secret) { saveSeat({ code: a.code!, secret: a.secret }); return enter(a.code!, a.secret); } return a; });
  useEffect(() => { const f = (a: { code: string; secret: string } | null) => { if (!a) return setErr(S.claimNo); saveSeat(a); void enter(a.code, a.secret); }; socket.on("claimed", f); return () => { socket.off("claimed", f); }; }, [enter]);
  return (
    <main className="title" style={hello.bg ? { backgroundImage: `url(${hello.bg})` } : undefined}>
      <div className="sheet">
        <h1>{S.title}</h1><p>{S.tagline}</p>
        {!byCode ? <div className="col">
          {saved && <button className="main" disabled={busy || !online} onClick={() => run(() => enter(saved.code, saved.secret))}>{S.resume}<small>{saved.code}</small></button>}
          <button className={saved ? "" : "main"} disabled={busy || !online} onClick={make}>{S.create}</button><button onClick={() => setByCode(true)}>{S.join}</button>
        </div> : <form className="col" onSubmit={(e) => { e.preventDefault(); void run(() => enter(code)); }}>
          <label htmlFor="code">{S.codeLabel}</label><input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          <button className="main" disabled={busy || code.length < 5 || !online}>{S.enter}</button>
          {saved?.code === code && <button type="button" disabled={busy || !online} onClick={() => run(() => enter(saved.code, saved.secret))}>{S.resume}</button>}
          {can && <button type="button" onClick={async () => { const a = await claim(code); setErr(a?.ok ? S.claimWait : a?.err ?? S.meLost); setCan(false); }}>{S.claim}</button>}
          <button type="button" onClick={() => { setByCode(false); setErr(""); setCan(false); }}>{S.back}</button>
        </form>}
        {err && <p className="err" role="alert">{err}</p>}
        <p className="fine">{S.rules}</p><a className="all" href="/">Все игры</a>
      </div>
      {hello.coin && <img className="coin" src={hello.coin} alt="" />}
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
    return <button className={`role ${r}${mine ? " on" : ""}`} aria-pressed={mine} onClick={() => send({ type: "role", role: r })}>
      <span className="ava" aria-hidden="true" /><b>{name}</b><span>{intro}</span><i>{mine ? S.you : theirs ? S.mate : S.empty}{(mine && room.ready.me) || (theirs && room.ready.other) ? " ✓" : ""}</i></button>;
  };
  return (
    <main className="lobby">
      <header><div><span className="label">{S.roomCode}</span><strong className="code">{room.code}</strong></div><button onClick={copy}>{S.copy}</button><input ref={link} readOnly value={url} aria-label={S.copy} onFocus={(e) => e.target.select()} /><span role="status">{copied}</span></header>
      <p>{room.seats < 2 ? S.waitMate : room.online.other ? S.mateHere : S.mateAway}</p>
      <h2>{S.chooseRole}</h2>
      <div className="roles">{card("A", S.roleA, S.introA)}{card("B", S.roleB, S.introB)}</div>
      <button className={`main wide${room.ready.me ? " on" : ""}`} disabled={!room.role} onClick={() => send({ type: "ready", on: !room.ready.me })}>{room.ready.me ? S.unready : S.ready}</button>
      <p role="status">{[room.ready.me && S.readyMe, room.ready.other && S.readyMate].filter(Boolean).join(". ")}</p>
      {room.role && <section className="lobbychat"><div className="msgs" aria-live="polite">{room.chat.map((m) => <p key={m.id}><b>{m.from === room.role ? S.you : S.mate}:</b> {m.t}</p>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send({ type: "chat", text }); setText(""); } }}><input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder={S.chatPh} aria-label={S.chatPh} /><button>{S.send}</button></form></section>}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
