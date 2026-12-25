// Сервер одной игры для тестов. В жизни её подключает общий server/index.ts
import http from 'node:http';
import { mount, stop } from '../server/src/index.ts';
const server = http.createServer((_q, r) => { r.statusCode = 404; r.end(); });
await mount(server);
server.listen(Number(process.env.PORT), () => console.log('сервер готов'));
process.once('SIGTERM', () => { void stop().finally(() => process.exit(0)); });
