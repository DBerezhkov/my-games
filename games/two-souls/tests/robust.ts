// Устойчивость: обрыв связи во сне и во время сна напарника, вторая вкладка, сюжет не застревает, если дело
// сделано раньше задания, награда напарнику не в игре, сохранение при остановке сервера.
// Время ускорено, чтобы не ждать минуту до выхода отключившегося героя.
// Запуск: TIME_SCALE=5 node --import ./tests/timescale.mjs --import tsx tests/robust.ts
import fs from 'node:fs';
import path from 'node:path';
import { initialSave } from '../server/src/world.ts';
import type { WorldFile } from '../shared/types.ts';
import { Bot, check, dataDir, finish, server, sleep, startServer, waitFor } from './bot.ts';

const fileOf = (id: string) => path.join(dataDir, 'worlds', `${id}.json`);
const saveOf = (id: string) => (JSON.parse(fs.readFileSync(fileOf(id), 'utf8')) as WorldFile).save!;
const pub = (b: Bot, slot = b.slot) => b.snap?.players.find(p => p.slot === slot);

async function back(old: Bot, id: string) {
  const n = new Bot(old.name, old.token);
  await n.connect();
  await n.call('enterWorld', { id });
  await waitFor(() => n.world && n.me && n.snap, 5000, `${old.name} снова в игре`);
  return n;
}

async function main() {
  // мир, застрявший в старой версии: дом уже стоит, костёр горит, а задание просит собрать мусор
  const token = crypto.randomUUID(), stuck = crypto.randomUUID();
  const save = initialSave([{ slot: 0, name: 'Аня', cls: 'knight', gender: 'f' }]);
  save.quest = { id: 'prologue', step: 1, counter: 0 };
  save.objState = { house: 'repaired', gate: 'repaired', campfire: 'lit' };
  fs.mkdirSync(path.join(dataDir, 'worlds'), { recursive: true });
  fs.writeFileSync(fileOf(stuck), JSON.stringify({ meta: { id: stuck, code: 'STUCKK', createdAt: 1, started: true, chat: [], members: [{ token, slot: 0, name: 'Аня', cls: 'knight', gender: 'f', ready: true }] }, save }));

  await startServer({ TWO_SOULS_DEV: '1' });
  console.log('Застрявшее сохранение');
  const O = new Bot('Аня', token);
  await O.connect();
  await O.call('enterWorld', { id: stuck });
  await waitFor(() => O.world, 5000, 'загрузка');
  check(O.world!.quest?.step === 5, `дом уже стоит - задание ведёт к сундуку (шаг ${O.world!.quest?.step})`);
  O.emit('leave'); O.s.close();

  let A = new Bot('Аня'), B = new Bot('Борис');
  await A.connect(); await B.connect();
  const { id, code } = await A.call('createWorld', {});
  await B.call('joinWorld', { code });
  await A.call('enterWorld', { id }); await B.call('enterWorld', { id });
  A.emit('lobbyPick', { cls: 'knight', gender: 'f' }); B.emit('lobbyPick', { cls: 'mage', gender: 'm' });
  await sleep(500);
  A.emit('lobbyReady', { ready: true }); B.emit('lobbyReady', { ready: true });
  await waitFor(() => A.had('started'), 5000, 'старт');
  await A.call('enterWorld', { id }); await B.call('enterWorld', { id });
  await waitFor(() => A.world && B.world && A.snap && B.snap, 5000, 'init');
  const dev = async (b: Bot, cmd: string, arg?: string | number) => { b.emit('dev', { cmd, arg }); await sleep(300); };
  await dev(A, 'village', 'restored');
  for (let i = 0; i < 20 && A.world!.quest?.id === 'prologue'; i++) await dev(A, 'questStep');
  await dev(A, 'gear', 0); await dev(B, 'gear', 0);

  console.log('Обрыв связи и сон');
  await dev(A, 'tp', 'house'); await dev(B, 'tp', 'house');
  await A.use('bed0');
  await waitFor(() => pub(A)?.pose === 'sleep', 3000, 'А спит');
  A.s.close(); await sleep(500);
  A = await back(A, id);
  check(pub(A)?.pose === 'sleep' && pub(A)?.sleepReady, 'спал, связь оборвалась, вернулся - всё ещё готов закончить день');
  let day = A.world!.day;
  await B.use('bed1');
  await waitFor(() => A.world!.day === day + 1, 5000, 'новый день после обрыва').then(() => check(true, 'легли оба - наступил новый день'), e => check(false, e.message));

  await dev(A, 'tp', 'house'); await dev(B, 'tp', 'forest');
  day = A.world!.day;
  await A.use('bed0'); await sleep(300);
  B.s.close(); await sleep(2000);
  check(A.world!.day === day, 'короткий обрыв у напарника в лесу не заканчивает день');
  B = await back(B, id);
  check(B.loc === 'forest' && B.world!.day === day, 'напарник вернулся туда же, где был');

  const B2 = await back(B, id); // вторая вкладка, пока напарник спит
  await sleep(500);
  check(B2.world!.day === day && B2.loc === 'forest', 'вторая вкладка не заканчивает день');
  B = B2;
  B.s.close();
  await waitFor(() => A.world!.day === day + 1, 90000, 'день после выхода напарника');
  const xp0 = saveOf(id).players[1];
  check(true, 'напарник так и не вернулся - через минуту день закончился');

  console.log('Дело сделано раньше задания');
  await dev(A, 'flag', 'boss_goblinKing');
  await dev(A, 'tp', 'cave10');
  await A.use('cage');
  await waitFor(() => A.world!.flags.smithFreed, 3000, 'кузнец свободен');
  for (let i = 0; i < 20 && A.world!.quest?.id !== 'cave'; i++) await dev(A, 'questStep');
  for (let i = 0; i < 20 && A.world!.quest?.id === 'cave' && A.world!.quest.step < 5; i++) await dev(A, 'questStep');
  check(A.world!.quest?.id === 'cave' && A.world!.quest.step === 6, `клетка уже открыта - задание сразу ведёт к кузнецу (шаг ${A.world!.quest?.step})`);

  console.log('Напарник не в игре');
  await dev(A, 'save');
  const xp1 = saveOf(id).players[1];
  check(xp1.level * 1e6 + xp1.xp > xp0.level * 1e6 + xp0.xp, `награда за задания досталась и ему: ур. ${xp0.level} (${xp0.xp}) -> ${xp1.level} (${xp1.xp})`);
  B = await back(B, id);
  check(pub(B)?.level === xp1.level, 'вернулся с этой наградой');

  console.log('Остановка сервера');
  await dev(A, 'save');
  A.emit('dev', { cmd: 'item', arg: 'carrot=7' });
  await waitFor(() => A.me!.inventory.carrot === 7, 3000, 'морковь');
  server.kill('SIGTERM');
  await waitFor(() => server.exitCode !== null || server.signalCode, 10000, 'сервер остановился');
  check(saveOf(id).players[0].inventory.carrot === 7, 'остановка сервера не теряет последние секунды');
  A.s.close(); B.s.close();
}

finish(main());
