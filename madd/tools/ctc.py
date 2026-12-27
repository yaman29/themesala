"""محاذاة كلمات الآية مع التلاوة، مع السماح بالرجوع لكلمة سابقة عند بداية كل نَفَس.
   python3 ctc.py <مجلد العمل> [آيات...]  يكتب em/align.json"""
import json,numpy as np,os,sys
D=sys.argv[1];V=json.load(open(D+'/em/vocab.json'));W={}
for p in range(28,41):
    for v in json.load(open(f'{D}/dl/p{p}.json'))['verses']: W[v['verse_number']]=[(w['text_imlaei'],w['line_number'],p,w['text_uthmani']) for w in v['words'] if w['char_type_name']=='word']
# الشيخ يصل آخر الآية 219 بأول 220
PRE={220:'كَذَٰلِكَ يُبَيِّنُ اللَّهُ لَكُمُ الْآيَاتِ لَعَلَّكُمْ تَتَفَكَّرُونَ'.split()}
JP=-3.
def align(E,G,words):
    toks=[];first=[];last=[]
    for i,w in enumerate(words):
        cs=[V[c] for c in w if c in V]
        if i: toks.append((V['|'],i-1,1))
        first.append(len(toks));toks+=[(c,i,0) for c in cs];last.append(len(toks)-1)
    n=len(toks);S=2*n+1;T=len(E);lab=np.array([0 if s%2==0 else toks[s//2][0] for s in range(S)]);G=set(G)
    dp=np.full(S,-1e9);dp[0]=E[0,0];dp[1]=E[0,lab[1]];bt=np.zeros((T,S),np.int32);idx=np.arange(S)
    skip=np.array([s>=2 and s%2==1 and lab[s]!=lab[s-2] for s in range(S)])
    for t in range(1,T):
        c1=np.concatenate([[-1e9],dp[:-1]]);c2=np.where(skip,np.concatenate([[-1e9,-1e9],dp[:-2]]),-1e9)
        m=np.stack([dp,c1,c2]);k=m.argmax(0);nd=m[k,idx];b=idx-k
        if t in G:   # بداية نَفَس: من نهاية أي كلمة إلى بداية التالية، أو رجوع بتكلفة. ولا يُقطع وسط كلمة
            nd=nd-6;src=[max((dp[s],s) for s in (2*l+1,2*l+2,2*l+3) if s<S) for l in last]
            for w in range(len(words)):
                o=[(src[w-1][0],src[w-1][1])] if w else []
                o+=[(src[u][0]+JP,src[u][1]) for u in range(w,min(len(words),w+22))]
                v,s=max(o);f=2*first[w]+1
                for q in (f-1,f): 
                    if q>=0 and v>nd[q]: nd[q]=v;b[q]=s
            v,s=src[-1]
            if v-25>nd[S-1]: nd[S-1]=v-25;b[S-1]=s
        dp=nd+E[t][lab];bt[t]=b
    s=max(range(S-3,S),key=lambda q:dp[q]);sc=dp[s];path=[0]*T
    for t in range(T-1,-1,-1): path[t]=s;s=bt[t][s]
    segs=[];ps=-1
    for t,s in enumerate(path):
        if s%2: 
            c,w,sep=toks[s//2]
            if not sep:
                if segs and segs[-1][0]==w and s>=ps: segs[-1][2]=t
                else: segs.append([w,t,t])
                ps=s
    return segs,sc/T
if __name__=='__main__':
    out={};only=list(map(int,sys.argv[2:]))
    for a in only or range(182,249):
        if not os.path.exists(f'{D}/em/g{a}.npz'): print('wait',a);continue
        z=np.load(f'{D}/em/g{a}.npz');E=z['E'].astype('float64');T=z['T'];ws=[x[0] for x in W[a]];pre=PRE.get(a,[]);al=pre+ws
        segs,sc=align(E,z['G'],al);seq=[s[0] for s in segs]
        back=[al[y]+'←'+al[x] for x,y in zip(seq,seq[1:]) if y!=x+1];odd=[(al[w],round((T[e]-T[s]),1)) for w,s,e in segs if T[e]-T[s]>.4*len([c for c in al[w] if c not in 'َُِّْ ۖۗۚۛ'])+1.3]
        # الكلمة تُسمع من أول مرة نطقها، ومعها كل الإعادات في all
        out[a]=[(w-len(pre),float(T[s]),float(T[e])+.02) for w,s,e in segs if w>=len(pre)]
        print(a,len(ws),round(sc,3),'back',back,'odd',odd,'missing',[al[i] for i in set(range(len(al)))-set(seq)],flush=True)
    json.dump({'t':out,'w':W},open(D+'/em/align.json','w'),ensure_ascii=False)
