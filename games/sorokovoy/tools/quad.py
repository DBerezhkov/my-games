"""Лимит Codex бережём: четыре рисунка одним листом 2x2, потом режем. Описания отдельных рисунков в parts.json.
python3 tools/quad.py plan -> tools/draw.json, список для очереди по важности; python3 tools/quad.py cut -> листы q_* режутся в sources/tex/sorokovoy/<имя>.png
Потом из корня python3 tools/tex.py sorokovoy и tools/blender.sh tools/things.py. Плохой рисунок с листа: удалить q_*.png и его четыре png, поправить parts.json, снова plan."""
import json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../../../sources/tex/sorokovoy/'); J = json.load(open(H + '/parts.json')); I = J['items']
Q = '''dooroak doorpantry quilted marks|carpet rug picture shade|lacquer oak pine paint|velour curtain plaid linen|knit childknit coat trousers|hoodie leather fur mattress|skin drowned hair greyhair|gilt brass steel iron|enamel china bakelite kettle|crystal water snow leaves|fridge stovefront stovetop washer|tvfront radio phone machine|photo wedding pantry portrait|letter newspaper folder calendar|liftdoor mailbox fuse cassette|books bookstop dial map|enlarger trays toys lamp|zinc radiator tulle cardboard|wax crust jam parcel|night tab runner photos'''.split('|')
P = ('top left', 'top right', 'bottom left', 'bottom right')
if sys.argv[1] == 'plan':
    o = {}
    for q in Q:
        n = q.split(); tile = [not I[k].startswith('OBJECT') for k in n]; s = 'a 2x2 sheet' if len(n) > 2 else 'a 1x2 sheet (two panels, left and right halves, each one square, letterboxed with black above and below)'
        if len(n) == 2: continue
        o['q_' + n[0]] = f'OBJECT: {s}: the square image is divided exactly at its centre lines into four equal square panels which touch each other, no gaps, no borders, no captions, no labels. Every panel is a completely separate picture which fills its own panel edge to edge. ' + ' '.join(f'PANEL {P[i]}: ' + I[k].replace('OBJECT: ', '').replace('the whole square image', 'its whole panel') + (' (flat front view of the material surface only, uniform over the panel, even light)' if tile[i] else '') + '.' for i, k in enumerate(n)) + ' Photorealistic, slightly faded and worn, old Soviet apartment. Even diffuse lighting, no vignette.'
    first = ['sonface', 'dadface', 'mouth'] + ['q_' + k for k in 'skin knit lacquer velour dooroak carpet'.split()] + ['cover'] + ['q_' + k for k in 'photo hoodie enamel fridge night gilt tvfront letter liftdoor books enlarger crystal zinc wax'.split()]
    big = 'wallroom wallbed wallstudy wallkid wallkitchen wallhall walldark whitewash parquet lino tiles floortile stairs concrete stain brick'.split()
    assert set(o) == {k for k in first if k[:2] == 'q_'}
    json.dump({'style': J['style'], 'items': {k: o.get(k) or I[k] for k in first + big}}, open(H + '/draw.json', 'w'), ensure_ascii=False, indent=1); print(len(first + big), 'рисунков')
else:
    for q in Q:
        n = q.split(); f = D + 'q_' + n[0] + '.png'
        if len(n) < 4 or not os.path.exists(f): continue
        im = Image.open(f).convert('RGB'); w = im.size[0] // 2; c = round(w * .014)
        for i, k in enumerate(n):
            t = D + k + '.png'
            if sys.argv[2:] and k not in sys.argv[2:]: continue
            if os.path.exists(t) and not sys.argv[2:]: continue
            x, y = i % 2 * w, i // 2 * w; im.crop((x + c, y + c, x + w - c, y + w - c)).save(t); print(k)
