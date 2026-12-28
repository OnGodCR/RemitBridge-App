"""Makes the quiet instrumental under one of Angad's videos (D297). effects.py mixes it in when the day's file has MUSIC = 'warm' or 'curious'.

Everything is written and played here (a soft piano, a pad, a bass and, for 'curious', a light beat), so nothing needs a license.
'warm' is slow and gentle, for the sincere ones. 'curious' moves along, for the ones that explain something."""
import numpy as np
SR = 48000
hz = lambda q: 440*2**((q-69)/12)
def piano(q, s, soft=.5):
    t = np.arange(int(s*SR))/SR; f = hz(q); y = np.zeros(len(t))
    for h, a in enumerate((1, .42*soft+.1, .2*soft, .1*soft, .045*soft), 1): y += a*np.sin(2*np.pi*f*h*(1+.0003*h*h)*t+h)*np.exp(-t*(1.1+.55*h)*(f/260)**.35)
    return y*np.minimum(1, t/.006)*np.clip((s-t)/.12, 0, 1)
def pad(q, s):
    t = np.arange(int(s*SR))/SR; y = sum(np.sin(2*np.pi*hz(q)*d*t+i) for i, d in enumerate((.9975, 1, 1.0025)))/3+.12*np.sin(4*np.pi*hz(q)*t)
    return y*np.clip(t/1.1, 0, 1)*np.clip((s-t)/1.1, 0, 1)
def bass(q, s): t = np.arange(int(s*SR))/SR; return (np.sin(2*np.pi*hz(q)*t)+.18*np.sin(4*np.pi*hz(q)*t))*np.exp(-t*1.3)*np.minimum(1, t/.015)*np.clip((s-t)/.1, 0, 1)
MOOD = {'warm': (72, [(53, 57, 60, 64), (55, 59, 62, 67), (52, 55, 59, 64), (57, 60, 64, 67)], (0, 2, 3, 1, 2, 3, 2, 1)),
        'curious': (92, [(48, 55, 59, 64), (45, 52, 57, 60), (50, 53, 57, 60), (43, 50, 55, 59)], (0, 2, 1, 3, 2, 1, 3, 2))}
TUNE = {'warm': [(0, 72, 2), (2.5, 76, 1.5), (4, 74, 3), (8, 71, 2), (10.5, 74, 1.5), (12, 72, 3.5)], 'curious': [(1.5, 76, .5), (2, 79, 1), (5.5, 76, .5), (6, 74, 1.5), (9.5, 77, .5), (10, 76, 1), (13.5, 74, .5), (14, 71, 1.5)]}
def make(length, mood, seed=5):
    bpm, chords, arp = MOOD[mood]; b = 60/bpm; rng = np.random.default_rng(seed); out = np.zeros(int((length+4)*SR)); n = 0
    def put(y, t, g): s = int(max(0, t)*SR); e = min(len(out), s+len(y)); out[s:e] += y[:e-s]*g if e > s else 0
    while n*4*b < length:
        c = chords[n % 4]; at = n*4*b; hum = lambda: rng.normal(0, .006)
        [put(pad(q+12, 4*b+1), at, .05) for q in c[1:]]; put(bass(c[0]-12, 3.6*b), at, .22)
        for k in range(8): put(piano(c[arp[k]]+12, 1.9*b, .35), at+k*b/2+hum(), (.13 if k % 4 == 0 else .085)*rng.uniform(.88, 1.08))
        if mood == 'curious':
            for k in (1, 3): h = rng.standard_normal(int(.06*SR)); h = np.diff(h, prepend=0)*np.exp(-np.arange(len(h))/SR*70); put(h, at+k*b, .025)
        n += 1
    tune = TUNE[mood]; rounds = int(length/(16*b))+1
    for r in range(rounds):
        if r % 2 == 0 and r: continue  # the tune rests every other time round
        [put(piano(q, d*b+.8, .6), (r*16+x)*b, .12) for x, q, d in tune]
    wet = out.copy()  # a small room, so it doesn't sound like it's inside the phone
    for d, g in ((.031, .28), (.047, .22), (.073, .17), (.113, .12)): k = int(d*SR); wet[k:] += out[:-k]*g
    f = np.fft.rfft(wet); w = np.fft.rfftfreq(len(wet), 1/SR); wet = np.fft.irfft(f/(1+(w/3800)**4)/(1+(70/np.maximum(w, 1))**4), len(wet))[:int(length*SR)]
    t = np.arange(len(wet))/SR; wet *= np.clip(t/.8, 0, 1)*np.clip((length-t)/1.6, 0, 1); return wet/np.sqrt(np.mean(wet**2))
def under(voice, mood, quiet=-32, open_=-26):
    """The music at a level that drops while he talks: `quiet` and `open_` are its loudness in dB."""
    y = make(len(voice)/SR, mood); step = SR//50; e = np.sqrt(np.add.reduceat(voice**2, np.arange(0, len(voice), step))/step); talk = (e > .012).astype(float)
    k = np.ones(25)/25; talk = np.convolve(np.pad(talk, 12, mode='edge'), k, 'valid'); g = quiet+(open_-quiet)*(1-np.clip(talk*1.4, 0, 1)); return y*10**(np.interp(np.arange(len(voice)), np.arange(len(g))*step, g)/20)
