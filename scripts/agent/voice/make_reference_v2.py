"""How glitchlab-narrator-v2-ref.wav was made (record; do not re-run to replace the file). maya-research/maya1, Apache-2.0, voice from a
written description, no real person cloned. Needs transformers, torch, snac and soundfile: python make_reference_v2.py <out folder>/"""
import sys,time;O=sys.argv[1]
import torch,numpy as np,soundfile as sf
from transformers import AutoModelForCausalLM,AutoTokenizer
if not hasattr(torch.jit,'script'): torch.jit.script=lambda f=None,**k:f
from snac import SNAC
torch.set_num_threads(2);R='maya-research/maya1'
k=AutoTokenizer.from_pretrained(R);m=AutoModelForCausalLM.from_pretrained(R,torch_dtype=torch.bfloat16).eval();s=SNAC.from_pretrained('hubertsiuzdak/snac_24khz').eval()
D={'m-uomo':"Realistic male voice in his 30s with an american accent. Normal pitch, warm timbre, conversational pacing, amused and engaged tone delivery at medium intensity."}
P=["Imagine you pick up an upgrade that gives you an extra attack. You watch your little guy swing his sword. Sure enough, there's the extra hit!","<chuckle> You go back to watching the other thirty things trying to kill you. Did you catch what went wrong?","On some units, that extra attack just took the place of the next regular one.","You got an upgrade <sigh> and ended up hitting the enemy roughly as often as you did before."]
for n,d in D.items():
    out=[];t=time.time()
    for i,x in enumerate(P):
        ids=[128259]+k.encode(k.bos_token,add_special_tokens=False)+k.encode(f'<description="{d}"> {x}',add_special_tokens=False)+[128009,128260,128261,128257]
        torch.manual_seed(11);I=torch.tensor([ids])
        with torch.inference_mode(): g=m.generate(I,attention_mask=torch.ones_like(I),max_new_tokens=1100,min_new_tokens=28,temperature=.4,top_p=.9,repetition_penalty=1.1,do_sample=True,eos_token_id=128258,pad_token_id=128263)[0,len(ids):].tolist()
        c=[z-128266 for z in g if 128266<=z<=156937];c=c[:len(c)//7*7];f=np.array(c).reshape(-1,7)%4096
        cd=[f[:,0],f[:,[1,4]].reshape(-1),f[:,[2,3,5,6]].reshape(-1)]
        with torch.inference_mode(): a=s.decode([torch.tensor(q)[None].long() for q in cd])[0,0].numpy()
        out+=[a,np.zeros(6000,np.float32)];print(n,i,len(a)/24000,round(time.time()-t),flush=True)
    sf.write(O+n+'.wav',np.concatenate(out),24000)
