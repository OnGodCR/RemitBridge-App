# Story 35: truck music first, low and important, because that's what everybody thinks it is. Then the side comes down and it's a ringtone: three quick high
# notes, and that's SWIFT from there on. The money gets a slow, flat-footed bass walk of its own, half the speed, and the last thing you hear is it, still walking.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
ring = lambda t, g=1.: run(t, (84, 88, 91), .09, .14*g)
def big(a, b, roots, g=1., gap=.34):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//4) % len(roots)]; put(mus, bass(q, .3), t, .3*g); put(mus, bass(q+7, .3), t, .14*g)
        if i % 4 == 0: note(t+gap/2, q+24, .08*g, .5)
        i, t = i+1, t+gap
def plod(a, b, roots, g=1., gap=.5):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//4) % len(roots)]+[0, 7, 4, 7][i % 4]; put(mus, bass(q, .24), t, .26*g); put(mus, pluck(q+24, .4, .4), t+gap/2, .1*g, .3); i, t = i+1, t+gap
band(.05, word(9)-.05, ['C'], pick=.9, tune=.4, mar=.5, bs=.6); note(word(6), 76, .11)
pulse(word(9), word(14)-.05, ['Am'], .6, True); boom(word(14)+.08, 1.2)
big(word(16)-.1, word(28)-.1, [38, 41, 43], 1.); boom(word(23), .7)
pulse(word(28), count-.1, ['Dm'], .5, True); countdown('Am'); mus[int(count*SR):int((count+3.1)*SR)] *= .55
boom(word(31)+.28, 1.6); ring(word(31)+.75, .8)
[note(word(34)+.15+i*.13, q, .13, .8) for i, q in enumerate((60, 64, 67, 72, 76))]; run(word(39)+.05, (76, 72, 67, 64, 60), .07, .12)
run(word(42)-.1, (60, 64, 67, 72, 76, 79), .1, .1); ring(word(44)+.08)
band(word(45), word(56)-.05, ['Am', 'F'], pick=.7, mar=.6, bs=.5); [note(word(49)-.15+i*.125, 84+(i % 2), .07, .3) for i in range(7)]; ring(word(52)+.1)
[note(word(i)+.05, q, .15) for i, q in ((56, 72), (57, 76), (59, 79))]; boom(word(61)+.08, .8); chord(word(61)+.05, 'C', .8)
ring(word(64), .8); chord(word(66)+.05, 'F', .7)
[note(t, q, .15) for t, q in ((word(69)+.2, 60), (word(70)+.15, 63), (word(70)+.3, 66), (word(71)+.05, 69), (word(71)+.17, 72), (word(72)+.05, 75))]; pulse(word(67), word(73)-.1, ['E'], .6, True)
plod(word(73)+.1, word(86)-.1, [36, 41], 1.); plod(word(86), word(90)-.1, [43], 1., .62); boom(word(89)+.08, .7)
band(word(90), word(100)-.05, ['C', 'G'], pick=1., tune=.6, mar=.9, bs=.8, dr=.5); ring(word(97), .8)
pulse(word(100), word(109)-.1, ['Am'], .45); boom(word(109)+.05, .7); note(word(110)+.1, 57, .12, 1.5)
ring(word(113), 1.1); plod(word(115)+.05, word(122)+.1, [36, 41], 1.1, .5); chord(word(122)+.1, 'C', 1.1)
mus *= .013; word = _word
