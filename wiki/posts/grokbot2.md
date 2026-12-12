---
type: post
slug: grokbot2
title: "Grok Bot (Part 2)"
date: "2026-11-23"
part: 2
builds_on: [grokbot]
topics: [desktop-agents, teach-a-task, agent-routines, credential-vaults]
tools: [Grok Bot, BiblioCommons, Libby, Hennepin County Library]
status: current
checked: "2026-12-12"
source_hash: "afeb65b2a3e0"
generated_by: manual
---

**Summary.** I taught Grok Bot a Hennepin County Library hold from a screen recording, created a Tough Guy bot for the Tough Guy Book Club, scheduled a monthly hold routine, packaged a shareable template, and completed the December run with vault sign-in and a Libby confirmation for The City and The City.

## What I did
- I used Teach a task on the library site and saved a Library hold skill.
- I tested the skill on Reaper Man and on a title with no audiobook.
- I created Tough Guy, pointed it at the book club page, and set a monthly routine.
- I tightened the schedule to the Thursday after the first Wednesday and added eBook fallback.
- I packaged the setup as an unpublished template with getting-started and Library hold skills.
- I watched the December automatic check stay quiet, then used check now, vault sign-in, and Libby to confirm the hold.

## Claims
- Teach a task turns a browser demo on the bot's computer into a reusable skill.
  > "Grok Bot can watch you work on its computer and turn the demo into a skill."
- A skill is not locked to one bot name.
  > "A separate library bot only pays off if you want a dedicated chat and its own schedule, not because the skill is locked to one name."
- Teach a task and a routine are different things.
  > "Teach a task records a browser workflow and saves it as a skill you can invoke in chat."
- A routine is the schedule that runs the work on its own.
  > "A routine is the schedule that decides when the bot runs that kind of work on its own — here, the Thursday after each first Wednesday."
- The bot must not invent a format the catalog does not have.
  > "The bot refused to invent a format."
- The library PIN stays out of chat and goes through a vault form.
  > "The bot opened a Vault secure form for the library card number and PIN — filled only when needed, never shown in chat."
- A bad vault entry must be fixed or deleted or the bot will keep using it.
  > "When the first entry is wrong, fix it or delete the stale one — the bot will keep offering the bad credentials if both share a name."
- The automatic December check correctly stayed quiet when the club page was stale.
  > "The 3 December automatic run was correct to stay quiet: the club page had not updated."

## Outcome
The loop works end to end: teach a skill, name a bot, schedule a monthly check, sign in through the vault when needed, place a hold, and confirm it in Libby.

## Caveats
The template was left unpublished in the post. Queue positions in Libby and on the catalog can differ slightly from the bot's report.
