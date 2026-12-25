# The outro: the same little band, light and quick, landing on one bright chord with the last word.
band(.05, word(32), ['C', 'G'], pick=.9, bs=.6, dr=.4); band(word(32), word(43), ['F', 'G', 'C'], pick=1, tune=.6, mar=1, bs=.9, dr=.8)
chord(word(44), 'C', 1.); [put(mus, marimba(q, 1.2), word(44)+.05+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
