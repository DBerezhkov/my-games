// Ускорение времени для долгих прогонов: node --import ./tests/timescale.mjs, во сколько раз - TIME_SCALE.
// Меняет только часы и таймеры процесса, код игры о нём не знает.
import timers from 'node:timers';

const K = Number(process.env.TIME_SCALE ?? 1);
if (K > 1) {
  const now = Date.now, t0 = now(), si = globalThis.setInterval, st = globalThis.setTimeout;
  Date.now = () => Math.floor(t0 + (now() - t0) * K);
  timers.setInterval = globalThis.setInterval = (fn, ms = 0, ...a) => si(fn, ms / K, ...a);
  timers.setTimeout = globalThis.setTimeout = (fn, ms = 0, ...a) => st(fn, ms / K, ...a);
}
