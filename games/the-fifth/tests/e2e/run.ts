/** npm run test:e2e: собранный клиент, три сценария одновременно в трёх Chrome. Нужен установленный Google Chrome. */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../../', import.meta.url)), only = process.argv.slice(2), sh = (a: string[]) => new Promise<number>(r => spawn('npx', a, { cwd: root, stdio: 'inherit' }).on('exit', c => r(c ?? 1)))
if (await sh(['vite', 'build', 'apps/client', '--logLevel', 'warn'])) process.exit(1)
const codes = await Promise.all((only.length ? only : ['two', 'three', 'five']).map(n => sh(['tsx', `tests/e2e/${n}.ts`]))); process.exit(codes.some(Boolean) ? 1 : 0)
