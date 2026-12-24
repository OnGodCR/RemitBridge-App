# Puts one clip together: python comp.py 0..5 (after plan.py and shot.mjs). Writes work/outN.mp4.
import json, subprocess, sys, os, wave, numpy as np, cv2
cv2.setNumThreads(3)
D=os.path.dirname(os.path.abspath(__file__)); H=os.path.expanduser('~'); V=H+'/Downloads/RemitBridge/RemitBridge CAC v11 1440p (upload this).mp4'
n=int(sys.argv[1]); test=len(sys.argv)>2; p=json.load(open(D+'/work/plan.json'))[n]; rows=json.load(open(f'{D}/work/o{n}/rows.json')); fps,k,BR=p['fps'],p['k'],p['BR']
def crop(f,x,y,w,h,W,H): return cv2.resize(f[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_AREA if w>W else cv2.INTER_CUBIC)
# audio: slow each part without changing the voice, then open the pauses
parts=[]; SR=48000
for g in p['segs']:
    raw=subprocess.run(['ffmpeg','-loglevel','error','-ss',str(g['a']),'-t',str(g['b']-g['a']),'-i',V,'-vn','-ac','2','-af',f'atempo={1/k:.6f}','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,np.float32).reshape(-1,2).copy(); L=int((g['b']-g['a'])*k*SR); x=np.pad(x,((0,max(0,L-len(x))),(0,0)))[:L]; f=int(.03*SR); up=np.linspace(0,1,f)[:,None]
    cuts=[0]+[int((q-g['a'])*k*SR) for q in g['q']]+[L]
    for i in range(len(cuts)-1):
        c=x[cuts[i]:cuts[i+1]].copy(); c[:f]*=up; c[-f:]*=up[::-1]; parts+=[c,np.zeros((int((BR if i<len(cuts)-2 else g['tail'])*SR),2),np.float32)]
a=np.concatenate(parts); au=f'{D}/work/a{n}.wav'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000',au],input=a.astype(np.float32).tobytes(),check=True)
print('audio',round(len(a)/SR,2),'video',len(rows)/fps)
def srcmap(g):
    o=[g['off']]; s=[g['a']]
    for i,q in enumerate(g['q']):
        b=g['off']+(q-g['a'])*k+i*BR; o+=[b-.12*k,b+BR+.12*k]; s+=[q-.12,q+.12]
    e=g['off']+(g['b']-g['a'])*k+len(g['q'])*BR; return o+[e,e+9],s+[g['b'],g['b']]
maps=[srcmap(g) for g in p['segs']]
class R:
    def __init__(s,a,b): s.n0=int(a*30); s.i=s.n0-1; s.f=None; s.p=subprocess.Popen(['ffmpeg','-loglevel','error','-ss',f'{s.n0/30-.001:.4f}','-t',f'{b-a+.6}','-i',V,'-an','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,bufsize=1<<24)
    def get(s,i):
        while s.i<i:
            d=s.p.stdout.read(2560*1440*3)
            if len(d)<2560*1440*3: break
            s.f=np.frombuffer(d,np.uint8).reshape(1440,2560,3); s.i+=1
        return s.f
out=f'{D}/work/out{n}.mp4'
enc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(fps),'-i','-','-i',au,'-c:v','libx264','-preset','medium','-crf','19','-maxrate','6M','-bufsize','12M','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',out],stdin=subprocess.PIPE)
# Angad's own email address is on the Account screen for these frames of the CAC video: frame -> the
# top and bottom of the line on the phone. The header's green, from just left of the text, covers it.
MAIL={**{f:(632,672) for f in (2172,2173,2174,2175)},2176:(609,649),2177:(582,622),2178:(526,566),2179:(494,514)}
cur=-1; pid=-1; hold=None; first=None
CLEAN={'code':(119.95,121.8),'git':(128.5,130.38)}
def still(t):
    d=subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',V,'-frames:v','1','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; return np.frombuffer(d,np.uint8).reshape(1440,2560,3)
for i,(o,kind,v,mp,wide) in enumerate(rows):
    t=i/fps; si=max(j for j,g in enumerate(p['segs']) if t>=g['off']-1e-6); g=p['segs'][si]
    if si!=cur: cur=si; rd=R(g['a'],g['b'])
    st=float(np.interp(t,*maps[si])); ni=min(int(st*30+.5),int(g['b']*30)-1); f=rd.get(max(ni,rd.n0))
    c=np.full((1920,1080,3),(47,53,9),np.uint8)
    if kind=='full': x=955 if g['a']<60 else 1078; c=crop(f,x,0,810,1440,1080,1920)
    elif kind=='face':
        c[1090:1760,60:1020]=crop(f,1030,330,1130,789,960,670) if wide and ni<5105 else crop(f,1621,395,836,583,960,670)
        if mp and st>=4.8: c[473:942,666:943]=crop(f,850,370,550,930,277,469)
    elif kind=='phone':
        c[440:1487,60:560]=crop(f,833,73,618,1294,500,1047); c[440:876,628:1024]=crop(f,1623,206,834,918,396,436)
        if ni in MAIL: y,z=MAIL[ni]; c[y:z,86:400]=np.median(c[y:z,82:86],axis=(0,1)).astype(np.uint8)
    else:
        A,B=CLEAN[v]
        if st<A:
            if first!=v: first=v; lead=still(A)
            f=lead
        elif st<=B: hold=f
        else: f=hold
        c[450:1350,40:1040]=crop(f,572,98,1250,1125,1000,900) if v=='code' else crop(f,572,330,980,882,1000,900)
    if o!=pid:
        q=cv2.imread(f'{D}/work/o{n}/{o}.png',cv2.IMREAD_UNCHANGED); al=cv2.merge([q[:,:,3]]*3).astype(np.float32)/255; pre=q[:,:,:3].astype(np.float32)*al; inv=1-al; pid=o
    enc.stdin.write(cv2.convertScaleAbs(cv2.add(cv2.multiply(c.astype(np.float32),inv),pre)).tobytes())
enc.stdin.close(); enc.wait(); print(p['name'],round(len(rows)/fps,1),'s',os.path.getsize(out)//1000,'KB')
