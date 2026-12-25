// Полное честное прохождение двумя ботами: от пролога до финального босса без команд разработчика.
// Боты ходят с настоящей скоростью (проверка скорости сервера включена), бьют, лечатся, отходят от красных кругов,
// поднимают друг друга, спят и улучшают снаряжение. Проверяет, что сюжет проходим и нигде не застревает,
// и печатает темп: уровни, время и поражения по локациям.
// Настройка баланса: FROM=darkForest LEVEL=12 начинает сразу с этого задания (уровень и ступень снаряжения выставляются).
// HUMAN=1: боты играют как обычные люди, по этому режиму и проверяется сложность.
// Запуск: TIME_SCALE=10 node --import ./tests/timescale.mjs --import tsx tests/playthrough.ts
import { ABILITIES, CLASSES, COOK_RECIPES, FOOD_ORDER, MONSTERS, type ItemId } from '../shared/config.ts';
import { LOCATIONS, QUESTS, type LocId } from '../shared/content.ts';
import { approachPoint, circleBlocked, findPath, getMap, isExitPx, lineClear } from '../shared/maps.ts';
import { chainOf } from '../shared/regions.ts';
import type { MonsterPub, PlayerPub } from '../shared/types.ts';
import { Bot, check, finish, sleep, startServer, waitFor } from './bot.ts';

const STEP = 100; // мс игрового времени на один ход бота
/** HUMAN=1: играют как обычные люди - медленнее замечают круги, часть пропускают, лечат, едят и меняют цель с опозданием. */
const HUMAN = process.env.HUMAN === '1';
const REACT = HUMAN ? 700 : 350; // через сколько после появления круга игрок начинает отходить
const MISS = HUMAN ? 0.33 : 0; // доля кругов, которые игрок не заметил
/** Успел ли нажать на этом ходу: у людей в среднем через ms. */
const quick = (ms: number) => !HUMAN || Math.random() < STEP / ms;
const T0 = Date.now();
const min = (ms: number) => (ms / 60000).toFixed(1);
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

class Pilot extends Bot {
  path: { x: number; y: number }[] = [];
  danger: { x: number; y: number; r: number; from: number; until: number }[] = [];
  target = '';
  lastHit = 0;
  downs = 0;
  homes = 0; // сколько раз очнулся дома
  private last = Date.now();
  private wasDown = false;

  listen() {
    this.s.on('toast', (t: string) => { if (t === 'Вы очнулись дома') this.homes++; });
    const hits: string[] = [];
    this.s.on('fx', (f: any) => {
      if (process.env.VERBOSE && f.type === 'hit' && f.target === `p${this.slot}`) {
        const m = this.snap?.monsters.find(m => m.id === f.from);
        hits.push(`${m?.kind}:${f.amount}`);
        if ((this.pub?.hp ?? 1) - f.amount <= 0) console.log(`    ${this.name} падает в ${this.loc} (макс. ${this.pub?.maxHp}): ${hits.slice(-10).join(' ')}`);
      }
      if (f.type === 'telegraph' && Math.random() >= MISS) this.danger.push({ x: f.x, y: f.y, r: f.r, from: Date.now() + REACT, until: Date.now() + f.ms + 100 });
      if (f.type === 'hit') this.lastHit = Date.now();
    });
    for (const ev of ['enter', 'dayEnd', 'correct']) this.s.on(ev, () => { this.path = []; this.target = ''; if (ev !== 'correct') this.danger = []; });
  }
  get pub(): PlayerPub | undefined { return this.snap?.players.find(p => p.slot === this.slot); }
  get hp() { const p = this.pub; return p ? p.hp / p.maxHp : 1; }
  get down() { return this.pub?.pose === 'downed'; }
  get mons(): MonsterPub[] { return (this.snap?.monsters ?? []).filter(m => !m.dead && MONSTERS[m.kind].aggressive); }
  pathTo(x: number, y: number) { this.path = findPath(getMap(this.loc), this.x, this.y, x, y, 20000) ?? []; }

  /** Один ход: пройти по пути столько, сколько прошло времени. */
  move() {
    const now = Date.now(), dt = Math.min(0.16, (now - this.last) / 1000); // ход не длиннее допуска сервера (24 px)
    this.last = now;
    if (this.events.length > 500) this.events = [];
    if (this.down && !this.wasDown) { this.downs++; this.target = ''; } // сервер снял цель вместе с сознанием: после подъёма выбираем заново
    this.wasDown = this.down;
    if (this.down || !this.path.length) return;
    const slow = this.me?.slow && this.me.slow.until > now ? this.me.slow.mult : 1;
    let left = CLASSES[this.pub?.cls ?? 'knight'].speed * slow * dt;
    while (left > 0 && this.path.length) {
      const p = this.path[0], d = dist(this, p);
      if (d <= left) { this.x = p.x; this.y = p.y; left -= d; this.path.shift(); }
      else { this.x += ((p.x - this.x) / d) * left; this.y += ((p.y - this.y) / d) * left; left = 0; }
    }
    this.emit('pos', { x: this.x, y: this.y, dir: 0, moving: this.path.length > 0 });
  }

  /** Отойти из красного круга; true - сейчас уклоняется. */
  dodge(): boolean {
    const now = Date.now();
    this.danger = this.danger.filter(z => z.until > now);
    const z = this.danger.find(z => z.from <= now && dist(this, z) < z.r + 12);
    if (!z) return false;
    const m = getMap(this.loc), a0 = Math.atan2(this.y - z.y, this.x - z.x);
    for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) {
      const x = z.x + Math.cos(a0 + da) * (z.r + 26), y = z.y + Math.sin(a0 + da) * (z.r + 26);
      if (circleBlocked(m, x, y, 8) || !lineClear(m, this.x, this.y, x, y, 8)) continue;
      this.path = [{ x, y }];
      return true;
    }
    return false;
  }

  eatIfNeeded(below: number) {
    const inv = this.me?.inventory ?? {};
    if (this.hp < below && FOOD_ORDER.some(i => inv[i]) && (this.me!.cooldowns.eat ?? 0) < Date.now() && quick(1500)) this.emit('eat');
  }
}

let A: Pilot, B: Pilot; // рыцарь и волшебник
const both = () => [A, B];
const world = () => A.world!;

/** Дойти до точки в текущей локации (по дороге не дерёмся). false - унесли домой или упал. */
async function walk(p: Pilot, x: number, y: number): Promise<boolean> {
  const loc = p.loc;
  p.pathTo(x, y);
  for (let i = 0; i < 1200; i++) {
    if (p.loc !== loc || p.down) return false;
    if (dist(p, { x, y }) < 8) {
      if (p.pub && dist(p.pub, p) < 6) return true; // сервер подтвердил, что герой дошёл
      await sleep(STEP); continue;
    }
    if (!p.path.length) { // путь кончился (конечная клетка занята) или сервер поправил позицию
      if (dist(p, { x, y }) < 40 || i > 1000) return dist(p, { x, y }) < 40;
      p.pathTo(x, y);
    }
    p.move();
    await sleep(STEP);
  }
  return false;
}
async function use(p: Pilot, id: string): Promise<boolean> {
  const m = getMap(p.loc), o = m.objects.find(o => o.id === id);
  if (!o) return false;
  const pt = approachPoint(m, o, p.x, p.y);
  if (!(await walk(p, pt.x, pt.y))) return false;
  p.emit('interact', { id });
  await sleep(200);
  return true;
}
async function toExit(p: Pilot): Promise<boolean> {
  const m = getMap(p.loc);
  let best = { x: 0, y: 0 }, bd = 1e9;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.exits[y][x]) {
    const c = { x: x * 32 + 16, y: y * 32 + 16 }, d = dist(c, p);
    if (d < bd) { bd = d; best = c; }
  }
  return isExitPx(m, p.x, p.y) || walk(p, best.x, best.y);
}
/** Один герой идёт в локацию через туман и карту мира, как игрок. */
async function go(p: Pilot, loc: LocId) {
  for (let i = 0; i < 200 && p.loc !== loc; i++) {
    if (p.down) { await sleep(500); continue; }
    const parent = LOCATIONS[loc].parent as LocId | undefined;
    if (loc === 'house' && p.loc === 'village') await use(p, 'house');
    else if (parent && p.loc === parent) await use(p, loc);
    else if (await toExit(p)) p.emit('travel', { loc: loc === 'house' ? 'village' : parent ?? loc });
    await sleep(300);
  }
  if (p.loc !== loc) throw new Error(`${p.name} не дошёл из ${p.loc} в ${loc}`);
}
const goBoth = (loc: LocId) => Promise.all(both().map(p => go(p, loc)));

/** Ход боя обоих героев. Цель общая: ближайший к рыцарю враг, призванные и мелкие раньше босса. */
function fight() {
  const calm = both().every(p => Date.now() - p.lastHit > 4000);
  const rest = calm && both().some(p => p.hp < 0.8 && !p.down);
  for (const p of both()) {
    const mate = p === A ? B : A;
    if (p.down || !p.snap) { p.move(); continue; }
    p.eatIfNeeded(0.45);
    const near = [...p.mons].sort((a, b) => dist(a, A) - dist(b, A));
    const small = near.find(m => !MONSTERS[m.kind].boss && dist(m, A) < 160);
    const t = small ?? near[0];
    if (p === B && (B.me?.cooldowns.heal ?? 0) < Date.now()) {
      const w = [A, B].filter(q => !q.down && q.loc === B.loc && dist(q, B) < ABILITIES.heal.range).sort((x, y) => x.hp - y.hp)[0];
      if (w && w.hp < (calm ? 0.95 : 0.75) && quick(1200)) B.emit('skill', { skill: 'heal', target: w.slot });
    }
    if (p.dodge()) { p.move(); continue; }
    if (mate.down && mate.loc === p.loc) { // поднять напарника
      if (dist(p, mate.pub!) > 50) { if (!p.path.length) p.pathTo(mate.pub!.x, mate.pub!.y); }
      else { p.path = []; p.emit('revive', { slot: mate.slot }); }
      p.move(); continue;
    }
    if (rest || !t || mate.loc !== p.loc) { p.path = []; continue; }
    const def = MONSTERS[t.kind], reach = p === A ? ABILITIES.sword.range * 0.8 : ABILITIES.fireball.range * 0.8;
    if (p.target !== t.id && quick(700)) { p.target = t.id; p.emit('attack', { target: t.id }); }
    if (p === A && dist(p, t) < ABILITIES.shieldBash.range + def.radius && (p.me?.cooldowns.shieldBash ?? 0) < Date.now() && quick(2000)) p.emit('skill', { skill: 'shieldBash', target: t.id });
    if (dist(p, t) > reach || (p === B && !lineClear(getMap(p.loc), p.x, p.y, t.x, t.y, 3))) p.pathTo(t.x, t.y); else p.path = [];
    p.move();
  }
}

const rows: string[] = [];
/** Поражение: оба без сознания и очнулись дома. */
const wipes = () => Math.min(A.homes, B.homes);
/** Дойти вдвоём и драться, пока не выполнится условие. Поражение: оба очнулись дома - лечатся и возвращаются. */
async function battle(loc: LocId, done: () => boolean) {
  const t0 = Date.now(), d0 = [A.downs, B.downs], l0 = both().map(p => p.pub!.level), w0 = wipes();
  let bossMs = 0, rested = w0;
  await goBoth(loc);
  let since = Date.now(), from = Date.now();
  while (!done()) {
    if (Date.now() - t0 > Number(process.env.LIMIT ?? 60) * 60000) throw new Error(`застряли в ${loc}: осталось ${JSON.stringify(A.mons.map(m => m.kind))}`);
    if (both().every(p => p.loc !== loc)) {
      await goBoth(loc);
      from = Date.now();
    } else for (const p of both()) if (p.loc !== loc && !p.down) await go(p, loc); // одного унесло домой: второй ждёт
    if (wipes() - rested >= 4) { rested = wipes(); await rest(); await goBoth(loc); } // не выходит - выспаться: враги вернутся и дадут опыт
    fight();
    if (process.env.VERBOSE && Date.now() - since > 300000) { // раз в 5 минут: что происходит
      since = Date.now();
      console.log('   ', loc, JSON.stringify(both().map(p => ({ xy: [Math.round(p.x), Math.round(p.y)], hp: +p.hp.toFixed(2), pose: p.pub!.pose, loc: p.loc, path: p.path.length }))), JSON.stringify(A.mons.map(m => [m.kind, m.x, m.y, m.hp])));
    }
    const boss = A.mons.find(m => MONSTERS[m.kind].boss);
    if (!boss || boss.hp === boss.maxHp) from = Date.now(); else bossMs = Date.now() - from;
    await sleep(STEP);
  }
  const took = Date.now() - t0;
  await sleep(300);
  for (let i = 0; i < 100 && both().some(p => p.down); i++) { fight(); await sleep(STEP); } // поднять упавшего после боя
  rows.push(`${loc.padEnd(11)} ур. ${l0.join('/')} -> ${both().map(p => p.pub!.level).join('/')}, ${min(took)} мин`
    + `${bossMs ? `, босс ${Math.round(bossMs / 1000)} с` : ''}, падений ${A.downs - d0[0]}/${B.downs - d0[1]}, поражений ${wipes() - w0}`);
  console.log('  ' + rows.at(-1));
}
const cleared = (loc: LocId) => () => A.loc === loc && A.world!.monstersLeft[loc] === 0;

async function rest() {
  const day = world().day;
  await cook();
  await goBoth('house');
  await Promise.all([use(A, 'bed0'), use(B, 'bed1')]);
  await waitFor(() => world().day > day, 20000, 'новый день');
  await sleep(300);
}
async function cook() {
  await goBoth('village');
  for (const p of both()) {
    const raw = (Object.keys(p.me!.inventory) as ItemId[]).filter(i => COOK_RECIPES[i]);
    if (!raw.length) continue;
    await use(p, 'campfire');
    for (const item of raw) { p.emit('cook', { item, n: 999 }); await sleep(100); }
  }
}
async function upgrade() {
  await goBoth('village');
  for (const p of both()) {
    await use(p, 'smith');
    for (const e of p.me!.equipment) p.emit('upgrade', { slot: e.slot });
    await sleep(300);
  }
}
const quest = (id: string, step = 0) => waitFor(() => world().questsDone.includes(id) || (world().quest?.id === id && world().quest!.step >= step), 10000, `задание ${id}:${step}, сейчас ${JSON.stringify(world().quest)}`);
const questDone = async (id: string) => {
  await waitFor(() => world().questsDone.includes(id), 10000, `${id} пройдено, сейчас ${JSON.stringify(world().quest)}`);
  check(true, `${QUESTS.find(q => q.id === id)!.title}: ${min(Date.now() - T0)} мин с начала, ур. ${A.pub!.level}/${B.pub!.level}`);
};

async function main() {
  const from = process.env.FROM ?? 'prologue';
  await startServer({ TEST_NO_SPEED: '', TWO_SOULS_DEV: from === 'prologue' ? '' : '1' });
  A = new Pilot('Аня'); B = new Pilot('Борис');
  await A.connect(); await B.connect();
  A.listen(); B.listen();
  const cr = await A.call('createWorld', {});
  await B.call('joinWorld', { code: cr.code });
  await A.call('enterWorld', { id: cr.id }); await B.call('enterWorld', { id: cr.id });
  A.emit('lobbyPick', { cls: 'knight', gender: 'f' }); B.emit('lobbyPick', { cls: 'mage', gender: 'm' });
  await sleep(500);
  A.emit('lobbyReady', { ready: true }); B.emit('lobbyReady', { ready: true });
  await waitFor(() => A.had('started'), 20000, 'старт');
  await A.call('enterWorld', { id: cr.id }); await B.call('enterWorld', { id: cr.id });
  await waitFor(() => A.world && B.world && A.pub && B.pub, 20000, 'init');

  const objs = (tag: string) => getMap('village').objects.filter(o => o.tag === tag);
  const collect = async (tag: string) => { const l = objs(tag); await Promise.all(both().map(async (p, k) => { for (const [i, o] of l.entries()) if (i % 2 === k) await use(p, o.id); })); };
  const ids = QUESTS.map(q => q.id);
  const on = (id: string) => ids.indexOf(id) >= ids.indexOf(from);
  if (from !== 'prologue') { // только для настройки баланса
    const dev = async (p: Pilot, cmd: string, arg?: string | number) => { p.emit('dev', { cmd, arg }); await sleep(150); };
    await dev(A, 'village', on('camp') ? 'restored' : 'smith');
    for (let i = 0; i < 60 && world().quest?.id !== from; i++) await dev(A, 'questStep');
    await dev(A, 'unlockAll');
    for (const p of both()) { await dev(p, 'level', process.env.LEVEL ?? 1); await dev(p, 'gear', from === 'citadel' ? 2 : on('cave') ? 0 : 1); await dev(p, 'item', 'meat_cooked=6'); await dev(p, 'tp', 'village'); }
  }

  if (on('prologue')) {
    await goBoth('village');
    await collect('trash'); await quest('prologue', 2);
    await use(A, 'campfire'); await quest('prologue', 3);
    await collect('material'); await quest('prologue', 4);
    await use(A, 'house'); await quest('prologue', 5);
    await goBoth('house');
    await use(A, 'sharedChest'); await use(B, 'sharedChest');
    await rest(); await questDone('prologue');
  }
  if (on('forest')) {
    await battle('forest', cleared('forest'));
    await cook(); await rest(); await questDone('forest');
  }
  if (on('lake')) {
    await battle('lake', cleared('lake'));
    await use(A, 'fisherman'); await questDone('lake');
  }
  if (on('cave')) {
    await battle('cave', cleared('cave'));
    for (let n = 2; n <= 10; n++) {
      const loc = `cave${n}` as LocId;
      await battle(loc, n === 5 ? () => !!world().flags.boss_bigCaveRat : n === 10 ? () => !!world().flags.boss_goblinKing : cleared(loc));
      if (n === 5) await cook();
    }
    for (let i = 0; i < 5 && world().objState.cage !== 'open'; i++) { await go(A, 'cave10'); await use(A, 'cage'); }
    await goBoth('village'); await use(A, 'smith'); await questDone('cave');
    await upgrade();
    check(A.me!.equipment.every(e => e.tier === 1) && B.me!.equipment.every(e => e.tier === 1), 'улучшенная ступень у обоих');
  }
  if (on('camp')) {
    for (const loc of ['camp', 'camp2', 'camp3'] as LocId[]) await battle(loc, cleared(loc));
    await use(A, 'supplies'); await quest('camp', 4);
    await goBoth('village');
    const bed = objs('garden')[0];
    await use(A, bed.id); A.emit('plant', { bed: bed.id, crop: 'carrot' });
    await questDone('camp');
  }
  if (on('darkForest')) {
    await battle('darkForest', () => !!world().flags.boss_spiderQueen); await questDone('darkForest');
  }
  if (on('cemetery')) {
    await battle('cemetery', cleared('cemetery'));
    for (const c of ['crypt1', 'crypt2'] as LocId[]) { await battle(c, cleared(c)); await use(A, 'tomb'); await waitFor(() => world().flags[`${c}_read`], 5000, `надпись ${c}`); }
    await battle('crypt3', () => !!world().flags.boss_risenKnight); await questDone('cemetery');
  }
  if (on('temple')) {
    await battle('temple', cleared('temple'));
    const [pa, pb] = getMap('temple').objects.filter(o => o.kind === 'plate');
    await Promise.all([walk(A, pa.x, pa.y), walk(B, pb.x, pb.y)]); await quest('temple', 2);
    await battle('temple2', cleared('temple2'));
    await use(A, 'lever'); await use(B, 'stairs');
    await waitFor(() => B.loc === 'temple3', 5000, 'волшебник за решёткой');
    for (let i = 0; i < 10 && !world().flags.temple_3; i++) { // один среди стражей: добежать до второго рычага
      if (B.loc !== 'temple3') { await go(B, 'temple2'); await use(A, 'lever'); await use(B, 'stairs'); }
      await use(B, 'lever'); await sleep(300);
    }
    await quest('temple', 3);
    await battle('temple3', cleared('temple3'));
    await use(A, 'boulder'); await use(B, 'crystal'); await quest('temple', 4);
    await battle('temple4', cleared('temple4'));
    A.clear(); B.clear();
    await use(A, 'plaque'); await use(B, 'plaque');
    const { RUNES } = await import('../shared/temple.ts');
    const hint = (p: Pilot) => p.events.find(e => e.ev === 'dialog')!.d.lines.join(' ') as string;
    const at = (s: string, w: string) => RUNES.findIndex(r => new RegExp(`${w}( руна)? - ${r.name}`).test(s));
    for (const i of [at(hint(A), 'первая'), at(hint(B), 'вторая'), at(hint(A), 'третья')]) await use(A, `rune${i}`);
    await questDone('temple');
  }
  if (on('catacombs')) {
    for (const loc of ['catacombs', 'cata2', 'cata3', 'cata4'] as LocId[]) await battle(loc, () => !!world().flags[chainOf(loc)!.nextFlag!]);
    await battle('cata5', () => !!world().flags.boss_forgeGuardian);
    for (let i = 0; i < 5 && !world().flags.hellForgeLit; i++) { await go(A, 'cata5'); await use(A, 'hellForge'); }
    await goBoth('village'); await use(A, 'smith'); await questDone('catacombs');
    await upgrade();
    check(A.me!.equipment.every(e => e.tier === 2) && B.me!.equipment.every(e => e.tier === 2), 'адская ступень у обоих');
  }
  if (on('citadel')) {
    await battle('citadel', () => !!world().flags.boss_ashLord);
    await questDone('citadel');
  }
  check(world().flags.gameComplete, 'история пройдена');
  console.log(`\nВсего ${min(Date.now() - T0)} мин игрового времени, поражений ${wipes()}, падений ${A.downs}/${B.downs}`);
}

finish(main());
