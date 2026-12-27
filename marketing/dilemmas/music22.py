# Story 22: a hop along the clothesline, two bites, a sneaky low walk for the bird that doesn't say anything, a falling run when the nest gives
# out, and nine quick notes for nine coins. The last chord comes late, because the snatched coin does too.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(10)-.05, ['C', 'F'], pick=.9, mar=1., bs=.6, dr=.3); band(word(10), word(14), ['Am'], pick=.7, mar=.7, bs=.6); [boom(word(i)+d, .7) for i, d in ((14, .07), (18, -.03))]; pulse(word(18)+.35, word(19), ['Am'], .6)
band(word(19), word(32)-.05, ['F', 'G'], pick=.8, mar=.9, bs=.7, dr=.3); [boom(word(i), .6) for i in (21, 25)]
band(word(32), word(48)-.05, ['C', 'F'], pick=.9, mar=1., bs=.7, dr=.35); [put(mus, marimba(q, .6), word(36)+.05+i*.18, .15) for i, q in enumerate((72, 76, 79))]
pulse(word(48), word(56)-.05, ['Am', 'Dm'], .9); [put(mus, pluck(q, .5, .3), word(55)+.3+i*.2, .1) for i, q in enumerate((76, 74, 77, 76))]; boom(word(55), .7)
band(word(56), word(65)-.05, ['F', 'G'], pick=.8, mar=.8, bs=.6, dr=.25); pulse(word(65), count-.05, ['Dm', 'E'], .8, True); countdown('Am')
boom(word(69), 1.3); [put(mus, marimba(84-3*i, .4), word(69)+i*.07, .15) for i in range(9)]; [put(mus, marimba(q, .5), word(70)+.07+i*.05, .13) for i, q in enumerate((60, 62, 64, 65, 67, 69, 71, 72, 76))]; chord(word(73), 'C', 1.1); [put(mus, marimba(q, .6), word(76)+.05+i*.17, .15) for i, q in enumerate((72, 76, 79))]
band(word(80), word(90)-.05, ['F', 'C', 'G'], pick=.8, tune=.5, mar=.7, bs=.7, dr=.3); band(word(90), word(103)-.05, ['Am', 'F', 'G'], pick=.8, mar=.9, bs=.6, dr=.3)
band(word(103), word(107)-.03, ['C'], pick=1., tune=.7, mar=1., bs=.8, dr=.5); put(mus, pluck(57, 1.2, .3), word(109)+.2, .2); chord(word(111)+.1, 'Am', .9)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(48), count, count+2.9, count+3, word(73), word(80), word(103), cue['dur']], [1, .8, .5, .5, 1, 1, .85, .95, 1.1])[:, None]
