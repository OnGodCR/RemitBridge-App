# Story 9: a bright little winner's tune that trips on "they just need", ticks while the glass is looking, and lands on the $200.
band(.05, word(10)-.1, ['C', 'F'], pick=1, tune=.7, mar=.9, bs=.9, dr=.8); pulse(word(10), word(21)-.1, ['Am', 'Dm'], .8)
boom(word(14), .7); [tick(word(21)+i*.42, .8 if i % 2 == 0 else .45, 1900 if i % 2 == 0 else 1300) for i in range(6)]
riser(word(25)+.1, word(28)-.05, .6); boom(word(28)-.02, 1.2); chord(word(28), 'Am', .9)
band(word(29), word(38)-.08, ['C', 'G'], pick=.95, mar=.9, bs=.9, dr=.7); boom(word(39), .9); pulse(word(38), word(42), ['Am'], .7)
band(word(42), word(64)-.1, ['F', 'C', 'Dm', 'G'], pick=.8, bs=.7, mar=.6, dr=.4); [put(mus, marimba(q, .9), word(52)+i*.17, .12) for i, q in enumerate((72, 76, 74, 79, 76))]  # the moth
band(word(64), word(75)-.1, ['C', 'F'], pick=.8, mar=.7, bs=.7, dr=.5); build(word(75), word(82), ['Am', 'F', 'G']); boom(word(83), .9); boom(word(85), 1.2); chord(word(85), 'C', 1.1)
LEVEL = 0.015; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(10), word(21)-.1, word(21), word(28), word(29), word(85)-.1, word(85)+.2], [.85, .8, .8, 1.2, 1.2, .75, .8, 1.3])[:, None]
