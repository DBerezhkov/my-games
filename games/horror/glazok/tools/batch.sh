#!/bin/bash
# Варианты по образцу: приметы чужих и изменённые предметы.
cd "$(dirname "$0")"; R=../img/raw
S='dark horror pixel art, gloomy, desaturated, deep black shadows, dim sickly light'
g(){ python3 gen.py "$@" 2>&1 | tail -1; }
for n in marina matvey lyokha olya palych zina; do
  g ${n}_eyes 192 192 1 "the same person exactly, same clothes and pose, but the eyes are completely black empty holes with black liquid dripping down the cheeks, $S" $R/${n}_1.png &
  g ${n}_smile 192 192 1 "the same person exactly, same clothes and pose, but with an unnaturally wide grin stretching ear to ear, far too many sharp yellow teeth, $S" $R/${n}_1.png &
  g ${n}_closed 192 192 1 "the same person exactly, same clothes, same pose, same face, only the eyes are closed, $S" $R/${n}_1.png &
  wait
done
g hand7 96 128 1 "the same hand exactly but with seven long thin fingers spread, $S" $R/hand_2.png &
g closet_open 112 256 1 "the same wardrobe exactly but the right door is slightly open, total darkness inside the gap, two small glowing pale eyes looking out from the gap, $S" $R/closet_1.png &
g mirror_fig 96 128 1 "the same oval mirror exactly, but a dark human silhouette with two small glowing white eyes is reflected in it, $S" $R/mirror_1.png &
wait
g photo4 96 80 1 "the same family photo exactly, but a fourth figure has appeared: a tall black silhouette with white dot eyes standing behind the family on the right, $S" $R/photo_3.png &
g rack3 192 192 1 "the same coat rack exactly but with a third coat hanging on the right: a long pitch black coat with a pale face barely visible inside the hood, $S" $R/rack_1.png &
g boots2 128 64 1 "the same pair of boots exactly plus a second pair of black wet boots next to them on the right, standing in a puddle of dark water, $S" $R/boots_2.png &
wait; echo ГОТОВО
