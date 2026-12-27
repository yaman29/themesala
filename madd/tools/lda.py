"""يتعلم إسقاطًا يقرّب نفس الموضع بين القراء ويباعد بين المواضع المختلفة، فتتبع الكلمة يصير أثبت.
   python3 lda.py <مجلد محاذاة blend> <pages.json>"""
import json,sys,glob,base64,numpy as np
A,PG=sys.argv[1:3];CTX=4;K=18
base=json.load(open(A+'/base.json'));R=[json.load(open(f)) for f in sorted(glob.glob(A+'/*_*.json'))]
def nz(a):
    r=np.frombuffer(base64.b64decode(base[a]['tpl']),np.uint8).reshape(-1,11);x=r[:,:10].astype(np.int8)*.75;s=x.std(0);return np.c_[(x-x.mean(0))/s,r[:,10]/200.]
def ctx(X): # الخطوة الحالية وثلاث قبلها
    return np.concatenate([X[np.maximum(np.arange(len(X))-d,0)] for d in range(CTX)],1)
Sw=0;M=[];nw=0
for a in base:
    S=[ctx(nz(a))]+[None]*0;n=len(S[0])
    for r in R:
        if a in r:
            v=r[a];ok=np.array([z is not None for z in v]);X=np.array([z if z is not None else [0]*11 for z in v],float);last=0
            for i in range(n):
                if ok[i]: last=i
                else: X[i]=X[last]
            S.append(np.where(ok[:,None],ctx(X),np.nan))
    S=np.stack(S);m=np.nanmean(S,0);d=(S-m).reshape(-1,S.shape[2]);d=d[~np.isnan(d).any(1)];Sw=Sw+d.T@d;nw+=len(d);M.append(m)
M=np.concatenate(M);Sw=Sw/nw*len(R)/(len(R)+1)*1.0+np.eye(44)*1e-3;Sb=np.cov(M.T)
L=np.linalg.cholesky(Sw);Li=np.linalg.inv(L);w,U=np.linalg.eigh(Li@Sb@Li.T);o=np.argsort(-w)[:K];W=(U[:,o].T@Li);print('speakers',len(R),'separation',np.round(w[o],1))
g=json.load(open(PG));g['lda']=[[round(float(x),3) for x in r] for r in W];json.dump(g,open(PG,'w'),ensure_ascii=False,separators=(',',':'))
