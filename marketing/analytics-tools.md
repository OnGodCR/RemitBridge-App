# Tools for seeing how the posts do

Looked up 2026-12-24, before building our own dashboard. The need: every post on TikTok, Instagram, YouTube and Facebook, its numbers, and
progress from January to March. Nothing has been signed up for or tried yet.

**Metricool, free plan.** The closest fit. One brand, 30 days of history, no export. Its pricing page says it covers a brand's networks
except LinkedIn and X, and lists its Claude connector (MCP) under Free. Its app listing says analytics cover posts "no matter where
they were published from". The free planner stops at 20 posts a month, which doesn't matter if posts go up directly. To check on signing
up: one of its tutorials calls YouTube paid only.

**Buffer, free plan.** Three channels, and there are four platforms. 30 days of history. Its help page on posts made outside Buffer leaves
TikTok and YouTube off the free list.

**Each platform's own pages.** TikTok Studio, YouTube Studio, Instagram insights and the Facebook content library. Free and
already set up, but four separate places.

**Postiz** (open source, AGPL-3.0, 44.5k stars). Has analytics, but needs our own server and our own approved developer app
on each platform. Its docs say Meta, YouTube and TikTok "can take weeks". Until TikTok approves, posts made through it are private.

**TryPost** (open source, AGPL-3.0). Lists numbers per channel and per post on all four platforms. Self-hosted. Its README doesn't say what
a server needs or whether posts made elsewhere count.

**Mixpost Lite** (open source). Leaves out Instagram, TikTok and YouTube; those are in the paid Pro version.

None of them knows our posting calendar, and the free ones forget after 30 days.

**Claude's pick:** Metricool free for the numbers. Claude saves them each week, with a small page that shows the calendar's 389 posts, what is
up and what is late. If YouTube turns out to be paid, YouTube's own page fills the gap.

Sources: help.metricool.com (free and paid plans), metricool.com/pricing, buffer.com/pricing.md, support.buffer.com, docs.postiz.com,
github.com/gitroomhq/postiz-app, github.com/trypostit/trypost, postory.io/blog/open-source-social-media-schedulers
