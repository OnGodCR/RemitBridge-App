# Cold and small, silly for the friend, one warm bar for A, a climb and a fall for B, then almost nothing.
D = word(109)+.33  # the kite hits the ground
band(.05, word(9)-.1, ['Am', 'F'], pick=.7, mar=.5, bs=.4); boom(word(12)-.03, .8); put(mus, piano(45, 3.), word(12), .22)
band(word(13)+.3, word(32)-.1, ['Am', 'C', 'F', 'G'], pick=.85, bs=.7, mar=.6, dr=.4); chord(word(32), 'Dm', .6)
pulse(word(35), word(41)-.35, ['Dm', 'E'], .8, True); boom(word(41)-.03, 1.15); [put(mus, marimba(q, .6), word(41)+.12+i*.13, .1) for i, q in enumerate((69, 68, 67, 66, 65))]
band(word(42)+.05, word(49)-.1, ['C', 'G'], pick=1, tune=.75, mar=.9, bs=.9, dr=.7)
band(word(49), word(61)-.15, ['Dm', 'E', 'Am'], mar=1.1, bs=1., dr=.6); [put(mus, marimba(q, .9), word(60)+i*.08, .11) for i, q in enumerate((69, 72, 76, 81))]
[(boom(word(i)-.02, .5), put(mus, marimba(q, .8), word(i), .14)) for i, q in ((65, 64), (66, 60), (67, 57))]
boom(word(69), .8); pulse(word(69), word(72), A4, .9, True); band(word(72), word(80)-.05, ['C', 'G'], pick=1, tune=.6, mar=.9, bs=.9, dr=.8); band(word(80)+.05, word(89)-.15, ['Am', 'F'], pno=.9, half=True, pick=.3)
boom(word(90)-.05, .8); pulse(word(91), word(93), ['Am'], .7); build(word(93), word(106)-.1, ['C', 'G', 'F', 'C']); riser(word(106), D, .7); boom(D, 1.25)
band(word(111)+.1, word(122)-.15, ['Am', 'Dm', 'F'], pno=.9, half=True, mar=.35); pulse(word(122), word(130)-.15, ['Dm', 'E'], .85, True); boom(word(130), 1.); chord(word(130), 'Am', .7)
band(word(131)+.05, word(135)-.05, ['Dm', 'E'], mar=1., bs=.7); band(word(135)+.05, word(140)-.2, ['F', 'E'], mar=.6, pick=.5); chord(word(140), 'Dm', .8); countdown('Am')
# Sit well under the voice: even out the busy middle, then hand music.py a quiet track. It sets its level from samples
# over 0.001 only, so a quiet track is judged by its peaks and comes out lower.
g0 = np.interp(np.arange(len(mus))/SR, [0, 4.5, 5, 21.5, 22.5, 30, 31, 35.2, 36, 39, 39.6, 47.5, 48.5, DURATION], [1.2, 1.2, .62, .62, .85, .85, .75, .75, 2.2, 2.2, .95, .95, .8, .8]); mus *= g0[:, None]*.02
