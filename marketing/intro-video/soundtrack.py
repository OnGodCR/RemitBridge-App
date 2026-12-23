"""The intro's soundtrack, synthesized from scratch (no samples, nothing to license).

120 bpm, A minor, 50 seconds, timed to the scenes in index.html.
    uv run --with numpy python marketing/intro-video/soundtrack.py out.wav
"""
import sys
import wave

import numpy as np

SR, T = 48000, 50
N = SR * T
rng = np.random.default_rng(7)
dry = np.zeros((N, 2))
wet = np.zeros((N, 2))  # sent to the reverb
music = np.zeros((N, 2))  # ducked by the kick


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(bus, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    x = x[: max(0, N - i)]
    bus[i : i + len(x), 0] += x * gain * np.sqrt((1 - pan) / 2)
    bus[i : i + len(x), 1] += x * gain * np.sqrt((1 + pan) / 2)


def tt(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cut):
    f = np.fft.rfft(x)
    w = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f / np.sqrt(1 + (w / cut) ** 6), len(x))


def highpass(x, cut):
    return x - lowpass(x, cut)


def fade(x, a=0.005, r=0.02):
    n, m = int(a * SR), int(r * SR)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[-m:] *= np.linspace(1, 0, m)
    return x


def saw(f, d, cut, voices=5, spread=0.007):
    t = tt(d)
    return lowpass(sum(((t * f * (1 + spread * (v - voices // 2) / voices) + rng.random()) % 1) * 2 - 1 for v in range(voices)) / voices, cut)


def piano(m, d=2.5):
    t = tt(d)
    return fade(sum(np.sin(2 * np.pi * hz(m) * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.2 + 0.9 * k)) / k**1.5 for k in range(1, 8)), 0.004, 0.2)


def pad(notes, d, cut=900):
    return fade(sum(saw(hz(m), d, cut) for m in notes) / len(notes), min(0.8, d / 3), min(0.8, d / 3))


def kick():
    t = tt(0.4)
    return fade(np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 38)))) * np.exp(-t * 9) + 0.25 * rng.normal(size=len(t)) * np.exp(-t * 300), 0.001)


def clap():
    t = tt(0.25)
    e = sum(np.where(t > q, np.exp(-(t - q) * 45), 0) for q in (0, 0.011, 0.023))
    return highpass(rng.normal(size=len(t)), 1100) * e * 0.4


def hat(d=0.05):
    t = tt(d)
    return highpass(rng.normal(size=len(t)), 7500) * np.exp(-t * 4 / d) * 0.5


def boom(d=2.6):
    t = tt(d)
    return fade(np.tanh(2 * np.sin(2 * np.pi * (34 * t + 7 * (1 - np.exp(-t * 9)))) * np.exp(-t * 1.9)) + lowpass(rng.normal(size=len(t)), 900) * np.exp(-t * 5), 0.001, 0.2)


def whoosh(d, up=True):
    t = tt(d)
    e = (t / d) ** 2.5 if up else (1 - t / d) ** 2.5
    n = rng.normal(size=len(t))
    k = t / d if up else 1 - t / d
    return fade((lowpass(n, 700) * (1 - k) * 2 + highpass(n, 2500) * k * 0.6) * e, 0.005, 0.01)


def pop(f=500):
    t = tt(0.12)
    return fade(np.sin(2 * np.pi * (f * t + f * 2.2 * t * t)) * np.exp(-t * 28), 0.002)


# --- 0 to 14: quiet. Pad, a lonely piano, and a crunch for each piece that breaks off.
CHORDS = [(45, 60, 64, 69), (41, 60, 65, 69), (48, 60, 64, 67), (43, 59, 62, 67)]  # Am F C G
for b in range(5):
    add(wet, pad(CHORDS[[0, 1, 2, 3, 0][b]], 3.6), b * 2.8, 0.34)
for at, m in [(1, 76), (1.5, 72), (2.5, 69), (3.25, 71), (4, 72), (4.5, 76), (5.5, 74), (6.5, 72), (7.5, 69), (8.5, 72), (9.5, 71), (10.5, 67), (11.5, 69), (12.5, 64)]:
    add(wet, piano(m), at, 0.42, 0.25 * np.sin(at))
    add(dry, piano(m), at, 0.16)
add(dry, pop(620), 4.4, 0.4)


def cross(t):  # the coin's position on the bridge, as in index.html
    k = np.clip((t - 6.5) / 5.5, 0, 1)
    e = 4 * k**3 if k < 0.5 else 1 - (-2 * k + 2) ** 3 / 2
    return k + (e - k) * 0.35


grid = np.linspace(6.5, 12, 5501)
pos = np.array([cross(x) for x in grid])
for i, u in enumerate((0.24, 0.36, 0.48, 0.6, 0.72, 0.84)):
    at = grid[np.argmax(pos >= u)]
    t = tt(0.3)
    add(dry, fade(lowpass(rng.normal(size=len(t)), 1800) * np.exp(-t * 26) * 1.2 + np.sin(2 * np.pi * (150 - i * 9) * t) * np.exp(-t * 15), 0.001), at, 0.5, -0.5 + u)
    t = tt(0.5)
    add(wet, fade(lowpass(rng.normal(size=len(t)), 2400) * np.exp(-t * 9), 0.02), at + 0.62, 0.16, -0.5 + u)

# --- 14 to 20: twelve ticks, each lower, then the light goes out.
for i in range(12):
    t = tt(0.2)
    f = 1300 * 0.945**i
    add(dry, fade(np.sin(2 * np.pi * f * t) * np.exp(-t * 34) + 0.5 * lowpass(rng.normal(size=len(t)), 3000) * np.exp(-t * 90), 0.001), 14 + i * 0.25, 0.32, 0.3 * (-1) ** i)
    add(dry, fade(np.sin(2 * np.pi * 62 * t) * np.exp(-t * 14), 0.002), 14 + i * 0.25, 0.3 + 0.03 * i)
add(wet, pad((33, 45, 57, 60, 64), 6, 600), 14, 0.42)
add(wet, boom(), 17, 0.3)
for at, m in [(17.3, 64), (18.1, 60), (19, 57)]:
    add(wet, piano(m, 3), at, 0.55)

# --- 20 to 24: near silence, a heartbeat, two blinks, then the riser.
for at in (20.1, 21, 22, 22.75, 23.25):
    for off, k in ((0, 0.65), (0.17, 0.4)):
        t = tt(0.25)
        add(dry, fade(np.sin(2 * np.pi * 52 * t) * np.exp(-t * 17), 0.004), at + off, k)
add(wet, pop(900), 22.6, 0.4)
add(wet, pop(1200), 23.1, 0.3)
add(dry, whoosh(1.3), 22.65, 0.5)

# --- 24 to 45: the beat.
KICKS = []
add(dry, boom(), 24.2, 0.85)
for bar in range(10):  # two seconds a bar, 24 to 44
    a = 24 + bar * 2
    ch = CHORDS[bar % 4]
    root = ch[0] - 12
    for q in range(4):
        KICKS.append(a + q * 0.5)
        if q % 2:
            add(dry, clap(), a + q * 0.5, 0.5)
            add(wet, clap(), a + q * 0.5, 0.12)
        add(dry, hat(0.13), a + q * 0.5 + 0.25, 0.3, 0.2)
    for s in range(16):
        add(dry, hat(), a + s * 0.125, 0.1 + 0.07 * (s % 2), -0.3)
        if s % 4:  # the bass answers the kick
            d = 0.12
            b = np.tanh(2.5 * saw(hz(root), d, 480, 3)) + 0.8 * np.sin(2 * np.pi * hz(root) * tt(d))
            add(music, fade(b, 0.003, 0.02), a + s * 0.125, 0.36)
    for s in (0, 0.75, 1.5):
        for m in ch[1:]:
            add(music, fade(saw(hz(m + 12), 0.34, 3600) * np.exp(-tt(0.34) * 7), 0.003), a + s, 0.32, 0.4 * np.sin(m))
            add(wet, fade(saw(hz(m + 12), 0.34, 3000) * np.exp(-tt(0.34) * 7), 0.003), a + s, 0.1)
    if bar >= 1:
        hook = [81, 84, 88, 84, 83, 79, 76, 79] if bar % 2 else [76, 81, 84, 81, 88, 86, 84, 81]
        for s, m in enumerate(hook):
            t = tt(0.22)
            lead = fade(np.sign(np.sin(2 * np.pi * hz(m) * t)) * 0.4 * np.exp(-t * 9), 0.003)
            add(music, lowpass(lead, 4200), a + s * 0.25, 0.2, 0.35 * (-1) ** s)
            add(wet, lowpass(lead, 3200), a + s * 0.25, 0.1)
for at in KICKS:
    add(dry, kick(), at, 0.8)

# The shades: whistle down, slam, glint.
t = tt(0.5)
add(dry, fade(np.sin(2 * np.pi * (1500 * t - 1100 * t * t)) * 0.5, 0.02), 25.5, 0.18)
add(dry, boom(1.2), 26, 0.5)
for k, m in enumerate((93, 97, 100, 105)):
    add(wet, piano(m, 1.4), 26.3 + k * 0.045, 0.32)
# Cuts, scans and pops.
for at in (30, 34, 38, 42):
    add(dry, whoosh(0.5), at - 0.5, 0.32)
    add(dry, whoosh(0.7, up=False), at, 0.22)
for at in (30, 34, 38):
    add(dry, pop(480), at + 0.6, 0.45, 0.2)
for at in (34.9, 38.9):
    add(dry, pop(700), at, 0.4)
t = tt(1.4)
add(wet, fade(np.sin(2 * np.pi * (700 + 260 * np.sin(2 * np.pi * t / 1.4)) * t) * 0.12, 0.1, 0.2), 30.8, 0.5)

# --- 44.4 to 50: home. Lights on, then a C major landing.
for k, m in enumerate((72, 76, 79, 84, 88)):
    add(wet, piano(m, 3), 44.4 + k * 0.06, 0.4, 0.15 * k - 0.3)
add(dry, whoosh(0.9), 44.8, 0.3)
add(dry, boom(), 45.7, 0.6)
final = pad((36, 48, 60, 64, 67, 72, 76), 4.3, 2600)
add(wet, final, 45.7, 0.5)
add(dry, final, 45.7, 0.3)
for at, m in [(45.75, 84), (46.25, 88), (46.75, 91), (47.25, 96)]:
    add(wet, piano(m, 2.5), at, 0.35)
for at, f in ((47.3, 600), (47.6, 760), (48.8, 1100)):
    add(dry, pop(f), at, 0.4)

# --- Mix: duck the music under the kick, add a hall, soft-clip, normalize.
duck = np.ones(N)
for at in KICKS:
    i = int(at * SR)
    n = int(0.28 * SR)
    duck[i : i + n] = np.minimum(duck[i : i + n], np.linspace(0.25, 1, n))
t = tt(2.4)
size = N + len(t)
hall = np.zeros((N, 2))
for c in range(2):
    ir = lowpass(rng.normal(size=len(t)), 5000) * np.exp(-t * 2.6)
    ir /= np.sqrt((ir**2).sum())
    hall[:, c] = np.fft.irfft(np.fft.rfft(wet[:, c], size) * np.fft.rfft(ir, size), size)[:N]
mix = dry + music * duck[:, None] + wet * 0.75 + hall * 0.55
# The sad act sits well under the drop, so the drop lands.
mix *= np.interp(np.arange(N) / SR, [0, 13.5, 14.5, 23.9, 24], [0.36, 0.36, 0.6, 0.75, 1])[:, None]
mix = np.tanh(mix * 0.95)
mix *= 0.89 / np.abs(mix).max()
mix[-int(0.5 * SR) :] *= np.linspace(1, 0, int(0.5 * SR))[:, None]
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
