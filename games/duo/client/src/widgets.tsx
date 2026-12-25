import { useState } from "react";
import type { Shape, Widget } from "../../shared/view.ts";
import { Icon } from "./icons.tsx";
import { S } from "./strings.ts";
import { Svg } from "./svg.tsx";

type Act = (a: string) => void;
type Tell = { tell?: (t: string) => void };
interface Hand { held: string; hold: (id: string) => void; pocket: string[] }
let clip = 0;

function Sh({ s, act }: { s: Shape; act: Act }) {
  const [id] = useState(() => `c${clip++}`);
  switch (s.k) {
    case "rect": return <g opacity={s.op}><rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.sw ?? (s.stroke ? 1.5 : undefined)} strokeDasharray={s.dash} /></g>;
    case "circle": return <circle cx={s.x} cy={s.y} r={s.r} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.sw} strokeDasharray={s.dash} opacity={s.op} />;
    case "path": return <path d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.sw} strokeDasharray={s.dash} strokeLinecap="round" strokeLinejoin="round" opacity={s.op} />;
    case "text": return <text x={s.flip ? -s.x : s.x} y={s.y} transform={s.flip ? "scale(-1 1)" : undefined} fontSize={s.size} fill={s.fill} textAnchor={s.anchor} fontWeight={s.bold ? 700 : undefined} opacity={s.op}>{s.t}</text>;
    case "icon": return <g opacity={s.op}>{s.s >= 24 && <g opacity={.5}><Icon n={s.n} x={s.x + 1.2} y={s.y + 1.6} size={s.s} fill="#000" /></g>}<Icon n={s.n} x={s.x} y={s.y} size={s.s} fill={s.fill} /></g>;
    case "svg": return <g transform={`translate(${s.x} ${s.y}) scale(${s.scale ?? 1})`} opacity={s.op} dangerouslySetInnerHTML={{ __html: s.svg }} />;
    case "g": {
      const tr = [s.x || s.y ? `translate(${s.x ?? 0} ${s.y ?? 0})` : "", s.rot ? `rotate(${s.rot} ${s.cx ?? 0} ${s.cy ?? 0})` : "", s.scale || s.flip ? `scale(${(s.scale ?? 1) * (s.flip ? -1 : 1)} ${s.scale ?? 1})` : ""].join(" ").trim();
      const body = <g transform={tr || undefined} opacity={s.op}>{s.c.map((c, i) => <Sh key={i} s={c} act={act} />)}</g>;
      return s.clip ? <><clipPath id={id}><rect x={s.clip[0]} y={s.clip[1]} width={s.clip[2]} height={s.clip[3]} /></clipPath><g clipPath={`url(#${id})`}>{body}</g></> : body;
    }
    case "hit": return (
      <g className={`hit${s.on ? " on" : ""}`} role="button" tabIndex={0} aria-label={s.label} aria-pressed={!!s.on} onClick={() => act(s.act)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(s.act); } }}>
        <title>{s.label}</title><rect x={s.x} y={s.y} width={s.w} height={s.h} rx={4} />
      </g>
    );
  }
}

/** Вещь берут из инвентаря. То, чего в кармане нет, лежит тут же в окне. */
function Slot({ w, act, held, hold, pocket }: { w: Extract<Widget, { w: "slot" }>; act: Act } & Hand) {
  const it = w.items.find((i) => i.id === held), loose = w.items.filter((i) => !pocket.includes(i.id));
  const pic = (i: typeof w.items[number]) => i.svg ? <Svg s={i.svg} /> : <Icon n={i.icon ?? "key"} size={36} />;
  return (
    <div className="slot">
      {loose.length > 0 && <div className="loose">{loose.map((i) => <button key={i.id} className="cell" title={i.t} aria-label={i.t} aria-pressed={held === i.id} onClick={() => hold(held === i.id ? "" : i.id)}>{pic(i)}</button>)}</div>}
      <button className="target" disabled={!it} onClick={() => { if (it) { act(`${w.act}:${it.id}`); hold(""); } }}>
        <span className="cell">{it && pic(it)}</span><span><b>{w.label}</b><small>{it ? it.t : S.useHint}</small></span>
      </button>
    </div>
  );
}

function Ask({ w, act }: { w: Extract<Widget, { w: "input" }>; act: Act }) {
  const [v, set] = useState("");
  return <form className="ask" onSubmit={(e) => { e.preventDefault(); if (v.trim()) { act(`${w.act}:${v.trim()}`); set(""); } }}><label><span className="label">{w.label}</span><input value={v} maxLength={w.max ?? 40} placeholder={w.ph} onChange={(e) => set(e.target.value)} autoComplete="off" /></label><button className="main">{S.enterText}</button></form>;
}

export function Widgets({ ws, act, held = "", hold = () => {}, pocket = [], tell }: { ws: Widget[]; act: Act } & Partial<Hand> & Tell) {
  return <>{ws.map((w, i) => {
    switch (w.w) {
      case "text": return <p key={i} className={`t ${w.style ?? "plain"}`}>{w.t}</p>;
      case "draw": return <svg key={i} className="draw" viewBox={`0 0 ${w.vw} ${w.vh}`} role="group" aria-label={w.alt}>{w.c.map((s, j) => <Sh key={j} s={s} act={act} />)}</svg>;
      case "btns": return w.items.length ? (
        <div key={i} className="btns" role="group" aria-label={w.label}>{w.label && <p className="label">{w.label}</p>}
          {w.items.map((b) => <button key={b.act} className={`${b.kind ?? ""}${b.on ? " on" : ""}`} aria-pressed={b.on === undefined ? undefined : b.on} onClick={() => act(b.act)}>{b.icon && <Icon n={b.icon} size={26} />}{b.t}</button>)}
        </div>) : null;
      case "dial": return (
        <div key={i} className="dial"><span className="label" id={`d${w.act}`}>{w.label}</span>
          <div role="group" aria-labelledby={`d${w.act}`}>
            <button aria-label={`${w.label}: меньше`} disabled={w.value <= w.min} onClick={() => act(`${w.act}:${w.value - 1}`)}>−</button>
            <output aria-live="polite">{w.names?.[w.value - w.min] ?? w.value}</output>
            <button aria-label={`${w.label}: больше`} disabled={w.value >= w.max} onClick={() => act(`${w.act}:${w.value + 1}`)}>+</button>
          </div>
        </div>);
      case "input": return <Ask key={i + w.act} w={w} act={act} />;
      case "share": return <button key={i} className="link share" onClick={() => tell?.(w.t)}>{S.share}: «{w.t}»</button>;
      case "slot": return <Slot key={i} w={w} act={act} held={held} hold={hold} pocket={pocket} />;
    }
  })}</>;
}
