# timing: speech at 26/30 or 27/30 of the original, plus a breath after each sentence
import json, os, re, subprocess, sys, wave
import numpy as np
from PIL import ImageFont
D=os.path.dirname(os.path.abspath(__file__)); H=os.path.expanduser('~'); V=H+'/Downloads/RemitBridge/RemitBridge full CAC video (upload this).mp4'
F=ImageFont.truetype(D+'/../../site/fonts/PlusJakartaSans_800ExtraBold.ttf',58)
# speech recognition's mistakes, by the word's start time (None joins it to the word before)
FIX={78.10:None,77.96:'TrueCost',87.29:'TrueCost',87.40:None,82.74:'redaction',83.66:'sensitive',93.90:'Remmy,',103.06:'gamified',103.20:None,103.30:None,106.12:'scam',115.82:'quotes,',120.04:'RemitBridge’s',120.32:None,124.32:'Supabase',124.74:'PostgreSQL',125.18:None,130.16:'Actions',130.78:'quotes',132.56:'scraping.',144.12:'Frankfurter',144.40:None,144.72:None,149.48:'Supabase',149.82:'webhooks,',150.98:None,153.60:'Groq',155.64:'RemitBridge',155.68:'spans',173.54:'.org/app.',174.04:None,174.30:None,63.02:'50'}
W=[(w[0],w[1],w[2].strip()) for s in json.load(open(D+'/words.json')) for w in s['w']]
words=[]
for a,b,t in W:
    k=next((k for k in FIX if abs(k-a)<.006),None)
    if k is not None:
        t=FIX[k]
        if t is None: 
            if words: words[-1][1]=b
            continue
    if words and (t[0] in '-,.') and a-words[-1][1]<.3: words[-1][2]+=t; words[-1][1]=b
    else: words.append([a,b,t])
CL=[('1 One paycheck, three households',27,[(0,17.42),(160.15,169.72)]),('2 Zero fees still cost you',27,[(40.10,53.40),(68.50,75.66)]),('3 Scan an old receipt',26,[(75.68,93.50)]),
('4 Meet Remmy',26,[(93.56,108.24)]),('5 The WhatsApp bot',27,[(110.40,119.42),(169.76,174.98)]),('6 How I built it',26,[(119.56,159.87)])]
FULLT=[(160.1,169.74),(46.96,53.45)]
w=wave.open(D+'/work/cac16.wav'); s=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; en=np.convolve(s**2,np.ones(800)/800,'same')
def plan(n):
    name,fps,segs=CL[n]; k=30/fps; BR=.32 if n==5 else .24; END=.55; out=[]; off=0; caps=[]
    for si,(a,b) in enumerate(segs):
        ws=[x for x in words if a-.06<=x[0]<b-.05]; qs=[]
        for i in range(len(ws)-1):
            if ws[i][2][-1] in '.?!':
                x,y=ws[i][1]-.06,max(ws[i+1][0]+.08,ws[i][1]+.12); i0=int(x*16000); qs.append(round((i0+int(np.argmin(en[i0:int(y*16000)])))/16000,4))
        T=lambda t,off=off,a=a,qs=qs: off+(t-a)*k+BR*sum(q<t for q in qs)
        tail=END if si==len(segs)-1 else BR
        out.append(dict(a=a,b=b,q=qs,off=off,tail=tail))
        sent=[]
        for x in ws:
            sent.append((T(x[0]),T(min(x[1],b)),x[2],any(p<=x[0]<q for p,q in FULLT)))
            if x[2][-1] in '.?!': caps+=brk(sent); sent=[]
        if sent: caps+=brk(sent)
        off=T(b)+tail
    for i,c in enumerate(caps):
        nx=caps[i+1]['a'] if i+1<len(caps) else off
        c['b']=nx if nx-c['b']<.7 else c['b']+.25
    return dict(n=n,name=name,fps=fps,k=k,BR=BR,segs=out,dur=round(off*fps)/fps,caps=caps,words=sum(len(re.findall(r'\w[\w’\'/-]*',c['t'])) for c in caps))
def brk(sent):
    txt=[x[2] for x in sent]; N=len(txt); best=[0]+[1e18]*N; prev=[0]*(N+1)
    for j in range(1,N+1):
        for i in range(max(0,j-6),j):
            x=F.getlength(' '.join(txt[i:j]))
            if x>820 and j-i>1: continue
            c=best[i]+((700-x)/100)**2+3-(7 if txt[j-1][-1]==',' else 0)
            if c<best[j]: best[j]=c; prev[j]=i
    r=[]; j=N
    while j: i=prev[j]; r.append(dict(a=sent[i][0],b=sent[j-1][1],t=' '.join(txt[i:j]).replace("'",'’'))); j=i
    return r[::-1]
if __name__=='__main__':
    P=[plan(n) for n in range(6)]; json.dump(P,open(D+'/work/plan.json','w'))
    for p in P:
        sp=p['dur']; print(p['name'],round(sp,1),'s',round(p['words']/sp*60),'wpm',' | '.join(c['t'] for c in p['caps'])); print('  pauses',[(q,round(10*np.log10(en[int(q*16000)]+1e-9))) for g in p['segs'] for q in g['q']],'shortest caption',round(min(c['b']-c['a'] for c in p['caps']),2))
