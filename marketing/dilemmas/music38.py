# Story 38: a warm little tune with a music-box on top. It fills the drawer one note at a time, stops dead on "No", waltzes in the shoe shop, clacks along
# with the talking shoe, and goes round in a circle when the money does. The last three notes are the drawer shutting.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.13, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.09, g=.12): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
band(.03, word(9)-.05, ['C', 'F'], pick=.9, mar=.7, bs=.7); [note(word(i)+.1, q, .15) for i, q in ((4, 67), (6, 72), (7, 76), (8, 79))]
band(word(9), word(16)-.05, ['Am'], pick=.7, bs=.5); run(word(17), (72, 76, 79, 84), .08, .13); band(word(17)+.05, word(22)-.05, ['C'], pick=.9, mar=.8, bs=.7)
pulse(word(22), word(26)-.12, ['E'], .7, True); boom(word(26)-.03, 1.1); chord(word(26)+.02, 'Am', .6)
band(word(27)+.1, word(37), ['F', 'C'], pno=.8, half=True, pick=.5, mar=.4); run(word(38)-.05, (72, 76, 79, 84, 88), .07, .13); band(word(38), word(40)-.1, ['C'], pick=1, mar=1, bs=.8, dr=.5)
[put(mus, bass(43+(7 if i % 2 else 0), .2), word(41)+i*.21, .22) for i in range(9)]; [note(word(i), q, .16, .4) for i, q in ((43, 60), (44, 63), (45, 60), (46, 55))]
chord(word(47), 'F', .5); run(word(50), (60, 64, 67, 72, 76, 79, 84), .05, .12); band(word(51), word(57)-.05, ['F', 'C'], pno=.9, half=True, pick=.5, mar=.5)
pulse(word(57), word(64)-.05, ['Am', 'Dm'], .8); boom(word(62), .7); run(word(66), (67, 72, 76, 79), .08)
for i, t in enumerate(np.arange(word(69), word(85)-.05, .23)): note(t, (60, 64, 67, 72, 67, 64)[i % 6], .11, .7)  # round and round
band(word(69), word(85), ['C', 'F'], bs=.7, pick=.5, dr=.35); boom(word(76), .5); note(word(85), 79, .18, 1.4); note(word(85)+.12, 76, .14, 1.4)
chord(word(87), 'Am', .55); [note(word(90)+i*.17, q, .13) for i, q in enumerate((63, 66, 69))]; pulse(word(92), word(96)-.1, ['Dm'], .5)
band(word(97), word(99)-.05, ['C'], pick=.9, mar=1, bs=.9, dr=.9); run(word(98)-.05, (72, 72, 72, 77, 81), .09, .14)
pulse(word(99), word(105), ['F', 'G'], .7); run(word(100)+.1, (76, 79, 84), .07, .12); band(word(105), word(113)-.1, ['C', 'F', 'G'], pick=1, tune=.5, mar=.8, bs=.8, dr=.6)
chord(word(113), 'G', .5); [note(word(114)+.2+i*.13, q, .17) for i, q in enumerate((67, 71, 72))]; chord(word(114)+.46, 'C', .8)
_t = np.arange(len(mus))/SR; mus *= .014*np.interp(_t, [0, word(26), word(27), word(38), word(41), word(98), word(114), len(mus)/SR], [1, .85, .75, 1, .85, 1, 1, 1])[:, None]; word = _word
