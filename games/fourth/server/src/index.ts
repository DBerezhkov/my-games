import { networkInterfaces } from "node:os";
import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 8086);
const { http } = createApp(process.env.DB_PATH ?? "data/game.sqlite", process.env.DEV_MODE === "1");
http.listen(port, () => {
  console.log(`Четвёртый снимок: http://localhost:${port}`);
  for (const i of Object.values(networkInterfaces()).flat()) if (i && i.family === "IPv4" && !i.internal) console.log(`  с другого устройства в той же сети: http://${i.address}:${port}`);
});
