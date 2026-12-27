"""The December 25 to March 24 calendar, in one place: four posts a day (D241). `python3 plan.py <website>/src/data/posts.js`
writes ../posting-calendar.md to read, and ../dashboard/calendar.json for the dashboard. The website's file is only read. What Angad says is in scripts.md.
A post's id is its day and its place in that day, and the dashboard keeps links and numbers by id, so never reorder a day that has passed."""
import json, re, sys
from datetime import date, timedelta
from pathlib import Path
from replies import AGAIN, caption, ending, reply

HERE = Path(__file__).resolve().parent
BLOG = [(int(i), t, a.replace('\\"', '"')) for i, t, a in re.findall(r'"id": (\d+),.*?"title": "([^"]+)".*?"abstract": "((?:[^"\\]|\\.)*)"', open(sys.argv[1]).read(), re.S)]
L = lambda s: [x.strip() for x in s.strip().split('\n')]

# 1. The AI video, with an AI voice. Monday and Friday are "What would you do?". The other days are short.
STORY = L("""Zero fees or five dollars
Dad says stop sending
They think you're rich
Send now or wait
The first-time deal
The wedding money
Your brother's new bike
Carry the cash
The cousin's loan: lend it, or say you can't
One transfer, two needs: the medicine or the school fees
Grandma wants cash: send it her way, or teach her the bank way
Do you tell your partner how much you send?
Dad's roof: pay for it now, or save up together
Valentine's Day: flowers here, or money home
You got a raise: send more, or don't mention it
The uncle who "knows a guy": trust him, or pay the fee
Your sister's tuition: all at once, or a little every month
They never say thank you: bring it up, or let it go
The festival: send a gift, or fly home
The bank you've always used, or an app you've never heard of
Split it with your brother, or just pay it yourself
A new phone for Grandma, or the money for one
Moving back: go home, or keep sending
Send a little every week, or one big amount
The emergency call at 2 am: send now, or call someone first
Mom says she doesn't need anything: believe her, or send it anyway""")
WORD = L("""Remittance
Mid-market rate
Exchange-rate markup
Amount received
Total cost
Fixed fee
Route
Provider
Cash pickup
Bank deposit
Correspondent bank
Settlement
SWIFT""")
GUESS = L("""$0 fee or $3.99 fee?
A $5 fee on $50: how much is that, really?
Which took more, the fee or the rate?
Sent Friday night. When does it land?
One $600 transfer, or six of $100?
Three rates on three signs. Which one is the real one?
How many banks touched it?
Find the cost that's hiding on this screen
First-time rate, or the normal one?
What's missing from this receipt?
Cash pickup, or bank deposit?
Which ad is telling you everything?
Same fee, two companies. Who sends more?""")
TF = L("""Zero fees means it's free
Every company uses the same rate
"Sent" means they can spend it
A flat fee hurts a small transfer more
SWIFT is what moves the money
The first-time rate is the rate you keep
A bank is always the cheapest way
The rate on Google is the rate you'll get
A transfer sent Friday evening can wait until Monday
You can cancel most transfers from the US within 30 minutes
How you pay can change the price
The person receiving it never pays anything""")
SCAM = L("""The prize you have to pay for
"You have ten minutes"
The new friend who needs money
The wrong number text
The support number that isn't support
"Pay with gift cards"
The rate that's too good
"Grandma, it's me"
The apartment nobody can show you
"It has to be crypto"
The boss who texts for money
The job that sends you a check first
One more fee to release your money""")
PARENT = L("""Did you eat?
Is the rate good today?
We don't need anything
Your cousin bought a house
How much did that cost you?
I saved the money you sent
Don't tell your father
Did it arrive?
When are you coming home?
You look thin
Don't send anything this month
Call me when you get there
Keep the receipt""")
# 2. Angad explains, and what he films for the misc slot. Written out in scripts.md, in the order they go up.
def scripts(path):
    out, section = {}, ''
    for block in re.split(r'(?m)^(?=#{1,2} )', path.read_text()):
        head, _, body = block.partition('\n')
        if head.startswith('# '): section = head[2:]
        elif head.startswith('## '):
            m = re.search(r'(?m)^Facts: (.+)$', body); say = re.sub(r'(?m)^(?:Facts|Opens): .+$', '', body).strip()
            assert head[3:] not in out, head; out[head[3:]] = {'say': say, 'facts': m[1] if m else '', 'section': section}
    return out
SAY, VOICE = scripts(HERE / 'scripts.md'), scripts(HERE / 'voice.md')
def longs(path):
    """The long videos: {title: {part: {say, facts}}}, in order."""
    return {b.partition('\n')[0]: {p.partition('\n')[0]: {'say': re.sub(r'(?m)^(?:Facts|Opens): .+$', '', p.partition('\n')[2]).strip(), 'facts': ' '.join(re.findall(r'(?m)^Facts: (.+)$', p))}
            for p in re.split(r'(?m)^### ', b)[1:]} for b in re.split(r'(?m)^## ', path.read_text())[1:]}
FILM = longs(HERE / 'long.md')
CAPTIONS = dict(re.findall(r'(?m)^(\d{4}-\d\d-\d\d-\d): (.+)$', (HERE / 'captions.md').read_text()))
YOUTUBE = dict(re.findall(r'(?m)^(\d{4}-\d\d-\d\d-\d): (.+)$', (HERE / 'youtube.md').read_text()))  # one crisp title a video, and nothing else goes with it
for t in YOUTUBE.values(): assert len(t) <= 60 and not re.search(r'[#?!\u2014\u2013]|\.(?!\d)|http', t), t
EARLY = [t for t, s in SAY.items() if s['section'].startswith('Extra')]
IDEAS = [t for t, s in SAY.items() if s['section'].startswith('Money ideas')]
# 4. Misc. A long video every Monday, and its five parts as clips from Tuesday to Saturday. Sundays are something else.
LONG = [(t.split(' | ')[0], t.split(' | ')[1:]) for t in L("""What it really costs to send money home | The number they show you | The number they don't show you | What it costs on the other end | What it adds up to in a year | How to check it in one minute
I followed $200 from the US to Mexico | Two companies, same fee, different price | Who touches the money on the way | Why it takes days | What "sent" really means | What I'd do differently
Every way to send money home, compared | A bank wire | An app and your bank account | Cash at a counter | A friend with an envelope | Crypto
How to read any transfer screen | Start at the bottom | The crossed-out price | The rate line | The arrival date | The small print
Every transfer scam I could find | The rate that's too good | The person in a hurry | The fake support number | "It has to be crypto" | What to do if you already paid
Sending money for a holiday | Why it's slower | Why some prices go up | When to send | Cash, bank or phone | What to do if it's late
How I built RemitBridge | The summer it started | Where the prices come from | The bug that took forever | Teaching Remmy not to make things up | What's next
Does crypto make it cheaper? | What a stablecoin is | Getting in | Getting out | What can go wrong | Who it works for
Sending a big amount | Limits | The rate matters more | The questions they ask you | A small one first | One big one, or a few
Banks, apps and cash counters | What a bank is good at | What an app is good at | What a counter is good at | The one tax to know about | How to pick
Helping your parents switch to an app | Why they don't want to | Before you start | The first ten dollars | The note on the fridge | When they call you anyway
When a transfer goes wrong | It's late | It went to the wrong person | It arrived short | Your thirty minutes | Who to call, in order
What three months of this taught me | What people asked the most | What I got wrong | The video that did best | What families told me | What's next""")]
OTHER = [tuple(t.split(': ', 1)) for t in L("""Ask Remmy: What's a mid-market rate?
In the app: Scan an old receipt
Ask Remmy: Can you send my money? (No)
In the app: What a year of transfers costs you
In the app: Set a rate alert
Ask Remmy: Is zero fees real?
In the app: Is this rate fair?
Behind the paper: How one scene is made
In the app: Check if something is a scam
Ask Remmy: Talk to me in Hindi
Behind the paper: Paper Remmy, take one
In the app: One lesson in Learn""")]
# 3. The carousel. With January's blog posts it is about the same post as the video. From January 22 it is one of these, by weekday.
STILL = {0: ('Carousel: how to', L("""Read a transfer receipt in five slides
Check a rate in three steps
What to have ready before you send
Send a big amount without a surprise
What to do when it's late
Pick between pickup and deposit
Compare two apps the right way
Your rights when you send from the US
Set yourself up for the year""")),
1: ('Word card', L("""Mid-market rate
Fixed fee
Markup
Amount received
Settlement
Corridor
Payout
Compliance check
Total cost""")),
2: ('Blog carousel', L("""Where does a $200 transfer go?
The fee isn't the whole price
Why small transfers make sense
Remittances as insurance
Why it takes days
SWIFT sends the message
Averages hide the bad ones
Who still gets left out
Scams, fake rates and crypto promises""")),
3: ('Checklist', L("""Before you press send
Before you trust an ad
Before you send for an emergency
Before you help a parent set it up
Before you pick cash pickup
Before you send to someone new
Before a holiday weekend
Before you switch companies""")),
4: ('Country carousel', L("""India: five things to check
The Philippines: five things to check
Vietnam: sending for Tết
Mexico: five things to check
India: words on your receipt
The Philippines: words on your receipt
Sending for Eid, from anywhere
Mexico: sending before Easter
India: sending for Holi""")),
5: ('One number', L("""$905 billion: what families sent home in 2024
6.36%: what sending $200 costs on average
4.85% or 7.16%: phone or counter
16 times a year: how often people send
$488: the real average to Mexico
72 hours: what a Friday can cost you
30 minutes: your time to cancel
180 days: your time to report a mistake
1%: the tax on sending cash""")),
6: ('Side by side', L("""Flat fee or percent
Bank or app
Debit card or bank account
Deposit or pickup
Fast or cheap
First-time rate or normal rate
"Sent" or "delivered"
The rate on Google or the rate in your app
One big transfer or four small ones"""))}
WEEKS = L("""India. New year, first transfers
India. The hidden cost
India. Family and festivals
The Philippines comes in, India carries on
Mexico comes in, then all three
All three. Every scam we know
Tết, and all three
All three, and love and money
All three. Mostly the ones people saved in January
All three. Big transfers
All three. Eid
All three. Easter and Holi get closer
Holi, and all three
Easter, and what worked, one more time""")

# When Angad films, and what. A post belongs to the first session whose last day is on or after it. Long videos are filmed the Saturday before.
SESSIONS = [(date(2026, 12, 26), date(2026, 12, 25)), (date(2027, 1, 5), date(2026, 12, 26)), (date(2027, 1, 21), date(2026, 12, 27)), (date(2027, 2, 1), date(2026, 12, 28)),
            (date(2027, 2, 17), date(2026, 12, 29)), (date(2027, 3, 5), date(2026, 12, 30)), (date(2027, 3, 24), date(2026, 12, 31))]
SERIES = {'What would you do?': 'A short A or B story about family and money, told by the AI voice, with a countdown.', 'Word of the week': 'One money word, explained with paper cut-outs.',
          'Guess': 'You get three seconds to guess, then the answer.', 'True or false': 'One thing people believe about sending money. True, or false?', 'Spot the scam': 'One scam, and the thing that gives it away.',
          'Things parents say': 'A line every kid of immigrants has heard, and what it really means.', 'Carousel: how to': 'One job, one step per slide.', 'Word card': 'One word on one card, with a plain meaning.',
          'Blog carousel': 'The main points of a blog post, for people who missed it in January.', 'Checklist': 'A list to save and check before you send.', 'Country carousel': 'What to look at when you send to one country.',
          'One number': 'One number, what it means, and where it comes from.', 'Side by side': 'Two choices next to each other, and when each one wins.', 'Ask Remmy': 'Remmy answers one question, recorded from the app.',
          'In the app': 'One thing the app does, recorded from the real screens.', 'Behind the paper': 'How the paper videos get made.'}

# When each one goes up, in Seattle. AI video, carousel, Angad, then misc (his order, D253). The first day started late.
TIMES = {'ai': '08:00', 'carousel': '12:00', 'camera': '16:00', 'misc': '19:00'}
FIRST = {'ai': '16:00', 'carousel': '18:00', 'camera': '19:30', 'misc': '21:00'}
MOVED = {'2026-12-26-2': '19:00', '2026-12-26-4': '16:00'}  # day two at 7 pm (Angad, 2026-12-26), so the other one of him takes 4 pm

def address(title):
    """The post's page on the website, named the same way as its src/lib/slug.js does it."""
    return 'https://www.remitbridgelabs.org/blog/' + re.sub(r'[^a-z0-9]+', '-', title.lower().replace("'", '').replace('’', '')).strip('-')

def build():
    n = {k: 0 for k in ('story', 'word', 'guess', 'tf', 'scam', 'parent')}; s = [0] * 7; days = []; ideas = iter(IDEAS); other = iter(OTHER); early = iter(EARLY); blog = iter(BLOG); week = -1
    def nx(k, src): n[k] += 1; return src[n[k] - 1]
    def film(d): return next(f for last, f in SESSIONS if d <= last).isoformat()
    def camera(title, key, d, **more): return dict(title=title, script=SAY[key]['say'], facts=SAY[key]['facts'], film=film(d), **more)
    d, end = date(2026, 12, 25), date(2027, 3, 24)
    while d <= end:
        w = d.weekday(); post = next(blog, None)
        series, title = {0: lambda: ('What would you do?', nx('story', STORY)), 4: lambda: ('What would you do?', nx('story', STORY)), 1: lambda: ('Word of the week', nx('word', WORD)), 2: lambda: ('Guess', nx('guess', GUESS)),
                         3: lambda: ('True or false', nx('tf', TF)), 5: lambda: ('Spot the scam', nx('scam', SCAM)), 6: lambda: ('Things parents say', nx('parent', PARENT))}[w]()
        rows = [dict(slot='ai', series=series, title=title, about=SERIES[series], **({'voice': VOICE[title]['say'], 'facts': VOICE[title]['facts']} if title in VOICE else {}))]
        if post:
            i, t, about = post; rows += [dict(slot='camera', series='Blog post', about=about, blog=i, read=address(t), **camera(t, f'Blog post {i}', d)), dict(slot='carousel', series='Blog post', title=t, about=about, blog=i, read=address(t))]
        else:
            t = next(ideas); series, src = STILL[w]
            rows += [dict(slot='camera', series='Money idea', about='You explain one idea in plain words.', **camera(t, t, d)), dict(slot='carousel', series=series, title=src[s[w]], about=SERIES[series])]; s[w] += 1
        if w == 0:
            week += 1; t, parts = LONG[week]; said = FILM.get(t, {}); assert not said or list(said) == parts, (t, parts, list(said))
            rows.append(dict(slot='misc', series='Long video', title=t, **({'script': '\n\n'.join(f'[Part {k + 1}: {p}]\n\n{x["say"]}' for k, (p, x) in enumerate(said.items())), 'facts': ' '.join(x['facts'] for x in said.values() if x['facts'])} if said else {}), about='This week\'s long video, about five minutes. Its five parts are: ' + '; '.join(parts) + '.', parts=parts, film=max(date(2026, 12, 26), d - timedelta(2)).isoformat()))
        elif w == 6 and d > date(2026, 12, 27): series, t = next(other); rows.append(dict(slot='misc', series=series, title=t, about=SERIES[series]))
        elif not days: rows.append(dict(slot='misc', series='Story film', title='The story of RemitBridge Labs', about='The paper film about how you started RemitBridge, and then the lab. Two and a half minutes.'))
        elif week < 0: t = next(early); rows.append(dict(slot='misc', series='You on camera', about='An extra one for the first weekend, before the long videos start.', **camera(t, t, d)))
        else: monday = d - timedelta(w); x = FILM.get(LONG[week][0], {}).get(LONG[week][1][w - 1], {}); rows.append(dict(slot='misc', series='Clip', title=LONG[week][1][w - 1], **({'part': x['say'], 'facts': x['facts']} if x else {}), about=f'Part {w} of "{LONG[week][0]}", cut to stand on its own.', of=f'{monday}-4'))
        days.append((d, [dict(id=f'{d}-{k + 1}', date=d.isoformat(), time=MOVED.get(f'{d}-{k + 1}') or (TIMES if days else FIRST)[r['slot']], **r, **({'caption': CAPTIONS.pop(f'{d}-{k + 1}')} if f'{d}-{k + 1}' in CAPTIONS else {}), **({'youtube': YOUTUBE.pop(f'{d}-{k + 1}')} if f'{d}-{k + 1}' in YOUTUBE else {})) for k, r in enumerate(rows)])); d += timedelta(1)
    for _, rows in days:
        for r in rows:
            if r['id'] in NEWS: r.update(NEWS[r['id']]); [r.pop(k, None) for k in ('script', 'facts', 'parts', 'film')]
            if r.get('of') in NEWS: r.pop('of'); r['about'] = 'This was part of the long video you dropped, so it needs a new plan: film this part on its own, or something else.'
            if r['title'] in AGAIN: r['blog'] = AGAIN[r['title']]  # so its cover slide gets drawn
    for k, src in dict(story=STORY, word=WORD, guess=GUESS, tf=TF, scam=SCAM, parent=PARENT).items(): assert n[k] == len(src), (k, n[k], len(src))
    for w in range(7): assert s[w] == len(STILL[w][1]), (w, s[w], len(STILL[w][1]))
    assert len(days) == 90 and week + 1 == len(LONG) and all(len(p) == 5 for _, p in LONG) and next(ideas, None) is None and next(other, None) is None and next(blog, None) is None
    assert not YOUTUBE, YOUTUBE
    assert not CAPTIONS, CAPTIONS  # a caption for a day that isn't there
    posts = {i: (t, address(t)) for i, t, _ in BLOG}; turn = 0
    for _, rows in days:
        for r in rows:
            r['reply'] = reply(r, posts, turn); say = r['reply'].pop('say')
            if 'caption' in r: r['caption'], r['elsewhere'] = caption(r['caption'], r['reply'])
            if 'film' in r: r['script'] = ending(r.get('script', ''), say); turn += 1
    return days

# "Scrap this whole video idea, way too long": a news carousel takes the long video's place (Angad, 2026-12-27).
NEWS = {'2026-12-28-4': dict(slot='carousel', series='Fintech news', title='Western Union made its own digital dollar', about='News in the big photo style: Western Union and MoneyGram both launched their own dollar coins in 2026, and what that means for the money you send home.')}

SLOTS = {'ai': 'AI video', 'camera': 'You explain', 'carousel': 'Carousel', 'misc': 'Misc'}
INTRO = ["December 25, 2026 to March 24, 2027. Four posts a day: an AI video, a video of Angad explaining something, a carousel, and one more.",
 "The dashboard shows the same posts with their scripts, links and numbers: `python3 marketing/dashboard/dashboard.py`.",
 "Dates can move. If something is doing well, or a comment deserves an answer, it takes that day's place."]
if __name__ == '__main__':
    days = build(); md = ['# RemitBridge posting calendar', '', *[y for l in INTRO for y in (l, '')], 'Made by `calendar/plan.py`. Change it there, never here.', '']; wk = []
    for d, rows in days:
        if not wk or d.weekday() == 0: wk.append([])
        wk[-1].append((d, rows))
    assert len(wk) == len(WEEKS), len(wk)
    for i, (g, theme) in enumerate(zip(wk, WEEKS)):
        md += [f'## {i + 1}. {g[0][0]:%B} {g[0][0].day} to {g[-1][0]:%B} {g[-1][0].day}', '', f'*{theme}.*', '']
        for d, rows in g:
            md.append(f'- **{d:%A}, {d:%B} {d.day}**'); md += [f"  - {SLOTS[r['slot']]}. {r['series']}{' ' + str(r['blog']) if 'blog' in r else ''}: {r['title']}" for r in rows]
        md.append('')
    (HERE.parent / 'posting-calendar.md').write_text('\n'.join(md).rstrip() + '\n')
    (HERE.parent / 'dashboard/calendar.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for _, rows in days for r in rows) + '\n]\n')
    print(len(days), 'days,', sum(len(r) for _, r in days), 'posts,', sum('film' in r for _, rows in days for r in rows), 'to film')
