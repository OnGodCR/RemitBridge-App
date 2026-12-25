# Story 8: a circus march for App A, two dry notes for App B, and a year that ticks past. Stops dead on "but hold on".
band(.05, word(549)-.05, ['C', 'F', 'Am', 'G'], pick=.95, bs=.85, mar=.7, dr=.5); pulse(word(549), word(554)-.05, ['G'], .85, True)
boom(word(554), .7); band(word(554), word(566)-.1, ['C', 'G', 'F', 'C'], pick=1, tune=.75, mar=1, bs=1, dr=1)  # the circus is in town
[put(mus, pluck(q, .9, .3), t, .16) for q, t in ((55, word(566)+.55), (55, word(568)+.45), (55, word(572)+.25), (48, word(572)+.95))]  # the boring one gets a pluck now and then
[put(mus, marimba(q, .9), word(i)+.1, .13) for i, q in ((573, 60), (574, 60), (575, 60), (576, 60), (579, 60), (580, 55))]  # the same note every time
band(word(581), word(590)-.12, ['C', 'F', 'G'], pick=1, mar=.95, bs=.9, dr=.8); boom(word(590)-.04, 1.1)
pulse(word(593), word(602), ['Am'], .7); boom(word(602)-.03, .9); chord(word(602)+.05, 'Dm', .7)
pulse(word(603), word(608)-.1, ['F', 'E'], .85); boom(word(608), .9); build(word(609), word(621)-.12, A4); pulse(word(621), count-.1, ['Dm', 'E'], .9, True); countdown('Am')
riser(word(634)+.35, word(636)-.15, .7); boom(word(636)-.12, 1.15); band(word(637), word(648)-.1, ['C', 'G', 'Am', 'F'], pick=1, tune=.75, mar=1, bs=1, dr=.9)
band(word(648), word(654)-.1, ['F', 'C'], pick=.75, pno=.6, bs=.6, mar=.4); [put(mus, marimba(q, .9), word(654)+.3+i*.24, .13) for i, q in enumerate((72, 71, 70, 69, 67, 64))]  # and out it walks, downstairs
chord(end-.5, 'G', .45); chord(end+.05, 'C', 1.); [put(mus, marimba(q, 1.2), end+.1+i*.09, .1) for i, q in enumerate((67, 72, 76, 79, 84))]
# Under the voice the music stays well back. music.py sets the level from the samples above 0.001, so handing it over
# this quiet makes it count only the louder ones and bring the whole tune down: smaller LEVEL, quieter music.
LEVEL = 0.015; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, 5, 5.4, 10.5, 11.2, 20.3, 20.5, 25.4, 25.6, 28, 28.4, count-.3, count, count+3.3, count+3.9, end-.1, end+.1], [.6, .6, .7, .7, 1, 1, .7, .7, .95, .95, .7, .7, 1.25, 1.25, .7, .7, 1.8])[:, None]
