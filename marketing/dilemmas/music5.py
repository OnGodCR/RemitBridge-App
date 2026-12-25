# Story 5: a lazy little rain tune, a full stop when he turns up on the bike, then his own swagger for as long as he is on it.
band(.05, word(162)-.1, ['Am', 'F'], pick=.8, mar=.9); [put(mus, marimba(q, .9), .3+i*.75, .12, .3) for i, q in enumerate((81, 76, 84, 79, 81))]
band(word(162), word(181)-.1, ['C', 'G', 'Am', 'F'], pick=.95, bs=.8, mar=.8, dr=.55); chord(word(181), 'F', .6)
band(word(183), word(195)-.1, ['Dm', 'G'], pick=.7, bs=.6, mar=.5); band(word(195), word(201)-.15, ['C'], pick=.9, tune=.6, mar=.8, bs=.6); pulse(word(202), word(205)-.15, ['E'], .8, True)
boom(word(205)-.05, 1.15); band(word(205), word(210)-.05, ['Am', 'F'], pick=1, tune=.8, bs=1.1, dr=1, mar=.8); band(word(210), word(222), ['C', 'G', 'F'], pno=.8, half=True, mar=.7, pick=.4)
boom(word(223), .9); build(word(223), word(239)-.05, A4); chord(word(239)+.3, 'Dm', .8); boom(word(241)-.03, .9); build(word(241), word(252)-.1, A4)
band(word(252), word(262)-.1, ['Am', 'F', 'Dm'], pno=.9, half=True, mar=.6); boom(word(259)+.12, .7); boom(word(263)+.1, 1.25); chord(word(263)+.1, 'Am', .9); chord(word(265), 'Dm', .7); countdown('Am')
# Keep it under the voice: the busy parts come down, the countdown (nobody is talking) stays up.
def level(a, b, g): i, j = int(a*SR), int(b*SR); mus[i:j] *= g
level(0, word(162), .5); level(word(162), word(181)-.1, .4); level(word(181)-.1, word(205)-.1, .47); level(word(205)-.1, word(210), .27); level(word(210), word(222), .7); level(word(223)-.1, word(239), .26); level(word(241)-.1, word(252), .24); level(word(252), count-.2, .85); level(count, DURATION, .45)
