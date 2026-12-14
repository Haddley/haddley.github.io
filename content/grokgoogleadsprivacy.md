---
title: "Grok Google Ads Bot: privacy policy"
description: "How my personal Grok Google Ads project (a local agent, a control plane, and a hosted Grok Bot) uses my own Google Ads data, where that data goes, and how to revoke access"
date: "2026-12-14"
categories: ["AI"]
image: "/assets/images/grokgoogleadsprivacy/posts-meta.svg"
tags: "grok, google-ads, privacy-policy, oauth"
hidden: false
slug: "grokgoogleadsprivacy"
---

# Grok Google Ads Bot: privacy policy

*Last updated: 14 December 2026.*

This page explains how the **Grok Google Ads Bot** handles data. That is the name of a personal project that I wrote about in the [Grok Google Ads Bot series](/posts/grokgoogleads1/). It has three parts:

- **A local agent.** A program that I run in my own terminal. I ask it about my Google Ads account in plain English, and it uses xAI's Grok model to answer.
- **A control plane.** A small web server that I run on my own computer. It has no AI in it. Changes to my account go through it as drafts that need a confirmation code from me.
- **A Grok Bot.** An AI agent from xAI that runs on xAI's own cloud computer. It reads my account on a schedule and sends me short summaries.

## Who uses it

Only I use it. I use it to read and manage my own Google Ads account. It is not a product, it has no sign-up, and I do not ask anyone else to sign in or to grant it access. The Google sign-in screen shows the app name set in my Google Cloud project, which is the name of this project, and I am the only person who ever sees it.

## What Google data it accesses

When I sign in with Google on my own computer, I give the local agent and the control plane one permission: `https://www.googleapis.com/auth/adwords`, which lets them read and manage Google Ads accounts. I use it for my own account only. The data they read is:

- campaign names, statuses, and budgets
- ads, ad groups, keywords, and negative keywords
- search terms that triggered my ads
- performance numbers: impressions, clicks, cost, and conversions

The Grok Bot uses a second key, for a separate Google login that I invited to my Ads account with the **Read only** access level. It has the same Google Ads permission, but Google's Read only access level blocks changes from that login, so the Grok Bot can read my account but not change it.

## How I use that data

I use it to answer my own questions about how my campaign is doing and to find wasted spend. The local agent changes my account, for example by pausing a campaign, changing a budget, or adding, pausing, or removing a keyword or a negative keyword, only when I ask it to. The control plane makes a change only after I send a confirmation code that I type myself. The Grok Bot uses the read-only login, so it cannot change my account.

## Where the data goes

- **Google.** The local agent, the control plane, and the Grok Bot all talk to the Google Ads API, which is where the data comes from.
- **xAI's API.** When I ask the local agent a question, it sends the relevant results from my account to the xAI API, so that its Grok model can write the answer. Those results include campaign names, numbers, and search terms. The control plane does not send data to xAI. How xAI handles API requests is described in [xAI's own privacy policy](https://x.ai/legal/privacy-policy).
- **xAI's cloud computer (Grok Bot).** The Grok Bot runs on a cloud computer at xAI, not on my computer. I have put the second, read-only sign-in key there, together with a small set of tools that only read my account. It reads the same kind of data as the local agent, such as campaign names, numbers, and search terms, and sends me short summaries. It also has a memory of its own, so it may remember things it read or things I told it, under xAI's terms.
- **My computer.** The sign-in credentials, including the refresh tokens that Google issues, are stored in two files on my computer, one for each login. Only my user account can read them. The control plane keeps its drafts and an audit log of the changes I proposed and confirmed in a SQLite database file. It can also write short summaries of my campaign numbers to a local notification file. When I run the control plane in Docker on my computer, these files live in a Docker volume on my computer. None of this is uploaded anywhere, except for the read-only key described in the previous item.
- **This blog.** In the series I publish excerpts of my own campaign as screenshots and numbers, such as campaign names, keywords, search terms, spend, and clicks. I hide account IDs, API keys, tokens, and email addresses first. The posts are public, and the site's history on GitHub may still hold older versions of them.

The control plane can also send its summaries to a notification address, such as a Slack webhook, if I choose to set one up. I have not set one up. If I ever do, it will be my own address, and I will update this page.

Apart from the places listed above, I do not sell this data, share it with anyone, use it for advertising, or let other people read it.

## Google API Services User Data Policy

The use and transfer to any other app of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

## How long I keep data

The local agent reads my Google Ads data when I ask a question and does not keep a full copy of my account. The only things the control plane stores are the database of drafts and audit events and the short summaries described above. They stay on my computer until I delete them. The Grok Bot's cloud computer keeps the read-only key and its tools, and the Grok Bot may keep notes in its own memory, until I delete them. Excerpts that I publish on this blog stay public until I remove them.

## Revoking access and deleting data

I can remove access to my Google account at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Deleting the two credentials files, the control plane's database file (or its Docker volume), and the local summaries file from my computer removes everything stored there.

To stop the Grok Bot, I can:

- remove its read-only login from my Google Ads account (Access and security, then Users)
- revoke that login's access at the same permissions page
- pause its schedules
- delete its files and memory in the Grok Bot app

## Children

This project is not aimed at children, and it does not collect information about them.

## Changes to this page

If I change what the project does with data, I will update this page and its date.

## Contact

For questions about this policy, write to neil@haddley.com.
