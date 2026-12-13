---
type: concept
slug: grok-bot
title: "Grok Bot"
description: "I set up xAI's always-on cloud agent from a macOS client, taught library holds on its hosted microVM, and ran a book-club bot with skills, routines, and a credential vault."
posts: [grokbot2, grokbot]
status: current
checked: "2026-12-13"
manual: true
---

**Summary.** Grok Bot is a cloud agent with desktop and mobile clients. Bot work runs on a per-account Firecracker microVM in the US. I installed the macOS client, taught browser skills on that hosted computer, scheduled a book-club routine, and kept library credentials in the vault rather than in chat.

## The idea
- The client app is not where the agent runs; work lands on a hosted cloud computer.
- All bots on one account share one microVM, including browser sessions and files.
- Teach a task turns a browser demo on that computer into a skill other bots can call.
- A routine is the schedule; a skill is the workflow the schedule can invoke.
- Safety lives in the bot brief and the vault, not only in OAuth scopes.
- A quiet automatic run when a page is stale is correct behaviour, with chat as the override.

## Claims
- Bots do not run their work on the laptop that hosts the chat app.
  > "I chat with it from a macOS app (there are also Windows, Linux, iOS, and Android clients), but the bots do not run their work on my laptop." — grokbot
- The hosted computer is a Firecracker microVM in the US.
  > "Each account gets a persistent cloud computer — a Firecracker microVM running Debian Linux in the US — where browser sessions, files, and shell commands live." — grokbot
- Calling it only a desktop agent is misleading.
  > "Calling it only a "desktop agent" is misleading — it is a cloud agent with a desktop front end." — grokbot
- UI computer panels are views into the shared cloud machine.
  > "The screens labelled "Chief of Staff's computer" and "Tough Guy's computer" are views into the shared cloud computer for my account — a hosted Debian microVM — not windows on my Mac." — grokbot2
- Teach a task records a demo into a skill on that cloud computer.
  > "Grok Bot can watch you work on its cloud computer and turn the demo into a skill." — grokbot2
- Skills are not locked to one bot name.
  > "A separate library bot only pays off if you want a dedicated chat and its own schedule, not because the skill is locked to one name." — grokbot2
- Routines are schedules, not demos.
  > "A routine is the schedule that decides when the bot runs that kind of work on its own — here, the Thursday after each first Wednesday." — grokbot2
- Library credentials go through a vault form, not the transcript.
  > "The bot opened a Vault secure form for the library card number and PIN — filled only when needed, never shown in chat." — grokbot2
- Stale vault entries keep failing until you fix or delete them.
  > "When the first entry is wrong, fix it or delete the stale one — the bot will keep offering the bad credentials if both share a name." — grokbot2

## Where the posts differ
- Part 1 is client install and architecture; Part 2 is live library work on the cloud computer.
  > "This post is the setup only: Premium, install, onboarding, and app connections." — grokbot
  > "Grok Bot can watch you work on its cloud computer and turn the demo into a skill." — grokbot2
- OAuth write access in Part 1 becomes vault-backed library login in Part 2.
  > "The product design expects the bot to act, so the safety model has to live in the instructions you give it, not only in OAuth." — grokbot
  > "Sign-in goes through a secure form into an encrypted vault entry." — grokbot2

## What I concluded
Grok Bot is useful when you treat it like a teammate with a cloud computer: install the client carefully, teach workflows as skills on the hosted desktop, put standing work on a calendar-shaped routine, and keep secrets in the vault. Separate bots are roles, not isolation boundaries, because they share one microVM.
