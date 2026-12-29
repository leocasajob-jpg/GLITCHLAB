import sys,time;sys.path.insert(0,'/tmp/claude-0/s/266957980033/scratchpad')
from common import O
from lt import L
import torch,numpy as np,soundfile as sf
if not hasattr(torch.jit,'script'): torch.jit.script=lambda f=None,**k:f
from transformers import AutoModelForCausalLM,AutoTokenizer
from snac import SNAC
torch.set_num_threads(4);R='maya-research/maya1'
k=AutoTokenizer.from_pretrained(R);m=AutoModelForCausalLM.from_pretrained(R,dtype=torch.bfloat16).eval();s=SNAC.from_pretrained('hubertsiuzdak/snac_24khz').eval()
d="Realistic male voice in his 30s with an american accent. Normal pitch, warm timbre, conversational pacing, amused and engaged tone delivery at medium intensity."
def pr(x): return [128259]+k.encode(k.bos_token,add_special_tokens=False)+k.encode(f'<description="{d}"> {x}',add_special_tokens=False)+[128009,128260,128261,128257]
# voice anchor: the first sentence of the sample the client chose
y,_=sf.read(O+'m-uomo.wav',dtype='float32');y=y[:int(8.2773*24000)]
with torch.inference_mode(): c=[q[0].numpy() for q in s.encode(torch.tensor(y)[None,None])]
n=len(c[0]);F=np.stack([c[0],c[1][0::2],c[2][0::4],c[2][1::4],c[1][1::2],c[2][2::4],c[2][3::4]],1)
A=(F+np.arange(7)*4096+128266).reshape(-1).tolist()
ctx=pr("Imagine you pick up an upgrade that gives you an extra attack. You watch your little guy swing his sword. Sure enough, there's the extra hit!")+A+[128258,128262]
t=time.time()
for i,x in enumerate(L):
    ids=ctx+pr(x);I=torch.tensor([ids]);torch.manual_seed(21+i)
    with torch.inference_mode(): g=m.generate(I,attention_mask=torch.ones_like(I),max_new_tokens=900,min_new_tokens=28,temperature=.45,top_p=.9,repetition_penalty=1.1,do_sample=True,eos_token_id=128258,pad_token_id=128263)[0,len(ids):].tolist()
    z=[q-128266 for q in g if 128266<=q<=156937];z=z[:len(z)//7*7];f=np.array(z).reshape(-1,7)%4096
    with torch.inference_mode(): a=s.decode([torch.tensor(q)[None].long() for q in (f[:,0],f[:,[1,4]].reshape(-1),f[:,[2,3,5,6]].reshape(-1))])[0,0].numpy()
    sf.write(O+f'L-m{i}.wav',a,24000);print('L',i,round(len(a)/24000,1),round(time.time()-t),flush=True)
