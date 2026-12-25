// Безопасная схема: то, что сервер показывает одному игроку. Ответов и чужих секретов здесь быть не должно.
export type Role = "A" | "B";
type Base = { op?: number };
export type Shape =
  | ({ k: "rect"; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; sw?: number; rx?: number; dash?: string } & Base)
  | ({ k: "circle"; x: number; y: number; r: number; fill?: string; stroke?: string; sw?: number; dash?: string } & Base)
  | ({ k: "path"; d: string; fill?: string; stroke?: string; sw?: number; dash?: string } & Base)
  | ({ k: "text"; x: number; y: number; t: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; flip?: boolean; bold?: boolean } & Base)
  | ({ k: "icon"; x: number; y: number; s: number; n: string; fill?: string } & Base)
  /** Готовая SVG-разметка из art.ts игры. */
  | ({ k: "svg"; x: number; y: number; scale?: number; svg: string } & Base)
  /** Место касания: не меньше 46x46 при ширине схемы 360. */
  | { k: "hit"; x: number; y: number; w: number; h: number; act: string; label: string; on?: boolean }
  | ({ k: "g"; x?: number; y?: number; rot?: number; cx?: number; cy?: number; scale?: number; flip?: boolean; clip?: [number, number, number, number]; c: Shape[] } & Base);

export interface Btn { t: string; act: string; on?: boolean; icon?: string; kind?: "main" | "say" }
export type Widget =
  | { w: "text"; t: string; style?: "plain" | "paper" | "note" | "warn" }
  | { w: "draw"; vw: number; vh: number; alt: string; c: Shape[] }
  | { w: "btns"; label?: string; items: Btn[] }
  | { w: "share"; t: string }
  | { w: "dial"; label: string; value: number; min: number; max: number; act: string; names?: string[] }
  /** Поле ввода: действие приходит как `act:текст`. */
  | { w: "input"; label: string; act: string; ph?: string; max?: number }
  | { w: "slot"; label: string; act: string; items: { id: string; t: string; svg?: string; icon?: string }[] };

/** Место на картинке, в процентах её размера. */
export interface Zone { id: string; label: string; x: number; y: number; w: number; h: number }
export interface Line { id: number; who: string; side: "A" | "B" | "x" | "sys"; name: string; t: string }
export interface Item { id: string; t: string; d: string; svg?: string; icon?: string }
export interface Entry { id: string; t: string; x: string; svg?: string }
export interface ChatMsg { id: number; from: Role; t: string }
export interface PairFrame { title: string; a: string; b: string; svgA?: string; svgB?: string }
export type Amb = "rain" | "wind" | "sea" | "hum" | "night" | "hall" | "clock" | "none";
/** Цвета интерфейса. ink на panel и на bg читается с контрастом не ниже 4.5. */
export interface Theme { bg: string; panel: string; line: string; acc: string; ink: string; btn: string; paper?: string; paperInk?: string }
export interface GameInfo { id: string; title: string; tagline: string; minutes: string; mood: string; cover: string; roles: Record<Role, { name: string; intro: string }> }

export interface GameView {
  scene: { id: string; n: number; title: string; chapter: string; final: boolean };
  names: { me: string; other: string };
  theme: Theme; amb: Amb;
  /** На телефоне не сжимать картинку при открытом окне. */
  keepStage?: boolean;
  bg: { svg: string; alt: string };
  zones: Zone[];
  panel: { id: string; title: string; ws: Widget[] } | null;
  goal: string;
  lines: Line[]; items: Item[]; album: Entry[];
  hint: { level: number; texts: string[]; nudge: boolean; canSkip: boolean; skipMe: boolean; skipOther: boolean; solution?: string };
  done: boolean; next: { me: boolean; other: boolean };
  quick: string[]; pairs?: PairFrame[]; outro?: string;
}
export interface RoomView {
  code: string; info: GameInfo; role: Role | null; otherRole: Role | null; ready: { me: boolean; other: boolean }; seats: number;
  online: { me: boolean; other: boolean }; phase: "lobby" | "play" | "closed"; paused: boolean; rev: number; chat: ChatMsg[]; claim: boolean; game?: GameView;
}
export type Cmd =
  | { type: "role"; role: Role } | { type: "ready"; on: boolean } | { type: "chat"; text: string } | { type: "hint" } | { type: "skip"; on: boolean }
  | { type: "next"; on: boolean } | { type: "pause"; on: boolean } | { type: "claim"; ok: boolean }
  | { type: "act"; actionId: string; sceneId: string; rev: number; act: string };
export interface Ack { ok: boolean; err?: string; toast?: string; stale?: boolean }
