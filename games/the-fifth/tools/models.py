"""Все модели «Пятого» -> apps/client/public/models/*.glb. Запуск: tools/blender.sh tools/models.py [people|props]"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from kit3d import *
SCALE.update(planks=.9, boards=.9, boards2=.9, plaster=.6, concrete=.4, shingle=.6, rooftin=.7, needles=.4, gravel=.5, mud=.5, bark=1.2, rust=1.3, paintmetal=1.2, cloth=3, knit=5, leather=3, skin=5, hair=4, pale=3, pierwood=.7, wood=1.2, iron=2.5)
OUT = H + '/../apps/client/public/models/'; os.makedirs(OUT, exist_ok=True); w = sys.argv[1:] or ['people', 'props']
if 'people' in w: import people; people.build(); save(OUT + 'characters.glb', people.NAMES)
if 'props' in w: import props; props.build(); save(OUT + 'props.glb', props.names(), props.sizes(), ('spruce', 'grass'))
