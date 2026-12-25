# Story 7: a proud little march, cut dead when the car leaves, then the asks pile up one instrument at a time.
band(.05, word(418), ['C', 'G', 'F', 'G'], pick=1, tune=.6, bs=.9, dr=.75, mar=.9)
band(word(418), word(429)-.1, ['C', 'F'], pick=.9, bs=.9, mar=.8, dr=.7); chord(word(433)+.42, 'Dm', .9); boom(word(433)+.4, .8)
pulse(word(434), word(440)-.05, ['Am'], .8, True)
band(word(440), word(451)-.1, ['Am', 'F'], pick=.7, bs=.8, mar=.5); band(word(445), word(451)-.1, ['F', 'E'], dr=.5, mar=.6)
band(word(451), word(460)-.3, ['C', 'G', 'F'], pick=.9, bs=.9, mar=1, dr=.85); [put(mus, marimba(q, 1.), word(459)+i*.08, .1) for i, q in enumerate((67, 72, 76))]
band(word(460)+.05, word(473)-.3, ['Am', 'F', 'Dm', 'E'], pno=.9, half=True, bs=.4); boom(word(468)+.1, .8)
boom(word(473)-.05, .8); build(word(473), word(489)-.1, A4); band(word(489), word(500)-.15, ['Dm', 'Am', 'E'], pno=.95, half=True)
boom(word(501)-.05, .8); build(word(501), word(524)-.1, A4); boom(word(524)+.45, 1.15); chord(word(526), 'F', .7)
chord(word(528), 'Dm', .8); countdown('Am')
band(count+3.1, cue['dur'], ['Am'], pno=.8, half=True, pick=.5, bs=.5)  # and it keeps going, waiting for an answer
# music.py sets the level from the average of the whole track, and drops whatever plays past the end of the picture. Letting the
# tune play on at full strength for those four seconds leaves the part we hear about 12 dB under the voice.
band(DURATION+.1, DURATION+3.9, ['Am'], pick=1, pno=1, bs=1, dr=.6)
# Under the voice everything sits low; the countdown and the wait after it, with nobody talking, carry the music.
[mus.__setitem__(slice(int(a*SR), int(b*SR)), mus[int(a*SR):int(b*SR)]*g) for a, b, g in ((0, word(418), .17), (word(418), word(451), .23), (word(451), word(473), .22), (word(473), word(489), .24), (word(489), word(500), .24), (word(500), word(513), .27), (word(513), word(528), .22), (word(528), count, .2), (count, count+3, .45), (count+3, DURATION, .4), (DURATION, DURATION+4, .78))]
