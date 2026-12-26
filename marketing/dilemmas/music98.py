# The scam check ending: quick and light, a hit when the app says stop, and one bright chord on the last word.
band(.05, word(18), ['C', 'G'], pick=.9, bs=.6, dr=.4); band(word(18), word(27), ['Am', 'F'], pick=.5, bs=.6); boom(word(27)+.35, .9)
band(word(28), word(41), ['F', 'G', 'C'], pick=1, tune=.6, mar=1, bs=.9, dr=.8); chord(word(42), 'C', 1.); [put(mus, marimba(q, 1.2), word(42)+.05+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
