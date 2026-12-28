# Videos about software and making apps

The fourth post of every day, from December 28 (Angad, 2026-12-27, D303). They go up from **angad.buildz** with RemitBridge as a collaborator, on TikTok, Instagram and YouTube. He's in every one.
`plan.py` puts these in the dashboard. The lists hold every idea: the title, the first line he says, and where the story comes from. The scripts are at the bottom, matched by title, and an idea without one gets its script before its filming day.

# What the research says

TikTok searches on December 27, 2026, looking at likes, because search shows likes and hides views. It's one evening of searching, so treat it as a direction.

1. "I built an app" by itself mostly dies. Most students who posted that got between 1 and 300 likes.
2. Warnings do best. "Don't want your app to get into legal trouble? Do these things" has 61,000. One about app security has 6,311.
3. Watching somebody work does well too. "Locking in to build my app after my 9-5" has 35,900, and a new year's resolution to build has 20,000.
4. So does explaining something big in a simple way. The 7 levels of system design has 22,200, and 6 ways to build an app has 17,600.
5. Stories about somebody young with a real number in them: a 17-year-old's app has 17,300, and a 13-year-old's has 8,339.
6. "Things I wish I knew before I put my first app on the App Store" has 3,717, and just saying "we got rejected" has 456. The useful one wins.

So a video starts with the problem or the number, and his app is the example. It's never the headline.

# Rules

1. Only things that really happened. Another person's story gets looked up, and the source goes in `Facts:`.
2. Explain every word somebody outside of coding wouldn't know, the same way as the money videos.
3. Never say how the code got written, one way or the other, until Angad decides what he wants to say about it.
4. Nobody can comment REMIT on these, because that message only works on RemitBridge's own account. The caption says to look up the app.
5. Show the real thing on screen: the bug, the setting, the phone. Real footage, sound effects, no drawn animation. Never show a key, an email address or somebody's data.

# Monday: What broke
- The button that ignored everybody | My app ignored people the first time they tapped it. | D136
- My dad never got the code | My dad couldn't get into my own app. | D289
- $9.99 turned into $999.99 | My app looked at a $9.99 fee and said it was $999.99. | The receipt scanner, fixed in October
- My videos shut down my own website | I uploaded so many videos that my own website got suspended. | D290
- Locked out, and it said permanent | WhatsApp locked my account, and next to duration it said permanent. | October 1 to 9, lifted once the lab was verified
- The sign-in that crashed on the way back | You'd sign in with Google, come back, and my app was just gone. | D129
- The day Mexico disappeared | One day my app had no prices for Mexico, and I'd do it again. | D166
- Two things called Text | My app wouldn't build because two things had the same name. | The first iPhone build, October 7
- My own email went to spam | I wrote myself an email and it went to spam. | The hello@ address, October 3
- My app was hiding too much | My app kept blacking out phone numbers that aren't even secret. | D156
- A company blocked my app | A company blocked my app, and I left it alone. | The engine stops when a site says no. Don't name them
- The chatbot that rounded your money | My chatbot was rounding people's money. | D176
- Everything that broke in three months | I counted everything that broke in my app. | Written that week, from the real list

# Tuesday: How it works
- What "Sign in with Google" really does | When you press Sign in with Google, the app never sees your password. | How OAuth works
- How a notification finds your phone | How does your phone get a message from an app that isn't even open? | Apple's and Google's push services
- The second after you press search | You press a button and an answer shows up in a second, so what happened in that second? | The app asking its database
- Where your photo goes when an app reads it | Some apps read your photo without it ever leaving your phone. | D73
- Why it's always six numbers | Why does every app send you exactly six numbers? | Look up before writing
- What the cloud actually is | The cloud is somebody else's computer, and I can tell you which one mine is. | Where the app's data lives, no addresses
- What an API is | Every app you use is asking another app for help. | Wise's prices coming in, D91
- One app on two phones | I made one app and it runs on an iPhone and an Android. | D27
- Why your apps keep updating | Why does an app need an update when a website doesn't? | Store builds
- How an app speaks five languages | Every word in my app is in one list. | D69
- What a database looks like | This is where everything you type into an app ends up. | Made-up rows only
- How a chatbot gets the right number | A chatbot will make up a price, so I don't let mine say one. | D159
- How an app remembers you | You closed the app and it still knows it's you. | Look up before writing

# Wednesday: Before you ship
- Four things to have before you send Apple your app | If you're about to put an app on the App Store, check these four things first. | Apple's review rules, D145, D184
- How small apps leak everybody's data | The easiest way to leak everybody's data is to forget one setting. | Row-level security, 93 checks
- Put a limit on your AI | If your app has an AI in it, one person can use up all of it in a night. | D140
- The papers your app needs | Your app needs two pages that nobody's going to read. | Privacy policy and terms. Say he isn't a lawyer
- The thing you should never put inside an app | Anybody can open up your app and read what's inside it. | Secret keys belong on a server
- Try it on the phone you don't have | My app was perfect until I put it on an Android. | D129, D147
- When Apple is taking forever | I waited on Apple for ten days, and then I found the form. | Sent October 30, asked November 9, live the same day
- Before you ask somebody for their phone number | Every question your app asks is something you have to protect. | D31, D148
- Your store pictures | I kept redoing the pictures in the App Store. | D213, D217
- The delete button nobody wants to make | One button in my app makes it forget you. | Account deletion, D145
- Make the words huge | Turn the text size all the way up and open your app. | D70
- Give everything an off switch | I can turn off parts of my app without an update. | The live settings
- Put it out before it's ready | My app went out with things missing, and I knew. | docs/future-updates.md

# Thursday: How they did it
- He was 17 when Yahoo bought his app | A 17-year-old sold his app to Yahoo for about 30 million dollars. | Summly, 2013
- The game made for one person | Wordle was made for one person. | Josh Wardle, 2021 and 2022
- The teenagers behind a calorie app | Two high school students made an app that counts calories from a picture. | Cal AI. Look up before writing
- The game he took down himself | He had one of the biggest games in the world and he deleted it. | Flappy Bird, 2014. Look up before writing
- 13 people and a billion dollars | When Instagram got bought, 13 people worked there. | 2012. Look up before writing
- The app with almost nobody working on it | Hundreds of millions of people used WhatsApp, and the team could fit in a classroom. | 2014. Look up before writing
- The owl that makes you feel bad | Duolingo figured out how to make you feel bad about Spanish. | Look up what they've said about it
- The game that turned into Slack | Slack was supposed to be a video game. | Glitch. Look up before writing
- The app that only hides Reels | Two teenagers made an app that hides one part of Instagram. | SocialLite. Look up before writing
- One photo a day | An app got huge by letting you post once a day. | BeReal. Look up before writing
- They sold cereal to save their website | Airbnb was so broke that they sold cereal. | 2008. Look up before writing
- Almost two billion dollars and six months | They raised almost two billion dollars and closed in about six months. | Quibi, 2020. Look up before writing

# Friday: What it runs on
- What it costs to put an app in both stores | How much does it cost to put your app on everybody's phone? | Apple $99 a year, Google $25 once
- The free things my app runs on | My app runs on almost all free stuff, so here's the list. | Supabase, GitHub, Resend, Vercel, Cloudflare and Groq
- You don't need a crazy laptop | I made an app on a laptop with 8 gigs of memory. | docs, disk space and memory
- How to send a real email from an app | Your app can send real emails for free. | D53
- How to try 20 phones when you own one | I own one phone and I tried my app on a lot of them. | The simulator
- My list for the day | This list decides what I do every day. | docs/todo.md, nothing private on screen
- The robot that checks my app | Every time I change something, a robot tries to break it. | The automatic tests
- The free AI in my app | The AI in my app is free, and it's bad at one thing. | D163
- I write down every decision | I've written down every decision I've made on this app, and there's about 300. | DECISIONS.md
- What I'd pay for first | If I had 50 dollars for my app, I know where it'd go. | Ask Angad
- Where I learned this | You can learn all of this for free. | Ask Angad for the real places
- If I started over today | If I had to start my app over today, I'd do this first. | Ask Angad

# Saturday: Build with me
- Making an app on a laptop that's always full | My laptop is so full that I have to delete stuff to work on my app. | docs, disk space and memory
- My dad found a bug, so let's fix it | My dad found something broken in my app, so let's fix it. | D196
- I let my mom edit my app | My mom read every single line of my app. | D117, D170. Ask her first
- One hour, one feature | I've got one hour to add something to my app. | Filmed that day
- You asked, so I'm adding it | Somebody asked for this in the comments, so I'm adding it. | A real comment, or skip it
- Locking in after homework | It's 9 pm, my homework's done, and I've got an app to fix. | Filmed that night
- Fixing my ugliest screen | This is the ugliest screen in my app. | Filmed that day
- Watching somebody use my app | I gave my app to somebody and I wasn't allowed to help. | They have to say yes to being filmed
- Reading my reviews | I'm going to read every review my app has. | Whatever's really there
- Adding a whole country | Let's add a country to my app. | A real one, start to finish
- Turning off the internet | What does my app do when there's no internet? | D70, offline prices
- A whole Saturday of building | This is what a whole Saturday on my app looks like. | Filmed that day

# Sunday: Why it feels like that
- Why some apps feel slow when they aren't | Two apps can take the same two seconds, and one of them feels broken. | Loading screens
- Why apps ask you one thing at a time | If an app asks you eight things at once, you're gone. | D186
- The buttons at the bottom | Look at the bottom of your phone, because every app put the same thing there. | D147
- The red dot | A tiny red dot can make you open anything. | Look up before writing
- I took the words out of my app | I made my app better by deleting words. | D154, 154 lines made shorter
- Why my app has a little green guy | There's a little green guy in my app and he has a job. | Remmy, D175
- How to tell an app looks fake | You can tell when nobody really looked at an app. | D203, a plainer site
- The biggest number on the screen | I had to pick one number to make huge. | Amount received
- Why streaks work on you | You've opened an app at 11:58 just to save a number. | Look up before writing
- The tiny X | Some apps hide the X on purpose. | Look up before writing
- Your thumb is in charge | Your thumb decides where every button goes. | Look up before writing
- My first version, and now | This is what my app looked like at the start. | Old screenshots of the app

# Scripts

## The button that ignored everybody
My app ignored people the first time they tapped it. Like you'd open a screen, you'd tap a button, and nothing. And then you'd tap it again, and it worked.

So everybody thinks they just missed it, right? I thought that too. I honestly thought it was my finger, for a while.

But it kept happening, and it only happened right after a screen opened. And that was the clue. Because when a screen opens in my app, everything kind of slides in, and it looks really nice. And while it was sliding, and for a few seconds after, the buttons were already there, you could see them, but the app wasn't listening to them yet.

So the pretty part was breaking the part that actually does something. I took all of those animations out, I did them a different way, and now it listens the first time.

And nobody's ever gonna notice, which is kind of the point. I'm in high school and I'm making an app called RemitBridge, so follow along if you wanna see what breaks next.
Opens: something that doesn't add up
Facts: decision D136 in the app's notes, October 1, 2026. Angad: say it your way if you remember it differently.

## What "Sign in with Google" really does
When you press Sign in with Google, the app never sees your password. And I didn't know that until I had to put that button in my own app.

So think about a hotel. You show your ID at the front desk, and they give you a key card. And the door to your room doesn't know your name, it's never seen your ID. It just knows that the card is good.

So Google's the front desk. You type your password on Google's page, and Google checks it's you, and then it hands the app a card that basically says, yeah, we know this person, here's their name and their email. And that's all the app gets.

So if that app gets hacked one day, your Google password isn't in there, because it was never in there.

The thing you should check is that the page you're typing into is really Google's. Look at the address at the top before you type anything.

I'm Angad, I'm in high school and I make an app, and I explain one of these every week.
Opens: something that doesn't add up
Facts: how OAuth sign-in works. The app asks Google only for the name and email.

## Four things to have before you send Apple your app
If you're about to put an app on the App Store, check these four things first, because I had to figure them out one at a time.

One. If people can make an account in your app, they have to be able to delete it in the app too. A link that says email us isn't enough.

Two. A privacy policy, on a real web page. So that's just a page that says what you collect and why, and you put the link in the app and in the store.

Three. A way in for the person who checks your app. There's a real person who opens it, and if they can't sign in, they can't check it. So I made an account that's only for them.

And four. Your screenshots have to be your real app. So if you change a screen, you go and change the picture too.

And none of that is hard, it's just that nobody tells you until you're already waiting.

So save this one for when you need it. My app's called RemitBridge, and it's in the App Store, so I promise it can be done.
Opens: a problem
Facts: Apple's App Review Guidelines, 5.1.1(v) on deleting accounts (developer.apple.com/support/offering-account-deletion-in-your-app), 5.1.1 on privacy policies, 2.1 on giving reviewers a way in, 2.3 on accurate screenshots. The reviewer sign-in is D184. Read the guidelines again the day this is filmed.

## He was 17 when Yahoo bought his app
A 17-year-old sold his app to Yahoo for about 30 million dollars. And he was 15 when he started it.

So his name's Nick D'Aloisio, he's from London, and this was 2013. And the app was called Summly. And what it did is so simple. You know how a news article is really long, and you're on your phone, and you're not reading all that? So the app read it for you, and gave you the short version.

And now every app does that. But this was 2013, so nobody had that on their phone.

And here's the part that gets me. Yahoo bought it, and they shut the app down, like right away. Because they wanted the thing inside it, and they wanted him. So he went to work there.

So he didn't come up with some crazy new idea. He was just annoyed at something on his own phone, and he fixed it for himself first.

So what's annoying you on your phone right now? Tell me, I'm serious, I'm always looking for ideas.
Opens: a number
Facts: Summly, sold in March 2013. Yahoo never confirmed the price; about $30 million is what was reported (UPI, March 26, 2013; TechCrunch, October 29, 2015). He was 15 when he made the first version. "Annoyed on his own phone" is how he's told it; check an interview before filming.

## What it costs to put an app in both stores
How much does it cost to put your app on everybody's phone? Because I looked it up before I started, and I kind of couldn't believe it.

So for iPhones, you pay Apple 99 dollars, and that's every year. If you stop paying, your app comes down. And for Android, you pay Google 25 dollars, and that's one time, and then you're done.

So that's 124 dollars the first year. And that's before anybody's downloaded it.

And you'd think that's the start of it, right? Like then there's the computers it runs on, and the emails, and everything else. But if your app is small, most of that has a free plan. So for a lot of people that 124 is almost the whole thing.

So here's what I'd do. Start with a website, because that's basically free, or start with just Android, because it's 25 dollars once. And see if anybody even wants it.

And then go pay Apple. I'm Angad, I'm in high school, and I'll tell you next week what all the free stuff is.
Opens: a question
Facts: Apple Developer Program, $99 a year; Google Play registration, $25 once. Check both pages the day this is filmed.

## Making an app on a laptop that's always full
My laptop is so full that I have to delete stuff before I can work on my app. So this is what a Saturday looks like.

First I check how much space is left. And today it's, okay, that's not a lot. So I go find something big I don't need, and it's gone.

And then I open the fake phone. So there's a program that puts a pretend iPhone on your screen, so you can try your app on it. And on my laptop it takes like a minute or two just to turn on. So I go get water.

And then I pick one thing. Just one. Because if I pick five I finish zero of them. So today it's this one right here.

And that's kind of it. That's the whole thing. People think you need a really good computer to make an app, and it'd be nice, I'm not gonna lie. But this one has 8 gigs of memory and it made an app that's in the App Store.

So use the one you have.
Opens: a problem
Facts: his Mac has 8 GB of memory, and the simulator takes 1 to 2 minutes to start (the app's notes, September 30, 2026). Film the real screen that day, and say the real number and the real thing you picked.

## Why some apps feel slow when they aren't
Two apps can take the same two seconds to load, and one of them feels broken. So why is that?

So picture the first one. You tap, and the screen goes white. And you're sitting there, and you're thinking, did it freeze? Did I even tap it?

And now the second one. You tap, and right away there's these grey boxes, kind of in the shape of what's coming. Like there's a circle where the picture's gonna be, and there's lines where the words are gonna be. And it's still two seconds. But your brain goes, okay, it's coming.

So those grey boxes are called a skeleton. And they're all over your phone, and once you see them you can't stop seeing them.

So if you make apps, the thing to remember is that people don't mind waiting that much. They mind not knowing. So the first thing your app should do is say, I heard you.

Go open any app you use a lot and watch the first second. Tell me which one does it best.
Opens: something that doesn't add up
Facts: these are called skeleton screens. The two seconds is an example.

## My dad never got the code
My dad couldn't get into my own app. So he puts in his email, and my app says, great, we sent you a code. And he's waiting. And nothing shows up.

So he tells me, hey, your app's broken. And I check, and it says sent. And I try mine, and mine works. So now I'm like, okay, what's wrong with your email?

And then I looked at what he typed. It said gmail dot con. With an N. So the code went out to an address that doesn't exist.

And okay, that's a typo, you could say that's on him. But I don't think it is. Because my app told him it was sent, and it wasn't gonna get there, and he had no way to know.

So now if you type something like that, the app stops and asks you, hey, did you mean gmail dot com?

So if somebody tells you your app is broken, believe them first. Even if it's your dad. Especially if it's your dad.
Opens: a problem
Facts: December 2026, decision D289. Ask your dad if he's okay with this one before you film it.

## How a notification finds your phone
How does your phone get a message from an app that isn't even open? Because if every app had to stay awake all day waiting, your battery would be dead by lunch.

So what really happens is that none of them are waiting. There's one line, just one, that stays open from your phone. And on an iPhone it goes to Apple, and on an Android it mostly goes to Google.

So let's say my app wants to tell you something. It can't call your phone. It has to go to Apple and say, hey, can you pass this on? And Apple finds your phone and drops it off. It's kind of like an apartment building with one mailroom, so the mailman never comes up to your door.

And that's also why, when you say no to notifications, it really works. The app can't go around it, because it never had your address. It only had the mailroom.

So go say no to a few of them. I make an app, and I'm still telling you that.
Opens: a question
Facts: Apple Push Notification service and Firebase Cloud Messaging. The app uses both (D113, D127).

## How small apps leak everybody's data
The easiest way to leak everybody's data is to forget one setting. And I think about this a lot, because I've got an app and people have accounts in it.

So picture one giant spreadsheet with everybody's stuff in it. And you open the app, and the app only shows you your row. So it looks safe, right?

But if the app's the one deciding what to show you, somebody can skip the app, and ask the spreadsheet for everything. And if nobody told the spreadsheet no, it just says, sure, here you go.

So the rule has to be on the spreadsheet itself. This row is yours, and nobody else gets it, no matter how they ask. And it's really called row level security, if you wanna look it up.

And then you have to try to break it. So I've got a test that pretends to be the wrong person, and tries to read stuff that isn't theirs, and it does that over ninety times. And every one of those has to come back as a no.

So if you're making an app, go check that today, before you add one more thing.
Opens: a problem
Facts: Postgres row-level security; the app's test makes 93 checks (December 26, 2026), some of which are for things that should be allowed. Check the number the week this is filmed.

## The game made for one person
Wordle was made for one person. So there's this guy, Josh Wardle, and he and his partner were really into word games. So he made her one, just for them.

And then he put it on a website, in October 2021. And on November first, 90 people played it. Ninety. And about two months later it was 300,000.

And then the New York Times bought it, for more than a million dollars. They said it was in the low seven figures.

And think about what it didn't have. It had no ads. There was nothing to sign up for. You couldn't even play twice, you got one word a day and then it told you to go away.

And everybody says your app has to keep people on it as long as possible. And he did the opposite of that, and it's the reason people talked about it, because we all had the same word on the same day.

So if you don't know what to make, make something for one person you know. I made mine because of my grandparents.
Opens: something that doesn't add up
Facts: 90 players on November 1, 2021 and 300,000 nearly two months later, from the New York Times' announcement, January 31, 2022 (techcrunch.com/2022/01/31/popular-puzzle-game-wordle-is-being-purchased-by-the-new-york-times). The exact price wasn't given.

## The free things my app runs on
My app runs on almost all free stuff, so here's the list, and you can go use it tonight.

So first, everything people save has to live somewhere, and that's called a database. I use Supabase, and it does the sign-in for you too.

Then the code has to live somewhere, and that's GitHub. And GitHub can also run things for you on a timer. So mine goes and gets new prices every few hours, and my laptop can be closed.

And then emails. So when you get a code from my app, that's Resend. The website's on Vercel. And the AI, the little guy you can ask questions, that's on Cloudflare and Groq, and he's free too, as long as he doesn't talk too much.

And they all have a limit. That's the catch. If a million people showed up tomorrow I'd have a problem, but honestly, that's a really good problem.

So the only things I really had to pay for were the app stores and the web address. So save this, and go make something.
Opens: something that doesn't add up
Facts: what the app runs on, from its own notes (D5, D13, D53, D159, D163). Everything is on a free plan as of December 2026. Angad: check the "only things I paid for" line against your receipts.

## My dad found a bug, so let's fix it
My dad found something broken in my app, so let's fix it. So he's on his phone, he's in the part where you learn stuff, and he taps on something, and it opens a page, and there's nothing there. It's just empty.

And he's like, is this supposed to be like this? And no. No it's not.

So let me show you what happened. There's a list of links in the app, and they go to my website. And I'd put the links in before I'd written the pages. Because I was gonna do it later, right? And then I forgot, and later never came, and it went out to everybody.

So I had two choices. I could write all those pages really fast, or I could take the links out. And I took them out. Because an empty page is worse than no page, it makes you think everything else is broken too.

And when the pages are real, the links come back.

So hand your app to somebody in your family and don't say anything. Just watch what they tap.
Opens: a problem
Facts: November 9, 2026, decision D196: Learn's website rows led to empty pages, and they were removed until the pages have content. Angad: change how the conversation went if it was different.

## Why apps ask you one thing at a time
If an app asks you eight things at once, you're gone. And I know, because I do it too. I see a long form and I close it.

But then there's apps that ask you the same eight things, and you do all of them, and you don't even notice. And the difference is that they ask you one at a time.

So one question, one big button, next. Which country? Next. How much? Next. And every time you press it you feel like you did something, and there's a little bar at the top, and it's moving, so now you kind of wanna finish it.

So my app does that when you first open it. And there's one more thing I changed. I used to ask you to make an account first, and now I ask you last. Because why would you sign up for something when you don't know what it does yet?

So ask for the easy stuff first, and ask for the big thing at the end.

What's an app that made you quit on the first screen? I wanna go look at it.
Opens: a problem
Facts: the app's first screens, decisions D41 and D186.
