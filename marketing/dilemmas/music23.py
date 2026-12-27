# Story 23: a trip to the shops that keeps getting stopped. Cheerful until the scanner, one plain low note for the empty purse, a little
# walking tune when the money leaves, a clock and not much else at the bank, and the shopping tune again once it's delivered.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(6)-.05, ['C', 'F'], pick=.9, mar=1., bs=.6, dr=.3); [boom(word(i)+.05, .8) for i in (6, 8)]; band(word(9), count-.1, ['G', 'C'], pick=.9, tune=.6, mar=1., bs=.8, dr=.5); countdown('Am')
boom(word(17), 1.2); [put(mus, marimba(q, .6), word(17)+.1+i*.11, .15) for i, q in enumerate((64, 60, 57, 52))]
band(word(18), word(24)-.05, ['F', 'C'], pick=1., mar=1., bs=.8, dr=.4); pulse(word(24), word(33)-.05, ['Dm'], .6); [tick(word(24)+.2+i*.4, .3, 1500 if i % 2 else 1900) for i in range(7)]; boom(word(33)+.2, 1.); put(mus, marimba(45, 1.), word(35), .2)
pulse(word(36), word(41)-.1, ['F', 'G'], .8, True); chord(word(41), 'C', 1.2); [put(mus, marimba(q, .8), word(41)+.05+i*.08, .14) for i, q in enumerate((72, 76, 79, 84))]
pulse(word(42), word(47)-.05, ['Am'], .8); boom(word(43), .8); band(word(47), cue['dur'], ['C', 'F', 'G'], pick=1., tune=.8, mar=1., bs=.9, dr=.6)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(9), count, count+2.9, count+3, word(18), word(24), word(36), word(41), word(42), word(51), cue['dur']], [1, .95, .5, .5, 1, .85, .7, .8, 1.1, .8, .95, 1.1])[:, None]
