# Story 23: a trip to the shops that keeps getting stopped. A walking tune for the money setting off, cheerful until the scanner, one plain low
# note for the empty purse and another when she shakes it out, a clock and not much else at the bank, and the shopping tune again once it's delivered.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(13)-.05, ['C', 'F'], pick=.9, mar=1., bs=.6, dr=.35); boom(word(12)+.05, .6); band(word(13), word(24)-.05, ['G', 'C'], pick=.9, tune=.6, mar=1., bs=.8, dr=.5); [boom(word(i)+.05, .8) for i in (24, 26)]; countdown('Am')
boom(word(27), 1.2); [put(mus, marimba(q, .6), word(27)+.1+i*.11, .15) for i, q in enumerate((64, 60, 57, 52))]
band(word(28), word(37)-.05, ['F', 'C'], pick=1., mar=1., bs=.8, dr=.4); put(mus, marimba(45, 1.), word(41)+.3, .2); [put(mus, pluck(q, .6, .3), word(37)+.1+i*.3, .1) for i, q in enumerate((64, 62, 60, 57))]
pulse(word(45), word(57)-.05, ['Dm'], .6); [tick(word(45)+.2+i*.4, .3, 1500 if i % 2 else 1900) for i in range(11)]; boom(word(60)+.16, 1.); put(mus, marimba(45, 1.), word(62), .2)
pulse(word(64), word(71)-.1, ['F', 'G'], .8, True); chord(word(71), 'C', 1.2); [put(mus, marimba(q, .8), word(71)+.05+i*.08, .14) for i, q in enumerate((72, 76, 79, 84))]
band(word(72), word(80)-.05, ['F', 'C'], pick=.9, mar=1., bs=.8, dr=.5); boom(word(77)+.32, .6); pulse(word(80), word(87)-.05, ['Am'], .8); boom(word(81), .8); band(word(87), cue['dur'], ['C', 'F', 'G'], pick=1., tune=.8, mar=1., bs=.9, dr=.6)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(18), count, count+2.9, count+3, word(28), word(37), word(45), word(64), word(71), word(80), word(87), cue['dur']], [1, .95, .5, .5, 1, .85, .7, .7, .8, 1.1, .8, .95, 1.1])[:, None]
