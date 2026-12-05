import json,sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
voice=sys.argv[1]; out=sys.argv[2]
import os; os.makedirs(out,exist_ok=True)
for key,t in json.load(open("lines.json")):
    a,sr=k.create(t,voice=voice,speed=float(sys.argv[3]),lang="en-us" if voice[0]=='a' else "en-gb")
    sf.write(f"{out}/{key}.wav",a,sr); print(key,round(len(a)/sr,2))
