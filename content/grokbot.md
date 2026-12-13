---
title: "Grok Bot"
part: 1
description: "Subscribing to X Premium, installing the Grok Bot client on macOS, connecting Gmail and Google Calendar, and clarifying that bot work runs on a hosted cloud computer rather than on my Mac"
date: "2026-12-12"
categories: ["AI", "macOS"]
image: "/assets/images/grokbot/posts-meta.svg"
tags: "grok-bot, xai, ai-agent, gmail, google-calendar, cloud-vm"
hidden: false
slug: "grokbot"
---

Grok Bot is xAI's always-on agent product. I chat with it from a macOS app (there are also Windows, Linux, iOS, and Android clients), but the bots do not run their work on my laptop. Each account gets a persistent **cloud computer** — a Firecracker microVM running Debian Linux in the US — where browser sessions, files, and shell commands live. All of my bots share that one computer. Closing the app or the laptop does not stop a background turn or a routine.

This post is the setup only: Premium, install, onboarding, and app connections. [Part 2](/posts/grokbot2/) is the first real job I gave it — a book-club library bot named Tough Guy.

:::no-dumb-questions
**Q: Is Grok Bot a desktop agent?**

A: The client is a desktop (or phone) app. The agent harness and the bot computer are in the cloud. Calling it only a "desktop agent" is misleading — it is a cloud agent with a desktop front end.

**Q: Can it use my Mac as well?**

A: Only if I allow it. Settings → Computer has an option for execution on this computer, and it asks each time by default. Optional routing through my machine is also there for sites that block cloud IP addresses. The default path is still the hosted computer.
:::

## Premium unlocks Grok Bot

Grok Bot sits on the Individual Premium tier on [x.ai](https://x.ai). Free is limited chat. Plus adds shared usage, Grok Chat, Voice, Imagine, Build, API access, and Cursor. Premium is marked most popular at $30 per month and adds Grok Bot, the latest models, faster chat, image and video generation, code hosting, and cloud agents. Super is $100 per month for 15x usage and priority access.

![](assets/images/grokbot/pricing-individual.webp)
*The Individual pricing page on x.ai — Premium is the tier that includes Grok Bot*

I signed in with Google using neil@haddley.com.

![](assets/images/grokbot/sign-in-google.webp)
*Google asked me to allow Grok to see my name, profile picture, and email*

## Configure the plan

Billing opened on grok.com. Premium was on a first-month promotion in Australia: A$23 for the first month, then A$45.99 monthly. I could pay with Apple Pay, Google Pay, or a card. Billing country was Australia.

![](assets/images/grokbot/configure-premium-billing.webp)
*Configure your plan — A$23 due today, then A$45.99 per month*

I agreed, subscribed, and paid. The welcome screen called it "The Ultimate AI Subscription" and showed three pillars: Cursor, Grok Bot with Chat, Voice, Imagine and Build, and the X blue checkmark.

![](assets/images/grokbot/welcome-x-subscription.webp)
*Welcome to your X Subscription after Premium activated*

The Billing overview then showed Premium at 0% of weekly included usage. After a refresh the sidebar read Neil Haddley · Premium.

![](assets/images/grokbot/billing-premium-active.webp)
*Billing overview with Premium active*

## Download and install

The product page is blunt: bots can sign in to your tools, use them the way you do, and come back with finished work.

![](assets/images/grokbot/meet-grok-bot-download.webp)
*Meet Grok Bot on x.ai with Download for macOS*

I downloaded the installer and dragged Grok Bot into Applications.

![](assets/images/grokbot/installer-drag-applications.webp)
*The classic macOS drag-to-Applications installer, decorated with little bot stickers*

## First launch and onboarding

The app opened on a clean sign-in screen.

![](assets/images/grokbot/app-sign-in.webp)
*Grok Bot desktop app — Sign in*

Onboarding walked through the idea in three screens: meet the bot, it has its own computer and works like you, and you give each bot a job. "Own computer" here means the hosted cloud machine, not the Mac I installed the app on.

![](assets/images/grokbot/onboarding-meet.webp)
*Meet Grok Bot*

![](assets/images/grokbot/onboarding-own-computer.webp)
*Grok Bot has its own computer and works just like you — that computer is in the cloud*

![](assets/images/grokbot/onboarding-give-each-bot-a-job.webp)
*Example jobs: Invoice Chaser, Weekly Standup, Sales Forecast*

It asked what I would be working on most. I chose Engineering.

![](assets/images/grokbot/onboarding-working-on-engineering.webp)
*What will you be working on most? — Engineering selected*

It also asked how I first heard about Grok Bot. I picked YouTube.

![](assets/images/grokbot/onboarding-heard-youtube.webp)
*How did you first hear about Grok Bot? — YouTube*

## Connect Gmail and Calendar

Next came app connections. Gmail and Google Calendar were the two starters.

![](assets/images/grokbot/connect-apps.webp)
*Connect your apps — Gmail and Google Calendar*

The Gmail modal stressed three points: secure sign-in without sharing the password, I decide what the bot can do, and I can remove the connection any time.

![](assets/images/grokbot/connect-gmail-modal.webp)
*Connect to Gmail — access is scoped and revocable*

Google's consent screen was explicit: Grok would be able to read, compose, and send email from the Gmail account.

![](assets/images/grokbot/google-oauth-gmail.webp)
*Google OAuth for Gmail — read, compose, and send*

Calendar followed the same pattern.

![](assets/images/grokbot/connect-calendar-modal.webp)
*Connect to Google Calendar*

![](assets/images/grokbot/sign-in-grok-calendar.webp)
*Sign in to Grok again for the Calendar connection*

![](assets/images/grokbot/google-oauth-calendar-scopes.webp)
*Calendar scopes: view and edit events, and see calendars I can access*

When both were done, the list showed Connected · 1 Account on each row.

![](assets/images/grokbot/apps-connected.webp)
*Gmail and Google Calendar both connected*

:::watch-it Scope is real write access
Gmail consent is not read-only. Compose and send are in the grant. Calendar can create and edit events. The product design expects the bot to act, so the safety model has to live in the instructions you give it, not only in OAuth.
:::

## Where the work actually runs

xAI's docs spell out the split. My device is for chat and approvals. SpaceXSI servers run the agent harness, connectors, conversations, memories, and routines. The bot computer is a dedicated microVM per member for browser use, shell commands, and files. Model providers and connected apps sit outside those boundaries. Routines fire from the servers on a schedule with no laptop involved. Idle computers hibernate and wake on the next tool call.

So the macOS install is necessary, but it is not where the agent lives. I installed a client. The teammate works in the cloud.

## Ready for a job

That is the install path: Premium on x.ai, the macOS client, a short onboarding quiz, OAuth into the apps the bot will drive, and a clear picture that work lands on the hosted computer. The interesting part is what you teach it next — Teach a task recordings, named bots, skills, and scheduled routines.

In [Part 2](/posts/grokbot2/) I taught a bot from a screen recording of the Hennepin County Library site, spun up a dedicated bot called Tough Guy for my book club, and turned the whole thing into a shareable template.

:::bullet-points
- Premium on x.ai unlocks Grok Bot
- The macOS app is the client; bot work runs on a US-hosted Firecracker microVM
- All bots on one account share one cloud computer, including browser sessions and files
- Onboarding "own computer" means that cloud machine, not my laptop
- Gmail and Calendar grants include write actions — plan the bot brief before you let it act
- Setup ends here; real work starts when you name a bot and teach a task
:::
