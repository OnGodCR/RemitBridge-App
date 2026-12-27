# Story 20: a plucky kitchen tune that keeps saying the same four notes. Each level says them again, lower and with more under it, until
# Dad's one is just the low strings and a very polite marimba. Then it runs off with the cousin.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
def same(t, down=0, gap=.14, g=.14): [put(mus, marimba(q-down, .7), t+i*gap, g) for i, q in enumerate((76, 74, 72, 79))]
band(.05, word(12)-.05, ['C', 'F'], pick=1., tune=.6, bs=.7, dr=.25); same(.1)
chord(word(14), 'Am', .7); boom(word(15)+.1, .5); pulse(word(15)+.1, word(22)-.05, ['C', 'G'], .7); [put(mus, marimba(q, .9), word(i)+.1, .15) for i, q in ((16, 72), (18, 67), (20, 60))]
band(word(22), word(30)-.05, ['C', 'F'], pick=1.1, mar=.9, bs=.8, dr=.7); same(word(25), 0, .07)
[put(mus, marimba(q, .8), word(i), .13) for i, q in ((32, 69), (34, 67), (35, 65))]; same(word(35)+.44, 5, .09); boom(word(37)+.25, 1.)
band(word(38), word(53)-.05, ['Am', 'F', 'Dm'], pick=.8, bs=.7, mar=.4, dr=.3); same(word(40), 7, .13); chord(word(46), 'Dm', .6)
pulse(word(53), word(59)-.1, ['Am', 'E'], .7); same(word(55), 12, .3, .16); boom(word(58)+.2, .7)
band(word(59), word(63)-.05, ['F'], pick=.7, bs=.5); riser(word(63), word(65), .3); band(word(65), cue['dur'], ['C', 'G', 'C'], pick=1.1, tune=.8, mar=1., bs=.9, dr=.8); same(word(71)+.86, 0, .08, .16)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(15), word(30), word(38), word(53), word(65), word(71), word(71)+.4], [1, .85, .85, .8, .85, .85, .9, 1.2])[:, None]
word = _word
