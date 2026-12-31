# Story 52: one quick little tune the whole way, through the texting, the hour with no answer and the guy in the pool. It only stops when she sends the
# picture and doesn't write anything with it, and comes back when you know the money got there.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
song(.03, word(95)-.05, (0, ['C', 'F'], dict(dr=.4, tune=.4)), (word(9), ['Am', 'G'], dict(dr=.5)), (word(19), ['C', 'F', 'G'], dict(dr=.35)), (word(42), ['Am', 'G'], dict(dr=.5)),
     (word(50), ['Am', 'F'], dict(dr=.35)), (word(75), ['C', 'F'], dict(dr=.6, tune=.7)), (word(79), ['F', 'G'], dict(dr=.4)), (word(85), ['C', 'F'], dict(dr=.4, tune=.4)))
[fill(word(i), k) for i, k in ((6, 3), (17, 4), (46, 4), (75, 4), (94, 4))]; boom(word(68)+.05, .7)
song(word(101)-.05, cue['dur'], (0, ['F', 'G', 'C'], dict(dr=.4, tune=.4)))
[fill(word(i), k) for i, k in ((109, 4), (118, 4))]; word = _word
