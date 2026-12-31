"""The launch video's sound, made from scratch (no samples, nothing to license). 120 bpm, 20 seconds.

    python3 soundtrack.py out.wav        (needs numpy)
"""
import sys
import wave

import numpy as np

SR, T = 48000, 20
N = SR * T
rng = np.random.default_rng(7)
dry, wet, music = (np.zeros((N, 2)) for _ in range(3))


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(bus, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    x = x[: max(0, N - i)]
    bus[i : i + len(x), 0] += x * gain * np.sqrt((1 - pan) / 2)
    bus[i : i + len(x), 1] += x * gain * np.sqrt((1 + pan) / 2)


def low(x, cut):
    f = np.fft.rfft(x)
    return np.fft.irfft(f / np.sqrt(1 + (np.fft.rfftfreq(len(x), 1 / SR) / cut) ** 6), len(x))


def high(x, cut):
    return x - low(x, cut)


def fade(x, a=0.004, r=0.03):
    n, m = int(a * SR), int(r * SR)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[-m:] *= np.linspace(1, 0, m)
    return x


def pluck(m, d=0.7):  # a small marimba
    t = tt(d)
    f = hz(m)
    return fade(np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26) + 0.12 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 11), 0.002)


def bass(m, d=0.36):
    t = tt(d)
    return fade(np.tanh(1.6 * np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t)) * np.exp(-t * 4), 0.004, 0.05)


def pad(notes, d):
    t = tt(d)
    return fade(sum(np.sin(2 * np.pi * hz(m) * t + k) + 0.4 * np.sin(2 * np.pi * hz(m) * 1.004 * 2 * t) for k, m in enumerate(notes)) / len(notes), min(0.3, d / 3), min(0.5, d / 3))


def kick():
    t = tt(0.32)
    return fade(np.sin(2 * np.pi * (50 * t + 8 * (1 - np.exp(-t * 40)))) * np.exp(-t * 11), 0.001)


def snap():
    t = tt(0.16)
    return fade(high(rng.normal(size=len(t)), 1500) * np.exp(-t * 48) * 0.5, 0.001)


def hat():
    t = tt(0.05)
    return fade(high(rng.normal(size=len(t)), 8000) * np.exp(-t * 80) * 0.5, 0.001)


def slide(d, up=True):
    t = tt(d)
    k = t / d if up else 1 - t / d
    n = rng.normal(size=len(t))
    return fade((low(n, 900) * (1 - k) + 0.5 * high(low(n, 5000), 1500) * k) * np.sin(np.pi * t / d) ** 1.5, 0.01, 0.02)


def pop(f=520):
    t = tt(0.11)
    return fade(np.sin(2 * np.pi * (f * t + f * 2.2 * t * t)) * np.exp(-t * 30), 0.002)


def tick(f=1900):
    t = tt(0.04)
    return fade(np.sin(2 * np.pi * f * t) * np.exp(-t * 130), 0.0008, 0.005)


def pen(d):  # the marker across a line of the receipt
    t = tt(d)
    return fade(high(low(rng.normal(size=len(t)), 5200), 1700) * (0.6 + 0.4 * np.sin(2 * np.pi * 19 * t)), 0.03, 0.08)


CH = [(48, 64, 67, 71), (45, 60, 64, 67), (41, 60, 65, 69), (43, 59, 62, 67)]  # C Am F G
kicks = []
# 0 to 7: the receipt. Plucks and a soft pulse that thins out before the drop.
for bar, c in enumerate([1, 2, 1, 2]):
    a = bar * 2
    if a < 6:
        add(wet, pad(CH[c], 2.4), a, 0.2)
    for s, k in enumerate([1, 2, 3, 2, 1, 3, 2, 3]):
        at = a + s * 0.25
        if at < 6.5:
            add(wet, pluck(CH[c][k] + 12), at, 0.22, 0.4 * (-1) ** s)
            add(dry, pluck(CH[c][k] + 12), at, 0.1, 0.4 * (-1) ** s)
    if a < 6:
        add(music, bass(CH[c][0] - 12), a, 0.4)
        add(music, bass(CH[c][0] - 12), a + 1.25, 0.28)
add(dry, slide(0.6), 0.0, 0.35)
add(dry, pen(0.45), 1.0, 0.2, 0.4)
add(dry, slide(0.7), 3.35, 0.3)
for i in range(14):  # the number climbing
    add(dry, tick(1500 + 45 * i), 4.0 + 0.7 * (i / 14) ** 1.5, 0.12, -0.3)
for i in range(6):
    add(dry, tick(2150 + 45 * i), 4.9 + 0.45 * (i / 6) ** 1.5, 0.12, -0.3)
add(dry, pen(0.35), 3.9, 0.18, 0.4)
add(dry, pen(0.25), 4.9, 0.18, 0.4)
add(dry, pop(520), 4.12, 0.35)
add(dry, pop(620), 5.07, 0.35)
add(dry, slide(0.55), 6.5, 0.4)
# 7 to 19: the beat, in C.
for beat in range(24):
    at = 7 + beat * 0.5
    c = CH[(beat // 4) % 4]
    if at < 18.5:
        add(dry, kick(), at, 0.62)
        kicks.append(at)
        if beat % 2:
            add(dry, snap(), at, 0.45)
            add(wet, snap(), at, 0.12)
        add(dry, hat(), at + 0.25, 0.32, 0.25)
        add(dry, hat(), at + 0.375, 0.14, -0.25)
        add(music, bass(c[0] - 12, 0.3), at, 0.42)
        add(music, bass(c[0], 0.18), at + 0.25, 0.22)
        for s, k in enumerate([(1, 3), (2,), (3,), (2,)][beat % 4]):
            add(music, pluck(c[k] + 12), at + s * 0.25, 0.3, 0.3)
    if beat % 4 == 0 and at < 18:
        add(wet, pad(c[1:], 2.2), at, 0.17)
for a, notes in ((7, [76, 79, 84, 83, 79, 76]), (11, [72, 76, 77, 81, 79, 76]), (15, [76, 79, 84, 86, 88, 91])):  # a short tune
    for m, off in zip(notes, (0, 0.5, 0.75, 1.5, 2.0, 2.75)):
        add(wet, pluck(m, 1), a + off, 0.3, -0.2)
        add(dry, pluck(m, 1), a + off, 0.2, -0.2)
for at in (9.0, 13.5, 16.5):
    add(dry, slide(0.45), at - 0.3, 0.32)
add(dry, pop(700), 9.42, 0.28, 0.4)
add(dry, slide(0.3), 9.62, 0.2, 0.4)
for i in range(16):  # the list going by
    add(dry, tick(2600), 9.8 + i * 0.04, 0.05, 0.4)
add(dry, pop(760), 10.42, 0.32, 0.4)
for i in range(3):
    add(dry, tick(1300 + 120 * i), 11.15 + 0.15 * i, 0.26, 0.4)
add(dry, pop(400), 11.8, 0.3, 0.4)
for i in range(5):  # each detail covered
    t = tt(0.06)
    add(dry, fade(low(rng.normal(size=len(t)), 2200) * np.exp(-t * 60), 0.001), 14.0 + 0.1 * i, 0.4, 0.4)
add(dry, slide(0.45), 14.75, 0.26, 0.3)
add(dry, pop(620), 15.2, 0.3, 0.3)
# Home: one last C.
for k, m in enumerate((60, 64, 67, 72, 76, 84)):
    add(wet, pluck(m, 1.5), 18.5 + k * 0.03, 0.4, 0.12 * k - 0.3)
add(wet, pad((48, 60, 64, 67), 1.5), 18.5, 0.3)
add(dry, kick(), 18.5, 0.6)

duck = np.ones(N)
for at in kicks:
    i, n = int(at * SR), int(0.22 * SR)
    duck[i : i + n] = np.minimum(duck[i : i + n], np.linspace(0.45, 1, n))
t = tt(1.4)
hall = np.zeros((N, 2))
for c in range(2):
    ir = low(rng.normal(size=len(t)), 5000) * np.exp(-t * 4)
    ir /= np.sqrt((ir**2).sum())
    hall[:, c] = np.fft.irfft(np.fft.rfft(wet[:, c], N + len(t)) * np.fft.rfft(ir, N + len(t)), N + len(t))[:N]
mix = np.tanh((dry + music * duck[:, None] + wet * 0.7 + hall * 0.4) * 1.1)
mix *= 0.8 / np.abs(mix).max()
mix[-int(0.4 * SR) :] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
