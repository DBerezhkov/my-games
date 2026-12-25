"""Картинки для «Глазка» через PixelLab generate-image-v2.
python3 gen.py <имя> <ширина> <высота> <прозрачный 0|1> "<описание>" [образец.png]
Все варианты кладёт в ../img/raw/<имя>_N.png, стоимость печатает."""
import base64, json, os, sys, time, urllib.request
from PIL import Image
TOKEN = open(os.path.expanduser('~/.config/pixellab/token')).read().strip()
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'img', 'raw')
def call(m, p, b=None):
    r = urllib.request.Request('https://api.pixellab.ai/v2' + p, method=m, data=json.dumps(b).encode() if b else None,
                               headers={'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(r, timeout=120).read())
name, w, h, nb, desc = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4] == '1', sys.argv[5]
body = {'description': desc, 'image_size': {'width': w, 'height': h}, 'no_background': nb}
if len(sys.argv) > 6:
    ref = sys.argv[6]; rw, rh = Image.open(ref).size
    body['reference_images'] = [{'image': {'type': 'base64', 'base64': base64.b64encode(open(ref, 'rb').read()).decode()},
                                 'size': {'width': rw, 'height': rh}, 'usage_description': 'same person, same clothes, same colors and pose'}]
jid = call('POST', '/generate-image-v2', body)['background_job_id']
while True:
    time.sleep(6); j = call('GET', '/background-jobs/' + jid)
    if j['status'] != 'processing': break
ims = (j.get('last_response') or {}).get('images') or []
for i, im in enumerate(ims, 1):
    open(os.path.join(OUT, f'{name}_{i}.png'), 'wb').write(base64.b64decode(im['base64']))
print(name, j['status'], len(ims), 'шт', (j.get('usage') or {}).get('usd'))
