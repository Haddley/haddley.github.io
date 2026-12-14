---
title: "Grok Google Ads Bot: privacy policy"
description: "How my personal Grok Google Ads bot uses my own Google Ads data, where that data goes, and how to revoke access"
date: "2026-12-14"
categories: ["AI"]
image: "/assets/images/grokgoogleadsprivacy/posts-meta.svg"
tags: "grok, google-ads, privacy-policy, oauth"
hidden: false
slug: "grokgoogleadsprivacy"
---

# Grok Google Ads Bot: privacy policy

*Last updated: 14 December 2026.*

This page explains how the **Grok Google Ads Bot** handles data. The bot is a personal tool that I wrote about in the [Grok Google Ads Bot series](/posts/grokgoogleads1/).

## Who uses the bot

Only I use it. I run it on my own computer to read and manage my own Google Ads account. A second part of the bot is an AI agent, xAI's Grok Bot, which runs on its own cloud computer at xAI and also works only for me. It is not a product, it has no sign-up, and I do not ask anyone else to sign in or to grant it access. The Google sign-in screen shows the app name set in my Google Cloud project, and I am the only person who ever sees it.

## What Google data the bot accesses

When I sign in with Google, I give the bot one permission: `https://www.googleapis.com/auth/adwords`, which lets it read and manage Google Ads accounts. I use it for my own account only. The data it reads is:

- campaign names, statuses, and budgets
- ads, ad groups, and keywords
- search terms that triggered my ads
- performance numbers: impressions, clicks, cost, and conversions

The Grok Bot agent uses a second key, for a separate Google login that I invited to my Ads account with the **Read only** access level. It has the same Google Ads permission, but Google's Read only access level blocks changes from that login, so the agent can read my account but not change it.

## How I use that data

I use it to answer my own questions about how my campaign is doing and to find wasted spend. The bot changes my account, for example by pausing a campaign or changing a budget, only when I ask it to. In the unattended version of the bot, every change also needs a confirmation code that I type myself.

## Where the data goes

- **Google.** The bot talks to the Google Ads API, which is where the data comes from.
- **xAI.** When I ask a question, the bot sends the relevant results from my account to the xAI API, so that its Grok model can write the answer. Those results include campaign names, numbers, and search terms. xAI is the only third party that receives this data. How xAI handles API requests is described in [xAI's own privacy policy](https://x.ai/legal/privacy-policy).
- **My computer.** The sign-in credentials, including the refresh token that Google issues, are stored in a file on my computer that only my user account can read. The bot also keeps a local log of the changes I proposed and confirmed. The unattended version writes short summaries of my campaign numbers to a local file. None of this is uploaded anywhere, except for the read-only key described in the next item.
- **xAI's cloud computer (Grok Bot).** The Grok Bot agent runs on a cloud computer at xAI, not on my computer. I have put the second, read-only sign-in key there, together with a small set of tools that only read my account. The agent reads the same data as the bot on my computer, such as campaign names, numbers, and search terms, and sends me short summaries. The agent also has a memory of its own, so it may remember things it read or things I told it, under xAI's terms.

The unattended version can also send those summaries to a notification address, such as a Slack webhook, if I choose to set one up. I have not set one up. If I ever do, it will be my own address, and I will update this page.

I do not sell this data, share it with anyone else, use it for advertising, or let other people read it.

## Google API Services User Data Policy

The use and transfer to any other app of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

## How long I keep data

The bot reads my Google Ads data when I ask a question and does not keep a full copy of my account. The only things it stores are the local change log and the short summaries described above. They stay on my computer until I delete them. The Grok Bot's cloud computer keeps the read-only key and its tools, and the agent may keep notes in its own memory, until I delete them.

## Revoking access and deleting data

I can remove the bot's access to my Google account at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Deleting the credentials file, the local log, and the local summaries file from my computer removes everything the bot stored there.

To stop the Grok Bot agent, I can:

- remove its read-only login from my Google Ads account (Access and security, then Users)
- revoke that login's access at the same permissions page
- pause its schedules
- delete its files and memory in the Grok Bot app

## Children

The bot is not aimed at children, and it does not collect information about them.

## Changes to this page

If I change what the bot does with data, I will update this page and its date.

## Contact

For questions about this policy, write to neil@haddley.com.
