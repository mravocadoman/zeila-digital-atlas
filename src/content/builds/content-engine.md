---
title: The content engine
type: project
tags: [build-log]
updated: 2027-01-02
slug: content-engine
public: true
status: live
kind: Tool
url:
started: 2026-10-19
tagline: Drafts, designs and schedules my LinkedIn posts and free guides, and I approve each one.
---

# The content engine

A system that keeps my LinkedIn going. Claude drafts the posts and draws the carousels and short videos in code, I read a batch and approve each post with one tick, and an automation publishes one on the day. Everything sits in one calendar, and nothing goes out unless I tick approve. It started as a way to hand out free how-to guides to LinkedIn readers, and grew into the whole posting pipeline for my own posts in English and my agency's posts in Latvian.

## Features
- A weekly Sunday run that drafts the next batch of posts when the calendar runs low, from my own notes and past posts.
- Every post starts from ten opening lines; the best three are kept and I can see the others.
- Each draft is checked against the note it came from, so it never claims a belief, story or number I did not give.
- Posts, first comments and matching carousels or short videos, drawn in my brand colours with contrast checked.
- A review page (Post Desk) where I read each post, see how it will look on each network, edit the text, approve it, remove it or move it to another day.
- Any Claude chat can find a post, edit its text or move its date; approving stays with me.
- A box under each post where I say what should change, and Claude rewrites the text or makes a new picture from it, with the old version one click away.
- A weekly run that looks at the posts doing well right now, writes new ones and has ten AI readers judge them before I see them.
- A Repurpose button that has Claude write the X and Threads versions from my edited text.
- Posts and ideas kept in Post Desk itself, and approved posts scheduled to each network straight from there.
- One calendar for my own posts and the agency's Latvian posts, with each post's goal, format, opening type and ask recorded.
- An automatic writing check that holds posts that sound like AI, read in choppy rhythm, use hype words or ask for two things at once.
- On LinkedIn, videos go out as looping GIFs.
- A newsletter issue drafted next to the week's posts once the list has readers.
- Free guides on my own site's blog, linked from the posts.

## Next
- [x] Ten opening lines per post, with the best three kept and shown in Post Desk
- [x] Calendar fields for each post's goal, format, opening type, ask and proof
- [x] The writing check also catches hype words and posts with more than one ask
- [x] The weekly batch drafts a newsletter issue next to the posts
- [ ] Save posts I like and answer a weekly reflection question from my Telegram notes bot
- [ ] Latvian agency posts publish on their own instead of by hand

## Log
### 2027-01-02 · My feedback now stays in the system
I was still unhappy with the posts I was getting, so the way they are made changed. A weekly run now looks at the posts doing well right now, picks topics a reader has lived through, writes, and lets ten AI readers judge the result before it reaches me. Three of them see no picture, because two posts that had passed made no sense to somebody who didn't know the story.

In Post Desk I can now write under any post what should change, and Claude rewrites the text or makes a new picture from it. The old and the new version can be swapped, and everything I say is kept so that the weekly run can learn from it. Posts I never want to see again can be deleted for good. The first full weekly run is due on Monday, 4 January.

### 2026-12-29 · One button for the X and Threads versions
A post for LinkedIn is too long for X and Threads, so each one needs its own shorter version. Post Desk now has a Repurpose button for that. It saves the post and opens Claude with the job already typed in, so the short versions are made from the text after my edits and not from the first draft. If I change the post afterwards, the page tells me that the short versions were made from an older text.

Since 30 December a video file can be added to a post in Post Desk too, next to pictures and PDFs.

### 2026-12-24 · Edit posts from any Claude chat
Post Desk, the page where I review my posts, now connects to Claude, so I can ask any chat to find a post, change its text or move its date. Approving, removing and publishing stay on the page itself, and an approved post cannot be changed from a chat. Post Desk also shows a post's own photo or graphic, so I see it the way readers will.

Later the same day Post Desk stopped depending on Notion: it now keeps the posts and ideas itself and schedules each approved post to its networks. A post that failed is only sent again when I press Try again, so nothing goes out twice by accident, and text I am typing survives a closed tab.

### 2026-11-30 · Every line traced back to me
The Sunday run now holds each draft against the note it came from, sentence by sentence, and cuts any reflection or closing line I never said. Three of the new posts got carousels in the light template the same day.

### 2026-11-28 · Packaging from a course
After a course on turning a personal brand into clients, the weekly run writes ten opening lines per post, keeps the best three, outlines the post before writing it and gives each post a single ask. The calendar records each post's goal, format, opening type, ask and proof, Post Desk shows the other openings, and the writing check now also catches hype words. The run also drafts a newsletter issue, which Post Desk will not let me approve by mistake as a LinkedIn post.

### 2026-11-26 · No recycled facts
New rules for the weekly run: no fact repeats within 60 days, and no belief, opinion or story goes into a post unless I gave it.

### 2026-11-25 · A stricter writing check
The six posts written fully by AI got a median of 200 impressions against 1,068 for my own, so the automatic check now holds posts that sound like AI or read in choppy rhythm, and it still runs its hard checks when the scoring service is down. Post Desk flags such posts before I approve, lets me remove one, and lets me move posts earlier or later. The first comment is no longer posted automatically; I add it by hand.

### 2026-11-12 · One look for every design
Every carousel and video now uses the same light, Mac-window style in my brand colours only. A check fails any page with text below readable contrast or a colour outside the brand.
![A carousel in the light Mac-window style, slide by slide](/builds/content-engine/carousel-light-template.jpg)

### 2026-11-09 · Videos as GIFs, weekly news post
LinkedIn videos now go out as looping GIFs, which LinkedIn treats as image posts. The weekly mix became three posts a week, with at least one about Meta and AI news and at most one in three about my own automations.

### 2026-11-08 · No comment ask
Research showed that "comment a keyword" posts had been getting about half their author's usual reach since late July. Posts now say the guide is free in my Featured section and end on a real question. Post Desk can also drag posts into a new order, push one back, or move it to the next free day.

### 2026-11-04 · Latvian posts speak as "we"
Latvian creatives for the agency's pages now speak as the team, with the agency logo on the author chip, and my English posts carry my new profile photo. I added a rule that every post needs some flavour, a contrarian or funny hook that is still true, in Latvian too. The slides about the system were also corrected to say what really happens: Claude drafts, I approve.
![A navy video still from early November, before the comment ask was dropped](/builds/content-engine/audit-creative-navy.jpg)

### 2026-11-03 · Post Desk gets editing and one calendar
I can now edit post text right inside the review page instead of switching to Notion, and a change made elsewhere in the meantime is never overwritten. The agency's Latvian posts joined the same calendar, with a Plan view to move dates around.

### 2026-11-03 · Latvian carousels and videos
Added Latvian versions of the carousels and short videos for the agency's pages. The videos were also redrawn square in the same dark look as the carousels, so LinkedIn stops cutting them.

### 2026-11-02 · Plain words on the slides
The guide decks were rewritten in plain language that leads with the outcome, with no links on slides.

### 2026-10-20 · Guides move to my own site
The six guide decks now point to guides hosted on rihardszeila.com, and video posts joined the first batch of formats.

### 2026-10-19 · Brought in from the first project
The system was moved from the Claude project where it began into a folder of its own, with its rules, deck generator and review page.
