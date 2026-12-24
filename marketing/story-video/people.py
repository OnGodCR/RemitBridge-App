"""Turns the people people.swift found into paper cutouts with a trimmed white edge. The lines that split Angad's grandparents fit that one photo.
    swift people.swift photos/src/grandparents.jpg work/gp; swift people.swift photos/src/angad.jpg work/me
    uv run --no-project --python 3.12 --with numpy --with pillow python people.py"""
import numpy as np; from PIL import Image,ImageFilter; S='work/'
L=lambda n:np.asarray(Image.open(S+n).convert('RGBA')).astype(float)
def sticker(rgb,al,out,b=15,seed=1,pad=40):
    h,w=al.shape; R=np.pad(rgb,((pad,pad),(pad,pad),(0,0)),'edge'); A=np.pad(al,pad)
    m=Image.fromarray(((A>.5)*255).astype('uint8')).resize(((w+2*pad)//2,(h+2*pad)//2)); m=m.filter(ImageFilter.MaxFilter(b)).filter(ImageFilter.GaussianBlur(7)).resize((w+2*pad,h+2*pad),Image.BICUBIC)
    n=np.random.default_rng(seed); wob=np.asarray(Image.fromarray(n.integers(0,255,(14,14)).astype('uint8')).resize((w+2*pad,h+2*pad),Image.BICUBIC)).astype(float)/255-.5
    o=np.clip((np.asarray(m).astype(float)/255-(.5+.34*wob))*14,0,1); white=np.array([247,245,238.]); c=R*A[...,None]+white*(1-A[...,None]); a=np.maximum(o,A)
    q=np.dstack([c,a*255]).clip(0,255).astype('uint8'); y,x=np.where(a>.1); im=Image.fromarray(q,'RGBA').crop((x.min(),y.min(),x.max()+1,y.max()+1)); im.save('photos/cut/'+out+'.png'); print(out,im.size,(x.min()-pad,y.min()-pad)); return im
src=np.asarray(Image.open('photos/src/grandparents.jpg').convert('RGB')).astype(float); al=L('gp_all.png')[...,3]/255; p1=L('gp_p1.png')[...,3]/255; p2=L('gp_p2.png')[...,3]/255
yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]
plate=(yy>515)&(yy<700)&(p2<.5); him=np.where(yy>690,xx>468,p2>np.maximum(p1,.3))
him=np.where((yy<=515)&(p1<.3)&(p2<.3),xx>480,him)&~plate; soft=np.asarray(Image.fromarray((him*255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
sticker(src,al*(1-soft),'grandma',seed=3); sticker(src,al*soft,'grandpa',seed=8)
me=np.asarray(Image.open('photos/src/angad.jpg').convert('RGB')).astype(float); sticker(me,np.clip((L('me_all.png')[...,3]/255-.12)/.86,0,1),'angad',seed=5)
