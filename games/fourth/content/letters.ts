// Буквенные головоломки: для каждого языка своя таблица соответствий.
import { t } from "./i18n.ts";

export const SIGN = { letters: [...t`ФОТО`], candy: 1, key: 3 };
export const COLS = [...t`АБВГ`];
export const cell = (c: number, r: number) => `${COLS[c]}${r + 1}`;
export const LEVERS = { bell: t`З`, light: t`М`, grate: t`Р` };
export const PHRASE: Record<number, string> = { 2: t`СВЕРИТЬ`, 4: t`ОБА`, 1: t`КРАЯ`, 3: t`БИЛЕТА` };

/** Названия знаков общего словаря пиктограмм. */
export const SIGNS: Record<string, string> = {
  moon: t`Месяц`, fish: t`Рыба`, key: t`Ключ`, umbrella: t`Зонт`, boot: t`Сапог`, shoe: t`Ботинок`,
  gull: t`Чайка`, anchor: t`Якорь`, wave: t`Волна`, pine: t`Сосна`, whale: t`Кит`, apple: t`Яблоко`,
  house: t`Дом`, cat: t`Кот`, sun: t`Солнце`, fir: t`Ёлка`, river: t`Река`, bird: t`Птица`, eye: t`Глаз`,
  duckfly: t`Утка в полёте, крылья подняты`, goose: t`Гусь, вытянутая шея`, letter: t`Раскрытый конверт`,
  duckswim: t`Утка на воде`, bell: t`Колокольчик`, cup: t`Чашка`, steps: t`Шаги`, door: t`Дверь`, keys: t`Ключи`,
  horn: t`Гудок`, drop: t`Капля`, light: t`Маяк`, grate: t`Решётка`, bar: t`Горизонтальная риска`, cross: t`Крест`,
  dots: t`Две точки`,
};
