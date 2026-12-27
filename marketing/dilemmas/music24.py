# Story 24: a stroll in the sun, with a pluck for every key that gets pressed. It turns when the bucket is full of the same ball, waits on
# two notes at the door, rolls down the hole with the coins, and goes back to its walk when the phone is face down.
N0 = cue['words'][0][3]; wd = lambda i: word(i+N0)
band(.05, wd(17)-.06, ['G', 'C'], pick=.95, bs=.8, mar=.8, dr=.5); put(mus, marimba(55, .8), wd(13)+.02, .14); put(mus, marimba(52, .8), wd(14), .14)
band(wd(17), wd(30)-.08, ['C', 'D', 'G'], pick=1, tune=.6, mar=.9, bs=.8, dr=.6); [put(mus, marimba(q, .8), wd(28)+.05+i*.09, .12) for i, q in enumerate((72, 76, 79, 84))]
pulse(wd(30), wd(35)-.05, ['Am'], .8, True); boom(wd(34), .7); boom(wd(37)+.1, 1.2); chord(wd(37)+.1, 'Am', .8); riser(wd(40), wd(42), .4)
band(wd(41), wd(46)-.05, ['Am', 'E'], pick=.9, bs=1, dr=1, mar=.9); boom(wd(42)+.04, 1.)
[tick(wd(46)+.05+i*.24, .55 if i % 2 == 0 else .3, 1700 if i % 2 == 0 else 1250) for i in range(int((wd(50)-wd(46))/.24))]; chord(wd(50)+.1, 'F', .8)
build(wd(54), wd(65)-.08, ['Am', 'F', 'E']); boom(wd(64), 1.2); boom(wd(66)+.44, 1.3)
band(wd(69)-.05, cue['dur'], ['G', 'C', 'D'], pick=1, tune=.7, mar=.9, bs=.8, dr=.6); chord(wd(76)+.1, 'G', .9)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, wd(17), wd(30), wd(37), wd(41), wd(46), wd(50), wd(54), wd(65), wd(69), wd(76), wd(76)+.2], [.85, .8, .85, 1., .8, .9, .9, .85, .8, .75, .8, 1.15])[:, None]
