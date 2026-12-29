# For Claude Duet: you're doing the posting

Angad, December 28, 2026: "ChatGPT will take care of all the editing stuff, and Claude Duet is gonna take care of all of the posting on my computer." Claude Code has used 98% of its week, which resets January 2 at 1 am Pacific.

Repo: `/Users/vintibangkochar/Documents/GitHub/RemitBridge-App`, branch `main`. Start replies to him with "hi, angad".

## Read these first

1. `marketing/dashboard/README.md`, the part "For Claude".
2. `marketing/sounds.md`: which song, which part, how loud.
3. `marketing/facebook-page.md`.

## The rules

- **His OK comes first.** Run `python3 marketing/dashboard/dashboard.py ok <id>`. If it says no, don't post. The dashboard is https://remitbridge-posts.vercel.app, and approvals happen there, never in chat.
- **Everything goes up from RemitBridge** (remitbridgelabs). A video with his face gets **angad.buildz** as a collaborator on Instagram and YouTube, never on Facebook. "angry.buildz" is a stranger.
- **He posts his own face videos on TikTok himself**, from his phone. You do the AI videos and carousels there.
- **Facebook and Meta Business Suite only open in Claude's built-in browser**, never his Chrome. Nothing on the Page may lead back to his personal account.
- **Captions** are two sentences and the hashtags. The REMIT reply is already set up, so leave it alone.
- **YouTube** gets a title with two hashtags, and an empty description.
- **Song on his talking videos:** GONE, GONE / THANK YOU by Tyler, The Creator, from 4:37, at about 7 or 8. Instagram has no instrumental of it.
- Trial reels only work in the Instagram phone app, through iPhone Mirroring. He types any passcode himself.
- Never make up likes, comments or views.

## Tonight, December 28, 7 pm (`2026-12-28-4`)

- **YouTube** is scheduled for 7 pm: https://www.youtube.com/shorts/AqMhD55PNV8
- **Instagram** is a finished draft on his iPhone, called 1228-2. Instagram has no schedule button for it. **Sharing it at 7 is your job.** Angad approved the video, and at about 6:15 pm he chose "Let Duet share it". Claude Code has cancelled its own reminder and won't post it.
- Look at the profile first, in case he shared it himself. Then open the draft, check the cover is the first frame ("an app for people who send money home"), the collaborator is angad.buildz, Trial is off and "Also share on" says RemitBridge Labs, then press Share. Don't open Edit, because that moves the cover. Sharing it also puts it on Facebook.
- Instagram may show "You've reached your daily limit". He said yes to getting past it tonight. Use "Remind me in 5 minutes" and leave his limit on.
- **TikTok** is his, for this one and for day four (`2026-12-28-2`).

## Already scheduled

- 8 am AI videos and noon carousels: Instagram and Facebook through January 6, TikTok through January 8.
- YouTube, 8 am AI videos only: through January 2.
- The list is `marketing/dashboard/data/scheduled.json`, on this Mac only.

## Your list

1. **Every day, as each post goes live:** run `dashboard.py posted <id> <platform> <link>` for each link, then `feed.py` for videos about sending money (not the software ones), then `live` as the README explains.
2. **4 pm and 7 pm:** post what he films, once ChatGPT has edited it and he has pressed OK. The next two are `2026-12-29-2` and `2026-12-29-4`.
3. **YouTube from January 3** (`2027-01-03-1` on). It stopped at the daily upload limit on December 28, which lifts after 24 hours.
4. **Instagram and Facebook from January 7, TikTok from January 9.** The posts for January 7, 9 and 10 that Claude Code checked are approved. Check each one again before you schedule it.
5. **Trial reels, one a day, in the phone app:**
   - Trial 3 is a draft called 1228-1. He picks its song. Log it as `trial-3`.
   - Trials 4, 5 and 6 aren't made yet. ChatGPT is making them, and each needs his OK first.
   - Turn **Trial on** and **"Also share on" Facebook off**. Trial 1 went to the Page by mistake because that was left on.
   - Log each one with `dashboard.py posted`, and don't run `feed.py` for them.
6. **December 30:** nudge the TikTok collaborator ticket from the angad.buildz profile. It had no reply on December 28.

## Waiting on Angad

- Accept the YouTube collaborator invites as angad.buildz.
- Say if RemitBridge should see his photos. It says Full Access now, and Claude Code may have set that by accident. Clip 42 (scanning a pretend receipt) waits for this.

## Watch out for

- The dashboard's share link signs you in to it, so never show it or save it anywhere.
- iPhone Mirroring needs the iPhone locked near the Mac. His iCloud is full, so drag files onto the mirroring window with Photos open.
- Commits are in Angad's name only, with no AI co-author line. Leave `graphify-out/`, `.claude/agents/` and `.claude/skills/` out of them. ChatGPT may be using the same folder, so stay on `main`.
