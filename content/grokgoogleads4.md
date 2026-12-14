---
title: "Grok Google Ads Bot"
part: 4
description: "Search terms, ranked recommendations that materialize CONFIRM drafts, and a hybrid agency RACI so the bot stays hands-and-night-watch"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads4/posts-meta.svg"
tags: "grok, google-ads, recommendations, search-terms, agency, automation"
hidden: false
slug: "grokgoogleads4"
---

# Phase 4: recommendations, search terms, and the hybrid agency model

**Part 4 of 5.** Previous: [Phase 3](/posts/grokgoogleads3/) · Next: [Going live](/posts/grokgoogleads5/).

Phase 4 is where the night watch starts **suggesting work**—still without spending a dollar until you CONFIRM.

## Search terms

![](assets/images/grokgoogleads4/p4-01-search-terms.png)
*`GET /v1/search_terms?days=7` on my real campaign: the eight queries that cost the most, from the ones that triggered the ad.*

Also exposed as a Grok tool (`search_term_report`). A common place for wasted spend to hide.

## `/v1/recommend`

![](assets/images/grokgoogleads4/p4-02-recommend.png)
*`GET /v1/recommend` on my real campaign, with thresholds lowered for a $1 a day account. Three notes (two negative-keyword ideas and one keyword review), nothing draftable, and a warning that no conversions are recorded.*

- Zero-conversion campaign sinks → draftable **pause**  
- Elevated CPA → draftable **budget trim**  
- Expensive keywords / search terms → **notes** for human/agency negatives  

Nothing executes. `draftable` is a shortlist for `/v1/drafts`.

The thresholds behind these rules suit a bigger account. [Part 5](/posts/grokgoogleads5/) shows how I tuned them for a campaign that spends $1 a day. The "zero conversions" rules also only mean something once conversion tracking is on.

## Materialize drafts

![](assets/images/grokgoogleads4/p4-03-materialize-drafts.png)
*`materialize=true` turns draftable proposals into real drafts with CONFIRM tokens, still with no Ads change. My account had nothing draftable, so no draft was created.*

```bash
curl -H "Authorization: Bearer $TOKEN" \
  'http://127.0.0.1:8080/v1/recommend?max_drafts=3&materialize=true'
```

## Case study: Search - Game Night

I ran Phase 4 on my own campaign. It is small, which makes it a fair test. **Search - Game Night** spends $1 a day. It has one ad group, **Free Party Games**, and five keywords, and its ad sends people to my free party-games site. In the seven days to 13 December it had about 710 impressions, 43 clicks, and $7.12 of spend, with no conversions. The screenshots above come from this campaign.

**What the tools found.** One keyword did all the work, and the other four had no impressions:

| Keyword | Match | Clicks | Cost |
|---------|-------|--------|------|
| games to play with family over video call | broad | 43 | $7.12 |
| the other four keywords | | 0 | $0.00 |

The search-term report shows what that broad keyword really matched:

| Search term | Clicks | Cost |
|-------------|--------|------|
| tech play games | 4 | $0.70 |
| houma city | 4 | $0.53 |
| online game | 2 | $0.42 |
| game | 1 | $0.23 |
| iphone game | 1 | $0.23 |
| best game for android | 1 | $0.22 |

**What the recommend endpoint said**, with its thresholds lowered for a small account: three notes and no draftable pause. Two notes suggested negative keywords for "tech play games" and "houma city", and one suggested reviewing the broad keyword. It also warned that 43 clicks with zero conversions probably means conversion tracking is missing.

**What the Grok Bot said** in its daily digest was close to the same. It suggested adding "houma city" and "tech play games" as negatives (together they cost $1.23 that week), moving the broad keyword to phrase match, and setting up conversion tracking. When I asked it to pause the campaign, it refused and wrote a proposal instead.

**Who decides what**, with no agency in my case:

| Work | Who |
|------|-----|
| What the ad says, which keywords to bid on | Me |
| Daily digest and spend guard | The Grok Bot |
| Which search terms are junk | Me |
| Adding negatives or changing a match type | Me, in the Google Ads web page. My local agent cannot do these yet |
| Conversion tracking | Me, and it comes first |

Three things stood out:

1. **The tools find the pattern fast.** One loose keyword soaked up all the spend and matched queries it should not have.
2. **They cannot judge intent.** "houma city" is plainly off-topic. Others, like "truth or dare game online", look like exactly what the ad is for. The tools cannot tell the difference, and neither can a keyword rule. That is why a human approves every change.
3. **The money is small.** The two terms the bot flagged cost $1.23 in a week, so this case is a rehearsal, not a saving. It shows that the pipeline finds a real problem on a real account and will not act on it without me. When I wrote this, I had not applied any of the suggestions.

## Hybrid agency RACI

![](assets/images/grokgoogleads4/p4-04-hybrid-raci.png)
*Who owns what when bot + human/agency share an account. In my case study above, "You" and "Agency" are both me.*

| Work | You | Bot | Agency |
|------|-----|-----|--------|
| Strategy / creative | A | — | R/C |
| Daily digest / guard | I | R | I |
| Budget / status | **A via CONFIRM** | R draft/execute | C |
| Search-term negatives | A | C propose | R bulk |
| Monthly experiments | A | I | R |

R = does the work, A = signs off, C = is consulted, I = is kept informed.

> Agency as brain. Bot as hands and night watch. CONFIRM as the handshake.

## Series map

![](assets/images/grokgoogleads4/p4-05-series-map.png)
*The four build phases end-to-end. Part 5 takes them live.*

| Part | You can… |
|------|----------|
| [1](/posts/grokgoogleads1/) | Chat with Grok tools over Ads |
| [2](/posts/grokgoogleads2/) | Gate writes with CONFIRM; schedule digests |
| [3](/posts/grokgoogleads3/) | Run it on a box with disk + Slack |
| **4** | Get ranked next actions without auto-spend |
| [5](/posts/grokgoogleads5/) | Run it on a real account with a read-only Grok Bot |

## What we did *not* automate

Creative testing, landing-page CRO, permanent auto-ROAS, unbounded bids. Those stay human (or agency) on purpose.

## Closing

Grok reasons. Tools fetch. SQLite remembers. Notify pages you. Recommend proposes. **You still own every dollar that moves.**
