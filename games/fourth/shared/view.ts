// Безопасная схема: то, что сервер показывает одному игроку. Ответов и чужого состояния здесь нет.
export type Role = "A" | "B";

type Base = { op?: number };
export type Shape =
  | ({ k: "rect"; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; sw?: number; rx?: number; dash?: string } & Base)
  | ({ k: "circle"; x: number; y: number; r: number; fill?: string; stroke?: string; sw?: number; dash?: string } & Base)
  | ({ k: "path"; d: string; fill?: string; stroke?: string; sw?: number; dash?: string } & Base)
  | ({ k: "text"; x: number; y: number; t: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; flip?: boolean; bold?: boolean } & Base)
  | ({ k: "icon"; x: number; y: number; s: number; n: string; fill?: string } & Base)
  | ({ k: "img"; x: number; y: number; w: number; h: number; src: string; flip?: boolean; fit?: "cover" | "contain" | "fill"; gray?: boolean } & Base)
  | { k: "hit"; x: number; y: number; w: number; h: number; act: string; label: string; on?: boolean }
  | ({ k: "g"; x?: number; y?: number; rot?: number; cx?: number; cy?: number; scale?: number; flip?: boolean; clip?: [number, number, number, number]; c: Shape[] } & Base);

export interface Btn { t: string; act: string; on?: boolean; icon?: string; kind?: "main" | "say" }
export type Widget =
  | { w: "text"; t: string; style?: "plain" | "paper" | "note" | "warn" }
  | { w: "draw"; vw: number; vh: number; alt: string; c: Shape[] }
  | { w: "btns"; label?: string; items: Btn[] }
  | { w: "share"; t: string }
  | { w: "dial"; label: string; value: number; min: number; max: number; act: string; names?: string[] }
  | { w: "slot"; label: string; act: string; items: { id: string; t: string; src?: string; icon?: string }[] };

export interface Zone { id: string; label: string; x: number; y: number; w: number; h: number }
export interface Line { id: number; who: "A" | "B" | "lida" | "sys"; name: string; t: string; v?: string; both: boolean }
export interface Item { id: string; t: string; d: string; src?: string; icon?: string }
export interface Entry { id: string; t: string; x: string; src?: string }
export interface ChatMsg { id: number; from: Role; t: string }
export interface PairFrame { title: string; a: string; b: string; srcA?: string; srcB?: string }

export interface GameView {
  scene: { id: string; n: number; title: string; chapter: string; clock: string; era: string; final: boolean };
  names: { me: string; other: string };
  bg: { src?: string; alt: string; water: number; tone: "past" | "future" | "warm" | "museum" };
  zones: Zone[];
  panel: { id: string; title: string; ws: Widget[] } | null;
  goal: string;
  lines: Line[];
  items: Item[];
  album: Entry[];
  hint: { level: number; texts: string[]; nudge: boolean; canSkip: boolean; skipMe: boolean; skipOther: boolean; solution?: string };
  done: boolean;
  next: { me: boolean; other: boolean };
  quick: string[];
  pairs?: PairFrame[];
}
export interface RoomView {
  code: string;
  role: Role | null;
  otherRole: Role | null;
  ready: { me: boolean; other: boolean };
  seats: number;
  online: { me: boolean; other: boolean };
  phase: "lobby" | "play" | "closed";
  paused: boolean;
  rev: number;
  chat: ChatMsg[];
  claim: boolean;
  game?: GameView;
}

export type Cmd =
  | { type: "role"; role: Role }
  | { type: "ready"; on: boolean }
  | { type: "chat"; text: string }
  | { type: "hint" }
  | { type: "skip"; on: boolean }
  | { type: "next"; on: boolean }
  | { type: "pause"; on: boolean }
  | { type: "claim"; ok: boolean }
  | { type: "act"; actionId: string; sceneId: string; rev: number; act: string };

export interface Ack { ok: boolean; err?: string; toast?: string; stale?: boolean }
