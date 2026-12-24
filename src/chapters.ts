/** Главы по двадцать комнат, в конце каждой босс */
export const CHAPTERS = ['Знакомство', 'Не верь глазам', 'Пол под вопросом', 'Законы подлости', 'Выпускной', 'Вещи против тебя', 'Спортзал', 'Странные законы', 'Сломанная игра', 'Игра про игру']
export const PER = 20
export const chapterOf = (n: number) => Math.floor((n - 1) / PER)
export const isBoss = (n: number) => n % PER === 0
