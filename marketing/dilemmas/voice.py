# Cuts the narrator's takes into one track per story, leaves room for the countdown, and writes when
# each word is said to cues.js, which is what the pictures and the captions are timed to.
#   uv run --no-project --python 3.12 --with numpy python voice.py
import difflib, json, os, re, subprocess, wave, numpy as np
SR = 48000; LEAD = .12; COUNT = 3.0
# story: take, first word, last word before the countdown, last word of all, seconds on the last page
S = {1: (2, 0, 141, 141, 2.9), 2: (1, 142, 256, 289, 2.6), 3: (2, 290, 412, 412, 2.9),
     4: (4, 0, 147, 147, 2.9), 5: (4, 148, 271, 271, 2.9), 6: (4, 272, 404, 404, 2.9), 7: (4, 405, 535, 535, 2.9), 8: (4, 536, 633, 660, 2.6),
     9: (8, 0, 85, 85, -2.45),  # no countdown: it stops a moment after the last word
     10: (110, 0, 101, 101, -2.45), 11: (8, 170, 241, 241, -2.45),  # Did you eat? (take 110: a new opening joined to words 96 to 169 of take 8), and what a remittance is
     12: (8, 242, 284, 326, .6), 13: (8, 327, 335, 385, .6),  # $0 fee or $3.99 fee?, and zero fees means it's free: both count down
     14: (14, 0, 66, 66, -2.45), 15: (14, 67, 134, 134, -2.45), 16: (14, 135, 221, 221, -2.45),  # You have ten minutes, Is the rate good today?, Mid-market rate
     17: (14, 222, 238, 273, .6), 18: (14, 274, 292, 338, .6),  # A $5 fee on $50, and Every company uses the same rate: both count down
     19: (18, 0, 141, 141, -2.45), 20: (18, 142, 267, 267, -2.45), 21: (18, 268, 401, 401, -2.45),  # The new friend, We don't need anything, Exchange-rate markup (explained properly, take 18)
     22: (18, 402, 467, 514, .6), 23: (18, 515, 541, 608, .6),  # Which took more, and "Sent" means they can spend it: both count down
     24: (18, 609, 736, 736, -2.45), 25: (18, 737, 840, 840, -2.45),  # The wrong number text, and Your cousin bought a house
     95: (11, 73, 111, 111, -2.2), 96: (11, 29, 72, 72, -2.2), 97: (11, 0, 28, 28, -2.2),  # endings: type in a receipt, let the app compare, the word list
     98: (9, 0, 42, 42, -2.2),  # the ending about the app's scam check, for scam videos
     99: (5, 21, 44, 44, -2.35)}  # 99 is the outro: no countdown, so the page ends a second after the last word
FIX = {'300': '$300', '10': 'ten', 'India.': 'India,', '$97': '97', 'OK,': 'Okay,', 'OK.': 'Okay...', 'posted,': 'posted', 'deal,': 'deal.'}
FIXN = {10: {17: 'like,'}, 14: {29: 'hurry,', 41: 'stop.', 42: 'And', 45: 'bank,'}, 15: {109: 'deal,', 121: 'never,', 130: 'Yeah,', 131: 'Dad,'},  # a number is one word of the take, spelled like the script
        16: {145: 'up,', 162: 'And,', 173: 'them,', 174: 'and'}, 17: {'10': '10', '10%.': '10%!', 241: 'And,', 259: "you'd"},
        18: {292: 'mean.', 293: 'False!', 302: 'was,', 303: 'like,', 305: 'rate,'},
        21: {317: 'India.'}, 22: {457: '19.40.', 481: '$3.'},
        9: {'200.': '$200.'}, 12: {'$399': '$3.99'}, 97: {'apps': "app's"}, 98: {'Remit': 'RemitBridge,', 'Bridge,': ''}}  # only in one story
# A take read from work/say/<name>.txt gets its captions from the script, so nothing whisper misheard ends up on screen. Numbers stay as digits ($300, 95).
SAY = {18: 'take17'}
def script(k, W):
    n = lambda t: re.sub(r"[^a-z0-9' ]", ' ', t.lower().replace('\u2019', "'").replace('-', ' ')).split()
    D = open(f'work/say/{SAY.get(k, f"take{k}")}.txt').read().replace('"', '').split(); S1 = [(t, j) for j, d in enumerate(D) for t in n(d)]; H = [(t, i) for i, x in enumerate(W) for t in n(x[2])]
    for o, a, b, c, d in difflib.SequenceMatcher(None, [t for t, _ in S1], [t for t, _ in H], autojunk=False).get_opcodes():
        if o == 'equal' or (o == 'replace' and b-a == d-c and not any(t[0].isdigit() for t, _ in H[c:d])):
            for (_, j), (_, i) in zip(S1[a:b], H[c:d]): W[i][3:] = W[i][3:]+[j]
    seen = set()
    for x in W:
        J = [j for j in x[3:] if j not in seen]
        if x[3:]: x[2] = ' '.join(D[j] for j in dict.fromkeys(J)); seen.update(J)
        x[3:] = []
    return W
out = {}
for n, (k, a, c, z, tail) in S.items():
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'work/take{k}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    W = json.load(open(f'work/take{k}.json')); W = script(k, W) if k > 17 and k < 90 else W; t0 = max(0, W[a][0]-.1)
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
        if not w and n > 18 and n < 95: words[-1][1] = L(W[i][1], s); continue  # the second half of exchange-rate
        if w.startswith((',000', '-market', '-rate', '%')): words[-1][1] = L(W[i][1], s); words[-1][2] += w; continue
        words.append([max(0, L(W[i][0], s)), L(W[i][1], s), w, i])
    end = (words[-1][1]+.3) if z > c else count+COUNT; dur = round(end+tail, 2)
    v = np.concatenate(y); v = np.r_[v, np.zeros(max(0, int(dur*SR)-len(v)), np.float32)][:int(dur*SR)]; v *= .8/np.abs(v).max()
    with wave.open(f'work/voice{n}.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((v*32767).astype(np.int16).tobytes())
    out[n] = dict(words=words, count=round(count, 2), end=round(end, 2), dur=dur); print(n, 'count', round(count, 2), 'end', round(end, 2), 'dur', dur)
open('cues.js', 'w').write('// Written by voice.py: [start, end, word, its number in the take]. count: when 3-2-1 starts. end: when the last page comes.\nexport const CUES = '+json.dumps(out)+';\n')
json.dump(out, open('work/cues.json', 'w'))
