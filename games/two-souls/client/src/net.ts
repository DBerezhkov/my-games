import { io, type Socket } from 'socket.io-client';

export const socket: Socket = io({ path: '/two-souls/socket.io', transports: ['websocket', 'polling'] });

const TOKEN_KEY = 'twosouls_token';
const NAME_KEY = 'twosouls_name';

export function getToken(): string {
  let t = localStorage.getItem(TOKEN_KEY);
  if (!t) {
    // randomUUID браузер даёт только на https и localhost, а с телефона в домашней сети открывают http://192.168...
    t = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(TOKEN_KEY, t);
  }
  return t;
}
export function setToken(t: string) { localStorage.setItem(TOKEN_KEY, t); }
/** Переезд со старого адреса: /two-souls/#profile=<токен>. После # на сервер ничего не уходит, прежний токен запоминаем */
{
  const m = location.hash.match(/^#profile=([a-zA-Z0-9-]{16,64})$/);
  if (m) {
    const was = localStorage.getItem(TOKEN_KEY);
    if (was && was !== m[1]) localStorage.setItem(TOKEN_KEY + '_old', was);
    setToken(m[1]);
    history.replaceState(null, '', location.pathname + location.search);
  }
}
export function getName(): string { return localStorage.getItem(NAME_KEY) ?? ''; }
export function setName(n: string) { localStorage.setItem(NAME_KEY, n); }

export function call<T = any>(ev: string, d?: unknown): Promise<T> {
  return new Promise(r => socket.emit(ev, d ?? {}, r));
}

export async function hello() {
  return call<{ worlds: WorldSummary[]; error?: string }>('hello', { token: getToken(), name: getName() });
}

export interface WorldSummary {
  id: string; code: string; started: boolean; slot: number; me: string; partner: string | null; day: number;
  levels: { name: string; cls: string; level: number }[];
}
