# Story 19: a warm little kitchen tune that gets friendlier every week, runs out at "but...", and has one low note for the asking. It
# comes back with a piano when she tells somebody.
band(.05, word(20)-.08, ['C', 'F', 'Am', 'F'], pick=1, tune=.6, bs=.6, mar=.6); band(word(7), word(20)-.08, ['F', 'C'], dr=.35)
pulse(word(20), word(28)-.05, ['Am', 'Dm'], .7); [boom(word(i)+.1, .35) for i in (25, 26, 27)]
band(word(28), word(38), ['F', 'Dm'], pno=.8, half=True, pick=.4); put(mus, piano(56, 3.), word(38)+.05, .16)  # and then nothing under the three dots
boom(word(41)+.17, 1.4); chord(word(41)+.17, 'Am', .9); pulse(word(43), word(52), ['Am', 'E'], .8, True); boom(word(47)+.35, .8)
build(word(52), word(64)-.06, ['Am', 'E', 'Dm']); boom(word(57)+.1, .8); boom(word(66)+.16, 1.1); chord(word(64), 'F', .8)
band(word(67)-.05, cue['dur'], ['F', 'C', 'G'], pick=.9, tune=.6, pno=.8, bs=.7, mar=.7); chord(word(77)+.05, 'C', 1.); [put(mus, marimba(q, .9), word(75)+i*.17, .12) for i, q in enumerate((67, 72, 76, 79, 84))]
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(20), word(28), word(38), word(39), word(52), word(64), word(67), word(77), word(77)+.2], [.9, .8, .75, .8, 1., .85, .85, .75, .8, 1.15])[:, None]
