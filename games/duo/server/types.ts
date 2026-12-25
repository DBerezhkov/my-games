import type { Amb, ChatMsg, Entry, GameInfo, PairFrame, Role, Theme, Widget, Zone } from "../shared/view.ts";

/** Что известно сцене кроме её состояния. flags живут всю партию: туда кладут выборы игроков. */
export interface Look { flags: Readonly<Record<string, any>>; said(key: string): boolean; has(item: string, role?: Role): boolean }
export interface Ctx extends Look {
  role: Role;
  /** Реплика героя этой роли, слышат оба. key запоминается как сказанное (keep:* переживает смену сцены). */
  speak(text: string, key?: string): void;
  /** Реплика любого голоса: "A", "B", "sys" или ключ из voices игры. to - кто слышит. */
  line(who: string, text: string, to?: Role | "both"): void;
  give(item: string, to?: Role): void;
  drop(item: string, from?: Role): void;
  /** Запись в альбом этой роли (или to). Повтор с тем же id заменяет старую. */
  note(id: string, title: string, text: string, svg?: string, to?: Role): void;
  toast(text: string): void;
  /** Промах: сообщение, и после трёх подряд мягко подсвечивается подсказка. */
  miss(text: string): void;
  /** Открыть крупный план (null - закрыть). */
  show(zone: string | null, to?: Role): void;
  /** Звук из client/src/sound.ts. */
  fx(name: string, to?: Role | "both"): void;
  flag(f: Record<string, any>): void;
}

/** Состояние S общее: его меняют оба. Функции показа (bg, goal, zones, panel) получают замороженную копию и обязаны
 *  показывать роли только то, что ей положено видеть: чужая тайна в них - ошибка, даже мелким текстом. */
export interface Scene<S = any> {
  id: string;
  /** Номер главы с единицы. Внутри главы сцены сменяются сами, между главами оба жмут «Дальше». */
  chapter: number;
  title: string;
  minutes: number;
  /** Не переходить дальше самим даже внутри главы: есть что дочитать. */
  linger?: boolean;
  amb?: Amb | Record<Role, Amb>;
  init(seed: number, flags: Readonly<Record<string, any>>): S;
  start?(c: Ctx): void;
  /** Содержимое <svg viewBox="0 0 1600 900">, без внешнего тега. */
  bg(role: Role, s: S, l: Look): string;
  bgAlt(role: Role): string;
  goal(role: Role, s: S, l: Look): string;
  zones(role: Role, s: S, l: Look): Zone[];
  panel(role: Role, zone: string, s: S, l: Look): Widget[];
  act(role: Role, act: string, s: S, c: Ctx): void;
  done(s: S, l: Look): boolean;
  onDone?(c: Ctx): void;
  /** Привести s к решённому виду при согласованном пропуске (вещи и записи тоже). Личный выбор задать нейтрально. */
  solve(s: S, c: Ctx): void;
  /** Три ступени: куда смотреть, как думать, что нажать прямо. Для каждой роли свои. */
  hints(role: Role, s: S, l: Look): [string, string, string];
  solution: string;
}
export interface GameDef extends Omit<GameInfo, "cover"> {
  /** Обложка 1600x900, содержимое svg. */
  cover: string;
  /** Имена остальных голосов: ключ - имя. */
  voices?: Record<string, string>;
  theme: Record<Role, Theme>;
  chapters: string[];
  /** На телефоне картинка остаётся целой и при открытом окне: напарник меняет её, пока игрок действует. */
  keepStage?: boolean;
  items: Record<string, { t: string; d: string; svg?: string; icon?: string }>;
  scenes: Scene<any>[];
  /** Развилка: id следующей сцены, "credits" или undefined (следующая по списку). */
  follow?(sceneId: string, flags: Readonly<Record<string, any>>): string | undefined;
  /** Титры: чем кончилось и что в это время видел напарник. */
  outro(flags: Readonly<Record<string, any>>): string;
  pairs: PairFrame[];
  /** Прохождение для проверки: по сценам, шаги [роль, ...действия]. С несколькими концовками - функция от номера варианта. */
  walk: (variant: number) => Record<string, [Role, ...string[]][]>;
  variants?: number;
}
export interface SavedLine { id: number; who: string; t: string; to: Role | "both" }
export interface Seat { hash: string; role: Role | null; ready: boolean }
export interface Room {
  game: string; code: string; seed: number; seats: Seat[]; phase: "lobby" | "play" | "closed"; scene: string; st: any; flags: Record<string, any>; said: string[]; lines: SavedLine[];
  items: Record<Role, string[]>; album: Record<Role, Entry[]>; open: Record<Role, string | null>; hints: Record<Role, number>; skip: Record<Role, boolean>; next: Record<Role, boolean>;
  rev: Record<Role, number>; fired: boolean; miss: Record<Role, number>; skipped: string[]; seen: string[]; chat: ChatMsg[]; seq: number; paused: boolean; time: Record<string, number>;
}
export const ROLES = ["A", "B"] as const;
export const other = (r: Role): Role => (r === "A" ? "B" : "A");
/** Место на картинке: центр и размер в процентах. */
export const zone = (id: string, label: string, cx: number, cy: number, w = 16, h = 18): Zone => ({ id, label, x: cx - w / 2, y: cy - h / 2, w, h });
