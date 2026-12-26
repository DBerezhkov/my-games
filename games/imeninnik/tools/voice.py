"""Голоса «Именинника»: python3 tools/voice.py [имя ...] -> public/snd/v_*.ogg и .m4a"""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools')
from voicekit import say
T = dict(re.findall(r"(\w+): '([^']+)'", open(H + '/../src/sim/text.ts').read().split('LINES')[1].split('SEWN')[0]))
BOY = (2, 'child'); MOM = (0, 'clean'); DAD = (3, 'clean'); GRAN = (1, 'room')
W = {**{k: BOY for k in 'wave jump sing still bad blind here up find found count q0 q2 give face'.split()}, 'q1': (2, 'throat'), 'doll': (2, 'whisper'), **{k: MOM for k in 'come good rest gather cake wish head calm'.split()}, 'wake': (0, 'whisper'), 'off': (3, 'room'), 'no': MOM, 'lost': (0, 'room'), 'got': (3, 'throat'), 'photo': DAD, 'yawn': DAD, 'cold': GRAN, 'warm': GRAN, 'hot': GRAN, 'bear1': (4, 'whisper'), 'bear2': (4, 'whisper'), 'free': (4, 'throat')}
assert set(W) == set(T), set(W) ^ set(T)
say(H + '/../public/snd', {k: (T[k], *W[k]) for k in T})
