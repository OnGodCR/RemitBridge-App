# Everything you hear under the narrator: a small band made of numbers, and the sounds of the table.
#   uv run --no-project --python 3.12 --with numpy --with scipy python soundtrack.py work/events.json work/soundtrack.wav
import json, sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 119.0; N = int(SR*DUR); R = np.random.default_rng(7); BEAT = 60/108
mus = np.zeros((N+SR*4, 2)); fx = np.zeros((N+SR*4, 2))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, 23000)], 'band', fs=SR, output='sos'), x)
def lpf(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def put(bus, x, t, g=1., pan=0.):
    i = int(t*SR); a = (pan+1)*np.pi/4
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(bus)-i)
    if n > 0: bus[i:i+n, 0] += x[:n]*g*np.cos(a); bus[i:i+n, 1] += x[:n]*g*np.sin(a)
hz = lambda m: 440*2**((m-69)/12)
memo = {}
def cached(f):
    def g(*a):
        k = (f.__name__,)+a
        if k not in memo: memo[k] = f(*a)
        return memo[k]
    return g
@cached
def pluck(m, d=1.1, bright=.5):  # a nylon string
    f = hz(m); P = SR/f; n = int(d*SR); L = int(P); ex = R.uniform(-1, 1, L); ex = lpf(np.r_[ex, ex], 1200+5200*bright)[L:]; ex -= np.roll(ex, L//5)*.8
    y = np.zeros(n+L+2); y[:L] = ex; fr = P-L; dec = .996**(1 if m < 60 else 1.6)
    for s in range(L, n, L-1):  # one period at a time
        e = min(s+L-1, n); k = np.arange(s, e); y[k] = dec*((.5-.5*fr)*y[k-L]+.5*y[k-L-1+1*(k-L-1 < 0)]+.5*fr*y[k-L-1]) if s > L else dec*.5*(y[k-L]+y[np.maximum(k-L-1, 0)])
    y = y[:n]*np.minimum(1, np.arange(n)/60)*np.minimum(1, (n-np.arange(n))/2400); return y/np.abs(y).max()
@cached
def piano(m, d=2.6):  # felt over the hammers
    t = np.arange(int(d*SR))/SR; f = hz(m); y = sum((.62**k)*np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t+k)*np.exp(-t*(1.1+.75*k+m/60)) for k in range(1, 8))
    y += .12*bp(R.normal(size=len(t)), 200, 900)*np.exp(-t*60); return y*np.minimum(1, t/.006)*np.minimum(1, (d-t)/.2)/2
@cached
def marimba(m, d=.8):
    t = np.arange(int(d*SR))/SR; f = hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*22)+.1*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*50))*np.minimum(1, t/.002)
@cached
def bass(m, d=.5):
    t = np.arange(int(d*SR))/SR; f = hz(m); y = np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*5)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*9); return y*np.exp(-t*2.6)*np.minimum(1, t/.008)*np.minimum(1, (d-t)/.05)
def brush(d=.09, lo=3500, hi=11000): t = np.arange(int(d*SR))/SR; return bp(R.normal(size=len(t)), lo, hi)*np.exp(-t*3/d)*np.minimum(1, t/.008)
def kick(): t = np.arange(int(.26*SR))/SR; return np.sin(2*np.pi*(48*t+3.2*(1-np.exp(-t*34))))*np.exp(-t*13)
def snap(): t = np.arange(int(.13*SR))/SR; return bp(R.normal(size=len(t)), 1100, 5200)*(np.exp(-t*55)+.5*np.exp(-np.abs(t-.014)*140))

CH = {'G': (43, [59, 62, 67, 69]), 'Em': (40, [59, 62, 64, 67]), 'C': (36, [60, 64, 67, 71]), 'D': (38, [57, 62, 66, 69]), 'Am': (45, [60, 64, 67, 69]), 'Bm': (47, [59, 62, 66, 69]), 'B7': (47, [59, 63, 66, 69]), 'Dsus': (38, [57, 62, 64, 69])}
TUNE = {'G': [74, None, 71, 74, None, 79, 76, None], 'Em': [76, None, 74, 71, None, 67, 71, None], 'C': [72, None, 76, 79, None, 76, 74, None], 'D': [74, None, 78, 74, None, 69, 71, None], 'Am': [72, None, 76, 72, None, 69, 71, None], 'Bm': [74, None, 71, 78, None, 74, 71, None], 'B7': [75, None, 71, 75, None, 78, 75, None], 'Dsus': [74, None, 76, 74, None, 69, 74, None]}
def band(t0, t1, chords, *, pick=0, tune=0, mar=0, bs=0, dr=0, pno=0, swing=.06, half=False, start=0):
    b = 0
    while t0+b*BEAT/2 < t1-.05:
        t = t0+b*BEAT/2+(swing*BEAT if b % 2 else 0); bar, s = divmod(b, 8); root, tones = CH[chords[bar % len(chords)]]; h = R.uniform(-.006, .006); v = R.uniform(.85, 1.1); lift = 1 if s % 4 == 0 else .72
        if pick: put(mus, pluck(tones[[0, 2, 1, 3, 2, 1, 3, 2][s]]-(12 if s == 0 else 0), 1.1, .45), t+h, pick*.2*v*lift, -.35)
        if tune and (TUNE[chords[bar % len(chords)]][s]): put(mus, pluck(TUNE[chords[bar % len(chords)]][s], .7, .8), t+h, tune*.17*v, .3)
        if mar and s in (0, 3, 6): put(mus, marimba(tones[[1, 0, 0, 3, 0, 0, 2, 0][s]]+12), t-h, mar*.12*v, .42)
        if bs and s in ((0, 4) if half else (0, 3, 4, 7)): put(mus, bass(root+(7 if s == 4 and not half else 12 if s == 7 else 0), .5), t, bs*.3*(1 if s in (0, 4) else .6))
        if dr:
            if s % 4 == 0: put(mus, kick(), t, dr*.32)
            if s % 4 == 2: put(mus, snap(), t, dr*.13, .1)
            put(mus, brush(.07 if s % 2 else .1), t+h, dr*(.05 if s % 2 else .035), .5)
        if pno and s == 0:
            put(mus, piano(root+12, 3.2), t, pno*.2, -.1)
            for i, n in enumerate(tones): put(mus, piano(n, 3.0), t+i*.02, pno*.12*v, -.2+i*.13)
        if pno and not half and s == 5: put(mus, piano(tones[2]+12, 2.2), t, pno*.09, .25)
        b += 1
V = ['G', 'Em', 'C', 'D']; U = ['C', 'G', 'Am', 'D']
band(.35, 10.3, V, pick=1, bs=.9, mar=.7, dr=.6)
band(11.0, 25.5, ['Em', 'C', 'G', 'D'], pick=.85, bs=.9, dr=.35); band(17.6, 25.5, ['Em', 'C', 'G', 'D'], mar=.8)
band(28.4, 31.55, ['Em', 'C'], pick=.8, bs=.8, dr=.5, mar=.6)
band(34.55, 45.4, U, pick=.7, pno=.9, bs=.6); band(38.99, 45.4, U[2:]+U[:2], tune=.6)
band(46.1, 49.6, ['G', 'C'], pick=1, tune=.9, dr=.5, bs=.8, mar=.6)
band(50.2, 57.0, ['Em', 'C', 'Am'], pno=1, half=True)
band(57.4, 59.6, ['G'], pick=.7, bs=.6); band(59.62, 65.2, ['G', 'Bm', 'C', 'D'], pick=1, tune=1, mar=1.1, bs=1, dr=.8)
for i in range(44): put(mus, marimba([67, 71, 74, 79, 83, 86][i % 6]+(i//12)*2-12, .4), 59.75+2.75*(i/44)**.62, .05, np.sin(i))  # one note a block
band(66.2, 72.3, ['C', 'Dsus'], pno=.8, half=True)
band(72.95, 81.9, V, pick=1, bs=1, dr=.8, mar=.7); band(75.17, 87.5, V[1:]+V[:1], tune=.7); band(81.84, 87.6, V, pick=1, bs=1, dr=.9, mar=.8)
band(88.2, 92.2, ['Em', 'C'], pick=.8, bs=.8, dr=.4)
band(94.95, 98.5, ['Em', 'G'], bs=1.4, dr=1.2); band(94.95, 98.5, ['Em', 'G'], mar=.8)
band(99.1, 105.0, V, pick=1, tune=.9, bs=1, dr=.9, mar=.8)
band(105.5, 112.3, ['C', 'D', 'G'], pick=.7, pno=.9, bs=.5); band(107.72, 112.3, ['D', 'G'], tune=.55)
for i, n in enumerate([43, 55, 59, 62, 67, 71, 74]): put(mus, pluck(n, 3.2, .55), 113.5+i*.05, .2, -.3+i*.1); put(mus, piano(n+(0 if n > 50 else 12), 4.5), 113.5+i*.05, .1)
band(113.5, 116.2, ['G'], tune=.8); put(mus, piano(79, 3.5), 116.4, .13, .1); put(mus, piano(67, 3.5), 116.4, .1)

# ---- the table ----
def slide(d, area, big=False):  # paper over paper
    n = int(max(.12, d)*SR); t = np.arange(n)/n; x = R.normal(size=n)*(1+.7*np.interp(np.arange(n), np.arange(0, n+400, 400), R.normal(size=len(np.arange(0, n+400, 400))))); c = np.clip(5200/(1+area*.12), 700, 5200); return bp(x, c*.45, c*2.3)*np.sin(np.pi*np.minimum(1, t**.55))**1.4*(1.25 if big else 1)
def tap(area):  # something set down
    n = int(.12*SR); t = np.arange(n)/SR; f = np.clip(420/(1+area*.12), 80, 420); return .8*np.sin(2*np.pi*f*t)*np.exp(-t*55)+.5*bp(R.normal(size=n), 700, 4200)*np.exp(-t*90)
def clink(k):
    n = int(.5*SR); t = np.arange(n)/SR; f = 2750*(1+.16*(R.random()-.5)); return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*q) for r, a, q in ((1, .5, 13), (1.52, .4, 17), (2.31, .3, 24), (3.4, .18, 36)))*np.minimum(1, t/.0008)
def tear(d): n = int(d*SR); x = R.normal(size=n)*np.interp(np.arange(n), np.arange(0, n+140, 140), R.random(len(np.arange(0, n+140, 140)))**3*3); return bp(x, 900, 9000)*np.linspace(.5, 1.2, n)*np.minimum(1, (n-np.arange(n))/3000)
def snip(): n = int(.2*SR); t = np.arange(n)/SR; return bp(R.normal(size=n), 2600, 11000)*(np.exp(-((t-.05)/.03)**2)*.5+np.exp(-np.maximum(0, t-.1)*110)*(t > .1))+.12*np.sin(2*np.pi*3900*t)*np.exp(-np.maximum(0, t-.1)*50)*(t > .1)
lc = lt = ls = -1
for e in sorted(json.load(open(sys.argv[1])), key=lambda e: e['b'] if e['drop'] else e['a']):
    t = e['b'] if e['drop'] else e['a']; g = R.uniform(.75, 1.1); pan = R.uniform(-.35, .35)
    if e['a'] < .3 or t > DUR: continue
    if e['coin']:
        t = e['b'] if e['b']-e['a'] < .5 else e['a']
        if abs(t-lc) > .035: put(fx, clink(0), t-.02, .1*g, pan); lc = t
    elif e['drop']:
        if t-lt > .03: put(fx, tap(e['area']), t-.03, (.26 if e['area'] > 6 else .17)*g, pan); lt = t
    elif t-ls > .05:
        big = e['area'] > 60; put(fx, slide(min(.75, e['b']-e['a']), min(e['area'], 40), big), t, (.34 if big else .1+.012*min(e['area'], 10))*g*min(1, .4+e['d']/8), pan); ls = t
        if not e['out'] and e['area'] > 3 and e['d'] > 2: put(fx, tap(e['area']), e['b']-.05, .1*g, pan)
for i in range(33): put(fx, clink(0), .5+i*.045, .06, R.uniform(-.5, .5))
for i in range(14): put(fx, clink(0), 2.98+.03*i, .07, -.6+i*.09)          # the ball goes through the year
for t in (3.3, 3.55, 3.72): put(fx, tap(9), t, .3)
put(fx, slide(.7, 40, True), 4.3, .3)
put(fx, slide(1.9, 6), 7.75, .1); put(fx, tap(3), 9.72, .3); put(fx, tear(.5), 10.4, .5); put(fx, slide(.4, 30, True), 10.6, .3)
put(fx, tap(5), 13.45, .35); put(fx, slide(.9, 3), 15.9, .14); put(fx, slide(.8, 3), 20.2, .14); put(fx, slide(.4, 5), 25.55, .32); [put(fx, clink(0), 25.75+i*.05, .08) for i in range(5)]
put(fx, slide(.7, 40, True), 28.05, .4); put(fx, snip(), 31.5, .75); put(fx, snip(), 33.35, .3); [put(fx, snip(), 33.7+i*.17, .45, .6-i*.3) for i in range(5)]
sea = lpf(R.normal(size=int(4.2*SR)), 1500)*(.5+.5*np.sin(np.linspace(0, 3*np.pi, int(4.2*SR)))**2)*np.minimum(1, np.minimum(np.arange(int(4.2*SR)), np.arange(int(4.2*SR))[::-1])/14000); put(fx, sea, 45.9, .12)
pl = lpf(R.normal(size=int(2.2*SR)), 700)*np.sin(np.linspace(0, np.pi, int(2.2*SR)))**2; put(fx, pl, 41.0, .22, -.2)
[put(fx, tap(.4), 55.75+i*.13, .22) for i in range(6)]
put(fx, slide(.95, 30, True), 65.25, .55); [put(fx, tap(2+R.random()*6), 65.4+i*.05, .16, -.6+i*.07) for i in range(17)]
put(fx, slide(.33, 40, True), 87.75, .55); [put(fx, tap(4), 87.9+i*.13, .2-.04*i) for i in range(4)]
put(fx, slide(1.4, 3), 92.35, .2); t = np.arange(int(.5*SR))/SR; put(fx, np.sin(2*np.pi*(52*t+5*(1-np.exp(-t*16))))*np.exp(-t*8), 94.12, .75); put(fx, tap(20), 94.12, .5); put(fx, tap(1), 96.12, .4); put(fx, clink(0)*.5, 96.14, .12)
put(fx, slide(1.5, 8), 97.0, .3); [put(fx, slide(.3, 12), 98.62+i*.045, .2, (-1)**i*.4) for i in range(8)]
t = np.arange(int(1.6*SR))/SR; put(fx, sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*q) for f, a, q in ((620, .4, 6), (1410, .3, 8), (2330, .2, 11), (3480, .1, 15))), 108.08, .16)
put(fx, slide(.6, 40, True), 112.75, .4)

ir = R.normal(size=(int(.9*SR), 2))*np.exp(-np.arange(int(.9*SR))/SR*6.5)[:, None]; ir = np.stack([bp(ir[:, k], 250, 6000) for k in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
rev = lambda x: np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1)
mus = mus+.28*rev(mus); fx = fx+.12*rev(fx)
w = wave.open('work/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16)/32768.; v = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), v); vo = np.zeros(len(mus)); vo[:len(v)] = v[:len(vo)]
env = np.sqrt(np.maximum(0, sosfilt(butter(1, 3.2, 'low', fs=SR, output='sos'), vo**2))); duck = 1-.62*np.clip(env/.045, 0, 1); duck = lpf(np.r_[duck[int(.12*SR):], np.ones(int(.12*SR))], 3, 1)
rms = lambda x: np.sqrt((x[np.abs(x) > 1e-3]**2).mean()); mus *= .046/rms(mus); fx *= .9*np.abs(vo).max()*.62/np.abs(fx).max()
mix = mus*duck[:, None]*.9+fx*(.35+.65*duck)[:, None]+(vo+.03*rev(np.stack([vo, vo], 1))[:, 0])[:, None]*.98
mix = mix[:N]; mix[-int(1.2*SR):] *= np.linspace(1, 0, int(1.2*SR))[:, None]**1.5; mix = np.tanh(mix*1.05/np.abs(mix).max()*1.12)/np.tanh(1.176)*.97
with wave.open(sys.argv[2], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix*32767).astype(np.int16).tobytes())
seg = lambda a, b: (20*np.log10(rms((mus*duck[:, None])[int(a*SR):int(b*SR)])), 20*np.log10(rms(vo[int(a*SR):int(b*SR)])))
print('music vs voice dB', [tuple(round(float(q), 1) for q in seg(a, b)) for a, b in ((2, 9), (12, 25), (35, 45), (51, 56), (75, 87), (99, 105))])
