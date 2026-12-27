# Story 20: a plucky kitchen tune that keeps saying the same four notes. She says them three times, and each level says them again, lower and
# with more under it, until Dad's one is just the low strings and a very polite marimba. Then it runs off with the cousin.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
def same(t, down=0, gap=.14, g=.14): [put(mus, marimba(q-down, .7), t+i*gap, g) for i, q in enumerate((76, 74, 72, 79))]
band(.05, word(15)-.05, ['C', 'F'], pick=.9, tune=.5, bs=.5); [put(mus, marimba(q, .8), word(i), .12) for i, q in ((13, 67), (14, 72))]
band(word(15), word(40)-.05, ['C', 'F'], pick=1., tune=.5, bs=.7, dr=.25); [same(word(i)+d, 0, .07, .1) for i, d in ((16, .1), (17, .2), (20, .1))]; same(word(22))
chord(word(41), 'Am', .7); boom(word(44)+.2, .7); boom(word(45)+.1, .5); pulse(word(45)+.1, word(51)-.05, ['C', 'G'], .7); [put(mus, marimba(q, .9), t, .15) for t, q in ((word(45)+.42, 72), (word(47), 67), (word(48)+.05, 60))]
band(word(51), word(62)-.05, ['C', 'F'], pick=1.1, mar=.9, bs=.8, dr=.6); same(word(55), 0, .07)
[put(mus, marimba(q, .8), word(i), .13) for i, q in ((65, 69), (66, 67), (67, 65))]; same(word(67)+.44, 5, .09); boom(word(73)+.25, 1.)
band(word(74), word(83)-.05, ['F', 'Dm'], pick=.7, bs=.5, pno=.5); boom(word(80)+.1, .7)
band(word(83), word(98)-.05, ['Am', 'F', 'Dm'], pick=.8, bs=.7, mar=.4, dr=.3); same(word(86), 7, .13); chord(word(91), 'Dm', .6)
pulse(word(98), word(112)-.1, ['Am', 'E'], .7); same(word(101), 12, .25, .16); boom(word(104)+.2, .7); boom(word(107)+.1, .7)
band(word(112), word(120)-.05, ['F', 'G'], pick=.8, bs=.6); boom(word(116)+.1, .6); chord(word(119)+.05, 'C', .7)
band(word(120), cue['dur'], ['C', 'G'], pick=1.1, tune=.8, mar=1., bs=.9, dr=.8); same(35.72+.3, 0, .07, .16)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(45), word(62), word(83), word(98), word(120), word(125), word(125)+.6], [.9, .85, .85, .8, .85, .85, .9, 1.15])[:, None]
word = _word
