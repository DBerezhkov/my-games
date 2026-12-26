"""Рисунки Codex из sources/tex/<игра> -> games/<игра>/public/tex/*.webp, 512 px, со сшитыми краями. python3 tools/tex.py <игра>"""
import json, os, sys
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); g = sys.argv[1]; N = 512
WHOLE = {'dial', 'icon', 'deer', 'picture', 'radio', 'lace', 'crate', 'drawing', 'books', 'patch', 'stovetile', 'rope'} # картинка целиком или ровная сетка: края не трогаем
# цвет -> (насыщенность, яркость)
TUNE = {'velour': (.9, 1.5), 'oak': (.55, 1.35), 'pine': (.85, .85), 'patch': (.75, .8), 'enamel': (.6, .9), 'bone': (.55, .95), 'stovetile': (.8, .85), 'deer': (.8, .85), 'iron': (.75, 1.0)}
# своё для игры: games/<игра>/tools/tex.json {"whole": [...], "cut": [белый фон в прозрачность], "tune": {имя: [насыщенность, яркость]}, "skip": [...]}
J = f'{R}/games/{g}/tools/tex.json'; X = json.load(open(J)) if os.path.exists(J) else {}; CUT = set(X.get('cut', [])); WHOLE |= set(X.get('whole', [])) | CUT; TUNE.update(X.get('tune', {}))
SKIP = {'vnuchek': {'floral'}, 'nutro': {'clay'}}.get(g, set()) | set(X.get('skip', []))
os.makedirs(f'{R}/games/{g}/public/tex', exist_ok=True)
for f in sorted(os.listdir(f'{R}/sources/tex/{g}')):
    n = f[:-4]
    if n in SKIP: continue
    im = Image.open(f'{R}/sources/tex/{g}/{f}').convert('RGB')
    if n == 'dial': im = im.crop(tuple(int(im.size[0] * k) for k in (.003, .003, .997, .997)))
    if n not in WHOLE:
        a = np.asarray(im.resize((N + 64, N + 64), Image.LANCZOS), float); k = np.linspace(0, 1, 64)
        b = a[:, :N].copy(); b[:, :64] = a[:, N:] * (1 - k)[None, :, None] + a[:, :64] * k[None, :, None]; c = b[:N].copy(); c[:64] = b[N:] * (1 - k)[:, None, None] + b[:64] * k[:, None, None]; a = c
    else: a = np.asarray(im.resize((N, N), Image.LANCZOS), float)
    s, v = TUNE.get(n, (1, 1)); l = a.mean(-1, keepdims=True); a = np.clip((l + (a - l) * s) * v, 0, 255)
    if n in ('lace', 'drawing') or n in CUT: # фон в прозрачность
        x = a.max(-1) if n == 'lace' else 255 - a.min(-1); a = np.dstack([a, np.clip((x - 40) * 2.2, 0, 255)])
    o = Image.fromarray(a.astype('u1')); o.save(f'{R}/games/{g}/public/tex/{n}.webp', quality=80)
print(sum(os.path.getsize(p.path) for p in os.scandir(f'{R}/games/{g}/public/tex')) // 1024, 'КБ')
