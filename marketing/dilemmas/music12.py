# Story 12: a kitchen tune on the marimba that potters along, stops for three whistles of the pressure cooker, and comes back happy.
_word = word; word = lambda i: _word(i+cue['words'][0][3])
def whistle(d=.62, f=2350): x = np.arange(int(d*SR))/SR; a = np.minimum(1, x/.07)*np.minimum(1, (d-x)/.16); v = f*(1+.02*np.sin(2*np.pi*23*x)+.05*np.minimum(1, x/.12)); return (np.sin(2*np.pi*np.cumsum(v)/SR)*.16+bp(R.normal(size=len(x)), 1800, 7500)*.8)*a
def hiss(d): x = np.arange(int(d*SR))/SR; return bp(R.normal(size=len(x)), 2500, 8000)*np.minimum(1, x/d)*.16
band(.05, word(6)-.05, ['C'], pick=.8, mar=.9, bs=.6); [put(mus, marimba(q, .8), word(7)+.35+i*.12, .09) for i, q in enumerate((64, 63, 60))]
band(word(8), word(14)-.05, ['F', 'C'], pick=.8, bs=.6, mar=.7); band(word(14), word(32)-.1, ['C', 'F', 'Dm', 'G'], pick=.7, mar=.9, bs=.8, dr=.5)
pulse(word(32), word(39), ['Am', 'E'], .8, True); pulse(word(39), count-.1, ['E'], .55); put(fx, hiss(count-word(39)), word(39), .5)
for i in range(3): put(fx, whistle(.62, 2250+90*i), count+i, .42); tick(count+i+.5, .4, 1300)
riser(count+2.55, word(44), .5); boom(word(44)+.15, 2.3); chord(word(44)+.15, 'C', 1.)
band(word(46), word(61)-.05, ['C', 'G', 'F'], pick=1, tune=.6, mar=1, bs=.9, dr=.8); band(word(61), word(67)-.1, ['Dm', 'G'], pick=.7, bs=.8, mar=.8); band(word(67), word(77)-.1, ['Am', 'F'], pick=.6, bs=.6, mar=.4)
band(word(77), word(82), ['F'], pick=.8, bs=.7, mar=.6); chord(word(82), 'G', .7); chord(word(84), 'C', 1.); [put(mus, marimba(q, 1.1), word(84)+.05+i*.08, .1) for i, q in enumerate((67, 72, 76, 79))]
_t = np.arange(len(mus))/SR; mus *= np.interp(_t, [0, word(39), count-.1, count, count+2.9, word(46), word(67)], [1, 1, .7, .5, .5, 1, .9])[:, None]
