"""What somebody gets in their DMs after they comment REMIT, for each post, and the line Angad says about it at the end (D263).

One word everywhere, REMIT, and one message for every post: the app and the website (Angad, 2026-12-27, D299). Meta's tool can't tell posts apart, and changing
the message for each one cost too much. What he says at the end, and the caption, still go with the post."""
import re

SITE = 'https://www.remitbridgelabs.org'
APP = 'https://app.remitbridgelabs.org/get'  # opens the right store for the phone it's tapped on (D266)
DM = f"Here's the app, it's free!\n{APP}\n\nAnd our website, with the blog posts, the money words and our free tools:\n{SITE}"  # exactly what Meta sends
# kind: (what they get, its page, how the message starts, what he can say at the end)
KINDS = {
    'app': ('the app', 'https://app.remitbridgelabs.org', "Here's the app, it's free!",
            ["And if you wanna try it with your own transfer, comment REMIT and I'll send you the app.", "And if you want the app, just comment REMIT and I'll send it to you, it's free.", "So comment REMIT and I'll send you the app, and you can check your own."]),
    'scam': ('the scam check', f'{SITE}/scam-check', "Here's the scam check, it's 8 quick questions:",
             ["And if somebody's asking you for money right now, comment REMIT and I'll send you our scam check, it's 8 questions.", "Comment REMIT and I'll send you the scam check, so you can send it to your parents too."]),
    'rate': ('the rate check', f'{SITE}/fair-rate', "Here's where you can check your rate:",
             ["And if you wanna check the rate you got, comment REMIT and I'll send you the page for that.", "Comment REMIT and I'll send you the page where you can check your own rate."]),
    'words': ('the list of money words', f'{SITE}/glossary', "Here's the whole list of words:",
              ["And there's a lot more of these words, so comment REMIT and I'll send you the whole list, in plain English."]),
    'year': ('the yearly cost page', f'{SITE}/reckoner', "Here's where you can see what yours costs in a year:",
             ["And if you wanna see what yours adds up to in a year, comment REMIT and I'll send you the page for it."]),
    'lab': ("the lab's website", SITE, "Here's the lab:", ["Comment REMIT and I'll send you the lab's website."]),
    'blog': ('the blog post', None, "Here's the blog post:",
             ["And I wrote a whole post about this one, so comment REMIT and I'll send it to you.", "And if you wanna read the whole thing, comment REMIT and I'll send you the post.", "So comment REMIT and I'll send you the whole post, it goes a lot deeper than this."]),
}
# January's posts come back as carousels later on, under shorter names.
AGAIN = {'Where does a $200 transfer go?': 2, "The fee isn't the whole price": 3, 'Why small transfers make sense': 5, 'Remittances as insurance': 6, 'Why it takes days': 10, 'SWIFT sends the message': 7, 'Averages hide the bad ones': 20,
         'Who still gets left out': 28, 'Scams, fake rates and crypto promises': 29}
SCAM = {'Before you send to someone new', "The rate that's too good", 'The person in a hurry', 'The fake support number', '"It has to be crypto"', 'What to do if you already paid', 'Every transfer scam I could find', 'Check if something is a scam'}
RATE = {'How to check the real exchange rate in ten seconds', 'What a markup is', "The first-time rate isn't your rate", 'Mexico: how to read the peso rate', 'Why the rate changes every day', 'What an exchange rate really is', 'The good rate has a limit',
        'How to spot a fake rate', 'Strong dollar, weak dollar', 'What a guaranteed rate means', 'Check a rate in three steps', "The number they don't show you", 'The rate line', "What's a mid-market rate?", 'Is this rate fair?'}
YEAR = {'What 2% means when it\'s groceries', "It's only a few dollars", 'What it adds up to in a year', 'What it really costs to send money home', 'What a year of transfers costs you'}
WORDS = {'What "total cost" means', 'What a wire transfer is', 'What a business day is', 'What a stablecoin is'}


def kind(row):
    t, s = row['title'], row['series']
    if 'read' in row or t in AGAIN: return 'blog'
    if s == 'Spot the scam' or t in SCAM: return 'scam'
    if t in RATE: return 'rate'
    if t in YEAR: return 'year'
    if s in ('Word of the week', 'Word card') or t in WORDS: return 'words'
    return 'lab' if s == 'Story film' else 'app'


def reply(row, blog, turn=0):
    """{gets, page, dm, say} for one post. blog is {number: (title, address)}, and turn changes which way he says it."""
    k = kind(row); gets, page, _, says = KINDS[k]
    if k == 'blog': page = row['read'] if 'read' in row else blog[AGAIN[row['title']]][1]
    return dict(gets=gets, page=page, dm=DM, say=says[turn % len(says)])


def caption(line, reply):
    """One sentence about the post, one that says what REMIT gets you, then the hashtags. Never a third (Angad, 2026-12-25). TikTok and YouTube can't send DMs,
    so there the second one says where to find it."""
    first, tags = re.fullmatch(r'(.+?[.?])((?: #\w+)+)', line).groups()
    assert len(re.findall(r'[.?!](?=\s|$)', first)) == 1 and 'REMIT' not in first and not re.search(r'[\u2014\u2013]', first), line
    app = reply['gets'] == 'the app'; there = "The app is free, just look up RemitBridge." if app else 'The lab is on remitbridgelabs.org.' if 'lab' in reply['gets'] else f"{reply['gets'].capitalize()} is on remitbridgelabs.org."
    return f"{first} Comment REMIT to get {reply['gets']}.{tags}", f'{first} {there}{tags}'


def ending(script, say):
    """What he films always ends by asking for the word. A script that already says REMIT keeps its own line."""
    return script if 'REMIT' in script else f'{script.rstrip()} {say}'


def lookup(line):
    """The caption for a software video, which goes up from angad.buildz: nobody can comment REMIT there."""
    first, tags = re.fullmatch(r'(.+?[.?])((?: #\w+)+)', line).groups()
    assert len(re.findall(r'[.?!](?=\s|$)', first)) == 1 and not re.search(r'[\u2014\u2013]', first), line
    return f'{first} My app is free, just look up RemitBridge.{tags}'
