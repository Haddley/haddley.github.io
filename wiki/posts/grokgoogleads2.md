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
checked: "2026-12-15"
source_hash: "bec62325ac48"
generated_by: manual
---

**Summary.** I built a control plane: a small web server that turns each change into a draft that waits for a one-time CONFIRM code, with a spend guard and an audit log. A review then found problems. I wrote 23 tests. 2 passed on my original code, and all 23 pass after the fixes, including a second token that only a human holds, so a bot cannot approve its own change.

## What I did
- I booted the server against my real account and read the digest and the guard.
- I created a draft, sent a wrong code, and sent the right code to make a budget change once.
- I read what the server returns and found three problems with giving a bot the token.
- After a review, I wrote tests, ran them on the old code, fixed the code, and ran them again.

## Claims
- The control plane is separate on purpose, but nothing calls it.
  > "I have not wired either AI piece to it."
- Part 2 adds two things and describes a third that I did not use.
  > "Part 2 adds two things, and describes a third that I did not use:"
- I wrote a test for each problem, ran it on the old code, then fixed the code.
  > "I wrote a test for each one, ran the tests against my code as it stood, and then fixed the code."
- The tests failed on the original code and pass now.
  > "2 of 23 checks passed"
- The CONFIRM code goes to the notification channel, not back to the caller.
  > "I fixed this one with two secrets: only the approver's token can confirm, and the code goes to the notification channel, not back to the caller."
- A draft locks after five wrong codes.
  > "A draft is locked after five wrong codes (MAX_WRONG_CODES), in both stores."
- There is no default budget cap now.
  > "There is no default now. The server refuses budget drafts until I set one."
- The guard took its days from my computer's clock, not the account's time zone.
  > "Google counts days in the account's time zone, which is US Central for my account, many hours behind my computer, so for part of every day the two disagree about the date."
- A bot may hold the proposer's token and must never hold the approver's.
  > "A bot may hold the proposer's token. It must never hold the approver's token."

## Outcome
A tested control plane with a record of every attempt, a lockout, caps on budgets and on changes per day, a guard that counts days in the account's time zone, and a second token that separates proposing from approving.

## Caveats
A bot with the proposer's token can still create drafts, read the digest and the audit log, and send notifications, so it could flood me with drafts. The fixes were tested with fake data and with live checks that never confirmed a draft. The guard screenshot and the Step 4 and Step 6 screenshots are from before the fixes.
