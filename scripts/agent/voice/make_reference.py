"""Rebuild the GLITCHLAB narrator reference voice (glitchlab-narrator-ref.wav), version 1, used up to `vibecoding`.

The channel voice is synthetic on purpose: no real person is cloned. The timbre seed is a
Kokoro-82M (Apache-2.0) blend of am_michael 0.6 + am_onyx 0.4 (warm, slightly deep, ~99 Hz median F0).
Chatterbox (MIT) then uses this file only as the speaker reference and adds its own prosody.
Usage: /opt/tts/venv/bin/python -I scripts/agent/voice/make_reference.py
Only rebuild it if the identity should change: every future video must use the same file."""
import os
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
k = Kokoro('/opt/tts/kokoro-v1.0.onnx', '/opt/tts/voices-v1.0.bin')
TXT = ("Okay, so here's the thing. I've been playing fighting games for a long time, and every now and then "
       "one of them just sticks with you. You remember the room, the screen, the sound of the controller. "
       "That's what this story is about.")
style = 0.6 * k.get_voice_style('am_michael') + 0.4 * k.get_voice_style('am_onyx')
s, sr = k.create(TXT, voice=style, speed=0.95, lang='en-us')
sf.write(os.path.join(HERE, 'glitchlab-narrator-ref.wav'), s, sr, subtype='PCM_16')
print('wrote glitchlab-narrator-ref.wav', round(len(s) / sr, 1), 's')
