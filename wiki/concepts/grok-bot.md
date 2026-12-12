---
type: concept
slug: grok-bot
title: "Grok Bot"
description: "I set up xAI's macOS desktop agent, taught it library holds from a screen recording, and ran a book-club bot with skills, routines, and a credential vault."
posts: [grokbot2, grokbot]
status: current
checked: "2026-12-12"
manual: true
---

**Summary.** I set up Grok Bot on macOS through X Premium, then taught it real browser work on a public library catalog. The useful pieces are Teach a task skills, named bots with schedules, and a vault for logins that must never appear in chat.

## The idea
- Grok Bot is a desktop agent with its own computer and OAuth into real apps.
- Teach a task turns a browser demo into a skill other bots can call.
- A routine is the schedule; a skill is the workflow the schedule can invoke.
- Safety lives in the bot brief and the vault, not only in OAuth scopes.
- A quiet automatic run when a page is stale is correct behaviour, with chat as the override.

## Claims
- Each bot keeps its own computer and can work while you are away.
  > "Each bot gets its own computer, can sign in to your tools, and keeps working while you are away." — grokbot
- Premium unlocks the product.
  > "Grok Bot sits on the Individual Premium tier on x.ai." — grokbot
- Gmail consent includes compose and send.
  > "Google's consent screen was explicit: Grok would be able to read, compose, and send email from the Gmail account." — grokbot
- Teach a task records a demo into a skill.
  > "Grok Bot can watch you work on its computer and turn the demo into a skill." — grokbot2
- Skills are not locked to one bot name.
  > "A separate library bot only pays off if you want a dedicated chat and its own schedule, not because the skill is locked to one name." — grokbot2
- Routines are schedules, not demos.
  > "A routine is the schedule that decides when the bot runs that kind of work on its own — here, the Thursday after each first Wednesday." — grokbot2
- Library credentials go through a vault form, not the transcript.
  > "The bot opened a Vault secure form for the library card number and PIN — filled only when needed, never shown in chat." — grokbot2
- Stale vault entries keep failing until you fix or delete them.
  > "When the first entry is wrong, fix it or delete the stale one — the bot will keep offering the bad credentials if both share a name." — grokbot2

## Where the posts differ
- Part 1 stops at setup; Part 2 is the first real job with skills, routines, and a live hold.
  > "This post is the setup only: Premium, install, onboarding, and app connections." — grokbot
  > "Grok Bot can watch you work on its computer and turn the demo into a skill." — grokbot2
- OAuth write access in Part 1 becomes vault-backed library login in Part 2.
  > "The product design expects the bot to act, so the safety model has to live in the instructions you give it, not only in OAuth." — grokbot
  > "Sign-in goes through a secure form into an encrypted vault entry." — grokbot2

## What I concluded
Grok Bot is useful when you treat it like a teammate with a computer: install and connect carefully, teach workflows as skills, put standing work on a calendar-shaped routine, and keep secrets in the vault. Quiet when nothing changed is a feature.
