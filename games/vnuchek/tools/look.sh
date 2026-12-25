#!/bin/sh
# Пробный вид комнат без браузера: tools/look.sh <папка> ['[["имя",[откуда],[куда]],...]']
python3 - "$1" <<'P'
from PIL import Image;import os,sys,json
n=sorted(os.listdir('public/tex'));open(sys.argv[1]+'/tex.bin','wb').write(b''.join(Image.open('public/tex/'+f).convert('RGB').resize((128,128)).tobytes() for f in n));json.dump([f[:-5] for f in n],open(sys.argv[1]+'/tex.json','w'))
P
LOOK_DIR="$1" LOOK_VIEWS="$2" timeout "${LOOK_MAX:-50}" npx vite-node tools/look.ts && python3 -c "from PIL import Image;import sys;Image.open(sys.argv[1]+'/look.ppm').save(sys.argv[1]+'/look.png')" "$1"
