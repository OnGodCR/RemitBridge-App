# The Compare ending: a plodding low line for the long sums, a swoosh, a climb for the rows, and one bright chord on the last word.
_word = word; word = lambda i: _word(i+cue['words'][0][3])
pulse(.05, word(6)-.1, ['Am'], .9); band(word(6)+.25, word(15), ['C', 'F'], pick=.9, bs=.6, mar=.6, dr=.4); band(word(15), word(28), ['F', 'G'], pick=.7, bs=.8, mar=.5, dr=.6)
[put(mus, marimba(q, .7), t+i*.13, .11) for t, r in ((word(18), (60, 64, 67, 72)), (word(22), (65, 69, 72, 77))) for i, q in enumerate(r)]; boom(word(22)+.68, .6); chord(word(28), 'C', .8)
band(word(29), word(42), ['F', 'G', 'C'], pick=1, tune=.6, mar=1, bs=.9, dr=.8); chord(word(43), 'C', 1.); [put(mus, marimba(q, 1.2), word(43)+.05+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
