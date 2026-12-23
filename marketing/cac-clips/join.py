# Puts the opening and the caption on a finished clip: python join.py 0..5 (after comp.py, intro.mjs
# and intro.py). Writes work/finalN.mp4.
import json, os, subprocess, sys, numpy as np, cv2
D=os.path.dirname(os.path.abspath(__file__))+'/work'; n=int(sys.argv[1]); I=json.load(open(f'{D}/i{n}/info.json')); fps,N,first=I['fps'],I['frames'],I['first']; SR=48000
def wav(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
v=wav(f'{D}/out{n}.mp4'); m=wav(f'{D}/intro.wav'); at=int(first/fps*SR); a=np.zeros((at+len(v),2),np.float32); a[at:]+=v; k=min(len(m),len(a)); a[:k]+=m[:k]; a=np.clip(a,-.89,.89)
a.tofile(f'{D}/join{n}.f32'); out=f'{D}/final{n}.mp4'
q=cv2.imread(f'{D}/i{n}/hook.png',cv2.IMREAD_UNCHANGED); ys=np.where(q[:,:,3].any(1))[0]; y0,y1=ys[0],ys[-1]+1; q=q[y0:y1].astype(np.float32); al=q[:,:,3:]/255; pre=q[:,:,:3]*al
enc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(fps),'-i','-','-f','f32le','-ar',str(SR),'-ac','2','-i',f'{D}/join{n}.f32','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:v','libx264','-preset','medium','-crf','18','-maxrate','8M','-bufsize','16M','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
def put(f): f=f.copy(); f[y0:y1]=(f[y0:y1]*(1-al)+pre+.5).astype(np.uint8); enc.stdin.write(f.tobytes())
for i in range(N): put(cv2.imread(f'{D}/i{n}/{i:03d}.png'))
p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',f'{D}/out{n}.mp4','-vf',f'select=gte(n\\,{N-first})','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE); c=0
while len(d:=p.stdout.read(1080*1920*3))==1080*1920*3: put(np.frombuffer(d,np.uint8).reshape(1920,1080,3)); c+=1
enc.stdin.close(); enc.wait(); os.remove(f'{D}/join{n}.f32'); print('final',n,round((N+c)/fps,2),'s, sound',round(len(a)/SR,2),'s',os.path.getsize(out)//1000,'KB')
