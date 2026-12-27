# Story 15: an easy porch tune on the low strings. The small high notes are what he means: they come in when the gold bubble opens,
# get folded up one by one, and come back once he is told the rate is good.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(9)-.05, ['C', 'F'], pick=1., bs=.6, dr=.2); boom(word(8)+.15, .5)
band(word(9), word(15)-.05, ['G', 'C'], pick=.8, mar=.8, bs=.5); [put(mus, marimba(q, .5), word(13)+i*.1, .13) for i, q in enumerate((67, 72, 76))]
pulse(word(15), word(23)-.05, ['F', 'G'], .8, True); [put(mus, marimba(q, .6), word(i), .12) for i, q in ((18, 64), (20, 67), (22, 72))]
band(word(23), word(26)-.05, ['C'], pick=.8, bs=.5); chord(word(26)+.05, 'C', 1.); band(word(27), word(34)-.05, ['Am', 'F'], pick=.8, tune=.6, bs=.6, dr=.25); boom(word(33), .5)
band(word(34), word(43)-.05, ['G', 'C'], pick=.9, mar=.9, bs=.7, dr=.35); build(word(43), word(50), ['Am', 'Dm']); [boom(word(i)+.08, .55+.1*j) for j, i in enumerate((45, 46, 47, 49))]; put(mus, marimba(79, 1.), word(51)+.04, .16)
chord(word(52), 'F', .9); [put(mus, marimba(q, 1.), t, .13) for q, t in ((77, word(52)+.1), (76, word(55)), (74, word(56)+.05), (72, word(58)))]; pulse(word(54), word(61)-.1, ['F', 'C'], .55)
band(word(61), cue['dur'], ['C', 'F', 'C'], pick=.9, tune=.7, bs=.7, mar=.5, dr=.3); [put(mus, marimba(q, .9), word(67)+.18+i*.1, .15) for i, q in enumerate((72, 76, 79))]
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(23), word(43), word(50), word(52), word(61), word(67), word(67)+.2], [1, .85, .8, .9, .8, .85, .9, 1.2])[:, None]
