# Cuts the narrator's take at the quiet spots, adds a breath where the scenes change, and writes the
# audio plus the time of every word (cues.js), which is what the pictures are timed to.
#   uv run --no-project --python 3.12 --with numpy python narration.py
import json, subprocess, wave, numpy as np
SR = 48000; LEAD = 0.6
x = np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','narration.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, np.float32).copy()
W = json.load(open('words.json'))
FIX = {76: 'it', 107: 'Angad.', 299: 'Remmy.', 347: 'like'}
# word index: extra seconds of quiet before it
PAUSE = {5: .1, 11: .1, 16: .1, 26: .35, 55: .1, 75: .2, 90: .75, 104: .6, 118: .1, 143: .35, 154: .5, 168: .15, 174: .7, 198: .35, 207: .2, 220: .6, 232: .25, 261: .15, 275: .5, 291: .25, 313: .5, 321: .2, 331: .3, 339: .15, 344: .55}
out = [np.zeros(int(LEAD*SR), np.float32)]; cues = []; last = 0; shift = LEAD
for i, (a, b, w) in enumerate(W):
    if i in PAUSE:
        lo, hi = int((W[i-1][1]-.08)*SR), int((a+.05)*SR); n = int(.02*SR)
        e = [np.square(x[k:k+n]).sum() for k in range(lo, max(lo+1, hi-n), n//4)]; cut = lo + int(np.argmin(e))*(n//4) + n//2
        s = x[last:cut].copy(); f = int(.006*SR); s[-f:] *= np.linspace(1, 0, f); out.append(s); out.append(np.zeros(int(PAUSE[i]*SR), np.float32)); last = cut; shift += PAUSE[i]
    cues.append([round(a+shift, 2), round(b+shift, 2), FIX.get(i, w)])
out.append(x[last:]); y = np.concatenate(out)
y *= 0.8/np.abs(y).max()
with wave.open('work/voice.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y*32767).astype(np.int16).tobytes())
open('cues.js', 'w').write('// Written by narration.py: [start, end, word] for every word the narrator says.\nexport const CUES = ' + json.dumps(cues) + ';\n')
print('voice', round(len(y)/SR, 2), 's; last word ends', cues[-1])
