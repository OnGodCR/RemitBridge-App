# Story 19: light and far away over the sea, one low note when the phone comes up. Then a warm little kitchen tune that gets friendlier every
# week, runs out at the broken camera, and has one low note for the asking. It comes back with a piano when she tells somebody.
band(.05, word(13)-.1, ['F', 'C'], pick=.8, tune=.5, pno=.5); boom(word(14)+.12, .9); pulse(word(13), word(19)-.1, ['Am'], .8)
chord(word(19), 'Dm', .6); chord(word(25), 'Am', .6); [put(mus, marimba(q, 1.), word(i), .12) for i, q in ((28, 64), (29, 60))]
band(word(31)-.05, word(54)-.08, ['C', 'F', 'Am', 'F'], pick=1, tune=.6, bs=.6, mar=.6); band(word(43), word(54)-.08, ['F', 'C'], dr=.35); [put(mus, marimba(q, .8), word(i), .13) for i, q in ((49, 67), (51, 72), (53, 76))]
pulse(word(54), word(72)-.05, ['Am', 'Dm'], .7); [boom(t+.1, .35) for t in (word(72), word(73), word(73)+.36)]
band(word(74), word(84)-.1, ['F', 'Dm'], pno=.8, half=True, pick=.4); put(mus, piano(56, 3.), word(84)-.1, .16)  # and then nothing under the asking
boom(word(90)+.05, 1.4); chord(word(90)+.05, 'Am', .9); boom(word(94)+.05, .9); pulse(word(95), word(101), ['Am', 'E'], .8, True); boom(word(97)+.35, .8)
build(word(101), word(119)-.06, ['Am', 'E', 'Dm']); boom(word(108)+.1, .8); chord(word(119), 'F', .8); boom(word(122)+.16, 1.1); pulse(word(123), word(126), ['Dm'], .7); boom(word(126)+.02, .9)
band(word(127)-.05, cue['dur'], ['F', 'C', 'G'], pick=.9, tune=.6, pno=.8, bs=.7, mar=.7); chord(word(141)+.05, 'C', 1.); [put(mus, marimba(q, .9), word(139)+i*.17, .12) for i, q in enumerate((67, 72, 76, 79, 84))]
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(31), word(54), word(74), word(84), word(90), word(101), word(119), word(127), word(141), word(141)+.2], [.9, .85, .8, .75, .8, 1., .85, .85, .75, .8, 1.15])[:, None]
