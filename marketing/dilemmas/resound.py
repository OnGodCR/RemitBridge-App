# New music under a finished video without touching its picture: work/mixN.wav and the ending (story 99) go in as one sound, and the picture is copied as is.
# The ending's music is evened out too: its tune is made again, the old dipping copy is taken away and the same tune is put back at one level.
#   uv run --no-project --python 3.12 --with numpy --with scipy python music.py 38; uv run --no-project --python 3.12 --with numpy --with scipy python resound.py 38 old.mp4 new.mp4
import re, subprocess, sys
story, old, new = sys.argv[1:4]; sys.argv = ['music.py', '99']; tune = open('music.py').read()
part = tune[:tune.index('# ---- the table')].replace("json.load(open(f'work/ev{n}.json'))", '{}'); exec(part); mus += .28*rev(mus); UNDER = 14
def sound(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', '48000', '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def lufs(f): return [float(x) for x in re.findall(r'(?:I:|Peak:)\s+(-?[\d.]+)', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-2:]]
def long(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip(', \n'))
exec(tune[tune.index('def loud('):tune.index('if STEADY:  #')])
end = sound('work/story99.mp4'); m = min(len(end), len(mus)); end, mus = end[:m], mus[:m]; k = int(.25*SR); w = np.hanning(2*k)  # the voice is in the middle, so left minus right is only music
side, was = mus[:, 0]-mus[:, 1], end[:, 0]-end[:, 1]; mids = range(0, m, k); fit = []
for c in mids: a = slice(max(0, c-k), min(m, c+k)); h = w[k-(c-a.start):k+(a.stop-c)]; fit.append((h*side[a]*was[a]).sum()/((h*side[a]**2).sum()+1e-9))
rest = end-np.interp(np.arange(m), list(mids), np.clip(fit, 0, 1.2))[:, None]*mus
talk = loud(rest, .4); talk = np.sqrt((talk[talk > .15*talk.max()]**2).mean()); mus -= .3*np.stack([bp(mus[:, c], 1000, 3500, 1) for c in (0, 1)], 1)
for i in range(3): mus *= np.clip(talk*10**(-UNDER/20)/np.maximum(loud(mus), 1e-6), 0, 12 if i == 0 else 2)[:, None]
fade = np.minimum(1, np.arange(m)[::-1]/(.6*SR))[:, None]; end = rest+mus*fade
mix = sound(f'work/mix{story}.wav'); mix *= 10**((-15-lufs(f'work/mix{story}.wav')[0])/20)  # one gain for the whole story, so nothing moves the music again
at = round((long(old)-long('work/story99.mp4'))*SR); out = np.zeros((round(long(old)*SR), 2)); out[:min(at, len(mix))] = mix[:at]; end = end[:len(out)-at]; out[at:at+len(end)] = end
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', old, '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'alimiter=limit=.8:attack=3:release=60:level=disabled:latency=1',
                '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', new], input=out.astype(np.float32).tobytes(), check=True)
a, b, half = sound(old).mean(1), sound(new).mean(1), slice(at, None)
def lag(x, y): q = min(len(x), len(y)); f = np.fft.irfft(np.fft.rfft(x[:q], 2*q)*np.conj(np.fft.rfft(y[:q], 2*q))); i = int(np.argmax(f)); return round((i if i < q else i-2*q)/SR*1000, 1)
print(story, 'LUFS and peak', lufs(new), '| story and ending against the old sound, ms:', lag(a[:at], b[:at]), lag(a[half], b[half]))
steady = [round(float(20*np.log10(talk/loud(mus, 1.)[int((i+.5)*SR)]))) for i in range(int(m/SR))]; print('ending music, dB under the voice', steady)
