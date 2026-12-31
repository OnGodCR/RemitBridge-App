# The music and the table sounds for one story. The instruments are the ones in ../story-video/soundtrack.py;
# the tune is new: a low pulse that starts almost empty, builds, stops dead at the turn, then ticks.
#   uv run --no-project --python 3.12 --with numpy --with scipy python music.py 1      (after render.mjs events work/ev1.json)
import json, sys, wave, re
n = int(sys.argv[1]); src = open('../story-video/soundtrack.py').read(); ev = json.load(open(f'work/ev{n}.json')); cue = ev.get('cue') or json.load(open('work/cues.json'))[str(n)]  # a silent short keeps its own times
DURATION = cue['dur']; head = src[:src.index("V = ['G'")].replace('DUR = 119.0', f'DUR = {DURATION}').replace('BEAT = 60/108', 'BEAT = 60/100').replace('default_rng(7)', f'default_rng({n+20})')
exec(head); a = src.index('def slide(d, area'); exec(src[a:src.index('lc = lt = ls = -1')]); exec(re.search(r"^ir = .*?^rev = .*?$", src, re.S | re.M).group(0))
CH.update({'Am': (45, [57, 60, 64, 69]), 'F': (41, [57, 60, 65, 69]), 'Dm': (38, [57, 62, 65, 69]), 'E': (40, [56, 59, 64, 68]), 'C': (36, [55, 60, 64, 67]), 'G': (43, [55, 59, 62, 67])})
TUNE.update({'F': [72, None, 69, 77, None, 76, 72, None]}); A4 = ['Am', 'F', 'C', 'E']; word = lambda i: min((w for w in cue['words'] if w[3] >= i), key=lambda w: w[3])[0]; count, end = cue['count'], cue['end']
def pulse(t0, t1, chords, g=1., rise=False):  # the ticking one: short low notes, eight to the bar
    b = 0
    while t0+b*BEAT/2 < t1-.05:
        root, tones = CH[chords[(b//8) % len(chords)]]; t = t0+b*BEAT/2; k = (.5+.7*(t-t0)/(t1-t0)) if rise else 1; put(mus, bass(root+(12 if b % 4 == 3 else 0), .26), t, g*k*.27*(1 if b % 4 == 0 else .66))
        if b % 8 in (0, 3, 6): put(mus, pluck(tones[(b//3) % 4]+12, .5, .3), t, g*k*.09, .4 if b % 2 else -.4)
        b += 1
def boom(t, g=1.): x = np.arange(int(1.1*SR))/SR; put(fx, np.sin(2*np.pi*(42*x+5*(1-np.exp(-x*15))))*np.exp(-x*4.2), t, .62*g); put(fx, tap(16), t, .4*g)
def riser(t0, t1, g=1.): d = t1-t0; x = np.arange(int(d*SR))/SR; put(fx, bp(R.normal(size=len(x)), 500, 4200)*(x/d)**2.6*.5+.18*np.sin(2*np.pi*(180*x+150*x**2/d))*(x/d)**2, t0, .5*g)
def chord(t, name, g=1.): root, tones = CH[name]; put(mus, piano(root, 4.), t, .3*g); [put(mus, piano(q, 3.8), t+i*.015, .13*g, -.3+i*.2) for i, q in enumerate(tones)]
def tick(t, g=1., f=1900): x = np.arange(int(.09*SR))/SR; put(fx, np.sin(2*np.pi*f*x)*np.exp(-x*70)+.5*bp(R.normal(size=len(x)), 1500, 7000)*np.exp(-x*160), t, .5*g)
def build(t0, t1, chords): m = (t0+t1)/2; pulse(t0, t1, chords, 1., True); band(t0, t1, chords, pno=.75, half=True); band(m, t1, chords[int((m-t0)//(4*BEAT)) % len(chords):]+chords, dr=.8, mar=.6)
def countdown(back):  # three ticks, a hit, and a chord left hanging
    riser(count-.2, count+3); [(tick(count+k/2, 1. if k % 2 == 0 else .45, 1900 if k % 2 == 0 else 1300)) for k in range(6)]; pulse(count, count+2.95, ['E'], .9, True); boom(count+3, 1.15); chord(count+3, back, 1.2)
STEADY = None; UNDER, SAD = 14, 0; _grid = []  # a story that calls song() keeps its music at one level the whole way (Rahul, 2026-12-31: a little louder, and the same volume throughout)
def song(t0, t1, *parts, end=None):  # one tune on one beat from t0 to t1. A part is (when it takes over, its chords, its instruments) and waits for the next half bar
    global STEADY; STEADY = STEADY or []; STEADY.append((t0, t1)); half = 2*BEAT; at = [t0]+[t0+round((p[0]-t0)/half)*half for p in parts[1:]]+[t1]
    for (_, chords, kw), a, b in zip(parts, at, at[1:]):
        if b-a > .1: band(a, b, chords, **{**dict(pick=.9, bs=.7, mar=.6), **kw}); _grid.append((a, b, chords, t0))
    if end: chord(t1, end, .8)
def fill(t, k=4, up=True, g=.11):  # a little run on the beat, out of whatever chord is playing
    a, b, chords, t0 = next(x for x in _grid if x[0]-.2 <= t < x[1]); t = t0+round((t-t0)/(BEAT/4))*BEAT/4; tones = CH[chords[int(max(0, t-a+.01)//(4*BEAT)) % len(chords)]][1]
    q = [m+12*o for o in (1, 2) for m in tones][1:1+k]; [put(mus, marimba(m, .8), t+i*BEAT/4, g, .2) for i, m in enumerate(q if up else q[::-1])]
if n == 1:
    band(.05, word(21), ['C', 'G', 'Am', 'F'], pick=.9, bs=.6, mar=.5); band(word(11), word(21), ['Am', 'F'], dr=.5)
    band(word(21)+.1, word(52), ['Am', 'F', 'C', 'G'], pno=.8, half=True, pick=.35); chord(word(52), 'Am', .7)
    boom(word(65)-.06, 1.); pulse(word(65), word(74)-.1, ['Am', 'F'], .85); boom(word(74)-.05, .9)
    build(word(77), word(103)-.1, A4); boom(word(103), .8); build(word(103), word(134)-.15, A4); chord(word(134), 'Dm', .8); countdown('Am')
if n == 2:
    band(.05, word(198)-.15, ['C', 'F', 'Am', 'G'], pick=.95, bs=.9, mar=.8, dr=.65); boom(word(198)-.05, 1.)
    pulse(word(200), word(230), ['Am', 'F'], .9); band(word(212), word(230), ['Am', 'F'], mar=.7, dr=.4); chord(word(230), 'F', .7); pulse(word(239), count-.1, ['Dm', 'E'], .9, True); countdown('Am')
    boom(word(259), 1.1); band(word(260), word(273), ['C', 'G', 'Am', 'F'], pick=1, tune=.7, mar=1, bs=1, dr=.9); band(word(273), end, ['F', 'C', 'G'], pick=.8, pno=.6, bs=.6); chord(end+.05, 'C', 1.); [put(mus, marimba(q, 1.2), end+.1+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
if n == 3:
    band(.05, word(303), ['C', 'F'], pick=1, tune=.7, bs=.9, dr=.8, mar=.9); band(word(303), word(318)-.1, ['Dm', 'Am'], pick=.5, bs=.5); pulse(word(318), word(324)-.35, ['E'], .8, True); boom(word(324), 1.25); chord(word(324), 'Am', 1.)
    band(word(326)+.1, word(337), ['C', 'G', 'F'], pick=.9, mar=1, bs=.9, dr=.8); band(word(337)+.05, word(360)-.15, ['Am', 'F', 'C', 'G'], pno=.95, half=True); band(word(347), word(360)-.15, ['F', 'C'], pick=.35)
    boom(word(360), .8); build(word(360), word(382)-.3, A4); boom(word(382)-.05, .8); build(word(382), word(406)-.15, A4); chord(word(406), 'Dm', .8); countdown('Am')
if n > 3: exec(open(f'music{n}.py').read())  # stories 4 and up keep their tune next to their pictures
# ---- the table: every move makes its own small sound, and the big beats get a named one ----
lc = lt = ls = -1
for e in sorted(ev['moves'], key=lambda e: e['b'] if e['drop'] else e['a']):
    t = e['b'] if e['drop'] else e['a']; g = R.uniform(.75, 1.1); pan = R.uniform(-.35, .35)
    if e['a'] < .1 or t > DURATION: continue
    if e['coin']:
        if t-lc > .04: put(fx, clink(0), t, .07*g, pan); lc = t
    elif e['drop']:
        if t-lt > .05: put(fx, tap(e['area']), t-.03, (.3 if e['area'] > 6 else .2)*g, pan); lt = t
    elif t-ls > .06: put(fx, slide(min(.6, e['b']-e['a']), min(e['area'], 40)), t, (.12+.012*min(e['area'], 12))*g, pan); ls = t
def buzz(): x = np.arange(int(.62*SR))/SR; return (np.sin(2*np.pi*165*x)+.5*np.sin(2*np.pi*330*x))*((x % .36) < .22)*np.minimum(1, (x % .36)/.01)*.4
def bell(): x = np.arange(int(1.3*SR))/SR; return sum(v*np.sin(2*np.pi*f*x)*np.exp(-x*q) for f, v, q in ((880, .5, 4), (1760, .25, 7), (2637, .16, 9)))
NAMED = {'whoosh': lambda: slide(.32, 40, True)*1.2, 'thump': lambda: tap(22)*1.3, 'slide': lambda: slide(.35, 14), 'flip': lambda: slide(.16, 5)*1.1, 'tear': lambda: tear(.42)*1.2, 'buzz': buzz, 'bell': bell, 'clink': lambda: clink(0)*.35}
for t, name, g in ev['sfx']:
    if name in NAMED and 0 <= t < DURATION: put(fx, NAMED[name](), max(0, t-.02), .42*g)
mus += .28*rev(mus); fx += .12*rev(fx)
quietone = not cue['words']; v = np.zeros(SR)
if not quietone: w = wave.open(f'work/voice{n}.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1)/32768.; assert w.getframerate() == SR
v = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), v); vo = np.zeros(len(mus)); vo[:len(v)] = v[:len(vo)]
env = np.sqrt(np.maximum(0, sosfilt(butter(1, 3.2, 'low', fs=SR, output='sos'), vo**2))); duck = 1-.62*np.clip(env/.045, 0, 1); duck = lpf(np.r_[duck[int(.12*SR):], np.ones(int(.12*SR))], 3, 1)
rms = lambda x: np.sqrt((x[np.abs(x) > 1e-3]**2).mean()); mus *= .05/rms(mus)*(2.6 if quietone else 1); fx *= .72*(.5 if quietone else np.abs(vo).max())/np.abs(fx).max()
def loud(x, sec=1.2): x = x if x.ndim == 1 else x.mean(1); y = sosfilt(butter(2, 90, 'high', fs=SR, output='sos'), x); y = y+.6*sosfilt(butter(1, 1500, 'high', fs=SR, output='sos'), y); k = int(sec*SR); c = np.cumsum(np.r_[np.zeros(k//2+1), y**2, np.zeros(k-k//2)]); return np.sqrt(np.maximum(c[k:]-c[:-k], 0)/k)[:len(x)]  # how loud it sounds, roughly
if STEADY:  # no dipping under the words: evened out, a small space cleared where speech sits, then held UNDER dB below the voice. It only steps back between two song()s, for the sad part
    t = np.arange(len(mus))/SR; talk = loud(vo, .4); talk = np.sqrt((talk[talk > .15*talk.max()]**2).mean()); mus -= .3*np.stack([bp(mus[:, c], 1000, 3500, 1) for c in (0, 1)], 1)
    for _ in range(3): lv = loud(mus); mus *= np.clip(talk*10**(-UNDER/20)/np.maximum(lv, 1e-6), 0, 12 if _ == 0 else 2)[:, None]
    on = np.interp(t, *zip(*sorted({p for i, (a, b) in enumerate(STEADY) for p in (((a-.05, SAD), (a+.1, 1)) if i else ((0, 1),))+(((b-.05, 1), (b+.5, SAD)) if i < len(STEADY)-1 else ((b+9, 1),))})))
    mus *= on[:, None]; bed = mus
else: bed = mus*duck[:, None]
mix = bed+fx*(.4+.6*duck)[:, None]+vo[:, None]; mix = mix[:N]; mix[-int((.12 if STEADY else .5)*SR):] *= np.linspace(1, 0, int((.12 if STEADY else .5)*SR))[:, None]
mix = np.tanh(mix*1.4/np.abs(mix).max())/np.tanh(1.4)*.95
with wave.open(f'work/mix{n}.wav', 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix*32767).astype(np.int16).tobytes())
db = lambda x: round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)), 1); print(n, 'voice/music dB every 5 s:', [(db(vo[i*SR:(i+5)*SR]), db(bed[i*SR:(i+5)*SR])) for i in range(0, int(DURATION)-4, 5)])
if STEADY: print('music as it sounds, dB under the voice, every second:', [round(float(20*np.log10(talk/max(1e-5, loud(bed, 1.)[int((i+.5)*SR)])))) for i in range(int(DURATION))])
