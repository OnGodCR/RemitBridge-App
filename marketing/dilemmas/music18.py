# Story 18: a quiz show with a small budget. Three notes the same for three cards the same, a buzzer, and then the three notes again
# with every one of them different.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(7)-.05, ['C', 'F'], pick=.9, mar=.9, bs=.7, dr=.4); [put(mus, marimba(72, .5), word(5)+i*.13, .15) for i in range(3)]
[boom(word(i)+.1, .7) for i in (7, 9)]; pulse(word(7), word(10)-.05, ['Am'], .8, True); [put(mus, marimba(72, .5), word(12)+i*.13, .14) for i in range(3)]; pulse(word(10), count-.05, ['F', 'E'], .8, True); countdown('Am')
boom(word(19), 1.5); [put(mus, marimba(q, .7), word(19)+.05+i*.16, .16) for i, q in enumerate((52, 48))]; band(word(20), word(25)-.05, ['Am', 'G'], pick=.7, tune=.5, mar=.6, bs=.6)
band(word(25), word(33)-.1, ['C', 'F'], pick=.8, mar=.8, bs=.6, dr=.25); [put(mus, marimba(72-2*i, .4), word(33)+i*.12, .12) for i in range(8)]
pulse(word(36), word(42)-.05, ['Am', 'G'], .8, True); [put(mus, marimba(q, .8), word(i)+.1, .17) for i, q in ((37, 64), (39, 69), (41, 74))]
band(word(42), word(52)-.05, ['F', 'C', 'G'], pick=.9, tune=.7, mar=.8, bs=.7, dr=.35); chord(word(48), 'C', .7); band(word(52), word(61)-.33, ['Am', 'F'], pick=.8, mar=.8, bs=.6, dr=.3); chord(word(58), 'G', .7)
pulse(word(61)-.28, word(63), ['G'], .8, True); chord(word(63)-.02, 'C', 1.1); [put(mus, marimba(q, .9), word(63)+.01+i*.08, .13) for i, q in enumerate((72, 76, 79, 84))]
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(7), count, count+2.9, count+3, word(20), word(36), word(52), word(63), word(63)+.2], [1, .9, .5, .5, 1, .8, .85, .85, .9, 1.2])[:, None]
