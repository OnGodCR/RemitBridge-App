# Story 16: a rope being pulled two ways. Two notes lean on each other and never agree, until the ribbon stops in the middle and the
# chord comes home. After that it is a small stroll, and one flat wooden note when the book lands on the phone.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
pulse(.05, word(6)-.05, ['Am', 'F'], .9, True); [put(mus, marimba(q, .6), word(i), .14) for i, q in ((1, 69), (4, 65))]
band(word(6), word(18)-.05, ['C', 'G'], pick=.8, mar=.7, bs=.5); boom(word(14)+.2, .7); [put(mus, marimba(q, .7), word(16)+i*.16, .13) for i, q in enumerate((64, 63))]
riser(word(18), word(24), .35); band(word(18), word(27)-.05, ['F', 'C'], pick=.9, tune=.8, bs=.6, dr=.3); chord(word(24), 'C', .8)
band(word(27), word(41)-.05, ['C', 'F', 'G'], pick=.9, mar=.7, bs=.6, dr=.3); [put(mus, marimba(q, .7), word(i), .14) for i, q in ((35, 67), (38, 72))]
beats = int((word(51)-word(41))/.25); [put(mus, marimba(64 if i % 2 == 0 else 71, .4), word(41)+i*.25, .10) for i in range(beats)]; pulse(word(41), word(51)-.05, ['E', 'Am'], .9, True); [boom(word(i)+.05, .7) for i in (41, 44)]
boom(word(51), 1.); chord(word(51)+.02, 'F', .7); chord(word(54), 'C', 1.1)
band(word(55), word(71)-.05, ['C', 'Am', 'F'], pick=.9, mar=.8, bs=.6, dr=.3); chord(word(62), 'G', .7); chord(word(69), 'C', .8)
band(word(71), word(81)-.05, ['F', 'G'], pick=.8, bs=.7, mar=.6, dr=.35); put(mus, marimba(48, .9), word(81), .22); boom(word(81), .8); band(word(82), cue['dur'], ['F', 'C'], pick=.8, tune=.6, bs=.6); chord(word(86), 'C', .9)
LEVEL = 0.013; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(18), word(27), word(41), word(51), word(55), word(86), word(86)+.2], [1, .9, .85, .95, .9, .85, .85, 1.15])[:, None]
