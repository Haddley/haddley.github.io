---
title: "Grok Bot"
part: 2
description: "Teaching Grok Bot a Hennepin County Library hold from a screen recording, creating Tough Guy for the Tough Guy Book Club, scheduling a monthly hold routine, packaging a template, and placing The City & The City after a vault sign-in on the December run"
date: "2026-12-13"
categories: ["AI", "macOS"]
image: "/assets/images/grokbot2/posts-meta.svg"
tags: "grok-bot, xai, ai-agent, teach-a-task, bibliocommons, book-club"
hidden: false
slug: "grokbot2"
---

In [Part 1](/posts/grokbot/) I subscribed to Premium, installed the Grok Bot client on macOS, and connected Gmail and Google Calendar. This post is the first real job: teach a library hold from a screen recording, spin up a bot named Tough Guy for my book club, schedule a monthly routine, and publish the setup as a template other people can install.

The screens labelled "Chief of Staff's computer" and "Tough Guy's computer" are views into the **shared cloud computer** for my account — a hosted Debian microVM — not windows on my Mac. Teach a task, browser holds, and routines all run there, which is why work continues when the laptop is closed.

## Teach a task on the library site

Grok Bot can watch you work on its cloud computer and turn the demo into a skill. I opened Chief of Staff's computer on the Hennepin County Library account page and used **Teach a task** while I signed in, checked what I had out, and searched the catalog.

![](assets/images/grokbot2/library-checked-out-teach-task.webp)
*Chief of Staff's computer (cloud microVM desktop) on the Hennepin Checked Out page, with Teach a task active*

When the recording finished I told it to learn the task. It replayed the demo: sign-in, checked-out list, and a search for *John Dies at the End*. It saved a skill named **Library hold** and restated the rules it inferred — search the catalog, place the hold on the requested format, report queue position, ask before checking something out that is free now, and never place a second hold on a title I already hold.

![](assets/images/grokbot2/skill-library-hold-saved.webp)
*The recording became skill "Library hold" — including queue position from the demo (number 80 for that title)*

:::watch-it Skills travel across bots
Chief of Staff said the Library hold skill works from any of my bots. A separate library bot only pays off if you want a dedicated chat and its own schedule, not because the skill is locked to one name.
:::

## Try the skill: Reaper Man

I asked it to borrow the audiobook of *Reaper Man* by Terry Pratchett.

![](assets/images/grokbot2/ask-reaper-man.webp)
*I typed the request into the same Chief of Staff chat*

It opened the catalog on the shared cloud computer, found the 2022 eAudiobook, saw all three copies checked out, placed a hold, and reported that I was number 51 in line. The library would email neil@haddley.com when it was my turn.

![](assets/images/grokbot2/reaper-man-hold-placed.webp)
*Hold placed on Reaper Man eAudiobook — queue position 51, with the catalog still visible on the bot's cloud desktop*

## When the catalog has no audiobook

I asked for the audiobook of *The Riders* by Tim Winton. Hennepin had no eAudiobook or CD — only a 1995 print copy that showed as available. The bot refused to invent a format. It reported the miss and asked whether I wanted the print hold instead.

I also asked whether I should create a new bot just for borrowing books. Chief of Staff's answer was practical: the skill already works from any bot; a dedicated bot makes sense when you want a separate chat and standing reminders, not for a one-off hold.

![](assets/images/grokbot2/riders-no-audiobook-new-bot-question.webp)
*No audiobook for The Riders — and advice on when a dedicated library bot is worth it*

## Create Tough Guy

I still wanted a named teammate for the book club, so I created a new bot.

![](assets/images/grokbot2/create-tough-guy-bot.webp)
*Create Bot — name Tough Guy, black face icon*

Tough Guy introduced itself. I set the job in plain language: Tough Guy borrows audiobooks from the library. It asked which system and app I use. I answered Hennepin County Library through Libby.

![](assets/images/grokbot2/tough-guy-role-hennepin.webp)
*Role locked in: Hennepin County Library via Libby*

## Point it at the book club

I sent the Tough Guy Book Club page and the rule that a new book lands on the first Wednesday of the month.

```
Here is the bookclub https://www.toughguybookclub.com/books
new book first Wednesday of the month
```

It read the page, found this month's pick — *The Van* by Roddy Doyle, posted November 4 — and offered to hold the audiobook now plus a monthly check the morning after each first Wednesday.

![](assets/images/grokbot2/book-club-page-options.webp)
*Current pick identified, with options to hold now and/or schedule the monthly check*

I chose hold now and set up the monthly check. The routine landed as **Tough Guy Book Club audiobook hold**. There was a catch: Hennepin had no audiobook of *The Van* at all — only an eBook (in use, one hold already) and print (both copies out). The bot asked which fallback I wanted.

![](assets/images/grokbot2/monthly-routine-van-formats.webp)
*Monthly check saved; The Van has no audiobook so it offered eBook, print, or skip*

I picked the eBook. Tough Guy checked the account and stopped: I already had *The Van* eBook checked out — Access this item and Return were showing — so it did not place a duplicate hold. I asked it to fall back to eBook on future picks when no audiobook exists.

![](assets/images/grokbot2/ebook-already-checked-out.webp)
*No duplicate hold — the bot noticed the title was already checked out on my account*

## Fix the schedule

The first routine draft checked every Thursday at 9am Sydney time. I pushed back: if the book is announced on the first Wednesday of the month, why poll every Thursday?

![](assets/images/grokbot2/routine-panel-why-thursday.webp)
*Routine side panel open while I challenged the weekly schedule*

It agreed the weekly poll was heavier than the club calendar needed. I chose once a month, the Thursday after the meeting. It rewrote the instruction to run only on the 2nd–8th of each month and only if that day is a Thursday, kept audiobook-first with eBook fallback, and avoided duplicate holds and silent available checkouts. The cron became Sydney-local:

```
CRON_TZ=Australia/Sydney 0 9 2-8 * *
```

with an instruction guard so non-Thursdays exit quietly.

![](assets/images/grokbot2/routine-monthly-cron.webp)
*Routine enabled: once a month on the Thursday after the first Wednesday, with eBook fallback*

:::brain-power Schedules vs announcements
A club that posts on the first Wednesday does not need a weekly crawler. Matching the calendar — one check after the meeting, with a small day window for late website updates — keeps the bot quiet on empty weeks.
:::

## Package it as a template

I asked Tough Guy to turn the setup into something shareable. It stripped personal memories (house, flatmate, Hennepin login), kept a generic Library hold skill and monthly book-club routine, and added a getting-started chat for a new owner. The card showed **Unpublished**.

![](assets/images/grokbot2/template-unpublished-card.webp)
*Template card: Tough Guy, unpublished, ready to publish or view details*

View Details showed the public description, context, and the single routine.

![](assets/images/grokbot2/template-details-main.webp)
*Template details — book club monthly library hold*

Context listed two skills: **Library hold** and **getting-started**.

![](assets/images/grokbot2/template-context-skills.webp)
*Context: instructions plus Library hold and getting-started skills*

### Library hold skill

The skill is written as a BiblioCommons playbook: any `<library>.bibliocommons.com` catalog, search by title, click Place Hold on the requested format, confirm, read the queue banner, and refuse duplicates when Cancel Hold, Return, or Access this item already show. It also says never to type a library PIN into chat — use the vault and sign-in skill instead.

![](assets/images/grokbot2/skill-library-hold-top.webp)
*Library hold skill — description and opening of the BiblioCommons steps*

![](assets/images/grokbot2/skill-library-hold-bottom.webp)
*Library hold skill — report-back rules and PIN note*

### getting-started skill

For a new owner, the bot asks one question at a time: which book club and where it posts, when the new book is announced, which public library catalog, preferred format, and then it wires the monthly hold routine to those answers.

![](assets/images/grokbot2/skill-getting-started.webp)
*getting-started skill — first-run interview for a new template owner*

:::no-dumb-questions
**Q: Is Teach a task the same as a routine?**

A: No. Teach a task records a browser workflow and saves it as a skill you can invoke in chat. A routine is the schedule that decides when the bot runs that kind of work on its own — here, the Thursday after each first Wednesday.

**Q: Why a template if I already have the bot?**

A: The live Tough Guy bot knows my club URL and my library. The template drops the personal bits and keeps the reusable pieces: BiblioCommons holds, format fallback, and a monthly club check that a new owner can point at their own club and catalog.
:::

## The December run

The routine fired for real on Thursday 3 December. The club site was still showing November's pick — *The Van* by Roddy Doyle from 4 November — so Tough Guy placed nothing and said it would not look again automatically until January unless I asked.

![](assets/images/grokbot2/december-check-not-posted.webp)
*Scheduled Thursday check: December pick not on the page yet, so no hold and no further automatic run until January*

That was the late-post case the monthly window was meant to catch, and the site had not caught up yet. Later I typed **check now**.

![](assets/images/grokbot2/check-now-vault-signin.webp)
*Manual check: The City & The City by China Miéville was posted 2 December — vault sign-in required before the hold*

The December pick was up: *The City & The City* by China Miéville, posted 2 December. Tough Guy started an audiobook hold (eBook if no audiobook). The catalog already showed 37 people waiting on 4 copies. Before it could finish, Hennepin needed a login. The bot opened a **Vault** secure form for the library card number and PIN — filled only when needed, never shown in chat.

The first vault submit failed with "The username or PIN is incorrect." Tough Guy noticed the library login box had already shown a 14-digit card number and suggested the long barcode on the card as the username, or a PIN typo. I re-entered the card barcode and PIN. The second vault submit worked. It placed the audiobook hold and reported queue position 39 of the people waiting on those 4 copies. It also warned that the failed login was still sitting in the vault under the same name and should be deleted so the good entry is not confused with the bad one.

![](assets/images/grokbot2/city-hold-after-vault-fix.webp)
*Wrong vault login once, barcode username next, then The City & The City audiobook on hold at position 39*

I opened Libby to confirm. Under Holds filtered to audiobooks, *The City & the City* showed **Placed Today**, about 26 weeks, 26th in line, 4 copies in use, 39 people waiting. The same shelf still had the earlier titles from this story: *John Dies at the End* (placed 23 Nov) and *Reaper Man*, plus *Zorba the Greek*.

![](assets/images/grokbot2/libby-holds-city-placed-today.webp)
*Libby Holds — The City & the City placed today alongside the earlier Reaper Man and John Dies holds*

:::watch-it Vault is not chat history
The library PIN never appears in the Grok Bot transcript. Sign-in goes through a secure form into an encrypted vault entry. When the first entry is wrong, fix it or delete the stale one — the bot will keep offering the bad credentials if both share a name.
:::

:::brain-power Late posts vs the calendar
The 3 December automatic run was correct to stay quiet: the club page had not updated. A manual **check now** a few days later caught *The City & The City* once it was posted. The schedule is the default; chat is the override when the website is late.
:::

## What I took away

The cloud computer is not a gimmick. Teach a task turned a real Hennepin session on the hosted desktop into a skill I could reuse in chat. A dedicated bot still helped once the job had a standing schedule and its own name, even though both bots share the same microVM. The useful edits were the boring ones: no duplicate holds, ask before borrowing a free copy, audiobook first with eBook fallback, and a monthly cron that matches when the club actually posts. Packaging that as an unpublished template is the hand-off step — same skills, no personal vault data. The December run proved the loop end to end: quiet when the page is stale, vault sign-in when the session expires, hold placed on the cloud browser, Libby shows **Placed Today**.

:::bullet-points
- Bot work runs on a shared cloud microVM; the macOS app is the chat and approval surface
- Teach a task records a browser workflow on that computer into a skill other bots can call
- Library hold on BiblioCommons: search, Place Hold, report queue, never double-hold
- Tough Guy owns the book-club job; Chief of Staff kept the general skill; both share one computer
- Monthly routine: Thursday after the first Wednesday, Sydney time, audiobook then eBook
- A shareable template strips personal context and adds a getting-started interview
- December check stayed quiet until the club page updated; vault fixed a bad PIN; Libby confirmed The City & The City
:::
