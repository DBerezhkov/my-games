"""Озвучка реплик через Vosk TTS (локально): assets/voice/<хеш>.mp3.

python3 tools/voice.py             - озвучить только новые и изменённые реплики
python3 tools/voice.py --force B   - переозвучить всё у Веры (A, B, lida, zoya, klimov или all)
python3 tools/voice.py --all-in-one out.mp3  - склеить готовое по порядку сцен для прослушивания
"""
import json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/voice"
MODEL = os.environ.get("VOSK_MODEL", os.path.expanduser("~/Downloads/audiobook_samples/voices/vosk-model-tts-ru-0.9-multi"))
RATE, PAUSE, JOBS = 22050, 0.3, 4
# диктор модели (0-2 женские, 3-4 мужские), темп, высота
CAST = {"A": (1, 0.95, 1), "B": (2, 1.0, 1), "lida": (0, 1.25, 1), "zoya": (1, 0.95, 0.88), "klimov": (3, 1.0, 1)}
TAPE = "highpass=f=300,lowpass=f=3200,"  # дежурная запись звучит с плёнки
# «+» ставится перед ударной гласной
STRESS = {"не стоит": "не сто+ит", "Номера свежие": "Номер+а свежие", "Сёмговы": "С+ёмговы"}


def speakable(t):
    for a, b in STRESS.items():
        t = t.replace(a, b)
    return re.sub(r"[«»]", "", t)


def work(lines):
    import numpy as np
    import onnxruntime
    base = onnxruntime.SessionOptions

    def limited():
        o = base()
        o.intra_op_num_threads = max(1, (os.cpu_count() or 4) // JOBS - 1)
        return o
    onnxruntime.SessionOptions = limited
    from vosk_tts import Model, Synth
    synth = Synth(Model(model_path=MODEL))
    for x in lines:
        spk, rate, pitch = CAST[x["who"]]
        parts = []
        for i, sent in enumerate(re.split(r"(?<=[.!?])\s+", speakable(x["t"]))):
            if i:
                parts.append(np.zeros(int(RATE * PAUSE)))
            parts.append(synth.synth_audio(sent, speaker_id=spk, speech_rate=rate).astype(float))
        a = np.concatenate(parts)
        loud = np.sqrt((a[np.abs(a) > 300] ** 2).mean())
        a = np.tanh(a * (3600 / loud) / 30000) * 30000  # одна громкость у всех реплик
        tape = "tape" in x
        af = (TAPE if tape else "") + (f"asetrate={int(RATE * pitch)},aresample={RATE},atempo={1 / pitch:.4f}," if pitch != 1 else "") + "adelay=60,apad=pad_dur=0.1"
        tmp = OUT / (x["f"] + ".part")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", af, "-b:a", "64k", "-f", "mp3", str(tmp)],
                       input=a.astype("int16").tobytes(), check=True)
        tmp.rename(OUT / x["f"])


def main():
    lines = json.loads(subprocess.run(["npx", "tsx", "tools/voice.ts"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    OUT.mkdir(parents=True, exist_ok=True)
    if "--all-in-one" in sys.argv:
        lst = OUT / "list.part"
        lst.write_text("".join(f"file '{OUT / x['f']}'\n" for x in lines if x["v"] == 2))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-af", "aresample=44100", "-b:a", "96k", sys.argv[-1]], check=True)
        return lst.unlink()
    force = sys.argv[2] if "--force" in sys.argv else ""
    todo = [x for x in lines if force in (x["who"], "all") or not (OUT / x["f"]).exists()]
    from multiprocessing import get_context
    with get_context("spawn").Pool(JOBS) as p:
        p.map(work, [c for c in (todo[i::JOBS] for i in range(JOBS)) if c], chunksize=1)
    extra = {f.name for f in OUT.glob("*.mp3")} - {x["f"] for x in lines}
    print(f"реплик {len(lines)}, озвучено сейчас {len(todo)}, нет файла {sum(not (OUT / x['f']).exists() for x in lines)}, лишних файлов {len(extra)}")


if __name__ == "__main__":
    main()
