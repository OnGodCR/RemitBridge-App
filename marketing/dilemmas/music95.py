# The receipt ending: a curious little walk while the drawer is open, a hit on what the rate took, then the friendly tune for the name.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from this story's first word
band(.05, word(8), ['F', 'C'], pick=.8, mar=.7, bs=.5); pulse(word(8), word(17), ['Am'], .7, True); band(word(17), word(22), ['Dm'], pick=.6, bs=.6); boom(word(22)+.1, .9)
band(word(24), word(36), ['C', 'F', 'G'], pick=1, tune=.6, mar=1, bs=.9, dr=.8); chord(word(37), 'C', 1.); [put(mus, marimba(q, 1.2), word(37)+.05+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
mus *= .02  # the same trick as music9.py: keeps the tune under the voice
