"""يستخرج احتمالات الحروف لكل نَفَس على حدة (التقطيع على السكتات) حتى تظهر الكلمات المعادة.
   python3 emit.py <مجلد العمل> <آيات...>"""
import torch,numpy as np,scipy.io.wavfile as W,json,sys,time
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
D=sys.argv[1];M='rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v_final';S=16000
pr=Wav2Vec2Processor.from_pretrained(M);m=Wav2Vec2ForCTC.from_pretrained(M,use_safetensors=True).eval();torch.set_num_threads(2)
json.dump(pr.tokenizer.get_vocab(),open(D+'/em/vocab.json','w'),ensure_ascii=False);t0=time.time()
def groups(x):
    n=len(x)//160;db=10*np.log10((x[:n*160].reshape(n,160)**2).mean(1)+1e-10);db=np.convolve(db,np.ones(3)/3,'same')
    lo,hi=np.percentile(db,5),np.percentile(db,95);q=db<=max(lo+(hi-lo)*.35,hi-32)
    g=[];i=0
    while i<n:
        if q[i]: i+=1;continue
        j=i;z=0
        while j<n and z<32: z=z+1 if q[j] else 0;j+=1
        e=j-z
        if e-i>=12: g.append((max(0,i-12),min(n,e+12)))
        i=j
    return g
for a in map(int,sys.argv[2:]):
    x=W.read(f'{D}/bq/002{a}.wav')[1].astype('float32')/32768;E=[];T=[];G=[];txt=[]
    for s,e in groups(x):
        seg=x[s*160:e*160]
        if len(seg)<8000: seg=np.pad(seg,(0,8000-len(seg)))
        with torch.inference_mode(): p=m(pr(seg,sampling_rate=S,return_tensors='pt').input_values).logits[0].log_softmax(-1).numpy()
        G.append(len(T));E.append(p);T+=[s*.01+k*.02 for k in range(len(p))];txt.append(f'{s*.01:.1f}:'+pr.tokenizer.decode(p.argmax(-1)))
    np.savez(f'{D}/em/g{a}.npz',E=np.concatenate(E).astype('float16'),T=np.array(T),G=np.array(G));print(a,round(time.time()-t0),' / '.join(txt),flush=True)
