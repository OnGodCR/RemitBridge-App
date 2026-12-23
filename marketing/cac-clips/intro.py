"""The opening's sound, made with the trailer's instruments (../intro-video/soundtrack.py).

    uv run --no-project --python 3.12 --with numpy python intro.py      writes work/intro.wav
Times match HIT, SLAM, DIVE and END in intro.js.
"""
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))
src = open(D + "/../intro-video/soundtrack.py").read()
exec(src[: src.index("# --- 0 to 14")].replace("T = 48000, 50", "T = 48000, 4"))
HIT, SLAM, DIVE, END = 0.4, 1.42, 1.86, 2.62


def ting(f, d=0.35):
    t = tt(d)
    return fade((np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.71 * t)) * np.exp(-t * 18), 0.0005)


for i in range(5):  # the coin turning in the air
    add(dry, ting(2700 + 160 * i, 0.12), 0.03 + i * 0.075, 0.05 + 0.02 * i, 0.4 - 0.2 * i)
add(dry, whoosh(HIT), 0, 0.5)
add(dry, boom(1.5), HIT, 0.75)
add(dry, kick(), HIT, 0.7)
t = tt(0.8)
add(dry, fade(highpass(rng.normal(size=len(t)), 2600) * np.exp(-t * 10), 0.0005), HIT, 0.4)
for i in range(34):  # glass falling
    add(wet if i % 2 else dry, ting(2200 + 5200 * rng.random()), HIT + 0.8 * rng.random() ** 1.7, 0.065, 1.8 * rng.random() - 0.9)
for i in range(5):  # the arches standing up
    add(dry, pop(170 + 45 * i), HIT + 0.17 + i * 0.06, 0.4)
add(dry, whoosh(0.4), HIT + 0.08, 0.25)
for i in range(11):  # the letters of the name
    add(dry, pop(420 + 38 * i), 0.93 + i * 0.034, 0.2, -0.5 + i * 0.1)
add(dry, clap(), 0.92, 0.45)
t = tt(0.36)
add(dry, fade(np.sin(2 * np.pi * (1500 * t - 1300 * t * t)) * 0.5, 0.02), SLAM - 0.36, 0.16)
add(dry, boom(0.9), SLAM, 0.6)
add(dry, kick(), SLAM, 0.8)
add(dry, clap(), SLAM, 0.6)
for k, m in enumerate((93, 97, 100, 105)):  # the glint
    add(wet, piano(m, 1.2), SLAM + 0.12 + k * 0.045, 0.3)
for m in (45, 57, 64, 69):  # one chord under it all
    add(music, fade(saw(hz(m), 1.5, 1500) * np.exp(-tt(1.5) * 1.6), 0.004, 0.3), HIT, 0.2)
    add(music, fade(saw(hz(m), 0.9, 2400) * np.exp(-tt(0.9) * 2.2), 0.004, 0.2), SLAM, 0.24)
add(dry, whoosh(END - DIVE - 0.12), DIVE, 0.75)
t = tt(1.4)
size = N + len(t)
hall = np.zeros((N, 2))
for c in range(2):
    ir = lowpass(rng.normal(size=len(t)), 5000) * np.exp(-t * 4)
    ir /= np.sqrt((ir**2).sum())
    hall[:, c] = np.fft.irfft(np.fft.rfft(wet[:, c], size) * np.fft.rfft(ir, size), size)[:N]
mix = np.tanh((dry + music + wet * 0.75 + hall * 0.5) * 0.95)
mix *= 0.75 / np.abs(mix).max()
# Out of the way before Angad speaks.
mix *= np.interp(np.arange(N) / SR, [0, END - 0.4, END - 0.12, END + 0.4], [1, 1, 0.22, 0])[:, None]
with wave.open(D + "/work/intro.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
