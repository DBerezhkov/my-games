import { useState } from "react";
import type { Shape, Widget } from "../../shared/view.ts";
import { Icon } from "./icons.tsx";
import { S } from "./strings.ts";

type Act = (a: string) => void;
type Tell = { tell?: (t: string) => void };
interface Hand { held: string; hold: (id: string) => void; pocket: string[] }
let clip = 0;

// Цвета палитры на схемах рисуются материалами: железо, эмаль, доски, бумага (client/public/ui).
const MAT: Record<string, string> = { "#47585a": "steel", "#627975": "enamel", "#674a39": "wood", "#d3c6aa": "paper", "#4c5a3c": "green", "#131b1f": "dark" };
const mat = (fill?: string) => { const m = MAT[fill?.toLowerCase() ?? ""]; return m ? `url(#mat-${m})` : fill ?? "none"; };
const Materials = () => <defs>{[...new Set(Object.values(MAT))].map((m) => <pattern key={m} id={`mat-${m}`} patternUnits="userSpaceOnUse" width={220} height={220}><image href={`/ui/${m}.webp`} width={220} height={220} /></pattern>)}</defs>;
/** Фаска: свет сверху слева, тень снизу справа. */
const bevel = (s: Extract<Shape, { k: "rect" }>) => MAT[s.fill?.toLowerCase() ?? ""] && s.w >= 24 && s.h >= 14 && <>
  <rect x={s.x + 1} y={s.y + 1} width={s.w - 2} height={s.h - 2} rx={s.rx} fill="none" stroke="#000" strokeOpacity={.55} strokeWidth={2} />
  <path d={`M${s.x + 2.5} ${s.y + s.h - 3}V${s.y + 2.5}H${s.x + s.w - 3}`} fill="none" stroke="#fff" strokeOpacity={.22} strokeWidth={1.5} /></>;

function Sh({ s, act }: { s: Shape; act: Act }) {
  const [id] = useState(() => `c${clip++}`);
  switch (s.k) {
    case "rect": return <g opacity={s.op}><rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={mat(s.fill)} stroke={s.stroke} strokeWidth={s.sw ?? (s.stroke ? 1.5 : undefined)} strokeDasharray={s.dash} />{bevel(s)}</g>;
    case "circle": return <circle cx={s.x} cy={s.y} r={s.r} fill={s.r > 8 ? mat(s.fill) : s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.sw} strokeDasharray={s.dash} opacity={s.op} />;
    case "path": return <path d={s.d} fill={mat(s.fill)} stroke={s.stroke} strokeWidth={s.sw} strokeDasharray={s.dash} strokeLinecap="round" strokeLinejoin="round" opacity={s.op} />;
    case "text": return <text x={s.flip ? -s.x : s.x} y={s.y} transform={s.flip ? "scale(-1 1)" : undefined} fontSize={s.size} fill={s.fill} textAnchor={s.anchor} fontWeight={s.bold ? 700 : undefined} opacity={s.op}>{s.t}</text>;
    case "icon": return <g opacity={s.op}>{s.s >= 24 && <g opacity={.5}><Icon n={s.n} x={s.x + 1.2} y={s.y + 1.6} size={s.s} fill="#000" /></g>}<Icon n={s.n} x={s.x} y={s.y} size={s.s} fill={s.fill} /></g>;
    case "img": return <image href={s.src} x={s.x} y={s.y} width={s.w} height={s.h} opacity={s.op} style={s.gray ? { filter: "grayscale(1) sepia(.25)" } : undefined} preserveAspectRatio={s.fit === "fill" ? "none" : s.fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"} />;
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
  const pic = (i: typeof w.items[number]) => i.src ? <img src={i.src} alt="" /> : <Icon n={i.icon ?? "key"} size={36} />;
  return (
    <div className="slot">
      {loose.length > 0 && <div className="loose">{loose.map((i) => <button key={i.id} className="cell" title={i.t} aria-label={i.t} aria-pressed={held === i.id} onClick={() => hold(held === i.id ? "" : i.id)}>{pic(i)}</button>)}</div>}
      <button className="target" disabled={!it} onClick={() => { if (it) { act(`${w.act}:${it.id}`); hold(""); } }}>
        <span className="cell">{it && pic(it)}</span><span><b>{w.label}</b><small>{it ? it.t : S.useHint}</small></span>
      </button>
    </div>
  );
}

export function Widgets({ ws, act, held = "", hold = () => {}, pocket = [], tell }: { ws: Widget[]; act: Act } & Partial<Hand> & Tell) {
  return <>{ws.map((w, i) => {
    switch (w.w) {
      case "text": return <p key={i} className={`t ${w.style ?? "plain"}`}>{w.t}</p>;
      case "draw": return <svg key={i} className="draw" viewBox={`0 0 ${w.vw} ${w.vh}`} role="group" aria-label={w.alt}><Materials />{w.c.map((s, j) => <Sh key={j} s={s} act={act} />)}</svg>;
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
      case "share": return <button key={i} className="link share" onClick={() => tell?.(w.t)}>{S.share}: «{w.t}»</button>;
      case "slot": return <Slot key={i} w={w} act={act} held={held} hold={hold} pocket={pocket} />;
    }
  })}</>;
}
