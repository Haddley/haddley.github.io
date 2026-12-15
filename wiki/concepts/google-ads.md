---
type: concept
slug: google-ads
title: "Google Ads with Grok"
description: "I built a local Grok agent, a confirm-before-change control plane, and a read-only bot in Grok Bot for one small Google Ads campaign, and tested each limit instead of trusting it."
posts: [grokgoogleads5, grokgoogleads4, grokgoogleads3, grokgoogleads2, grokgoogleads1, grokgoogleadsprivacy]
status: current
checked: "2026-12-15"
manual: true
---

**Summary.** Over five posts I connected Grok to a real Google Ads account three ways: a local agent whose tools can change the account, a control plane that holds changes as drafts until a CONFIRM code, and a bot in Grok Bot that only reads. The lasting design is the read-only login that Google enforces, with me applying changes. The control plane is a tested building block that separates proposing from approving.

## The idea
- A local agent with write tools has no second check, so it needs a limit that does not depend on instructions.
- A control plane separates proposing a change from approving it, with a second token that only a human holds and a code that goes to a channel the proposer cannot read.
- A read-only login is the limit that holds, and a validate-only request tests it without changing anything.
- Google counts days in the account's time zone, so a guard that uses my computer's date is wrong for part of every day.
- A small campaign makes every result a rehearsal, not a saving.

## Claims
- The local agent changes the account directly.
  > "A human decides what changes, with one exception: the local agent changes the account directly when I ask it to, with no CONFIRM code." — grokgoogleads1
- The control plane is separate on purpose, and nothing calls it.
  > "I have not wired either AI piece to it." — grokgoogleads2
- I tested each fix against the original code.
  > "I wrote a test for each one, ran the tests against my code as it stood, and then fixed the code." — grokgoogleads2
- A refused code was not recorded in the SQLite store until a review found it.
  > "The SQLite store that I first built in this post lost the audit row for a refused code and for an expired draft, because an error that I raised inside the database block rolled the write back." — grokgoogleads3
- The recommendation case is a rehearsal.
  > "The two terms the reports flagged cost $1.23 in a week, so this case is a rehearsal, not a saving." — grokgoogleads4
- Google refused one kind of change from the read-only key.
  > "I tested that level with one kind of change, a campaign update, and Google refused it." — grokgoogleads5
- A script checks any read-only key.
  > "It exits with 0 only when the admin key is accepted and the read-only key is refused for permission." — grokgoogleads5
- The bot cannot rely on its own rules.
  > "A model can ignore its rules, so they are not the protection." — grokgoogleads5
- There is no read-only Google Ads scope.
  > "Google offers no read-only scope for the Google Ads API, so the bot uses the same adwords scope." — grokgoogleadsprivacy

## Where the posts differ
- Parts 2 to 4 rely on a confirmation step, and Part 5 relies on a limit that Google enforces.
  > "A bot may hold the proposer's token. It must never hold the approver's token." — grokgoogleads2
  > "A model can ignore its rules, so they are not the protection." — grokgoogleads5
- Part 1's local agent writes at once, and Part 4 only suggests.
  > "There is no second step in the code. When Grok decides to call one of these tools, the change happens in Google Ads at once." — grokgoogleads1
  > "Nothing is changed through the control plane until you send a CONFIRM code." — grokgoogleads4

## What I concluded
Give a bot only what a credential allows, and test that limit with a request that cannot change anything. Keep the confirmation step as a building block, keep the approver's token away from every bot, and keep checking the code against the real account, because it found a time-zone bug that the tests had not.
