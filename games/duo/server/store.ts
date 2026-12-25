import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Room } from "./types.ts";

const MIGRATIONS = [
  `CREATE TABLE rooms (code TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL)`,
];

export class Store {
  private db: DatabaseSync;
  constructor(path: string) {
    if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec("PRAGMA journal_mode = WAL");
    const v = (this.db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
    for (let i = v; i < MIGRATIONS.length; i++) this.db.exec(`BEGIN; ${MIGRATIONS[i]}; PRAGMA user_version = ${i + 1}; COMMIT`);
  }
  load(code: string): Room | null {
    const r = this.db.prepare("SELECT data FROM rooms WHERE code = ?").get(code) as { data: string } | undefined;
    return r ? JSON.parse(r.data) : null;
  }
  save(room: Room) {
    this.db.prepare("INSERT INTO rooms (code, data, updated) VALUES (?, ?, ?) ON CONFLICT(code) DO UPDATE SET data = excluded.data, updated = excluded.updated").run(room.code, JSON.stringify(room), Date.now());
  }
  close() { this.db.close(); }
}
