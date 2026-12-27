# Story 22: a hop for the bird that says it out loud, a sneaky low walk for the one that doesn't, a falling run when the nest gives out,
# and nine quick notes for nine coins. The last chord comes late, because the pin does too.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(3)-.03, ['C'], pick=.9, mar=.9, bs=.6); [boom(word(i)+.02, .7) for i in (3, 4)]; pulse(word(4)+.4, word(5), ['Am'], .6)
band(word(5), word(14)-.05, ['C', 'F'], pick=.9, mar=1., bs=.7, dr=.35); [put(mus, marimba(q, .6), word(12)+.05+i*.15, .15) for i, q in enumerate((72, 76, 79))]
pulse(word(14), word(23)-.05, ['Am', 'Dm'], .9); [put(mus, pluck(q, .5, .3), word(22)+.3+i*.2, .1) for i, q in enumerate((76, 74, 77, 76))]; boom(word(22), .7)
band(word(23), word(30)-.05, ['F', 'G'], pick=.8, mar=.8, bs=.6, dr=.25); boom(word(30)+.1, .6); boom(word(33), .8); pulse(word(30), count-.05, ['Dm', 'E'], .8, True); countdown('Am')
boom(word(38), 1.3); [put(mus, marimba(84-3*i, .4), word(38)+i*.07, .15) for i in range(9)]; [put(mus, marimba(q, .5), word(39)+.1+i*.055, .13) for i, q in enumerate((60, 62, 64, 65, 67, 69, 71, 72, 76))]; chord(word(42), 'C', 1.1)
band(word(43), word(53)-.05, ['F', 'C', 'G'], pick=.8, tune=.5, mar=.7, bs=.7, dr=.3); band(word(53), word(65)-.05, ['Am', 'F', 'G'], pick=.8, mar=.9, bs=.6, dr=.3)
band(word(65), word(69)-.03, ['C'], pick=1., tune=.7, mar=1., bs=.8, dr=.5); put(mus, pluck(57, 1.2, .3), word(71)+.2, .2); chord(word(73)+.1, 'Am', .9)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(14), count, count+2.9, count+3, word(42), word(43), word(65), cue['dur']], [1, .8, .5, .5, 1, 1, .85, .95, 1.1])[:, None]
