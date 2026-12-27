# Story 24: a light tune for a man and his mom until the text lands on it, a low tick while the glove goes for the jar, then a stroll in the sun.
# It turns when the bucket is full of the same ball, waits on two notes at the door, rolls down the hole with his savings, and goes back to its
# walk when the phone is face down.
N0 = cue['words'][0][3]; wd = lambda i: word(i+N0)
band(.05, wd(13)-.05, ['G', 'C'], pick=.9, bs=.6, mar=.9, dr=.25); boom(wd(4)+.08, .8); pulse(wd(13), wd(21)-.1, ['Am'], .85, True); boom(wd(15), 1.); boom(wd(19), .8)
band(wd(21), wd(42)-.06, ['G', 'C'], pick=.95, bs=.8, mar=.8, dr=.5); put(mus, marimba(55, .8), wd(38)+.02, .14); put(mus, marimba(52, .8), wd(39), .14)
band(wd(42), wd(55)-.08, ['C', 'D', 'G'], pick=1, tune=.6, mar=.9, bs=.8, dr=.6); [put(mus, marimba(q, .8), wd(53)+.05+i*.09, .12) for i, q in enumerate((72, 76, 79, 84))]
pulse(wd(55), wd(60)-.05, ['Am'], .8, True); boom(wd(59), .7); boom(wd(62)+.1, 1.2); chord(wd(62)+.1, 'Am', .8); riser(wd(66), wd(70), .4)
band(wd(66), wd(75)-.05, ['Am', 'E'], pick=.9, bs=1, dr=1, mar=.9); boom(wd(70)+.04, 1.)
[tick(wd(75)+.05+i*.24, .55 if i % 2 == 0 else .3, 1700 if i % 2 == 0 else 1250) for i in range(max(1, int((wd(79)-wd(75))/.24)))]; chord(wd(79)+.1, 'F', .8)
band(wd(83), wd(92)-.05, ['G', 'C'], pick=.8, mar=.8, bs=.7, dr=.4); build(wd(92), wd(110)-.08, ['Am', 'F', 'E']); boom(wd(100), 1.2); boom(wd(105)+.2, .8); boom(wd(112)+.3, 1.3)
pulse(wd(114), wd(120)-.05, ['C', 'G'], .7); [boom(wd(118)+d, .6) for d in (.05, .19)]; band(wd(120)-.05, cue['dur'], ['G', 'C', 'D'], pick=1, tune=.7, mar=.9, bs=.8, dr=.6); chord(wd(127)+.1, 'G', .9)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, wd(13), wd(21), wd(42), wd(55), wd(62), wd(66), wd(75), wd(79), wd(92), wd(110), wd(120), wd(127), wd(127)+.2], [.85, .8, .8, .8, .85, 1., .8, .9, .9, .85, .8, .75, .8, 1.15])[:, None]
