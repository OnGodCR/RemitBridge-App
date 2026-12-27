_word = word; word = lambda i: _word(i-68 if i >= 89 else i-86)  # the numbers below are take 8's; hey(i) counts the new opening
hey = _word
# Story 10: a small kitchen tune that tiptoes off whenever a worry pops up, gets sat on by the lid, and comes back bright for dinner.
band(.05, hey(3)-.05, ['C'], pick=1, tune=.7, mar=.9, bs=.8); band(hey(3), hey(13)-.05, ['Am', 'F'], pick=.8, mar=.7, bs=.8)
band(hey(13), hey(20)+.3, ['G'], pick=.9, mar=.5, bs=.9, dr=.5); [put(mus, marimba(60+q, .8), hey(14)+.05+i*.17, .12) for i, q in enumerate((0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17))]; boom(hey(20)+.3, .7)  # every bubble is one note higher
[put(mus, marimba(q, .5), word(91)+.1+i*.24, .1) for i, q in enumerate((60, 63, 60, 64, 60, 63, 66))]
for a, b, c in ((96, 101, 'Am'), (101, 104, 'Dm'), (104, 109, 'F'), (109, 116, 'E')): band(word(a), word(b)-.05, [c], pno=.8, half=True, pick=.45, mar=.35); put(mus, marimba({'Am': 69, 'Dm': 74, 'F': 77, 'E': 80}[c], .8), word(a)+.08, .13)
[tick(word(111)+i*.4, .3 if i % 2 else .42, 1300) for i in range(4)]; boom(word(118), .7); boom(word(122)+.12, .7); pulse(word(118)+.1, word(125)-.05, ['Am', 'G'], .7)
chord(word(125), 'G', .6); band(word(130), word(131)-.05, ['C'], pick=1, tune=.6, mar=1, bs=.8)
band(word(131), word(143), ['C', 'G'], pick=.8, mar=.7, bs=.9, dr=.7); boom(word(143)+.08, .6); band(word(145), word(149)-.05, ['F', 'C'], pick=.8, mar=.9, bs=.6, dr=.35)
band(word(149), word(157)-.1, ['Am', 'F'], pick=.7, bs=.5, mar=.4); [put(mus, marimba(q, .9), word(157)+i*.07, .11) for i, q in enumerate((67, 72, 76, 79))]; chord(word(159), 'Dm', .7)
riser(word(160), word(162)-.03, .35); pulse(word(160), word(162), ['E'], .85, True); put(mus, marimba(60, .9), word(162)+.32, .14); put(mus, marimba(59, .9), word(163)+.15, .12); band(word(165), cue['dur'], ['F', 'C'], pick=1, tune=.6, mar=1, bs=.9, dr=.8); chord(word(169)+.12, 'C', 1.)
LEVEL = 0.015; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(89), word(91), word(131), word(144), word(157), word(169), word(169)+.2], [.9, .8, .75, .75, .8, .75, .85, 1.2])[:, None]
word = _word
