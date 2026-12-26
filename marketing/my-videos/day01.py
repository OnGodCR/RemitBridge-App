"""Day one: what a remittance is. Filmed 2026-12-26, cut the same night. The words are his; the order has one change: the blog post line goes near the end."""
WORK, CLIP = 'day-01', 'VID_20261226_'
CAPTION_Y, CAPTION_SIZE = 1395, 68
GRADE = "hqdn3d=1.5:1.2:4:4,curves=all='0/0 0.12/0.115 0.25/0.27 0.5/0.57 0.75/0.83 1/1',eq=saturation=1.08,colorbalance=rm=.015:bm=-.02,unsharp=5:5:.35"
SOUND = 'adeclip=w=55:o=75,highpass=f=75,afftdn=nr=9:nf=-42,equalizer=f=280:t=q:w=1:g=-1.5,acompressor=threshold=-20dB:ratio=2.2:attack=12:release=160,loudnorm=I=-14:TP=-1.5:LRA=8'
# How close the camera looks: (zoom, middle across, middle down). A cut to a slightly closer look hides a join, like a normal talking video.
FAR, MID = (1.12, 540, 1050), (1.26, 560, 1080); NEAR = (1.42, 560, 1070)
# clip, from, to, looks (from this second in the clip), captions (first word, then the lines). word~2 covers two heard words, _ is a space.
TALK = [
    ('004638', .34, 9.05, [(0, (1.08, 520, 1060))], (0, ['Really quickly,', 'imagine this is $200.', 'If you wanted', 'to send it', 'to a foreign country,', '$13 of those dollars', 'would go away.', 'Just like that.', '$13.'], (330, 88))),
    ('004726', .1, 5.02, [(0, MID)], (0, ['This is day one', 'of making', 'international banking', 'easy', "for anybody who's", 'not into fintech.'])),
    ('004804', .1, 6.93, [(0, FAR), (2.2, MID)], (0, ["And I'm also going to", 'give you a', 'clear disclaimer:', "I'm going to keep this", 'really simple', 'so anybody', 'can follow along', "even if you've never", 'heard about fintech.'])),
    ('004920', .16, 7.55, [(0, MID), (4.68, NEAR)], (0, ["Okay, so today's word", 'is remittance.', 'And I know', 'it sounds like', 'something off', 'a tax form,', "but it's literally", 'just sending money', 'back home', 'to your family.'])),
    ('005030', .3, 35.36, [(0, FAR), (6.3, MID), (11.85, NEAR), (14.2, MID), (20.5, FAR), (24.55, MID), (30.1, NEAR)], (0, [
        'Even though', 'you may have never', 'heard of this industry,', 'you have to trust me', 'when I say that', 'this is absolutely', 'huge.', 'In 2024 alone,', 'people sent', '$905 billion.~2', "That's billion", 'with a B.',
        "But here's the part", 'that nobody', 'really explains.', 'Say you sent', '$200.~2', 'On average,', 'about $13 of it', 'is gone', 'before it gets', 'to the foreign country.', 'And some of that', 'is because of the fee.', 'But the rest', 'is in the', 'exchange rate.',
        'And they normally', 'give you one', "that's a little bit worse", 'than the actual', 'mid- market', 'exchange rate', 'and pocket', 'the difference.', 'This means that', 'a lot of the time,', 'even if the app says', "that there's zero fees,", "there's not actually", 'zero fees.'])),
    ('005316', .12, 9.05, [(0, FAR), (4.5, MID)], (0, ['So I have one more', 'side note.', 'I wrote an entire', 'blog post', "about today's video,", 'so comment REMIT~2', "and I'll send it to you", "if you're interested in", 'a more in- depth', 'explanation for this.'])),
    ('005402', .12, 7.6, [(0, MID), (5.85, FAR)], (0, ["Tomorrow's~2 going to be", 'day two,', "and I'll be covering", 'exactly where', 'a $200 transfer', 'of_remittances', 'actually goes.', 'So follow along', 'if you want', 'to see more.'])),
]
# What goes on top: from (clip, word)+seconds, to (clip, word)+seconds. A photo fills the screen; words sit on the empty wall over his head.
STILLS = [
    ((('004726', 0), 0), (('004726', 14), .65), 'words', [(300, 'Day 1', 150)]),
    ((('004920', 5), -.05), (('004920', 17), -.05), 'words', [(225, 'remittance', 124), (330, 'money you send home', 58, 10), (397, 'to your family', 58, 10)]),
    ((('004920', 22), 0), (('004920', 27), .55), 'photo', dict(path='work/day-01/india.jpg', cx=.45)),
    ((('005030', 28), 0), (('005030', 36), -.1), 'words', [(280, '$905 billion', 146), (395, 'World Bank, 2024', 50, 10)]),
    ((('005030', 52), 0), (('005030', 64), -.1), 'words', [(215, '$13', 190), (342, 'the average cost of sending $200', 50, 10), (402, 'World Bank, 2025', 50, 10)]),
    ((('005030', 74), 0), (('005030', 81), -.15), 'photo', dict(path='work/day-01/rate-board.jpg', cx=.55, cy=.2)),
    ((('005316', 7), 0), (('005316', 17), -.05), 'photo', dict(path='work/day-01/blog.png', quiet=True)),
    ((('005316', 17), -.05), (('005316', 34), .9), 'words', [(255, 'REMIT', 176), (388, 'comment it and I’ll send you the post', 52, 10)]),
]
