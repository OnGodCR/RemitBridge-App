# Story 14: the clock runs the tune. It ticks from the first frame, faster when she is being pushed, dies under her hand, and then
# there is time for a slow little walk, with the odd low note for the problem and its book.
for i in range(int((word(18)-.1)/.25)): tick(.1+i*.25, .5 if i % 2 == 0 else .28, 1900 if i % 2 == 0 else 1400)
pulse(.05, word(10)-.05, ['Am', 'Dm'], .9, True); pulse(word(10), word(18)-.1, ['F', 'E'], .8); [boom(word(i)+.1, .5) for i in (4, 6, 9)]; put(mus, marimba(47, .8), word(17)+.5, .15)
[put(mus, marimba(q, .5), word(18)+.1+i*.36, .12) for i, q in enumerate((64, 67, 71))]; riser(word(21)-.2, word(23), .35); chord(word(23)+.05, 'Am', .7); boom(word(24)+.32, .7)
build(word(25), word(33)-.05, ['Am', 'E']); [tick(word(25)+i*.125, .4 if i % 2 == 0 else .22, 2000) for i in range(int((word(33)-word(25))/.125))]
[put(mus, marimba(q, .9), word(35)+i*.12, .11) for i, q in enumerate((60, 64, 67, 72))]; chord(word(39), 'C', .7); pulse(word(40), word(41), ['E'], 1., True); boom(word(41)+.04, 1.6)
band(word(43)-.05, word(56)-.1, ['C', 'F'], pick=.9, bs=.7, mar=.7, dr=.3); band(word(56), cue['dur'], ['F', 'C', 'G'], pick=.7, tune=.5, bs=.7, mar=.8); [put(mus, marimba(q, .8), word(57)+.1+i*.16, .14) for i, q in enumerate((48, 43))]
[tick(word(59)+i*.35, .22, 1300) for i in range(4)]; chord(word(66)+.1, 'C', 1.)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(18), word(25), word(33), word(40), word(42), word(43), word(66), word(66)+.2], [1, .9, .9, 1, .8, .9, .75, .8, 1.2])[:, None]
