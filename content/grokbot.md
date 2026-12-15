---
title: "Grok Bot"
part: 1
description: "Subscribing to Premium on x.ai, installing the Grok Bot client on macOS, connecting Gmail and Google Calendar, and clarifying that bot work runs on a hosted cloud computer rather than on my Mac, then a short history of the company's names, what independent reviews say, a SWOT, and comparisons with DeepSeek Harness and with skills"
date: "2026-12-12"
categories: ["AI", "macOS"]
image: "/assets/images/grokbot/posts-meta.svg"
tags: "grok-bot, xai, ai-agent, gmail, google-calendar, cloud-vm"
hidden: false
slug: "grokbot"
---

Grok Bot is xAI's always-on agent product. I chat with it from a macOS app (there are also Windows, Linux, iOS, and Android clients), but the bots do not run their work on my laptop. Each account gets a persistent **cloud computer** — a Firecracker microVM (a small virtual computer) that, according to [xAI's security documentation](https://docs.grok.com/grok-bot/security), runs in the US — where browser sessions, files, and shell commands live. All of my bots share that one computer. Closing the app or the laptop does not stop a background turn or a routine.

This post covers the setup: Premium, install, onboarding, and app connections. Further down is background that a reader can skip: a short history of the company's names, what independent reviews say, a SWOT, and two comparisons. [Part 2](/posts/grokbot2/) is the first real job I gave it — a book-club library bot named Tough Guy.

:::no-dumb-questions
**Q: Is Grok Bot a desktop agent?**

A: The client is a desktop (or phone) app. The agent harness and the cloud computer run in the cloud, not on my Mac. Calling it only a "desktop agent" is misleading — it is a cloud agent with a desktop front end.

**Q: Can it use my Mac as well?**

A: Only if I allow it. Settings → Computer has an option for execution on this computer, and it asks each time by default, according to [the documentation](https://docs.grok.com/grok-bot/approvals-security-and-privacy). Optional routing through my machine is also there for sites that block cloud IP addresses. The default path is still the hosted computer.
:::

## Premium unlocks Grok Bot

Grok Bot sits on the Individual Premium tier on [x.ai](https://x.ai). Free is limited chat. Plus adds shared usage, Grok Chat, Voice, Imagine, Build, API access, and Cursor. Premium is marked most popular at $30 per month and adds Grok Bot, the latest models, faster chat, image and video generation, code hosting, and cloud agents. Super is $100 per month for 15x usage and priority access. These are the prices that the page showed when I subscribed. The A$ prices below are what billing charged me in Australia.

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

Onboarding walked through the idea in three screens: meet the bot, it has its own computer and works like you, and you give each bot a job. "Own computer" here means the hosted cloud machine, not the Mac I installed the app on. All of my bots share that machine.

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
Gmail consent is not read-only. Compose and send are in the grant. Calendar can create and edit events. The grant itself does not make the bot read-only. Beyond the approval cards that the app shows, the instructions I give it are my main brake, and instructions are manners, not locks. Where I can, I put the real limit in the credentials, as I did for Google Ads in [Part 5 of the Google Ads with Grok series](/posts/grokgoogleads5/).
:::

## Where the work actually runs

[xAI's security documentation](https://docs.grok.com/grok-bot/security) spells out the split. My device is for chat and approvals. SpaceXSI servers run the agent harness, connectors, conversations, memories, and routines. The cloud computer is a dedicated microVM per member for browser use, shell commands, and files. Model providers and connected apps sit outside those boundaries. Routines fire from the servers on a schedule with no laptop involved. Idle computers hibernate and wake on the next tool call.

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

## Background that a reader can skip

Part 2 is the next step. What follows is background: the company's names, what reviews say, a SWOT, and two comparisons. It refers to things that I do in Part 2 and in the Google Ads series, and each reference has a link.

## A short history of the names

The company behind Grok has changed its name more than once in 2026, so here is the order, as far as public sources show it:

| When | What happened |
|------|---------------|
| February 2026 | SpaceX acquired xAI, according to [Engadget](https://www.engadget.com/2209300/xai-now-officially-spacexai/). |
| 6 July 2026 | xAI officially became SpaceXAI. The announcement was a post on X, and Engadget reported that xAI would no longer be a separate company under SpaceX. |
| October 2026 | Press reports said that the name would change again, to SpaceXSI (SpaceX Super Intelligence). |
| 15 December 2026 | The [Grok Bot launch page](https://grok.com/news/introducing-grok-bot), dated 11 August 2026, names the company SpaceXSI, and its footer reads SpaceX Super Intelligence LLC. The page date is earlier than the October reports, so I assume that the text was changed after the page was first published. |

The addresses have moved too. When I checked on 15 December 2026, the launch page address `x.ai/news/introducing-grok-bot` redirected to `grok.com`, and `docs.x.ai` redirected to `docs.grok.com`, which is where I link. The API address that I use, `api.x.ai`, still worked when I ran the local agent in [Part 5 of the Google Ads with Grok series](/posts/grokgoogleads5/) on 14 December.

In my posts I keep calling the company xAI, because my API calls still go to `api.x.ai` and my earlier posts use that name. When a source says SpaceXSI, I quote its word. The product names have not changed: Grok is the model, and Grok Bot is the app.

## What independent reviews say

Grok Bot launched on 11 August 2026, and its launch page calls it a beta. I looked for reviews that do not come from the company. Two were readable in full, and the company's own security documentation covers the same ground:

| Source | What it did | What it found |
|--------|-------------|---------------|
| [Latent Space](https://latent.space/p/grok-bot), by Dan McAteer, "OpenClaw Power, MacBook Simplicity: Five Days With Grok Bot" | Five days on a Cursor Pro+ account. Connected X, Google Calendar, and Freshdesk, and built a support bot that checks for new tickets every 15 minutes. | Strengths: very easy setup, a managed computer that stays on, and several accounts connected. Weaknesses: no model picker, less control over context and usage, and browser integrations that can break. Verdict: useful as a "digital chief of staff", but not the author's main agent interface. |
| [Composio](https://composio.dev/blog/chatgpt-dots-vs-grok-bots), by Harsh, 21 October 2026 | A comparison with ChatGPT's agent product. The title says 100 hours, but the text lists no tasks. | Strengths: several bots that hand work to each other, teach-by-demonstration, routines, and a lower entry price. Weaknesses: no user-selectable model, one shared computer, and cloud storage that is required. Verdict: Grok Bot wins on multi-agent work. |
| [Grok Bot security documentation](https://docs.grok.com/grok-bot/approvals-security-and-privacy) | The company's own description of approvals, sign-ins, and data. | "All of your Bots share one cloud computer assigned to your user account." "Do not use separate Bots as a security boundary." Sign-ins go through a vault, and email from routines waits as a draft until the owner presses Send. |

:::watch-it Reviews this early are thin
Both reviews are early. Latent Space covers five days of use, and I have not dated that piece. Composio is dated 21 October 2026, about ten weeks after the launch, and it comes from a company that sells tools for connecting agents to apps, so its page promotes those tools. The launch page lists no prices, and the sources quote different ones: Composio puts the entry price at $20 a month through Cursor Pro, the x.ai pricing page showed Premium at $30 a month, and my own Premium subscription cost A$45.99 a month in Australian dollars. Check the current prices before you decide.
:::

The reviews and the documentation agree with what I found in [Part 2](/posts/grokbot2/) and in the Google Ads series. The shared computer is the main point. Latent Space puts it this way: "Separate Bots are organizational boundaries, not security boundaries." My own test went one step further: a bot's rules are manners, not locks, so the real limit has to sit in the credentials.

## Strengths, weaknesses, opportunities, and threats

This SWOT is my own judgment. It draws on the sources above and on what I did in these posts.

### Strengths

- **A managed computer that stays on.** My routine fired on its own on Thursday 3 December ([Part 2](/posts/grokbot2/)).
- **Setup by signing in.** Latent Space: "Grok Bot turns agent configuration into a couple of clicks and a sign-in."
- **Teach a task.** A recorded demonstration became a skill. Chief of Staff told me that it works from any of my bots, which I did not test ([Part 2](/posts/grokbot2/)).
- **Approvals and a vault.** The library PIN never appeared in the chat ([Part 2](/posts/grokbot2/)), and the documentation describes approval cards for sign-in actions and for any action that I mark as ask first.

### Weaknesses

- **One computer for every bot.** My read-only Google Ads key sits where my other bots can reach it, so the read-only key, not the bot, is what limits the damage.
- **Rules are not locks.** My bot refused to pause a campaign because its instructions said so, which is a rule that a model can ignore ([Part 5 of the Google Ads with Grok series](/posts/grokgoogleads5/)).
- **No model picker.** Both reviewers say that there is no model picker.
- **Still a beta.** The launch page says so.
- **Deleting a bot does not delete its files.** The documentation says that deleting a bot does not remove the shared computer's files or browser sessions, and Composio lists required cloud storage as a weakness.

### Opportunities

- **Small analysts on a schedule.** My read-only Google Ads bot needs no server of mine ([Part 5 of the Google Ads with Grok series](/posts/grokgoogleads5/)).
- **Templates and skills.** A template can carry skills, routines, and memories, so a setup could be copied to someone else. I built templates, but I did not publish or install one ([Part 2](/posts/grokbot2/) and [Part 5 of the Google Ads with Grok series](/posts/grokgoogleads5/)).
- **Plans I may already have.** The launch page lists some existing plans as ways in, and it names SuperGrok (a paid Grok plan) and Cursor. It also says that bots have separate usage.

### Threats

- **Names and addresses are moving.** See the history above. A post about it can go out of date quickly.
- **Sites can get in the way.** A site can expire a session or ask for a person, as the library did in [Part 2](/posts/grokbot2/), and Latent Space found that browser-based integrations can break.
- **Alternatives.** Latent Space compares Grok Bot with OpenClaw, an agent platform that the user owns and runs, and Composio compares it with ChatGPT's agent product. A harness that I run myself is the opposite trade, as the next section shows.
- **Prices differ.** The launch page states none, the x.ai pricing page showed Premium at $30 a month, and I paid A$45.99 a month in Australia.

## Grok Bot and DeepSeek Harness

I have used both. [DeepSeek Harness](/posts/deepseekharness/) is a developer-preview tool where, in its own words, "everything is a plugin". I run it on my Mac with `npx @deepseek-ai/dsh web`, and I choose the model.

| | Grok Bot | DeepSeek Harness |
|---|---|---|
| **What it is** | A managed agent product in beta | A tool that I run and configure myself |
| **Where it runs** | A cloud computer that all of my bots share | My Mac, with a web page at `127.0.0.1:3080` |
| **The model** | Chosen by the product, with no picker | Chosen by me: the DeepSeek cloud API, a local model through Ollama ([Part 2](/posts/deepseekharnessollama/)), or a hosted model that hands small functions to local subagents, for $0.40 and 25 minutes in one run ([Part 3](/posts/deepseekharnesshybrid/)) |
| **Sign-ins** | A vault, and signing in to sites like a person | API keys in settings, and for Business Central the user's own Microsoft sign-in through `mcp-remote` ([Business Central and DeepSeek Harness, Part 2](/posts/bcmcp2/)) |
| **What it can reach** | Any website, through a browser, plus connected apps | The tools that I plug in, such as Business Central's MCP server, which offers only the tools that I list ([Part 1](/posts/bcmcp1/)) |
| **Safety** | Approval cards, and rules that I write in plain language | A tool list that limits what the AI can call, and a posting tool whose rules are checked in code ([Part 7](/posts/bcmcp7/)) |
| **Schedules** | Routines that fire from the servers | None in my posts: I have not used a scheduler in it |

Latent Space calls Grok Bot a managed "agent computer" and OpenClaw a user-owned platform. The same split fits here, as my reading and not a claim from that review: Grok Bot is the managed one, and DeepSeek Harness is the one that I own. For a standing job that has to run while my laptop is closed, I would use a bot. When I need to choose the model, keep the data on my Mac with a local model, or limit the tools exactly, I would use the harness.

## Grok Bot's skills and Claude Code skills

A Grok Bot skill has the same shape as the skills in my Claude Code posts. The Library hold skill in [Part 2](/posts/grokbot2/) shows a name and a description that begins "Use when the user asks...", followed by Markdown steps. In [Claude Code, Part 13](/posts/claudecode13/) I described a skill as a Markdown file in `~/.claude/skills/<skill-name>/` whose content is injected into the context when a matching task is detected.

| | Grok Bot skill | Claude Code skill |
|---|---|---|
| **How I made it** | Recorded a demonstration with Teach a task, and the bot wrote the skill | Wrote a `SKILL.md` file myself ([Part 13](/posts/claudecode13/)) |
| **Where it lives** | On the cloud computer that all of my bots share | In a folder on my Mac, which I can keep in git |
| **Who can use it** | Any of my bots, according to Chief of Staff ([Part 2](/posts/grokbot2/)), and a template can carry it | Claude Code on my Mac, and Cowork accepts the same file as an upload ([Claude Cowork, Part 1](/posts/claudecowork1/)) |
| **What it costs** | The screens in Part 2 show no cost | A plugin's skills show their context cost: about 1.1k tokens on every turn, and about 51.1k when one is used ([Part 16](/posts/claudecode16/)) |
| **What it runs against** | A browser session on the cloud computer | Whatever the session can reach on my Mac |

None of my posts move a skill between Grok Bot and Claude Code, so I cannot say how well the same file works in both.

:::bullet-points
- Reviews and the company's own documentation agree: every bot on an account shares one computer, so bots are not a security boundary
- Grok Bot is a managed agent, and DeepSeek Harness is one that I run and configure myself
:::

## Sources

- [Grok Bot launch page](https://grok.com/news/introducing-grok-bot), 11 August 2026 (redirected from `x.ai`).
- [Grok Bot approvals, security, and privacy](https://docs.grok.com/grok-bot/approvals-security-and-privacy) and [Grok Bot security](https://docs.grok.com/grok-bot/security), from the company's documentation.
- [Five Days With Grok Bot](https://latent.space/p/grok-bot), Latent Space.
- [ChatGPT Dots vs Grok Bots](https://composio.dev/blog/chatgpt-dots-vs-grok-bots), Composio.
- [xAI is now officially known as SpaceXAI](https://www.engadget.com/2209300/xai-now-officially-spacexai/), Engadget, 7 July 2026.
