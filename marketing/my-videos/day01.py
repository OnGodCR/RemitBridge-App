"""Day one: what a remittance is. Filmed 2026-12-26. The words are his; the order has one change: the blog post line goes near the end.
Second cut, after his notes: whole words at every join, and real footage where he had only his face.
Third cut: a line he recorded as a voice memo closes the explanation, so the blog post line no longer comes out of nowhere. The memo is a take with a black picture, always covered by footage."""
WORK, CLIP = 'day-01', 'VID_20261226_'
CAPTION_Y, CAPTION_SIZE = 1395, 68
# How close the camera looks: (zoom, middle across, middle down). 1 is his phone's own picture, so nothing goes soft. The closer one only hides a cut.
FULL, NEAR = (1, 540, 960), (1.14, 550, 1010)
FRAME = (718, 888, 92, 118)  # a small framed family photo behind him in the first three takes: blurred
B = 'work/broll/'
# clip, from, to, looks (from this second in the clip), captions (first word, then the lines), extras. word~2 covers two heard words, _ is a space.
TALK = [
    ('004638', .3, 9.6, [(0, FULL)], (0, ['Really quickly,', 'imagine this is $200.', 'If you wanted', 'to send it', 'to a foreign country,', '$13 of those dollars', 'would go away.', 'Just like that.', '$13.'], (330, 88)), {'hide': FRAME}),
    ('004726', .1, 5.4, [(0, NEAR)], (0, ['This is day one', 'of making', 'international banking', 'easy', "for anybody who's", 'not into fintech.']), {'hide': FRAME}),
    ('004804', .1, 10.04, [(0, FULL)], (0, ["And I'm also going to", 'give you a', 'clear disclaimer:', "I'm going to keep this", 'really simple', 'so anybody', 'can follow along', "even if you've never", 'heard about fintech,', "or if you're", 'just curious', 'and you want to', 'stick along', 'for the journey.']), {'hide': FRAME}),
    ('004920', .1, 7.85, [(0, NEAR)], (0, ["Okay, so today's word", 'is remittance.', 'And I know', 'it sounds like', 'something off', 'a tax form,', "but it's literally", 'just sending money', 'back home', 'to your family.'])),
    ('005030', .22, 35.53, [(0, FULL), (11.8, NEAR), (24.55, FULL)], (0, [
        'Even though', 'you may have never', 'heard of this industry,', 'you have to trust me', 'when I say that', 'this is absolutely', 'huge.', 'In 2024 alone,', 'people sent', '$905 billion.~2', "That's billion", 'with a B.',
        "But here's the part", 'that nobody', 'really explains.', 'Say you sent', '$200.~2', 'On average,', 'about $13 of it', 'is gone', 'before it gets', 'to the foreign country.', 'And some of that', 'is because of the fee.', 'But the rest', 'is in the', 'exchange rate.',
        'And they normally', 'give you one', "that's a little bit worse", 'than the actual', 'mid- market', 'exchange rate', 'and pocket', 'the difference.', 'This means that', 'a lot of the time,', 'even if the app says', "that there's zero fees,", "there's not actually", 'zero fees.']), {'out': .05}),
    ('memo', .62, 12.86, [(0, FULL)], (0, ['So yeah,', "that's all for", 'remittances', 'and day one.', "I think you've got", 'a clear understanding', 'of what remittances are', 'by now,', 'and you can proceed', 'with applying', 'this knowledge', 'if you ever make any', 'international', 'transactions.']), {'out': .08}),
    ('005316', .1, 9.35, [(0, NEAR)], (0, ['So I have one more', 'side note.', 'I wrote an entire', 'blog post', "about today's video,", 'so comment REMIT~2', "and I'll send it to you", "if you're interested in", 'a more in- depth', 'explanation for this.'])),
    ('005402', .1, 8.3, [(0, FULL)], (0, ["Tomorrow's~2 going to be", 'day two,', "and I'll be covering", 'exactly where', 'a $200 transfer', 'of_remittances', 'actually goes.', 'So follow along', 'if you want', 'to see more.'])),
]
# What goes on top: from (clip, word)+seconds, to (clip, word)+seconds.
STILLS = [
    ((('004726', 0), 0), (('004726', 5), 0), 'words', [(300, 'Day 1', 160)]),
    ((('004726', 5), 0), (('004726', 9), .1), 'footage', dict(path=B+'city.mp4')),
    ((('004920', 5), 0), (('004920', 13), -.1), 'words', [(250, 'remittance', 128), (362, 'money you send home', 60, 10), (432, 'to your family', 60, 10)]),
    ((('004920', 13), -.1), (('004920', 17), 0), 'footage', dict(path=B+'tax.mp4')),
    ((('004920', 21), 0), (('005030', 0), 0), 'photo', dict(path='india.jpg')),
    ((('005030', 23), 0), (('005030', 28), 0), 'footage', dict(path=B+'people-b.mp4', at=2)),
    ((('005030', 28), 0), (('005030', 36), -.12), 'footage', dict(path=B+'people.mp4')),
    ((('005030', 28), 0), (('005030', 36), -.12), 'words', [(330, '$905 billion', 160), (455, 'World Bank, 2024', 52, 10)]),
    ((('005030', 44), 0), (('005030', 49), 0), 'footage', dict(path=B+'phone.mp4')),
    ((('005030', 52), 0), (('005030', 57), 0), 'words', [(240, '$13', 200), (375, 'the average cost of sending $200', 52, 10), (438, 'World Bank, 2025', 52, 10)]),
    ((('005030', 57), 0), (('005030', 64), 0), 'footage', dict(path=B+'plane.mp4')),
    ((('005030', 64), 0), (('005030', 73), -.1), 'footage', dict(path=B+'counter.mp4')),
    ((('005030', 77), 0), (('005030', 81), 0), 'photo', dict(path='rate-board.jpg')),
    ((('005030', 92), 0), (('005030', 99), 0), 'photo', dict(path='rate-board.jpg', zoom=1.7, cx=.6, cy=.4)),
    ((('005030', 111), 0), (('memo', 0), 0), 'footage', dict(path=B+'scroll.mp4')),
    ((('memo', 0), 0), (('memo', 9), 0), 'footage', dict(path=B+'window.mp4')),
    ((('memo', 9), 0), (('memo', 22), 0), 'footage', dict(path=B+'hands.mp4')),
    ((('memo', 22), 0), (('005316', 0), 0), 'footage', dict(path=B+'sunset.mp4')),
    ((('005316', 7), 0), (('005316', 17), -.05), 'footage', dict(path='work/broll-own/blog1.mp4', quiet=True)),
    ((('005316', 17), -.05), (('005402', 0), 0), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the post', 54, 10)]),
]
