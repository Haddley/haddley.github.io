---
type: post
slug: grokbot2
title: "Grok Bot (Part 2)"
date: "2026-12-13"
part: 2
builds_on: [grokbot]
topics: [cloud-agents, teach-a-task, agent-routines, credential-vaults, microvm]
tools: [Grok Bot, BiblioCommons, Libby, Hennepin County Library]
status: current
checked: "2026-12-13"
source_hash: "8a7dea6fa4c1"
generated_by: manual
---

**Summary.** I taught Grok Bot a Hennepin County Library hold from a screen recording on the shared cloud computer, created a Tough Guy bot for the Tough Guy Book Club, scheduled a monthly hold routine, packaged a shareable template, and completed the December run with vault sign-in and a Libby confirmation for The City and The City.

## What I did
- I used Teach a task on the library site inside the bot's cloud desktop and saved a Library hold skill.
- I tested the skill on Reaper Man and on a title with no audiobook.
- I created Tough Guy, pointed it at the book club page, and set a monthly routine.
- I tightened the schedule to the Thursday after the first Wednesday and added eBook fallback.
- I packaged the setup as an unpublished template with getting-started and Library hold skills.
- I watched the December automatic check stay quiet, then used check now, vault sign-in, and Libby to confirm the hold.

## Claims
- The computer panels in the UI are the shared cloud microVM, not windows on my Mac.
  > "The screens labelled "Chief of Staff's computer" and "Tough Guy's computer" are views into the shared cloud computer for my account — a hosted Debian microVM — not windows on my Mac."
- Teach a task turns a browser demo on that cloud computer into a reusable skill.
  > "Grok Bot can watch you work on its cloud computer and turn the demo into a skill."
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
- Named bots still share one microVM.
  > "A dedicated bot still helped once the job had a standing schedule and its own name, even though both bots share the same microVM."

## Outcome
The loop works end to end on the hosted computer: teach a skill, name a bot, schedule a monthly check, sign in through the vault when needed, place a hold in the cloud browser, and confirm it in Libby.

## Caveats
The template was left unpublished in the post. Queue positions in Libby and on the catalog can differ slightly from the bot's report. Separate bots are not a security boundary because they share one computer.
