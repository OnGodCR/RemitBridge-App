# Story 38: one warm little tune the whole way, with a music box running up it when a joke lands. It only stops for "It's in the drawer. It's for when you
# come home", and comes back with him working on Saturday.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
song(.03, word(47)-.05, (0, ['C', 'F', 'Am', 'G'], dict(dr=.35)), (word(32), ['F', 'C'], dict(dr=.5, tune=.5)))
[fill(word(i), k) for i, k in ((6, 3), (17, 4), (38, 5))]; boom(word(26)-.03, .8)
song(word(57)-.05, cue['dur'], (0, ['Am', 'F', 'C', 'G'], dict(dr=.35)), (word(97), ['F', 'G', 'C'], dict(dr=.5, tune=.5)))
[fill(word(i), k) for i, k in ((66, 4), (98, 4), (107, 4))]; fill(word(76), 4, False); boom(word(62), .5); word = _word
