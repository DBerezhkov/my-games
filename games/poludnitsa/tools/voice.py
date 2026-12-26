"""Реплики: tools/voice.py [имя ...]. Тексты совпадают с LINES из src/sim/text.ts, это проверяет тест. Плюс перед гласной - ударение"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools')
from voicekit import say
L = {
 'agent': ('Покупатели будут в семь. Снимите доски, найдите бумаги, проверьте воду. Дом должен быть светлый.', 1, 'radio'), 'hi': ('Ты чей?', 2, 'throat'), 'shade': ('Выйди на с+олнышко.', 2, 'whisper'), 'short': ('А тень-то короче стала.', 2, 'throat'), 'wait': ('Я подожду. До полудня недолго.', 2, 'whisper'), 'where': ('Куда делся?', 2, 'throat'), 'thanks': ('Спасибо, что открыл. Сорок лет стучала.', 2, 'throat'),
 'noon': ('Полдень. Отвор+яй.', 2, 'throat'), 'flax': ('Расскажи мне про лён.', 2, 'throat'), 'then': ('А потом?', 2, 'throat'), 'next': ('Дальше.', 2, 'throat'), 'wrong': ('Не так б+ыло.', 2, 'throat'), 'silent': ('Молчишь?', 2, 'whisper'), 'pact': ('Час прошёл. Твоя взял+а.', 2, 'whisper'), 'keys': ('Кл+ючики твои у меня.', 2, 'whisper'), 'lure': ('Кто балуется?', 2, 'throat'), 'reap': ('Не жни. Не жни меня.', 0, 'throat'), 'wake': ('Перегрелся, милый.', 2, 'whisper'), 'cloth': ('Тр+япкой закрылся.', 2, 'throat'), 'child': ('Мам, а кто эта тётя в поле?', 0, 'child'), 'house': ('Светло как. Хорошо.', 2, 'throat'),
}
if __name__ == '__main__': say(os.path.join(H, '..', 'public', 'snd'), L)
