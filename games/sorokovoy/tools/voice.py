"""Голоса «Сорокового дня»: Vosk TTS. python3 tools/voice.py [имя] -> public/snd/v_*.ogg и *.m4a. Тексты те же, что в src/sim/text.ts"""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools')
from voicekit import say
T = dict(re.findall(r"(\w+): '([^']*)'", open(H + '/../src/sim/text.ts', encoding='utf8').read().split('export const LINES')[1]))
# чем говорить: тётя Рая по телефону, отец с плёнки и рядом, Лёня тонким голосом из большого горла
K = {'rya': (1, 'radio'), 'a': (4, 'radio'), 'b': (4, 'radio'), 'd': (4, 'whisper'), 'e1': (4, 'room'), 'e2': (4, 'room'), 'e3': (4, 'whisper'), 'e4': (0, 'throat'), 'l1': (0, 'child'), 'l2': (0, 'child'), 'l3': (2, 'child'), 'l4': (0, 'throat'), 'l5': (2, 'child'), 'l6': (0, 'throat'), 'l7': (0, 'throat')}
say(H + '/../public/snd', {k: (t, *(K.get(k) or K[k[0]])) for k, t in T.items()})
