---
title: "Grok Google Ads Bot"
part: 4
description: "Search terms, ranked recommendations that can become CONFIRM drafts, a case study on my own campaign, and who does what when a bot and an agency share an account"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads4/posts-meta.svg"
tags: "grok, google-ads, recommendations, search-terms, agency, automation"
hidden: false
slug: "grokgoogleads4"
---

# Part 4: recommendations, search terms, and working with an agency

**Part 4 of 5.** Previous: [Part 3](/posts/grokgoogleads3/) · Next: [Going live](/posts/grokgoogleads5/).

The code for this post is at the end, in the section called **The code**.

Part 4 is where the control plane starts **suggesting work**: ranked ideas for what to change. Nothing is changed until you send a CONFIRM code.

## Search terms

![](assets/images/grokgoogleads4/p4-01-search-terms.png)
*`GET /v1/search_terms?days=7` on my real campaign: the eight search terms that cost the most.*

A search term is the exact words someone typed into Google before they saw your ad. The report is also available as a Grok tool (`search_term_report`). Search terms are a common place for wasted spend to hide.

## Recommendations (`/v1/recommend`)

![](assets/images/grokgoogleads4/p4-02-recommend.png)
*`GET /v1/recommend` on my real campaign, with its spending limits lowered for a $1 a day account. Three notes (two negative-keyword ideas and one keyword review), nothing draftable, and a warning that no conversions are recorded.*

- A campaign that spent a lot with no conversions → a suggested **pause**  
- A cost per conversion well above average → a suggested **budget cut**  
- Expensive keywords or search terms → **notes** suggesting negative keywords (words you tell Google never to show your ad for) for you, an agency, or the local agent from [Part 1](/posts/grokgoogleads1/) to add  

Nothing is changed. A suggestion is **draftable** when the control plane can turn it into a draft, which is a proposed change that waits for your CONFIRM code. The `draftable` list is the shortlist you could send to `/v1/drafts`.

The spending limits behind these rules suit a bigger account. [Part 5](/posts/grokgoogleads5/) shows how I tuned them for a campaign that spends $1 a day. The "zero conversions" rules also only mean something once conversion tracking is on.

## Turn suggestions into drafts

![](assets/images/grokgoogleads4/p4-03-materialize-drafts.png)
*`materialize=true` turns draftable proposals into real drafts with CONFIRM codes, still with no change to Google Ads. My account had nothing draftable, so no draft was created.*

```bash
curl -H "Authorization: Bearer $TOKEN" \
  'http://127.0.0.1:8080/v1/recommend?max_drafts=3&materialize=true'
```

## Case study: Search - Game Night

I ran the Part 4 tools on my own campaign. It is small, which makes it a fair test. **Search - Game Night** spends $1 a day. It has one ad group, **Free Party Games**, and five keywords, and its ad sends people to my free party-games site. In the seven days to 13 December it had 715 impressions, 43 clicks, and $7.12 of spend, with no conversions. The screenshots above come from this campaign.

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
| Adding negatives | Me: I approve the words, and the local agent adds them ([Part 1, Step 8](/posts/grokgoogleads1/)) |
| Changing a match type | Me. The local agent cannot edit a match type in place, but it can add the new version and pause the old one ([Part 1, Step 9](/posts/grokgoogleads1/)) |
| Conversion tracking | Me, and it comes first |

Three things stood out:

1. **The tools find the pattern fast.** One loose keyword soaked up all the spend and matched queries it should not have.
2. **They cannot judge intent.** "houma city" is plainly off-topic. Others, like "truth or dare game online", look like exactly what the ad is for. The tools cannot tell the difference, and neither can a keyword rule. That is why a human approves every change.
3. **The money is small.** The two terms the tools flagged cost $1.23 in a week, so this case is a rehearsal, not a saving. It shows that the pipeline finds a real problem on a real account and will not act on it without me. When I first wrote this, I had not applied any of the suggestions. Since then I have added the two negatives, "houma city" and "tech play games", as exact-match negative keywords with the local agent ([Part 1, Step 8](/posts/grokgoogleads1/)). I have not touched the broad keyword.

## Who does what: you, the bot, and an agency (RACI)

![](assets/images/grokgoogleads4/p4-04-hybrid-raci.png)
*Who owns what when bot + human/agency share an account. In my case study above, "You" and "Agency" are both me.*

| Work | You | Bot | Agency |
|------|-----|-----|--------|
| Strategy / creative | A | — | R/C |
| Daily digest / guard | I | R | I |
| Budget / status | **A/R: I apply it** | C: proposes | C |
| Search-term negatives | A | C: proposes | R bulk |
| Monthly experiments | A | I | R |

R = does the work, A = signs off, C = is consulted, I = is kept informed.

> Agency plans. Bot watches. You apply the changes.

## Series map

![](assets/images/grokgoogleads4/p4-05-series-map.png)
*The five parts at a glance.*

| Part | You can… |
|------|----------|
| [1](/posts/grokgoogleads1/) | Ask Grok about your account in plain English |
| [2](/posts/grokgoogleads2/) | Make changes wait for a CONFIRM code |
| [3](/posts/grokgoogleads3/) | Keep a record that survives restarts, send alerts, and run it in Docker |
| **4** | Get ranked suggestions without anything being changed automatically |
| [5](/posts/grokgoogleads5/) | Run it on a real account with a read-only Grok Bot |

## What I did *not* automate

Ad creative tests, landing-page improvements, automatic bidding for return on ad spend, and bids with no upper limit. Those stay with a human (or an agency) on purpose.

## Closing

Grok reasons. Tools fetch. SQLite remembers. Alerts tell you. Recommendations suggest. **You still decide every dollar that moves.**

## The code

`control_plane/recommend.py` is copied unchanged from the file that I ran. It reads the account through `bot/google_ads_ops.py` and takes its spending limits from the `RECOMMEND_*` settings that [Part 5](/posts/grokgoogleads5/) describes. I ran it on Python 3.14 against my real account with the read-only login, through `/v1/recommend`.

### `control_plane/recommend.py`

The rules that turn performance, keyword, and search-term numbers into ranked suggestions.

```python
"""Phase 4: turn guard/search-term signals into draft proposals (never auto-execute)."""

from __future__ import annotations

import os
from typing import Any

from bot import google_ads_ops as ops


def _num(name: str, default: float) -> float:
    """Read a numeric threshold from the environment; fall back to the default."""
    try:
        return float(os.getenv(name, "").strip() or default)
    except ValueError:
        return default


def thresholds() -> dict[str, float]:
    """Spend thresholds, in account currency over 7 days. Defaults suit a bigger account.

    Lower the informational ones for a small account. Keep RECOMMEND_MIN_CAMPAIGN_WASTE high:
    it is the only rule that proposes a draftable write (pause a campaign).
    """
    return {
        "campaign_waste": _num("RECOMMEND_MIN_CAMPAIGN_WASTE", 15),  # pause proposal (draftable)
        "keyword_waste": _num("RECOMMEND_MIN_KEYWORD_WASTE", 40),  # note only
        "term_waste": _num("RECOMMEND_MIN_TERM_WASTE", 15),  # negative-keyword note only
        "trim_cpa": _num("RECOMMEND_BUDGET_TRIM_CPA", 40),  # budget trim (draftable)
        "trim_spend": _num("RECOMMEND_BUDGET_TRIM_MIN_SPEND", 100),
        "tracking_min_clicks": _num("RECOMMEND_NO_TRACKING_MIN_CLICKS", 20),
    }


def build_recommendations(max_drafts: int = 3) -> dict[str, Any]:
    """Produce ranked draft *proposals* from performance + search terms + keywords."""
    max_drafts = max(1, min(int(max_drafts), 5))
    th = thresholds()
    guard_like: list[dict[str, Any]] = []
    proposals: list[dict[str, Any]] = []

    perf7 = ops.get_campaign_performance(days=7)
    if not perf7.get("ok"):
        return {"ok": False, "error": perf7.get("error"), "proposals": []}

    # Zero conversions everywhere usually means conversion tracking is missing, not that
    # nothing converts. Say so, because every "zero-conversion" rule below depends on it.
    rows7 = perf7.get("results") or []
    clicks7 = sum(float(r.get("clicks") or 0) for r in rows7)
    conv7 = sum(float(r.get("conversions") or 0) for r in rows7)
    if clicks7 >= th["tracking_min_clicks"] and conv7 == 0:
        guard_like.append(
            {
                "code": "no_conversions_recorded",
                "clicks_7d": clicks7,
                "note": "0 conversions on this many clicks: check conversion tracking before "
                "treating any spend as wasted",
            }
        )

    # Zero-conversion campaign sinks
    for row in perf7.get("results") or []:
        cost = float(row.get("cost") or 0)
        conv = float(row.get("conversions") or 0)
        if cost >= th["campaign_waste"] and conv == 0 and row.get("id"):
            proposals.append(
                {
                    "priority": 90,
                    "reason": f"7d cost {cost:.2f} with 0 conversions",
                    "action": "set_campaign_status",
                    "args": {"campaign_id": str(row["id"]), "status": "PAUSED"},
                    "preview": f"Pause {row.get('name')} (id {row['id']}) — zero-conv sink",
                }
            )
            guard_like.append({"code": "zero_conv_campaign", "name": row.get("name"), "cost": cost})

    # High-cost low-conv keywords → informational only (pause keyword not allow-listed yet)
    kw = ops.keyword_performance(days=7, limit=20)
    if kw.get("ok"):
        for row in kw.get("results") or []:
            cost = float(row.get("cost") or 0)
            conv = float(row.get("conversions") or 0)
            if cost >= th["keyword_waste"] and conv == 0:
                proposals.append(
                    {
                        "priority": 70,
                        "reason": f"keyword cost {cost:.2f}, 0 conv",
                        "action": "note_only",
                        "args": {
                            "campaign": row.get("campaign"),
                            "keyword": row.get("keyword"),
                            "match_type": row.get("match_type"),
                        },
                        "preview": (
                            f"Review/pause keyword '{row.get('keyword')}' "
                            f"in {row.get('campaign')} (not auto-drafted; add negative manually)"
                        ),
                    }
                )

    # Search terms: expensive non-converting queries → suggest negatives (note/draft metadata)
    st = ops.search_term_report(days=7, limit=25)
    if st.get("ok"):
        for row in st.get("results") or []:
            cost = float(row.get("cost") or 0)
            conv = float(row.get("conversions") or 0)
            term = row.get("search_term") or ""
            if cost >= th["term_waste"] and conv == 0 and term:
                proposals.append(
                    {
                        "priority": 80,
                        "reason": f"search term cost {cost:.2f}, 0 conv",
                        "action": "add_negative_keyword_note",
                        "args": {
                            "campaign_id": row.get("campaign_id"),
                            "campaign": row.get("campaign"),
                            "search_term": term,
                            "suggested_match": "EXACT",
                        },
                        "preview": (
                            f"Add negative EXACT '{term}' on {row.get('campaign')} "
                            f"(draft note — confirm path can be extended)"
                        ),
                    }
                )

    # Budget trim suggestion on expensive moderate performers (optional)
    for row in perf7.get("results") or []:
        cost = float(row.get("cost") or 0)
        conv = float(row.get("conversions") or 0)
        cpa = (cost / conv) if conv else None
        if cpa and cpa > th["trim_cpa"] and cost >= th["trim_spend"] and row.get("id"):
            # Suggest -20% budget as draftable action
            camps = ops.list_campaigns()
            current = next(
                (c for c in (camps.get("campaigns") or []) if c["id"] == str(row["id"])),
                None,
            )
            if current:
                new_b = round(float(current["daily_budget"]) * 0.8, 2)
                if new_b > 0:
                    proposals.append(
                        {
                            "priority": 60,
                            "reason": f"7d CPA {cpa:.2f} elevated vs spend {cost:.2f}",
                            "action": "update_campaign_budget",
                            "args": {
                                "campaign_id": str(row["id"]),
                                "daily_budget": new_b,
                            },
                            "preview": (
                                f"Trim {row.get('name')} budget "
                                f"{current['daily_budget']} → {new_b} (−20%)"
                            ),
                        }
                    )

    proposals.sort(key=lambda p: p["priority"], reverse=True)

    # Dedupe by preview
    seen: set[str] = set()
    unique: list[dict[str, Any]] = []
    for p in proposals:
        key = p["preview"]
        if key in seen:
            continue
        seen.add(key)
        unique.append(p)

    draftable = [
        p
        for p in unique
        if p["action"] in {"set_campaign_status", "update_campaign_budget"}
    ][:max_drafts]

    return {
        "ok": True,
        "signals": guard_like,
        "all_proposals": unique[:15],
        "draftable": draftable,
        "note": "draftable items can be POSTed to /v1/drafts; others are human review notes",
    }
```
