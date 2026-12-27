# Cuts the narrator's takes into one track per story, leaves room for the countdown, and writes when
# each word is said to cues.js, which is what the pictures and the captions are timed to.
#   uv run --no-project --python 3.12 --with numpy python voice.py
import json, subprocess, wave, numpy as np
SR = 48000; LEAD = .12; COUNT = 3.0
# story: take, first word, last word before the countdown, last word of all, seconds on the last page
S = {1: (2, 0, 141, 141, 2.9), 2: (1, 142, 256, 289, 2.6), 3: (2, 290, 412, 412, 2.9),
     4: (4, 0, 147, 147, 2.9), 5: (4, 148, 271, 271, 2.9), 6: (4, 272, 404, 404, 2.9), 7: (4, 405, 535, 535, 2.9), 8: (4, 536, 633, 660, 2.6),
     9: (8, 0, 85, 85, -2.45),  # no countdown: it stops a moment after the last word
     10: (110, 0, 101, 101, -2.45), 11: (8, 170, 241, 241, -2.45),  # Did you eat? (take 110: a new opening joined to words 96 to 169 of take 8), and what a remittance is
     12: (8, 242, 284, 326, .6), 13: (8, 327, 335, 385, .6),  # $0 fee or $3.99 fee?, and zero fees means it's free: both count down
     14: (14, 0, 66, 66, -2.45), 15: (14, 67, 134, 134, -2.45), 16: (14, 135, 221, 221, -2.45),  # You have ten minutes, Is the rate good today?, Mid-market rate
     17: (14, 222, 238, 273, .6), 18: (14, 274, 292, 338, .6),  # A $5 fee on $50, and Every company uses the same rate: both count down
     19: (15, 0, 77, 77, -2.45), 20: (15, 78, 149, 149, -2.45), 21: (15, 150, 229, 229, -2.45),  # The new friend, We don't need anything, Exchange-rate markup
     22: (15, 230, 265, 303, .6), 23: (15, 304, 320, 359, .6),  # Which took more, and "Sent" means they can spend it: both count down
     24: (15, 360, 436, 436, -2.45), 25: (15, 437, 494, 494, -2.45),  # The wrong number text, and Your cousin bought a house
     95: (11, 73, 111, 111, -2.2), 96: (11, 29, 72, 72, -2.2), 97: (11, 0, 28, 28, -2.2),  # endings: type in a receipt, let the app compare, the word list
     98: (9, 0, 42, 42, -2.2),  # the ending about the app's scam check, for scam videos
     99: (5, 21, 44, 44, -2.35)}  # 99 is the outro: no countdown, so the page ends a second after the last word
FIX = {'300': '$300', '10': 'ten', 'India.': 'India,', '$97': '97', 'OK,': 'Okay,', 'OK.': 'Okay...', 'posted,': 'posted', 'deal,': 'deal.'}
FIXN = {10: {17: 'like,'}, 14: {29: 'hurry,', 41: 'stop.', 42: 'And', 45: 'bank,'}, 15: {109: 'deal,', 121: 'never,', 130: 'Yeah,', 131: 'Dad,'},  # a number is one word of the take, spelled like the script
        16: {145: 'up,', 162: 'And,', 173: 'them,', 174: 'and'}, 17: {'10': '10', '10%.': '10%!', 241: 'And,', 259: "you'd"},
        18: {292: 'mean.', 293: 'False!', 302: 'was,', 303: 'like,', 305: 'rate,'},
        19: {9: 'online,', 13: 'nice,', 22: 'met,', 38: 'but...', 39: 'And', 51: 'friend,'}, 20: {89: 'her,', 120: 'it,'}, 21: {192: 'rate,', 201: 'worse.', 202: 'And', 213: '-rate'},
        22: {247: '20,', 252: '19.40.', 261: 'fee,', 268: 'rate!', 298: 'fun.', 299: 'And'}, 23: {306: 'sent,', 307: 'so', 313: 'Like,', 336: 'somewhere,'},
        24: {380: 'Oh', 385: 'sorry!', 388: 'kind,', 405: 'people,'}, 25: {444: 'it,', 445: "that's", 460: 'apartment,', 464: 'chair,', 465: 'like,', 466: 'Wow,', 469: 'Mom.', 486: 'forty'},
        9: {'200.': '$200.'}, 12: {'$399': '$3.99'}, 97: {'apps': "app's"}, 98: {'Remit': 'RemitBridge,', 'Bridge,': ''}}  # only in one story
out = {}
for n, (k, a, c, z, tail) in S.items():
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'work/take{k}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    W = json.load(open(f'work/take{k}.json')); t0 = max(0, W[a][0]-.1)
    def quiet(i):  # the softest spot between word i and the next one
        lo = int((W[i][1]-.05)*SR); hi = int((W[i+1][0]+.12)*SR) if i+1 < len(W) else len(x); q = int(.03*SR)
        e = [np.square(x[j:j+q]).sum() for j in range(lo, max(lo+1, hi-q), q//2)]; return (lo+int(np.argmin(e))*(q//2)+q//2)/SR if i+1 < len(W) else len(x)/SR
    first = quiet(a-1) if a else 0
    if n > 3:  # start right on the first word: nobody waits through a second of silence
        loud = np.sqrt(np.convolve(x[int(first*SR):int((W[a+1][1]+.3)*SR)]**2, np.ones(480)/480, 'same')); first = max(0, first+int(np.argmax(loud > .12*loud.max()))/SR-.05)
    t0 = first; e1 = quiet(c); L = lambda t, s: round(t-t0+LEAD+s, 2)
    piece = lambda p, q: (lambda y: (y.__setitem__(slice(0, 240), y[:240]*np.linspace(0, 1, 240)), y.__setitem__(slice(-480, None), y[-480:]*np.linspace(1, 0, 480)), y)[2])(x[int(p*SR):int(q*SR)].copy())
    count = L(W[c][1], 0)+.35; shift = 0
    y = [np.zeros(int(LEAD*SR), np.float32), piece(t0, e1)]
    if z > c: shift = count+COUNT+.15-L(W[c+1][0], 0); y += [np.zeros(int((shift)*SR), np.float32), piece(e1, quiet(z))]
    words = []
    for i in range(a, z+1):
        s = shift if i > c else 0; w = FIXN.get(n, {}).get(i) or FIXN.get(n, {}).get(W[i][2]) or FIX.get(W[i][2], W[i][2])
        if w.startswith((',000', '-market', '-rate', '%')): words[-1][1] = L(W[i][1], s); words[-1][2] += w; continue
        words.append([max(0, L(W[i][0], s)), L(W[i][1], s), w, i])
    end = (words[-1][1]+.3) if z > c else count+COUNT; dur = round(end+tail, 2)
    v = np.concatenate(y); v = np.r_[v, np.zeros(max(0, int(dur*SR)-len(v)), np.float32)][:int(dur*SR)]; v *= .8/np.abs(v).max()
    with wave.open(f'work/voice{n}.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((v*32767).astype(np.int16).tobytes())
    out[n] = dict(words=words, count=round(count, 2), end=round(end, 2), dur=dur); print(n, 'count', round(count, 2), 'end', round(end, 2), 'dur', dur)
open('cues.js', 'w').write('// Written by voice.py: [start, end, word, its number in the take]. count: when 3-2-1 starts. end: when the last page comes.\nexport const CUES = '+json.dumps(out)+';\n')
json.dump(out, open('work/cues.json', 'w'))
