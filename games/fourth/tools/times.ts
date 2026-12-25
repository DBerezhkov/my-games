// Времена живого теста: npx tsx tools/times.ts КОД. Печатает минуты по сценам, подсказки и промахи.
import { Store } from "../server/src/store.ts";

const room = new Store(process.env.DB_PATH ?? "data/game.sqlite").load((process.argv[2] ?? "").toUpperCase());
if (!room) throw new Error("нет такой комнаты");
let all = 0;
for (const [id, ms] of Object.entries(room.time)) {
  const ev = (room.log ?? []).filter((e) => e[0] === id), hint = ev.find((e) => e[1].startsWith("подсказка"));
  all += ms;
  console.log(`${id}: ${(ms / 60000).toFixed(1)} мин, первая подсказка ${hint ? `${(hint[2] / 60).toFixed(1)} мин` : "не нужна"}, промахов ${ev.filter((e) => e[1].startsWith("промах")).length}${room.skipped.includes(id) ? ", пропущена" : ""}`);
}
console.log(`всего ${(all / 60000).toFixed(1)} мин`);
