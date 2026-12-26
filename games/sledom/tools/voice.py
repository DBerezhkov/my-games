"""Голоса «Следом». python3 tools/voice.py [имя] -> public/snd/v_*. Слова берутся из src/sim/text.ts, здесь только кто и как говорит"""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools')
from voicekit import say
src = open(H + '/../src/sim/text.ts', encoding='utf8').read(); src = src[src.index('LINES'):src.index('export const ENDS')]; L = dict(re.findall(r"(\w\d): '([^']+)'", src))
WHO = {'b': (1, 'radio'), 'p': (4, 'radio'), 'm': (3, 'clean'), 't': (3, 'throat'), 'w': (3, 'whisper'), 'c': (3, 'throat'), 'f': (3, 'far'), 'e': (1, 'broken')}
say(H + '/../public/snd', {k: (v, *WHO[k[0]]) for k, v in L.items()})
