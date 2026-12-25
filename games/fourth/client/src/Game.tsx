import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Cmd, GameView, Item, RoomView } from "../../shared/view.ts";
import { Icon } from "./icons.tsx";
import { actionId } from "./net.ts";
import { ambience, hear, play, say, skipVoice, volumes } from "./sound.ts";
import { S } from "./strings.ts";
import { Widgets } from "./widgets.tsx";

type Tab = "detail" | "album" | "call" | "chat" | "log" | "hint" | "settings" | "pairs";
interface Prefs { noFlash: boolean; calm: boolean; near: boolean; bright: boolean; amb: number; fx: number; vox: number }
const PK = "fourth-photo-prefs";
const loadPrefs = (): Prefs => { const d = { noFlash: false, calm: matchMedia("(prefers-reduced-motion: reduce)").matches, near: false, bright: false, amb: 0.5, fx: 0.7, vox: 1 }; try { return { ...d, ...JSON.parse(localStorage.getItem(PK) ?? "{}") }; } catch { return d; } };

export function Game({ room, send, flash, leave, toast }: { room: RoomView; send: (c: Cmd) => void; flash: number; leave: () => void; toast: (s: string) => void }) {
  const g = room.game!;
  const [tab, setTab] = useState<Tab>("detail"), [read, setRead] = useState(room.chat.at(-1)?.id ?? 0);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [held, setHeld] = useState("");
  const side = useRef<HTMLDivElement>(null);
  const act = (a: string) => { if (a.startsWith("open:")) { setTab("detail"); play("click"); } send({ type: "act", actionId: actionId(), sceneId: g.scene.id, rev: room.rev, act: a }); };

  useEffect(() => { try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch { /* приватный режим */ } volumes(prefs); }, [prefs]);
  useEffect(() => { ambience(room.role!, g.scene.n > 2); }, [room.role, g.scene.n]);
  useEffect(() => { setTab("detail"); setHeld(""); }, [g.scene.id]);
  // Вслух звучат только новые реплики. После обновления страницы старые не повторяются, а первая реплика партии звучит.
  const spoken = useRef(g.scene.n === 1 && g.lines.length === 1 ? 0 : g.lines.at(-1)?.id ?? 0), lastLine = g.lines.at(-1)?.id ?? 0;
  useEffect(() => {
    for (const l of g.lines) if (l.id > spoken.current && l.v && !(prefs.near && room.role === "B" && l.both)) say(l.v); // рядом общие реплики звучат с одного устройства
    spoken.current = Math.max(spoken.current, lastLine);
  }, [lastLine]);
  useEffect(() => { side.current?.scrollTo({ top: 0 }); }, [tab, g.panel?.id]);
  const last = room.chat.at(-1);
  useEffect(() => { if (tab === "chat" && last) setRead(last.id); else if (last && last.id > read && last.from !== room.role) toast(`${S.mate}: ${last.t}`); }, [last?.id, tab]);
  const unread = room.chat.filter((m) => m.id > read && m.from !== room.role).length;
  const set = (p: Partial<Prefs>) => setPrefs({ ...prefs, ...p });
  const chat = (text: string) => send({ type: "chat", text });

  const focus = tab !== "detail" || (!!g.panel && room.phase !== "closed");
  const toScene = () => { setTab("detail"); if (g.panel) act("close"); };

  const bar: [Tab, string, string][] = [["album", S.album, "letter"], ["call", S.call, "bell"], ["chat", unread ? `${S.chat} (${unread})` : S.chat, "cup"]];
  return (
    <div className={`game ${g.bg.tone}${prefs.calm ? " calm" : ""}${prefs.bright ? " bright" : ""}${focus ? " focus" : ""}`}>
      <header className="top">
        <div className="where"><span>{g.scene.final || !g.scene.n ? "" : `${g.scene.chapter}. `}{g.scene.title}</span>{g.scene.era && <span className="clock">{g.scene.era}{g.scene.clock && `, ${g.scene.clock}`}</span>}</div>
        <nav><button className={g.hint.nudge && !g.hint.level ? "nudge" : ""} aria-pressed={tab === "hint"} aria-label={S.hint} onClick={() => setTab("hint")}><Icon n="light" size={22} /><span>{S.hint}</span></button><button aria-pressed={tab === "settings"} aria-label={S.settings} onClick={() => setTab("settings")}><Icon n="sliders" size={22} /><span>{S.settings}</span></button></nav>
      </header>

      <div className="left">
        <Stage key={g.scene.id + (g.bg.src ?? "")} g={g} act={act} miss={() => toast(S.emptyTouch)} flash={flash} noFlash={prefs.noFlash} calm={prefs.calm} />
        {focus && <button className="toscene" onClick={toScene}>{S.toScene}</button>}
        <p className="goal"><span>{S.goal}</span> {g.goal}</p>
        <div className="notices">
          {!room.online.other && <p className="t warn" role="status">{S.lineLost}</p>}
          {room.paused && <div className="t warn">{S.paused} <button onClick={() => send({ type: "pause", on: false })}>{S.resumeGame}</button></div>}
          {g.hint.skipOther && !g.hint.skipMe && <div className="t warn">{S.skipMate} <button onClick={() => setTab("hint")}>{S.hint}</button></div>}
          {g.done && <div className="donebar"><b>{g.next.other && !g.next.me ? S.nextMate : S.done}</b><button className="main" aria-pressed={g.next.me} onClick={() => send({ type: "next", on: !g.next.me })}>{g.next.me ? S.nextWait : S.next}</button></div>}
          {g.scene.final && (room.phase === "closed" ? <div className="t paper"><b>{S.closed}</b><br />{S.thanks}<div className="btns"><button onClick={leave}>{S.newGame}</button></div></div>
            : <div className="btns"><button onClick={() => setTab("pairs")}>{S.eyes}</button><button onClick={() => act("end:other")}>{S.other}</button><button className="main" onClick={() => act("end:close")}>{S.closeCase}</button></div>)}
        </div>
        <section className="subs" aria-live="polite" aria-label={S.log}>
          {g.lines.slice(-3).map((l) => <p key={l.id} className={`line ${l.who}`}>{l.name && <b>{l.name}</b>} {l.t}</p>)}
          <button className="link" onClick={() => setTab("log")}>{S.repeat}</button> <button className="link" onClick={skipVoice}>{S.hush}</button>
        </section>
      </div>

      {focus && <div className="win"><div className="winin" ref={side}>
        {tab !== "detail" && <button className="x back" aria-label={S.close} onClick={() => setTab("detail")}>✕</button>}
        {tab === "detail" && g.panel && <section className="detail" aria-label={g.panel.title}><div className="phead"><h2>{g.panel.title}</h2><button className="x" aria-label={S.close} onClick={() => act("close")}>✕</button></div><Widgets key={g.scene.id + g.panel.id} ws={g.panel.ws} act={act} held={held} pocket={g.items.map((i) => i.id)} hold={setHeld} tell={(x) => { chat(x); toast(S.shared); }} /></section>}
        {tab === "album" && <section><h2>{S.album}</h2>{!g.album.length && <p>{S.albumEmpty}</p>}<ul className="things">{g.album.map((e) => <li key={e.id}>{e.src && <img src={e.src} alt="" />}<div><b>{e.t}</b><p>{e.x}</p><button onClick={() => { chat(e.x); setTab("chat"); }}>{S.tell}</button></div></li>)}</ul></section>}
        {tab === "call" && <section><h2>{S.call}</h2><p>{S.callIntro}</p><div className="btns colb">{g.quick.map((q) => <button key={q} onClick={() => { chat(q); setTab("chat"); }}>{q}</button>)}</div></section>}
        {tab === "chat" && <Chat room={room} send={chat} />}
        {tab === "log" && <section><h2>{S.log}</h2>{g.lines.map((l) => <p key={l.id} className={`line ${l.who}`}>{l.v && <button className="link" aria-label={`${S.listen}: ${l.t}`} onClick={() => hear(l.v!)}>▶</button>} {l.name && <b>{l.name}</b>} {l.t}</p>)}</section>}
        {tab === "hint" && <section><h2>{S.hint}</h2>{!g.hint.level && <p>{S.hintNone}</p>}<ol>{g.hint.texts.map((h) => <li key={h}>{h}</li>)}</ol>
          {g.hint.level < 3 ? <button className="main" onClick={() => send({ type: "hint" })}>{S.hintNext}</button> : <p>{S.hintAll}</p>}
          {g.hint.canSkip && <div className="skip"><button aria-pressed={g.hint.skipMe} onClick={() => send({ type: "skip", on: !g.hint.skipMe })}>{g.hint.skipMe ? S.skipOff : S.skip}</button><p>{g.hint.skipOther ? S.skipMate : g.hint.skipMe ? S.skipWait : ""}</p></div>}
          {g.hint.solution && <p className="t paper"><b>{S.solution}</b><br />{g.hint.solution}</p>}</section>}
        {tab === "pairs" && g.pairs && <section><h2>{S.eyes}</h2>{g.pairs.map((p) => <figure key={p.title}><h3>{p.title}</h3><div className="pair">{p.srcA && <img src={p.srcA} alt="" />}{p.srcB && <img src={p.srcB} alt="" />}</div><figcaption><p>{p.a}</p><p>{p.b}</p></figcaption></figure>)}</section>}
        {tab === "settings" && <section className="prefs"><h2>{S.settings}</h2>
          {([["noFlash", S.noFlash], ["calm", S.calm], ["near", S.near], ["bright", S.contrast]] as const).map(([k, n]) => <label key={k}><input type="checkbox" checked={prefs[k]} onChange={(e) => set({ [k]: e.target.checked })} /> {n}</label>)}
          {([["amb", S.volAmb], ["fx", S.volFx], ["vox", S.volVox]] as const).map(([k, n]) => <label key={k}>{n}<input type="range" min={0} max={1} step={0.05} value={prefs[k]} onChange={(e) => set({ [k]: +e.target.value })} /></label>)}
          {document.fullscreenEnabled && <button onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>{S.full_screen}</button>}
          <div className="btns"><button onClick={() => send({ type: "pause", on: !room.paused })}>{room.paused ? S.resumeGame : S.pause}</button><button onClick={leave}>{S.leave}</button></div><p>{S.roomCode}: {room.code}. {S.waitMain}</p></section>}
      </div></div>}

      <aside className="inv" aria-label={S.pocket}><Pocket items={g.items} held={held} hold={setHeld} /></aside>

      <nav className="bar">{bar.map(([k, n, i]) => <button key={k} aria-pressed={tab === k} className={k === "chat" && unread ? "nudge" : ""} onClick={() => setTab(tab === k ? "detail" : k)}><Icon n={i} size={22} />{n}</button>)}</nav>
    </div>
  );
}

/** Инвентарь: взятая вещь подсвечена и описана на табличке, повторное касание кладёт её обратно. */
function Pocket({ items, held, hold }: { items: Item[]; held: string; hold: (id: string) => void }) {
  const it = items.find((i) => i.id === held);
  return (
    <>
      <div className="cells">
        {items.map((i) => <button key={i.id} className="cell" title={i.t} aria-label={i.t} aria-pressed={i.id === held} onClick={() => { play("click"); hold(i.id === held ? "" : i.id); }}>{i.src ? <img src={i.src} alt="" /> : <Icon n={i.icon ?? "key"} size={34} />}</button>)}
        {Array.from({ length: Math.max(0, 15 - items.length) }, (_, i) => <span key={i} className="cell" aria-hidden="true" />)}
      </div>
      <div className="plaque" aria-live="polite">{it ? <><b>{it.t}</b><p>{it.d}</p></> : <p>{items.length ? S.pocketTip : S.pocketEmpty}</p>}</div>
    </>
  );
}

function Chat({ room, send }: { room: RoomView; send: (t: string) => void }) {
  const [text, setText] = useState(""), end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [room.chat.length]);
  return <section className="chat"><h2>{S.chat}</h2><div className="msgs" aria-live="polite">{!room.chat.length && <p>{S.chatEmpty}</p>}{room.chat.map((m) => <p key={m.id} className={m.from === room.role ? "mine" : ""}><b>{m.from === room.role ? S.you : S.mate}</b> {m.t}</p>)}<div ref={end} /></div>
    <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send(text); setText(""); } }}><input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder={S.chatPh} aria-label={S.chatPh} autoComplete="off" /><button className="main">{S.send}</button></form></section>;
}

const LEVEL = [0, 8, 13, 21, 28];
function Stage({ g, act, miss, flash, noFlash, calm }: { g: GameView; act: (a: string) => void; miss: () => void; flash: number; noFlash: boolean; calm: boolean }) {
  const first = useRef(flash);
  return (
    <div className="stage" onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) miss(); }}>
      {g.bg.src ? <img className="bg" src={g.bg.src} alt={g.bg.alt} draggable={false} /> : <div className="bg ph" role="img" aria-label={g.bg.alt} />}
      {g.bg.water > 0 && <div className="water" style={{ height: `${LEVEL[g.bg.water]}%` } as CSSProperties} aria-hidden="true"><i className={calm ? "" : "mv"} /><i className={calm ? "" : "mv two"} /></div>}
      {g.zones.map((z) => <button key={z.id} className={`zone${g.panel?.id === z.id ? " on" : ""}`} style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }} aria-label={z.label} onClick={() => act(`open:${z.id}`)}><span>{z.label}</span></button>)}
      {flash > first.current && <div key={flash} className={noFlash ? "flash soft" : "flash"} aria-hidden="true" />}
    </div>
  );
}
