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
checked: "2026-12-15"
source_hash: "987df350dc37"
generated_by: manual
---

**Summary.** I added search terms and ranked recommendations to the control plane, ran them on my own small campaign as a case study, and wrote down who does what when a bot and an agency share an account. The money involved is small, so the case is a rehearsal, not a saving.

## What I did
- I read the search-term report and the recommend endpoint on my real campaign.
- I lowered the recommendation limits for a campaign that spends $1 a day.
- I compared what the endpoint and the bot said about the same week.
- I wrote a RACI table for a bot, a human and an agency.

## Claims
- Two recommendation rules can create draftable writes: a pause and a budget cut.
  > "With the default limits, a cost per conversion above $40 on at least $100 of spend → a suggested budget cut of 20%"
- The eight terms in the table account for a third of the clicks.
  > "These eight terms account for 15 of the 43 clicks and $2.76 of the $7.12."
- Impressions differed slightly between runs because Google reports them late.
  > "Google reports impressions late, so they differed by a few between my runs (709, 712, and 715), as Part 3 explains."
- The reports cannot judge intent, so a human approves every change.
  > "They cannot judge intent."
- The case is a rehearsal, not a saving.
  > "The two terms the reports flagged cost $1.23 in a week, so this case is a rehearsal, not a saving."
- Nothing changes through the control plane without a CONFIRM code.
  > "Nothing is changed through the control plane until you send a CONFIRM code."
- I applied only the two negative keywords.
  > "I have not applied any other suggestion, and I have not touched the broad keyword."

## Outcome
Ranked suggestions that never act on their own, and a case study that shows the pipeline finds a real problem on a small account.

## Caveats
With no conversion tracking, zero conversions means not measured. The limits are tuned for a $1 a day campaign, and the defaults suit a larger account.
