import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { devMode } from '../server/config'
import { app } from '../server/index'
it('сервер: файлы, сжатие, рейтинг, переменная режима, наружу из папки не выйти', async () => {
  const d = mkdtempSync(join(tmpdir(), 'minuta-')), was = process.env.DEV_MODE; mkdirSync(join(d, 'dist/assets'), { recursive: true }); writeFileSync(join(d, 'dist/index.html'), '<title>игра</title>'); writeFileSync(join(d, 'dist/assets/a.js'), 'x'.repeat(5000)); writeFileSync(join(d, 'secret.json'), '{"тайна":1}'); mkdirSync(join(d, 'dist-x')); writeFileSync(join(d, 'dist-x/a.js'), 'чужое')
  const s = app(join(d, 'dist'), join(d, 'data')); await new Promise<void>(r => s.listen(0, '127.0.0.1', r)); const port = (s.address() as AddressInfo).port, u = `http://127.0.0.1:${port}`
  const raw = (path: string) => new Promise<number>(r => request({ port, host: '127.0.0.1', path }, q => { q.resume(); r(q.statusCode!) }).end())
  try {
    expect(await (await fetch(u + '/')).text()).toContain('игра'); const js = await fetch(u + '/assets/a.js'); expect(js.headers.get('content-encoding')).toBe('gzip'); expect((await js.text()).length).toBe(5000); expect(js.headers.get('cache-control')).toContain('immutable')
    expect(await Promise.all(['/../secret.json', '/%2e%2e/secret.json', '/..%2fsecret.json', '/../dist-x/a.js', '/%', '/нет.js'.replace('нет', 'net'), '/assets'].map(raw))).toEqual([404, 404, 404, 404, 400, 404, 404])
    for (const [v, on] of [['1', true], ['TRUE', true], [' on ', true], ['0', false], ['false', false], ['', false]] as const) { process.env.DEV_MODE = v; expect((await (await fetch(u + '/api/config')).json()).dev, v).toBe(on) } delete process.env.DEV_MODE; expect(devMode()).toBe(false)
    expect((await fetch(u + '/api/scores', { method: 'POST', body: JSON.stringify({ nick: 'Боря', rooms: { 1: [5, 1, 0] } }) })).status).toBe(200); expect((await (await fetch(u + '/api/scores')).json())[0].nick).toBe('Боря')
  } finally { s.close(); rmSync(d, { recursive: true }); if (was !== undefined) process.env.DEV_MODE = was }
})
