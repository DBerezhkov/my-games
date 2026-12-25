/** npm run dev: сервер и клиент вместе. --lan открывает их в локальной сети. */
import { spawn } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url)), lan = process.argv.includes('--lan'), host = lan ? '0.0.0.0' : '127.0.0.1', port = process.env.PORT ?? '2567', env = { ...process.env, HOST: '127.0.0.1', PORT: port }
const kids = [spawn('npx', ['tsx', 'watch', '--clear-screen=false', 'apps/server/src/index.ts'], { cwd: root, env, stdio: 'inherit' }), spawn('npx', ['vite', 'apps/client', '--host', host, '--clearScreen', 'false', '--logLevel', 'warn'], { cwd: root, env, stdio: 'inherit' })]
const stop = () => { for (const k of kids) k.kill('SIGTERM'); process.exit() }; process.on('SIGINT', stop); process.on('SIGTERM', stop); for (const k of kids) k.on('exit', c => { if (c) stop() })
console.log(`Игра: http://localhost:5173/${lan ? '\nВ сети: ' + Object.values(networkInterfaces()).flat().filter(a => a?.family === 'IPv4' && !a.internal).map(a => `http://${a!.address}:5173/`).join('  ') : ''}`)
