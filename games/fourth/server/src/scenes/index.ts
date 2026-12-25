import { t } from "../../../content/i18n.ts";
import type { Scene } from "../types.ts";
import { s01, s02, s03 } from "./ch1.ts";
import { s04, s05, s06 } from "./ch2.ts";
import { s07, s08 } from "./ch3.ts";
import { s09, s10, s11, s12 } from "./ch4.ts";
import { archive, creditsScene, home, s13, s14 } from "./ch5.ts";

export const SCENES: Scene[] = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, home, archive, creditsScene];

/** «Что видел напарник»: парные кадры после финала. */
export const PAIRS: { bg: string; title: string; a: string; b: string; imgA?: string; imgB?: string }[] = [
  { bg: "booth", title: t`Стул с газетой`, a: t`Аня сидела на газете и слышала голос за стеной.`, b: t`Вера видела пустой стул, на котором лежит газета.` },
  { bg: "booth", title: t`Щель за лотком`, a: t`Аня вытянула пожелтевший снимок там, где минуту назад было пусто.`, b: t`Вера положила туда свежий отпечаток.`, imgB: "photo_boothchild" },
  { bg: "dry", title: t`Отражение ящика`, a: t`Аня нашла следы зеркала и оба ящика со сколотыми ручками.`, b: t`Вера видела на кадре руку Лиды.`, imgB: "photo_four" },
  { bg: "walk", title: t`Вода над настилом`, a: t`Аня смотрела сверху, где цел пол.`, b: t`Вера шла по щиколотку в воде и называла, что нарисовано на стенах.` },
  { bg: "booth", title: t`Две половины`, a: t`Аня дополняла правую половину кадра через двадцать лет.`, b: t`Вера улыбалась в пустую половину.`, imgA: "photo_together", imgB: "cast_vera" },
];
