# The word list ending: a quick turning-pages tune, a note for each slip turned over, and one bright chord on the last word.
band(.05, word(9), ['F', 'G'], pick=.9, bs=.6, mar=.5, dr=.4); [put(mus, marimba(q, .9), t, .14) for q, t in ((67, 2.77), (71, 3.13), (74, 3.45))]
band(word(14), word(27), ['C', 'F', 'G'], pick=1, tune=.6, mar=.9, bs=.9, dr=.7); chord(word(28), 'C', 1.); [put(mus, marimba(q, 1.2), word(28)+.05+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
