"""Puts sound effects under one of Angad's videos after cut.py has drawn it (D296). The picture is copied as it is, so it takes seconds.

  uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py who plan
  uv run --no-project --python 3.12 --with numpy python -B effects.py who

Every sound is made here from noise and sine waves, so nothing needs a license. Footage and photos get a swish, insets a pop, big words a tick.
SOUNDS in the day's file adds the ones that need a choice: 'rise' builds up and ends on its moment, 'hit' is the low thump it lands on.
Keep it to one build-up a video, and always quieter than his voice."""
import importlib, json, subprocess, sys
from pathlib import Path
import numpy as np
SR = 48000; here = Path(__file__).parent; name = sys.argv[1]; day = importlib.import_module(name); work = here/'work'/day.WORK; src = work/f'{name}.mp4'; out = work/f'{name}-fx.mp4'
rng = np.random.default_rng(7); db = lambda x: 10**(x/20); secs = lambda s: np.arange(int(s*SR))/SR
def sweep(n, cut):  # noise through a low-pass whose cutoff moves
    y = np.zeros(n); a = b = 0.; k = 1-np.exp(-2*np.pi*cut/SR); x = rng.standard_normal(n)
    for i in range(n): a += k[i]*(x[i]-a); b += k[i]*(a-b); y[i] = b
    return y
def clean(y, low):  # takes the rumble out
    f = np.fft.rfft(y); w = np.fft.rfftfreq(len(y), 1/SR); return np.fft.irfft(f/(1+(low/np.maximum(w, 1))**4), len(y))
def swish(): t = secs(.46); u = t/.46; return clean(sweep(len(t), 500+4200*np.sin(np.pi*u)**2), 300)*np.sin(np.pi*u**.9)**2, .2
def pop(): t = secs(.11); return np.sin(2*np.pi*np.cumsum(380+420*np.exp(-t*45))/SR)*np.exp(-t*42)*np.minimum(1, t/.002), 0
def tick(): t = secs(.05); return np.sin(2*np.pi*1500*t)*np.exp(-t*130)*np.minimum(1, t/.001), 0
def hit(): t = secs(.6); return np.sin(2*np.pi*np.cumsum(52+75*np.exp(-t*22))/SR)*np.exp(-t*7.5)*np.minimum(1, t/.004), 0
def rise(): t = secs(1.5); u = t/1.5; n = sweep(len(t), 300+6500*u**2); g = np.cumsum(170*2**(1.6*u))/SR; y = clean(n, 250)/np.abs(n).max()+.16*(np.sin(2*np.pi*g)+np.sin(2*np.pi*g*1.006)); return y*u**2.4*np.minimum(1, (1.5-t)/.03), 1.5
KIND = {'footage': (swish, -19), 'photo': (swish, -19), 'inset': (pop, -16), 'words': (tick, -24), 'rise': (rise, -15), 'hit': (hit, -10)}
length = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(src)], capture_output=True, text=True, check=True).stdout)
track = np.zeros(int(length*SR)+SR); last = {}
for at, kind, _ in sorted(json.loads((work/'over.json').read_text())):
    if at < .3 or at-last.get(kind, -9) < .5: continue
    y, lead = KIND[kind][0](); y = y/np.abs(y).max()*db(KIND[kind][1]); s = max(0, int((at-lead)*SR)); track[s:s+len(y)] += y; last[kind] = at; print(f'{at:5.1f} s  {kind}')
if getattr(day, 'MUSIC', None):
    import music
    voice = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32); bed = music.under(voice, day.MUSIC); track[:len(bed)] += bed[:len(track)]; print('music:', day.MUSIC)
fx = work/'fx.f32'; fx.write_bytes(track[:int(length*SR)].astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', fx, '-filter_complex', '[0:a][1:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=.84:level=0[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-movflags', '+faststart', out], check=True); fx.unlink(); print(out)
