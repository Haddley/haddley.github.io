---
type: post
slug: grokgoogleads5
title: "Google Ads with Grok (Part 5)"
date: "2026-12-14"
series: Google Ads with Grok
part: 5
builds_on: [grokgoogleads1, grokgoogleads2, grokgoogleads3, grokgoogleads4, grokbot, grokbot2]
topics: [read-only-login, validate-only, grok-bot-routines, cloud-computer, oauth]
tools: [Grok Bot, Google Ads API, Python, google-ads, OAuth]
status: current
checked: "2026-12-16"
source_hash: "42d8caca7793"
generated_by: manual
---

**Summary.** I connected the local agent to my real Google Ads account and made a second login that can only read. A validate-only test showed that Google accepts a campaign update from my admin key and refuses it from the read-only key. I then created a bot in Grok Bot with that key, standing rules and three schedules. The post shows where the bot keeps its commands, the digest that arrived in the chat, and what is still open.

## What I did
- I connected the local agent to my real account without a developer token, which Google ended on 9 September 2026.
- I made a read-only login, tested it with a validate-only update, and wrote a script that runs the test with both keys.
- I ran the control plane's read-only endpoints on the real account.
- I created the bot, gave it standing rules and three routines, and checked that it refuses a request to pause the campaign.
- I looked at the cloud computer, found where the bot keeps its commands (memories and the routine), and ran a command by hand.
- I uploaded a rebuilt package with two new commands on 15 December, and watched the daily digest and the four-hourly spend guard.

## Claims
- The script passes only when the admin key is accepted and the read-only key is refused for permission.
  > "It exits with 0 only when the admin key is accepted and the read-only key is refused for permission"
- Google ended developer tokens on 9 September 2026.
  > "Google ended developer tokens on 9 September 2026"
- The bot ran commands in its shell and learned them from my instructions and memories.
  > "it learned them from my instructions and memories"
- Grok Bot can add tools through MCP, but I did not use MCP in this post.
  > "but I did not use MCP in this post"
- The protection is the read-only key, not the bot's rules.
  > "A model can ignore its rules, so they are not the protection."
- The key file also holds the OAuth client secret.
  > "holds the OAuth client secret as well as the refresh token"
- Google counts days in the account's time zone, which is America/Chicago for this account.
  > "Google counts days in the account's time zone, which is America/Chicago for this account."
- One scheduled digest arrived in the chat on its own.
  > "with no message from me before it"
- The four-hourly guard fired seven times, but its list of runs cannot show which package ran.
  > "The list does not settle whether a scheduled run uses the fixed code."
- The 16 December digest is the open test of the new rules for the daily routine.
  > "the digest at 7:49 AM on 16 December is the test of whether the daily routine follows the new rules"

## Outcome
A read-only bot that sent a daily digest into the chat, with a limit that Google enforces and tested with a validate-only call, and a script that anyone can run to check their own key.

## Caveats
I tested one kind of change against the read-only key, a campaign update. I did not use MCP. Only the daily routine and the four-hourly guard were seen to run, and the guard's list of runs shows one-line summaries with no figures. The screenshot of the upload shows the weekly routine being updated and not the daily one, so the digest at 7:49 AM on 16 December is the first test of the new rules. The Monday review has not been checked. The bot's report that the package makes no changes is its own statement, not a test.
