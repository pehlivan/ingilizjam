"""IELTS Listening kayıtlarını sayfadaki konuşma metninden üretir (Kokoro, Apache 2.0).

Kurulum: pip install kokoro-onnx soundfile pyyaml   (ayrıca ffmpeg)
Model:   github.com/thewh1teagle/kokoro-onnx, model-files-v1.0 sürümü
Kullanım: python araclar/listening_ses.py MODEL_KLASORU part-1 [part-2 ...]
"""
import os, subprocess, sys, tempfile
import numpy as np, soundfile as sf, yaml
from kokoro_onnx import Kokoro

SES = {"emma": ("bf_emma", "en-gb"), "george": ("bm_george", "en-gb"), "heart": ("af_heart", "en-us")}
KIM = {"Clerk": "emma", "Peter": "george", "Tom": "george", "Anna": "heart"}
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
klasor = sys.argv[1]
k = Kokoro(f"{klasor}/kokoro-v1.0.int8.onnx", f"{klasor}/voices-v1.0.bin")
for ad in sys.argv[2:]:
    t = yaml.safe_load(open(f"{KOK}/ielts/listening/{ad}.md").read().split("---\n")[1])["testler"][0]
    ara = 4.0 if ad.startswith("sayilar") else 0.45 if "kim" in t["konusma"][0] else 0.8
    parca = []
    for s in t["konusma"]:
        ses, dil = SES[s.get("ses") or KIM[s["kim"]]]
        a, hz = k.create(s.get("s") or s["m"], voice=ses, speed=0.95, lang=dil)
        parca += [a, np.zeros(int(hz * ara), dtype=np.float32)]
    with tempfile.NamedTemporaryFile(suffix=".wav") as w:
        sf.write(w.name, np.concatenate(parca), hz)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w.name, "-af", "loudnorm=I=-16:TP=-1.5",
                        "-ar", "24000", "-ac", "1", "-b:a", "64k", KOK + t["ses"]["dosya"]], check=True)
    print(ad, "tamam")
