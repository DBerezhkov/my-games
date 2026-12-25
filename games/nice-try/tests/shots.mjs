// Снимки игры в отдельном скрытом Chrome со временным профилем: node tests/shots.mjs <папка> <адрес> <сценарий.json>
// сценарий: [{ name, w, h, nick?, save?, halls?, runs?, cfg?, run?: "код в странице", wait?: мс, still?, shots?: число, every?: мс }]
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const [out, url, plan] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'nice-try-')), port = 9300 + process.pid % 600
const chrome = spawn('google-chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', ...(process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu']), '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
for (const k of ['SIGTERM', 'SIGINT']) process.on(k, () => { chrome.kill(); process.exit(1) })
const sleep = ms => new Promise(r => setTimeout(r, ms))
try {
  let tab; for (let i = 0; i < 60 && !tab; i++) { await sleep(250); tab = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null) }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r }); let id = 0; const wait = new Map(), errors = []
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id) } else if (m.method === 'Page.javascriptDialogOpening') call('Page.handleJavaScriptDialog', { accept: true }); else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text) }
  const call = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })) }), js = c => call('Runtime.evaluate', { expression: c, awaitPromise: true, returnByValue: true, userGesture: true })
  await call('Page.enable'); await call('Runtime.enable')
  for (const s of JSON.parse(readFileSync(plan, 'utf8'))) {
    await call('Emulation.setDeviceMetricsOverride', { width: s.w, height: s.h, deviceScaleFactor: 1, mobile: false }); await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: s.still ? 'reduce' : 'no-preference' }] })
    await call('Page.navigate', { url: url + '/favicon.png' }); await sleep(300)
    const K = 'minuta-do-vyhoda'; await js(`localStorage.clear(); ${s.nick ? `localStorage.setItem('${K}-nick', ${JSON.stringify(s.nick)});` : ''} ${s.save ? `localStorage.setItem('${K}-100-' + ${JSON.stringify((s.nick ?? '').toLowerCase())}, ${JSON.stringify(JSON.stringify(s.save))});` : ''} ${s.halls ? `for (const k of ['${K}', '${K}-' + ${JSON.stringify((s.nick ?? '').toLowerCase())}]) localStorage.setItem(k, ${JSON.stringify(JSON.stringify(s.halls))});` : ''} ${s.runs ? `localStorage.setItem('${K}-runs-' + ${JSON.stringify((s.nick ?? '').toLowerCase())}, ${JSON.stringify(JSON.stringify(s.runs))});` : ''} localStorage.setItem('${K}-cfg', ${JSON.stringify(JSON.stringify({ full: false, ...s.cfg }))})`)
    await call('Page.navigate', { url }); for (let i = 0; i < 100; i++) { await sleep(150); if ((await js("!!document.querySelector('#ui.on .play, #ui.on form')")).result?.result?.value) break } await sleep(900); if (s.run) { const r = await js(s.run); if (r.result?.exceptionDetails) errors.push(s.name + ': ' + r.result.exceptionDetails.exception?.description); else if (r.result?.result?.value !== undefined) console.log(s.name, JSON.stringify(r.result.result.value)) } await sleep(s.wait ?? 600)
    for (let i = 0; i < (s.shots ?? 1); i++) { if (i) await sleep(s.every ?? 300); const p = await call('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, s.name + (s.shots ? '-' + i : '') + '.png'), Buffer.from(p.result.data, 'base64')) }
  }
  console.log('ошибок в странице:', errors.length, errors.slice(0, 5).join('\n')); ws.close()
} finally { chrome.kill(); await sleep(500); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }) }
