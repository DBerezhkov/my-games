import type { IncomingMessage, ServerResponse } from 'node:http'
/** Режим разработчика включает переменная DEV_MODE: 1, true, on, yes. Пусто или что-то другое - выключен */
export const devMode = (v = process.env.DEV_MODE) => /^(1|true|on|yes|да)$/i.test((v ?? '').trim())
/** GET api/config - что игре можно показывать */
export const config = (_: IncomingMessage, res: ServerResponse) => { res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify({ dev: devMode() })) }
