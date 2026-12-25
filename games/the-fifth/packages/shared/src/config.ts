/** Все настраиваемые числа игры. Единицы указаны в комментариях: м, с, м/с. История изменений в docs/balance.md */
export const GAME = { title: { ru: 'ПЯТЫЙ', en: 'THE FIFTH' }, version: '0.1.0' }

export const NET = {
  tick: 0.05,            // с, шаг симуляции
  maxCatchUp: 4,         // шагов за один вызов
  inputTimeout: 0.25,    // с без ввода, потом остановка
  inputQueue: 6,         // вводов в очереди
  interp: 0.1,           // с, буфер показа чужих
  reconnect: 45,         // с, окно возврата
  countdown: 5,          // с
}

export const TIME = {
  match: 720,            // с
  graceNoAttack: 12,     // с, монстр не бьёт
}

export const SURVIVOR = {
  walk: 3.2, run: 5.4, sneak: 1.6, crawl: 0.65,      // м/с
  radius: 0.36,          // м
  vault: 0.85,           // с
  stamina: 100, drain: 16, regen: 12, regenDelay: 1.5, restart: 20,
  hitBoost: 1.2, hitBoostTime: 1.3, hitShield: 2,    // множитель, с, с
  bleedTrail: 7,         // с, капли на земле
  bleedOut: 55,          // с
  revive: 5, reviveShield: 3, selfRevive: 12,        // с
}

export const MONSTER = {
  walk: 3.8, run: 4.9, sneak: 2,                     // м/с, истинная форма
  radius: 0.44,
  vault: 1.65,
  sample: 1.5, sampleRange: 10, sampleKeep: 90,      // с, м, с
  mask: 1.2, maskTime: 40, maskCooldown: 24,         // с
  reveal: 1, revealSlow: 0.5,
  windup: 0.32, arc: 85, range: 1.8, recovery: 1.65, // с, градусы, м, с
  dash: 4.5, dashTime: 0.45, dashWarn: 0.4, dashCooldown: 16, dashStun: 1, dashToHit: 0.35,
  sabotageWork: 4, sabotageDelay: 6, blackout: 8,    // с
}

export const VISION = {
  near: 6, far: 16, dark: 9, sector: 150,            // м, м, м, градусы
  torch: 20, torchCone: 55,                          // м, градусы
}

export const ACT = {
  reach: 1.6,            // м
  doorOpen: 0.35, doorClose: 0.45, barricade: 2, breakBarricade: 2.8, breakRange: 1.6,
  locker: 0.6, checkLocker: 1, search: 2,
  fuse: 3, crank: 18, keypadError: 2, lever: 8,
  battery: 7, fuel: 6, keys: 2, carStart: 6, carNoise: 40,
  motor: 9, chain: 5, boatStart: 4,
  board: 1, carSeats: 3, boatSeats: 2, carLeave: 10, boatLeave: 8,
  heal: 5, calm: 2, cells: 1, read: 1, chalk: 0.6, can: 0.8,
  lamp: 0.45, lampTime: 4, lampCooldown: 35, lampRadius: 4.2,
  mirrorTime: 2, mirrorRange: 4, mirrorCone: 40,
  helperBonus: 0.5,      // второй работник
  longWork: 7,           // с, с этой длины сохраняются четверти
  vaultFatigue: 0.7, vaultWindow: 8,
}
/** Множитель длительной работы над выходами по числу выживших на старте. */
export const WORK_SCALE = [1, 0.55, 0.75, 0.9, 1]

export const SKILL = {
  marcus: { time: 8, boost: 0.4, cooldown: 55, noise: 5 },
  emily: { time: 3, cooldown: 60 },
  jake: { stamina: 35, cooldown: 50, noise: 12 },
  sofia: { time: 6, cooldown: 45 },
}

export const FEAR = {
  tick: 0.5, dark: 0.65, alone: 0.35, aloneDist: 8, seeMonster: 3, seeDist: 12, hit: 12, light: 1, friend: 1.2,
  calm: 35, scream: 28, after: 65, screamLock: 35, haunt: [18, 32], flareRadius: 5,
}

export const ITEM = { torchLife: 100, cells: 50, throw: 9, glassNoise: 20, canNoise: 16, chalk: 60, flare: 15, canRadius: 0.8 }
export const NOISE = { sneak: 3, walk: 8, run: 17, door: 9, vault: 10, work: 9, bash: 22, motorRun: 20, gate: 200, screech: 18, bell: 60 }
export const GHOST = { energy: 60, max: 100, regen: 2, gap: 12, light: 25, knock: 35, radio: 50, reach: 3, bodyRadius: 12, allyRadius: 6, speed: 5 }
export const PHRASE = { radius: 15, cooldown: 2, count: 6 }
