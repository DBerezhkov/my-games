import type { ChatMsg, Entry, Role, Widget, Zone } from "../../shared/view.ts";

export interface Flags { recognized: boolean; toldTruth?: boolean; boughtBread?: boolean; ending?: "home" | "archive" | "both" }
export interface Vote { A?: string; B?: string }

/** Что видит сцена. `said` - слова, прозвучавшие по внутренней связи: единственное, что доходит из 2006-го. */
export interface Look {
  flags: Readonly<Flags>;
  said(key: string): boolean;
  has(item: string): boolean;
  votes: Readonly<Vote>;
}
export interface Ctx extends Look {
  /** Реплика героини этой роли. key запоминается как сказанное. */
  speak(text: string, key?: string): void;
  /** Реплика любого голоса; to - кто слышит. */
  line(who: "A" | "B" | "lida" | "sys", text: string, to?: Role | "both"): void;
  give(item: string): void;
  drop(item: string): void;
  note(id: string, title: string, text: string, img?: string): void;
  toast(text: string): void;
  /** Промах: то же сообщение, но после нескольких подряд мягко подсвечивается подсказка. */
  miss(text: string): void;
  /** Открыть зону этой роли: нужно пропуску, чтобы задать личный вопрос. */
  show(zone: string): void;
  fx(name: string, to?: Role | "both"): void;
  flag(f: Partial<Flags>): void;
  vote(v: string): void;
}

export interface Scene<A = any, B = any> {
  id: string;
  chapter: number;
  title: string | ((a: A, b: B) => string);
  minutes: number;
  water?: number | ((b: B) => number);
  /** Не переходить дальше самим, даже внутри главы: здесь есть необязательный разговор. */
  linger?: boolean;
  bg(role: Role, st: A | B, b: B): string;
  init(): { A: A; B: B };
  start?(c: Ctx): void;
  goalA(a: A, b: Readonly<B>, l: Look): string;
  goalB(b: B, l: Look): string;
  zonesA(a: A, b: Readonly<B>, l: Look): Zone[];
  zonesB(b: B, l: Look): Zone[];
  panelA(z: string, a: A, b: Readonly<B>, l: Look): Widget[];
  panelB(z: string, b: B, l: Look): Widget[];
  /** Аня меняет только своё состояние; b приходит замороженной копией. */
  actA(act: string, a: A, b: Readonly<B>, c: Ctx): void;
  /** Вера про состояние 2006-го не знает ничего, кроме сказанных слов. */
  actB(act: string, b: B, c: Ctx): void;
  done(a: A, b: B, l: Look): boolean;
  onDone?(c: Ctx): void;
  /** Обязательные изменения при согласованном пропуске. Личный выбор не трогаем. */
  solve(a: A, b: B, forA: Ctx, forB: Ctx): void;
  hints: [string, string, string] | ((a: A, b: B, l: Look) => [string, string, string]);
  solution: string;
}

export interface SavedLine { id: number; who: "A" | "B" | "lida" | "sys"; t: string; to: Role | "both" }
export interface Seat { hash: string; role: Role | null; ready: boolean }
export interface Room {
  /** Редакция сценария: 1 - восемнадцать сцен, 2 - четырнадцать. Начатые комнаты доигрывают свою. */
  v: 1 | 2;
  code: string;
  seats: Seat[];
  phase: "lobby" | "play" | "closed";
  scene: string;
  st: { A: any; B: any };
  flags: Flags;
  votes: Vote;
  end?: Vote;
  said: string[];
  lines: SavedLine[];
  items: Record<Role, string[]>;
  album: Record<Role, (Entry & { img?: string })[]>;
  open: Record<Role, string | null>;
  hints: Record<Role, number>;
  skip: Record<Role, boolean>;
  next: Record<Role, boolean>;
  rev: Record<Role, number>;
  fired: boolean;
  miss?: Record<Role, number>;
  skipped: string[];
  replay: boolean;
  seen: string[];
  chat: ChatMsg[];
  seq: number;
  paused: boolean;
  time: Record<string, number>;
  /** Журнал для живых тестов: сцена, событие, секунда активного времени. Без чата и личных данных. */
  log?: [scene: string, event: string, sec: number][];
}
export const other = (r: Role): Role => (r === "A" ? "B" : "A");
export const zone = (id: string, label: string, cx: number, cy: number, w = 16, h = 18): Zone => ({ id, label, x: cx - w / 2, y: cy - h / 2, w, h });
