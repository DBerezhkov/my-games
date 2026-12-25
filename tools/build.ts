// Сборка всего в dist: страница выбора в корне, каждая игра в своей папке. npm run build [игра ...]
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url)), only = process.argv.slice(2), dist = join(root, 'dist'), vite = join(root, 'node_modules/vite/bin/vite.js')
// хорроры и другие игры без сборки копируются как есть, служебное не выкладываем
const plain = ['horror'], games = readdirSync(join(root, 'games')).filter(g => !plain.includes(g) && existsSync(join(root, 'games', g, 'vite.config.ts')))
const run = (name: string, dir: string) => new Promise<void>((ok, bad) => { let log = ''; const p = spawn(process.execPath, [vite, 'build', '--logLevel', 'warn'], { cwd: dir }), t = Date.now(); for (const s of [p.stdout, p.stderr]) s.on('data', d => log += d); p.on('exit', c => { console.log(`${c ? 'НЕ СОБРАЛОСЬ' : 'готово'}: ${name}, ${((Date.now() - t) / 1000).toFixed(1)} с`); if (log.trim()) console.log(log.trim()); c ? bad(new Error(name)) : ok() }) })
if (!only.length) rmSync(dist, { recursive: true, force: true }); if (!only.length || only.includes('hub')) await run('страница выбора', join(root, 'hub'))
mkdirSync(dist, { recursive: true })
for (const g of plain) if (!only.length || only.includes(g)) cpSync(resolve(root, 'games', g), join(dist, g), { recursive: true, filter: f => !/[/\\](tests|tools|raw)$|\.(md|py|test\.js|package\.json)$/.test(f) })
const list = games.filter(g => !only.length || only.includes(g)); await Promise.all([0, 1, 2].map(async () => { for (let g; (g = list.shift());) await run(g, join(root, 'games', g)) }))
// сохранения из базы приходят раньше самой игры: server/progress.ts
for (const [f, id] of [['', 'hub'], ...games.map(g => [g, g]), ...(existsSync(join(dist, 'horror')) ? readdirSync(join(dist, 'horror'), { withFileTypes: true }) : []).filter(e => e.isDirectory()).map(e => ['horror/' + e.name, e.name])]) { const p = join(dist, f, 'index.html'); if (!existsSync(p)) continue; const s = readFileSync(p, 'utf8'); if (!s.includes('/api/progress.js')) writeFileSync(p, s.replace(/<head>/i, m => `${m}<script src="/api/progress.js?game=${id}"></script>`)) }
