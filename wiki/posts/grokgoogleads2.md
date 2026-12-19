---
type: post
slug: grokgoogleads2
title: "Google Ads with Grok (Part 2)"
date: "2026-12-14"
series: Google Ads with Grok
part: 2
builds_on: [grokgoogleads1]
topics: [control-plane, confirm-code, spend-guard, audit-log, test-driven-fixes]
tools: [FastAPI, Python, SQLite, Google Ads API]
status: current
checked: "2026-12-16"
source_hash: "2dad39960270"
generated_by: manual
---

**Summary.** I built a control plane: a small web server that turns each change to my Google Ads account into a draft that waits for a one-time CONFIRM code. I read the digest and the spend guard, raised one daily budget by 10 cents with a code, and put it back. A review then found problems in my design. I wrote 23 tests: 2 passed on my original code and all 23 pass after the fixes, including a second token that only I hold, so a bot cannot approve its own change.

## What I did
- I started the server against my real account, read the digest, and checked the spend guard.
- I created a draft, sent a wrong code, and then sent the right code to make a budget change once, with an audit trail of both changes.
- I had the design reviewed, wrote a test for each problem, ran the tests on the old code, fixed the code, and ran them again.
- I split the access into a proposer token and an approver token, and moved the CONFIRM code out of the create-draft response.

## Claims
- The control plane holds the right to change the account instead of the program that asks for the change.
  > "A control plane is a small web server that holds that right instead."
- Creating a draft changes nothing in Google Ads.
  > "The response had a draft ID, a one-time CONFIRM code and a 30-minute expiry, and nothing changed in Google Ads."
- The one real change was made once and read back from Google Ads.
  > "The server changed the budget once, and I read the campaign back from Google Ads: $1.10."
- The tests failed on the original code and pass on the fixed code.
  > "On the original code 2 of 23 checks passed. On the fixed code 23 of 23 pass."
- The CONFIRM code no longer comes back in the create-draft response.
  > "The create-draft response no longer contains the CONFIRM code."
- A draft locks after five wrong codes.
  > "A draft is now locked after five wrong codes."
- There is no default budget cap now.
  > "Budget drafts are now refused until I set a cap"
- The guard took its days from my computer's clock, not the account's time zone.
  > "Google counts days in the account's time zone (America/Chicago here), and my computer's clock was several hours ahead"
- A bot may hold the proposer token and must never hold the approver token.
  > "A bot may hold the proposer token, and it must never hold the approver token."
- I did not use the bot-calls-the-server design.
  > "My first design had a bot call the server on a schedule, and I did not use it."

## Outcome
A tested control plane with an audit trail of every change, a lockout after five wrong codes, a required budget cap and a limit on changes per day, a guard that counts days in the account's time zone, and two tokens that separate proposing from approving.

## Caveats
A bot with the proposer token can still create drafts, so it could flood me with them. The fixes were tested with fake data, and my live checks of the fixed server never confirmed a draft. The spend guard, create-draft and right-code screenshots are from before the fixes: the guard showed the last full day as today, and the draft response carried the code.
