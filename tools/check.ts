// Все проверки: типы, потом тесты каждой игры. npm test [игра ...], npm run typecheck - только типы
import { spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { cpus } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url)), arg = process.argv.slice(2), types = arg[0] === 'types', only = types ? [] : arg, bin = (p: string) => join(root, 'node_modules', p)
const dirs = ['.', ...readdirSync(join(root, 'games')).map(g => 'games/' + g)].filter(d => !only.length || only.some(o => d.endsWith(o)))
const jobs: [string, string, string[], Record<string, string>?][] = []
for (const d of dirs) {
  if (existsSync(join(root, d, 'tsconfig.json'))) jobs.push([`${d}: типы`, d, [bin('typescript/bin/tsc'), '--noEmit']])
  if (types) continue
  const t = existsSync(join(root, d, 'tests')) ? readdirSync(join(root, d, 'tests')) : []
  if (d === 'games/horror') { for (const f of [...t.filter(f => f.endsWith('.test.js')).map(f => 'tests/' + f), ...readdirSync(join(root, d), { withFileTypes: true }).filter(e => e.isDirectory() && existsSync(join(root, d, e.name, 'tests'))).flatMap(e => readdirSync(join(root, d, e.name, 'tests')).filter(f => /\.js$/.test(f)).map(f => `${e.name}/tests/${f}`))]) { if (f === 'tests/ui.test.js') { for (const e of readdirSync(join(root, d), { withFileTypes: true })) if (existsSync(join(root, d, e.name, 'game.js'))) jobs.push([`${d}/ui ${e.name}`, d, [f], { GAME: e.name }]) } else jobs.push([`${d}/${f}`, d, [f]]) } continue }
  if (d === 'games/duo') { for (const g of readdirSync(join(root, d, 'games')).filter(g => g[0] !== '_')) jobs.push([`${d}/${g}`, d, [bin('vitest/vitest.mjs'), 'run', 'tests/all.test.ts', `games/${g}`], { GAME: g }]); jobs.push([`${d}/net`, d, [bin('vitest/vitest.mjs'), 'run', 'tests/net.test.ts']]); continue }
  for (const f of t.filter(f => f.endsWith('.test.ts'))) for (let i = 0, n = d === 'games/nice-try' ? { 'rooms.test.ts': 6, 'cheese.test.ts': 6, 'corpse.test.ts': 3, 'god.test.ts': 2 }[f] ?? 1 : 1; i < n; i++) jobs.push([`${d}/${f}${n > 1 ? ` ${i + 1}/${n}` : ''}`, d, [bin('vitest/vitest.mjs'), 'run', 'tests/' + f], n > 1 ? { PART: `${i}/${n}` } : undefined])
}
let bad = 0, all = jobs.length; const t0 = Date.now()
await Promise.all(Array.from({ length: Math.max(2, Math.floor(cpus().length * 0.7)) }, async () => { for (let j; (j = jobs.shift());) { const [name, dir, args, env] = j, t = Date.now(); let log = ''; const code = await new Promise<number | null>(r => { const p = spawn(process.execPath, args, { cwd: join(root, dir), env: { ...process.env, ...env } }); for (const s of [p.stdout, p.stderr]) s.on('data', d => log += d); p.on('exit', r) }); const s = (Date.now() - t) / 1000; if (code) { bad++; console.log(`ПЛОХО ${name}\n${log.trim().split('\n').slice(-25).join('\n')}`) } else if (process.env.V || s > 30) console.log(`хорошо ${name}, ${s.toFixed(0)} с`) } }))
console.log(`Проверок ${all}, плохих ${bad}, ${((Date.now() - t0) / 1000).toFixed(0)} с`); process.exit(bad ? 1 : 0)
