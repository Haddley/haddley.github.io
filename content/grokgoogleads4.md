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

**Part 4 of 4.** Previous: [Phase 3](/posts/grokgoogleads3/).

Phase 4 is where the night watch starts **suggesting work**—still without spending a dollar until you CONFIRM.

## Search terms

![](assets/images/grokgoogleads4/p4-01-search-terms.png)
*`GET /v1/search_terms` — queries that triggered ads, ranked by cost.*

Also exposed as a Grok tool (`search_term_report`). Classic wasted-spend hiding place.

## `/v1/recommend`

![](assets/images/grokgoogleads4/p4-02-recommend.png)
*Ranked proposals from performance, keywords, and search terms.*

- Zero-conversion campaign sinks → draftable **pause**  
- Elevated CPA → draftable **budget trim**  
- Expensive keywords / search terms → **notes** for human/agency negatives  

Nothing executes. `draftable` is a shortlist for `/v1/drafts`.

## Materialize drafts

![](assets/images/grokgoogleads4/p4-03-materialize-drafts.png)
*`materialize=true` creates real drafts with CONFIRM tokens — still no Ads mutation.*

```bash
curl -H "Authorization: Bearer $TOKEN" \
  'http://127.0.0.1:8080/v1/recommend?max_drafts=3&materialize=true'
```

## Hybrid agency RACI

![](assets/images/grokgoogleads4/p4-04-hybrid-raci.png)
*Who owns what when bot + human/agency share an account.*

| Work | You | Bot | Agency |
|------|-----|-----|--------|
| Strategy / creative | A | — | R/C |
| Daily digest / guard | I | R | I |
| Budget / status | **A via CONFIRM** | R draft/execute | C |
| Search-term negatives | A | C propose | R bulk |
| Monthly experiments | A | I | R |

> Agency as brain. Bot as hands and night watch. CONFIRM as the handshake.

## Series map

![](assets/images/grokgoogleads4/p4-05-series-map.png)
*Four parts end-to-end.*

| Part | You can… |
|------|----------|
| [1](/posts/grokgoogleads1/) | Chat with Grok tools over Ads |
| [2](/posts/grokgoogleads2/) | Gate writes with CONFIRM; schedule digests |
| [3](/posts/grokgoogleads3/) | Run it on a box with disk + Slack |
| **4** | Get ranked next actions without auto-spend |

## What we did *not* automate

Creative testing, landing-page CRO, permanent auto-ROAS, unbounded bids. Those stay human (or agency) on purpose.

## Closing

Grok reasons. Tools fetch. SQLite remembers. Notify pages you. Recommend proposes. **You still own every dollar that moves.**
