---
title: "Grok Google Ads Bot: privacy policy"
description: "How my personal Grok Google Ads Bot project (a local agent, a control plane, and a bot in xAI's Grok Bot app) uses my own Google Ads data, where that data goes, and how to revoke access"
date: "2026-12-14"
categories: ["AI"]
image: "/assets/images/grokgoogleadsprivacy/posts-meta.svg"
tags: "grok, google-ads, privacy-policy, oauth"
hidden: false
slug: "grokgoogleadsprivacy"
---

# Grok Google Ads Bot: privacy policy

*Last updated: 15 December 2026.*

This page explains how the **Grok Google Ads Bot** handles data. That is the name of a personal project, and it is the app name that Google's sign-in screen shows. I wrote about the project in the [Google Ads with Grok series](/posts/grokgoogleads1/), which is the newer name for the same series. It has three parts:

- **A local agent.** A program that I run in my own terminal. I ask it about my Google Ads account in plain English, and it uses xAI's Grok model to answer.
- **A control plane.** A small web server that I run on my Mac. It has no AI in it. A change that goes through it is a draft that needs a confirmation code from me. The local agent does not have to use it, because the local agent can also change my account directly when I ask.
- **A bot in Grok Bot.** An AI agent that I run in xAI's Grok Bot app (the company has changed its name during 2026, as [Grok Bot, Part 1](/posts/grokbot/) explains). It runs on xAI's cloud computer, which all of my bots share. It reads my account on a schedule and sends me short summaries.

## Who uses it

Only I use it. I am Neil Haddley, and I use the project to read and manage my own Google Ads account. It is not a product, it has no sign-up, and I do not ask anyone else to sign in or to grant it access. The Google sign-in screen shows the app name set in my Google Cloud project, which is the name of this project, and I am the only person who ever sees it.

## What Google data it accesses

When I sign in with Google on my Mac, I give the local agent and the control plane one permission: `https://www.googleapis.com/auth/adwords`, which lets them read and manage Google Ads accounts. I use it for my own account only. The data they read is:

- campaign names, statuses, and budgets
- ads, ad groups, keywords, and negative keywords
- search terms that triggered my ads
- performance numbers: impressions, clicks, cost, and conversions

The bot uses a second set of sign-in credentials (an OAuth refresh token), for a separate Google login that I invited to my Ads account with the **Read only** access level. Google offers no read-only scope for the Google Ads API, so the bot uses the same `adwords` scope. The limit comes from the Read only access level on my Ads account: Google blocks changes from that login. I tested one kind of change, a campaign update, and Google refused it.

## How I use that data

I use it to answer my own questions about how my campaign is doing and to find wasted spend. The local agent changes my account, for example by pausing a campaign, changing a budget, or adding, pausing, or removing a keyword or a negative keyword, when I ask it to. Its change tools have no second check, so I rely on what I type and on its instructions. The control plane makes a change only after I send a confirmation code that I type myself, with an approver token that only I hold. The bot uses the read-only login, which Google blocks from making changes, and its instructions also tell it not to try.

## Where the data goes

- **Google.** The local agent, the control plane, and the bot all talk to the Google Ads API, which is where the data comes from.
- **xAI's API.** When I ask the local agent a question, it sends the relevant results from my account to the xAI API, so that its Grok model can write the answer. Those results include campaign names, numbers, and search terms. The control plane does not send data to xAI. How xAI handles API requests is described in [xAI's own privacy policy](https://x.ai/legal/privacy-policy).
- **xAI's cloud computer (the bot).** The bot runs on a cloud computer at xAI, not on my Mac. All of my bots share that computer, so I treat what I put there as visible to my other bots too. I have put the second, read-only sign-in key there, together with a small package of commands that only read my account. The bot reads the same kind of data as the local agent, such as campaign names, numbers, and search terms, and sends me short summaries. It also keeps memories: my instructions were saved as seven of them, and the text of the daily digest routine includes my Google Ads customer ID. Grok Bot's servers hold the memories, the routines, and the chat conversations, which include the digests that the bot sends me, under xAI's terms. How long xAI keeps them is set by xAI, not by me, and xAI's documentation gives no fixed retention period for memories, conversations, or files. The documentation says that Grok Bot data is not used for training when Privacy Mode is on, and that the training opt-out follows the account's privacy settings.
- **My Mac.** The sign-in credentials, including the refresh tokens that Google issues, are stored in two files on my Mac, one for each login. Only my user account can read them. The control plane keeps its drafts and an audit log of the changes I proposed and confirmed in a SQLite database file. It can also write short summaries of my campaign numbers to a local notification file. When I run the control plane in Docker on my Mac, these files live in a Docker volume on my Mac. None of this is uploaded anywhere, except for the read-only key described in the previous item.
- **This blog.** In the series I publish excerpts of my own campaign as screenshots and numbers, such as campaign names, keywords, search terms, spend, and clicks. I hide account IDs, API keys, tokens, and email addresses first. The posts are public, and the site's history on GitHub may still hold older versions of them.

The control plane can also send its summaries to a notification address, such as a Slack webhook, if I choose to set one up. I have not set one up. If I ever do, it will be my own address, and I will update this page.

Apart from the places listed above, I do not sell this data, share it with anyone, use it for advertising, or let other people read it.

## Google API Services User Data Policy

The use and transfer to any other app of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

## How long I keep data

The local agent reads my Google Ads data when I ask a question and does not keep a full copy of my account. The only things the control plane stores are the database of drafts and audit events and the short summaries described above. They stay on my Mac until I delete them. The cloud computer keeps the read-only key and the package of commands, and the bot keeps its memories and routines, until I delete them. Excerpts that I publish on this blog stay public until I remove them.

## Revoking access and deleting data

I can remove access to my Google account at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Deleting the two credentials files, the control plane's database file (or its Docker volume), and the local summaries file from my Mac removes everything stored there.

To stop the bot, I can:

- remove its read-only login from my Google Ads account (Access and security, then Users)
- revoke that login's access at the same permissions page
- pause its routines
- delete its routines and memories in the Grok Bot app, and delete the `~/ads` folder on the cloud computer (my other bots share that computer, so I leave its other folders alone)

## Children

This project is not aimed at children, and it does not collect information about them.

## Changes to this page

If I change what the project does with data, I will update this page and its date.

## Contact

For questions about this policy, write to neil@haddley.com.
