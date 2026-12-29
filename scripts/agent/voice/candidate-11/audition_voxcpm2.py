import sys,time;sys.path.insert(0,'/tmp/claude-0/s/266957980033/scratchpad')
from common import O
from lt import L,clean
import torch,soundfile as sf
torch.set_num_threads(4)
if not hasattr(torch.jit,'script'): torch.jit.script=lambda f=None,**k:f
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained('openbmb/VoxCPM2',load_denoiser=False);sr=m.tts_model.sample_rate
S=["quiet, intimate, late at night","tense, building suspense","almost whispering, then surprised","amused, dry humour, smiling","curious and excited, telling a friend","warm, nostalgic, slow"]
t=time.time()
for i,x in enumerate(L):
    torch.manual_seed(5+i);w=m.generate(text=f'({S[i]}){clean(x)}',reference_wav_path=O+'m-uomo.wav',cfg_value=2.0,inference_timesteps=10)
    sf.write(O+f'L-v{i}.wav',w,sr);print('V',i,round(len(w)/sr,1),round(time.time()-t),flush=True)
