"""Реплики бабы Зины: Vosk TTS + старение голоса. python3 tools/voice.py -> public/snd/v_*.ogg"""
import os, subprocess, sys, wave
import numpy as np
from vosk_tts import Model, Synth
M = os.path.expanduser('~/Downloads/audiobook_samples/voices/vosk-model-tts-ru-0.9-multi')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'snd'); os.makedirs(OUT, exist_ok=True)
SR = 22050
# имя: (текст, настроение)
L = {
 'hear1': ('Кто там ходит?', 'calm'), 'hear2': ('Внучек? Это ты?', 'calm'), 'hear3': ('Половица скрипнула. Слышу.', 'calm'), 'hear4': ('Ты почему не спишь?', 'calm'),
 'see1': ('Вот ты где!', 'rage'), 'see2': ('Куда побежал, внучек?', 'rage'), 'see3': ('Стой! Простудишься!', 'rage'), 'see4': ('А ну в кровать!', 'rage'),
 'lost1': ('Спрятался. В прятки играем.', 'calm'), 'lost2': ('Бабушка тебя всё равно найдёт.', 'calm'), 'lost3': ('Выходи, внучек. Чай остынет.', 'calm'),
 'near1': ('Дышишь. Я слышу, как ты дышишь.', 'whisper'), 'near2': ('Тёплый. Совсем рядом.', 'whisper'),
 'bed1': ('Спит мой хороший. Спит.', 'whisper'), 'bed2': ('Вот и умница. Одеялко поправлю.', 'whisper'), 'bed3': ('Холодный какой. Ничего. Скоро согреешься.', 'whisper'),
 'round': ('Пора спать, внучек. Бабушка идёт проверять.', 'calm'), 'empty': ('Где он? Где мой внучек?!', 'rage'), 'open': ('Глазки-то открыты!', 'rage'),
 'catch1': ('Поймала!', 'rage'), 'catch2': ('Попался, внучек!', 'rage'),
 'wake1': ('Спи, внучек. Завтра будешь слушаться.', 'whisper'), 'wake2': ('Я тебе ножки одеялом укрою. Чтобы не бегал.', 'whisper'), 'wake3': ('Все вы сначала бегаете.', 'whisper'), 'wake4': ('Последняя ночка, внучек.', 'whisper'),
 'intro': ('Пей чай, внучек. На улице метель. Куда ты пойдёшь?', 'calm'),
 'tea': ('Что-то в сон клонит.', 'calm'), 'alyosha': ('Алёша? Алёшенька. Нашёл. Нашёл своего мишку.', 'whisper'), 'sleep': ('Теперь и бабушка поспит.', 'whisper'), 'behind': ('Внучек.', 'whisper'),
 'tracks': ('Следочки. Свежие.', 'whisper'), 'snow': ('Опять калитку не закрыли!', 'rage'),
}
MOOD = { # высота, темп, дрожь, шёпот, перегруз
 'calm': (0.86, 0.92, 0.16, 0.10, 1.2), 'whisper': (0.80, 0.84, 0.10, 0.75, 1.0), 'rage': (0.80, 1.06, 0.30, 0.12, 5.0)}
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(F, len(x))
def age(x, mood):
    pitch, tempo, shake, breath, drive = MOOD[mood]
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR * pitch)},aresample={SR},atempo={tempo / pitch:.4f}', '-f', 'f32le', '-'], input=x.astype('f4').tobytes(), capture_output=True, check=True)
    x = np.frombuffer(p.stdout, 'f4').astype(float); n = len(x); t = np.arange(n) / SR; r = np.random.default_rng(3)
    # старческая дрожь: неровная по времени, высотой и громкостью
    wob = band(r.standard_normal(n), .5, 7); wob /= np.abs(wob).max(); x = np.interp(t + 0.0012 * np.sin(2 * np.pi * 5.6 * t) + 0.0015 * wob, t, x)
    x *= 1 - shake * (0.5 + 0.5 * np.sin(2 * np.pi * 6.3 * t + 3 * wob))
    env = np.sqrt(np.maximum(0, band(x * x, 0.01, 18))); hiss = band(r.standard_normal(n), 900, 6500)
    x = x * (1 - breath * 0.72) + hiss / np.abs(hiss).std() * env * (0.12 + breath * 0.75)
    if mood == 'rage': # второй голос на октаву ниже
        low = np.interp(np.arange(n), np.arange(n), x) * np.sign(np.sin(2 * np.pi * 47 * t)); x = x + 0.33 * band(low, 60, 1400)
    x = np.tanh(x / np.abs(x).max() * drive) / np.tanh(drive)
    # комната
    m = int(SR * 0.9); ir = r.standard_normal(m) * np.exp(-np.arange(m) / SR * 7) * 0.035; ir[0] = 1; y = np.fft.irfft(np.fft.rfft(x, n + m) * np.fft.rfft(ir, n + m), n + m)
    return y / np.abs(y).max() * 0.9
def save(name, y, sr=SR):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '3', f'{OUT}/{name}.ogg'], input=y.astype('f4').tobytes(), check=True)
if __name__ == '__main__':
    s = Synth(Model(model_path=M)); only = sys.argv[1:]
    for k, (text, mood) in L.items():
        if only and k not in only: continue
        x = s.synth_audio(text, speaker_id=1).astype(float) / 32768; y = age(x, mood); save('v_' + k, y); print(k, f'{len(y) / SR:.1f} с', flush=True)
