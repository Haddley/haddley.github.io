---
type: post
slug: grokgoogleads4
title: "Google Ads with Grok (Part 4)"
date: "2026-12-14"
series: Google Ads with Grok
part: 4
builds_on: [grokgoogleads3]
topics: [search-terms, recommendations, raci, case-study]
tools: [Google Ads API, FastAPI, Python]
status: current
checked: "2026-12-16"
source_hash: "f77004ae30d2"
generated_by: manual
---

**Summary.** I added a search-term report and ranked recommendations to the control plane, ran them on my own small campaign that spends $1 a day, and showed how draftable suggestions become drafts that wait for a CONFIRM code. Nothing was draftable on this campaign, so the case is a rehearsal rather than a saving.

## What I did
- I called the search-term report for the last seven days on my real campaign.
- I called the recommend endpoint with its limits lowered for a $1 a day campaign, and with `materialize=true`.
- I compared what the endpoint and my bot said about the same week.
- I added the two flagged negative keywords with the local agent.
- I wrote three plain lines on who does what when a bot and an agency share an account.

## Claims
- A search term is the exact words typed into Google before the ad was shown.
  > "A search term is the exact words someone typed into Google before they saw my ad."
- Only two recommendation rules can create drafts: a pause and a budget cut.
  > "Only the pause and the budget cut are draftable, which means the control plane can turn them into a draft."
- With the default limits, the budget cut needs a cost per conversion above $40 on at least $100 of spend.
  > "With the default limits, a cost per conversion above $40 on at least $100 of spend gets a suggested budget cut of 20%."
- Nothing changes through the control plane without a CONFIRM code.
  > "Nothing is changed through the control plane until I send a CONFIRM code."
- The eight terms in the table account for about a third of the clicks.
  > "These eight terms account for 15 of the 43 clicks and $2.76 of the $7.12."
- Impressions differed slightly between runs because Google reports them late.
  > "Google reports impressions late, so they differed by a few between my runs (709, 712 and 715)"
- Nothing was draftable on this campaign because the rules need more spend than it had.
  > "Nothing was draftable: the screenshot says the only rules that propose a write need about $15 of spend, and the campaign had spent $7.12."
- The reports cannot judge intent, so I approve every change.
  > "The reports cannot judge intent."
- The case is a rehearsal because the flagged terms cost little.
  > "The two flagged terms cost $1.23 in a week, so this case is a rehearsal."
- I applied only the two negative keywords.
  > "I have not applied any other suggestion, and I have not touched the broad keyword."

## Outcome
Ranked suggestions that never act on their own, and a case study showing that the reports find a real problem on a small account.

## Caveats
With no conversion tracking, zero conversions means not measured. The limits are lowered for a $1 a day campaign, and the defaults suit a larger account. The local agent from Part 1 does not go through the control plane, so it needs no CONFIRM code.
