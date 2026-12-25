"""Картинки через Codex (подписка ChatGPT, отдельной платы за картинку нет).
python3 tools/draw.py games/<игра>/tools/draw.json [имя ...]
В json: {"style": общее, "items": {имя: описание}}. Исходники: sources/tex/<игра>/<имя>.png, готовое пропускает."""
import json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CODEX = '/usr/lib/chatgpt/resources/codex'
spec = os.path.abspath(sys.argv[1]); game = spec.split(os.sep)[-3]; out = os.path.join(ROOT, 'sources/tex', game); os.makedirs(out, exist_ok=True)
job = json.load(open(spec)); names = sys.argv[2:] or list(job['items'])
def one(n):
    f = os.path.join(out, n + '.png')
    if os.path.exists(f): return n + ': уже есть'
    t = time.time(); text = f'Use the built-in image generation tool to generate exactly ONE square image, then copy the resulting PNG to ./{n}.png in the current folder. Touch no other files.\n\nImage: {job["items"][n]}\n{job["style"] if not job["items"][n].startswith("OBJECT") else ""}'
    try: r = subprocess.run([CODEX, 'exec', '-s', 'workspace-write', '--skip-git-repo-check', '-C', out, '-'], input=text, text=True, capture_output=True, timeout=420); err = (r.stdout + r.stderr)[-300:]
    except subprocess.TimeoutExpired: err = 'дольше 7 минут'
    return f'{n}: {time.time() - t:.0f} с' if os.path.exists(f) else f'{n}: НЕ ВЫШЛО {err}'
with ThreadPoolExecutor(4) as p:
    for s in p.map(one, names): print(s, flush=True)
