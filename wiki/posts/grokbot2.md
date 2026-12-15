---
type: post
slug: grokbot2
title: "Grok Bot (Part 2)"
date: "2026-12-14"
part: 2
builds_on: [grokbot]
topics: [teach-a-task, library-holds, routines, vault-sign-in, templates]
tools: [Grok Bot, Hennepin County Library, Libby, BiblioCommons, Teach a task]
status: current
checked: "2026-12-15"
source_hash: "22b4911c6446"
generated_by: manual
---

**Summary.** I taught a bot a library hold from a screen recording, created a bot named Tough Guy for my book club, and scheduled a monthly routine. The routine ran on 3 December and placed nothing, because the club page was late. A manual check on 14 December placed the hold after a vault sign-in.

## What I did
- I used Teach a task on the cloud computer to turn a library demo into the Library hold skill.
- I asked for two audiobooks to see the skill refuse to invent a format.
- I created Tough Guy, pointed it at the book club page, and set a monthly routine.
- I packaged the setup as a template and left it unpublished.
- I ran the December check by hand and fixed a wrong vault login.

## Claims
- Teach a task turns a demo on the cloud computer into a skill.
  > "Grok Bot can watch you work on the cloud computer and turn the demo into a skill."
- That a skill works from any bot is Chief of Staff's statement, which I did not test.
  > "I did not call it by name from a second bot to check, so I treat that as Chief of Staff's statement."
- A routine is a saved instruction plus a schedule.
  > "A routine is a saved instruction plus a schedule."
- The monthly window holds one Thursday, so the routine gets no second try.
  > "The 2nd to the 8th holds exactly one Thursday, so the routine runs once a month and gets no second try."
- The routine has not placed a hold on its own.
  > "So the routine has not yet placed a hold on its own, and its one-day window cannot catch a late post."
- The bot's queue position was the number waiting, not my place in line.
  > "The bot's 39 is the number of people waiting. Libby puts me 26th in that line, so I trust Libby for my place."
- The library PIN never appears in the chat transcript.
  > "The library PIN never appears in the Grok Bot transcript."
- The template was never published, so installing it is untested.
  > "I did not publish it, so I have not tested the step where someone else installs the template."

## Outcome
Teach a task made a reusable library skill, and a vault kept the PIN out of the chat. The scheduled run did not place a hold. My manual check did.

## Caveats
The monthly window cannot catch a late post. A routine that retried each day from the 2nd to the 8th would, and I did not make that change. The manual check was on 14 December. Skill portability across bots and template installation are untested.
