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
checked: "2026-12-15"
source_hash: "bdd8018bed50"
generated_by: manual
---

**Summary.** I connected the local agent to my real account and added a bot in Grok Bot that watches it on a schedule with a read-only login. I tested that login with a validate-only update and Google refused it. The post shows where the bot keeps its commands, the routine that delivered a digest into the chat, and what is still open.

## What I did
- I connected the local agent to my real account and made a second, read-only login.
- I tested the read-only key with a validate-only campaign update and wrote a script for the test.
- I ran the control plane's read-only endpoints on the real account.
- I built a read-only package, set up the bot and three routines, and looked at the cloud computer.
- I rebuilt the package with the fixes and the new commands, uploaded it to the bot on 15 December, and told the bot to use the new commands.

## Claims
- Google refused one kind of change from the read-only key.
  > "I tested that level with one kind of change, a campaign update, and Google refused it."
- The script passes only when the admin key is accepted and the read-only key is refused for permission.
  > "It exits with 0 only when the admin key is accepted and the read-only key is refused for permission."
- The bot has no list of tools, only my text and a shell.
  > "The bot has no such list. It has my text and a shell."
- The protection is the key, not the bot's rules.
  > "A model can ignore its rules, so they are not the protection."
- The key file also holds the OAuth client secret.
  > "google-ads.yaml holds the OAuth client secret as well as the refresh token."
- One scheduled digest arrived in the chat on its own.
  > "That is one scheduled run of the daily routine, delivered where the routine said."
- The uploaded package gave the same guard figures as my own run.
  > "The guard result is the same as my own run on my Mac: $0.60 on 4 clicks, and a seven-day average of $1.02 with no alerts."
- The four-hourly guard fired on schedule, but its list of runs cannot show which package ran.
  > "The list does not settle whether a scheduled run uses the fixed code."
- The daily routine is the open test of the new rules.
  > "so the digest at 7:49 AM on 16 December is the test of whether the daily routine follows the new rules."

## Outcome
A read-only bot that delivers a daily digest, with a tested limit that Google enforces and a script that anyone can run to check their own key.

## Caveats
Only one kind of change was tested against the read-only key. Only the daily routine and the four-hourly guard were seen to run, and the guard's list of runs shows one-line summaries with no figures. The screenshot of the upload shows the weekly routine being updated and not the daily one, so the digest at 7:49 AM on 16 December is the first test of the new rules. A scheduled four-hour guard run has not yet been seen to report figures from the fixed code, and the Monday review has not been checked. The bot's report that the package makes no changes is its own statement, not a test.
