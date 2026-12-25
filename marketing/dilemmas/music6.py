# Story 6: easy and sunny while he is offering, a hit on "free", choir-ish chords for the halo, then the floor goes.
band(.05, word(287)-.05, ['C', 'F'], pick=.9, mar=.7, bs=.6); pulse(word(287), word(293)-.1, ['Dm', 'E'], .8)
band(word(295), word(316)-.45, ['C', 'G', 'F', 'G'], pick=1, mar=.9, bs=.9, dr=.75, tune=.4)
boom(word(316)+.04, 1.15); chord(word(316)+.04, 'C', 1.); chord(word(320), 'F', .8); chord(word(323), 'C', .7)
[put(mus, marimba(q, 1.2), word(320)+.1+i*.09, .09) for i, q in enumerate((72, 77, 81, 84))]
pulse(word(327), word(336)-.1, ['Am', 'F'], .8, True); boom(word(336)+.3, .8); boom(word(337)+.3, 1.); chord(word(337)+1.1, 'Dm', .6)
boom(word(338), .8); build(word(338), word(355)-.12, A4); boom(word(355)-.04, 1.)  # nothing at all under the empty belt
pulse(word(357), word(364)-.1, ['Am', 'Dm'], .65)
boom(word(366), .8); build(word(366), word(394)-.1, A4); chord(word(394), 'F', .7); chord(word(397), 'Dm', .8)
pulse(word(399), count-.15, ['Dm', 'E'], .8, True); countdown('Am')
# Lean back while he is talking, come up in the pauses, and keep the busy bars from being louder than the light ones.
said = np.zeros(len(mus)); [said.__setitem__(slice(int((q[0]-.15)*SR) if q[0] > .15 else 0, int((q[1]+.45)*SR)), 1.) for q in cue['words']]
lean = 1-.55*np.clip(lpf(said, 2.5, 1), 0, 1); even = np.interp(np.arange(len(mus))/SR, [0, 5, 6, 11, 12.5, 14, 20.5, 21.5, 25.8, 27, 30.8, 31.5, 38, 39.5, 41.6, 48], [.62, .62, .48, .48, .85, .95, .6, .32, .32, .75, .75, .48, .42, .5, .34, .36])
mus *= (lean*even)[:, None]
