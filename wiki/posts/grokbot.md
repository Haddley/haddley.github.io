---
type: post
slug: grokbot
title: "Grok Bot (Part 1)"
date: "2026-12-12"
part: 1
builds_on: []
topics: [cloud-agents, oauth-scopes, agent-setup, microvm]
tools: [Grok Bot, xAI, Gmail, Google Calendar, macOS]
status: current
checked: "2026-12-13"
source_hash: "76f87d1a6740"
generated_by: manual
---

**Summary.** I subscribed to X Premium, installed the Grok Bot client on macOS, completed onboarding, and connected Gmail and Google Calendar. The important correction is architectural: bots work on a hosted US cloud computer, not on my laptop. This part is setup only; the first real job is in Part 2.

## What I did
- I chose the Individual Premium tier on x.ai that includes Grok Bot.
- I paid the Australian promotional rate and confirmed Premium on the billing page.
- I downloaded the macOS installer and dragged Grok Bot into Applications.
- I completed onboarding and noted that "own computer" means the cloud machine.
- I connected Gmail and Google Calendar through OAuth and noted the write scopes.
- I checked xAI docs on bot computers, isolation, and optional local execution.

## Claims
- Bot work runs on a persistent cloud computer, not on the laptop that hosts the chat app.
  > "I chat with it from a macOS app (there are also Windows, Linux, iOS, and Android clients), but the bots do not run their work on my laptop."
- The hosted computer is a Firecracker microVM running Debian Linux in the US.
  > "Each account gets a persistent cloud computer — a Firecracker microVM running Debian Linux in the US — where browser sessions, files, and shell commands live."
- All bots on one account share that single cloud computer.
  > "All of my bots share that one computer."
- Closing the app or laptop does not stop background work or routines.
  > "Closing the app or the laptop does not stop a background turn or a routine."
- Calling Grok Bot only a desktop agent is misleading.
  > "Calling it only a "desktop agent" is misleading — it is a cloud agent with a desktop front end."
- Local Mac execution is optional and off by default unless allowed.
  > "Only if I allow it."
- Premium unlocks the product.
  > "Grok Bot sits on the Individual Premium tier on x.ai."
- Gmail OAuth is write-capable, not read-only.
  > "Google's consent screen was explicit: Grok would be able to read, compose, and send email from the Gmail account."
- Safety has to live in the bot brief because OAuth already allows action.
  > "The product design expects the bot to act, so the safety model has to live in the instructions you give it, not only in OAuth."

## Outcome
Setup ends at Premium, the macOS client, onboarding, connected apps, and a clear split between the chat surface and the hosted bot computer. Real work starts when you name a bot and teach a task.

## Caveats
Optional traffic routing through my machine and Enterprise team setup scripts are mentioned in the docs but not exercised in this post.
