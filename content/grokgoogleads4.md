---
title: "Google Ads with Grok"
part: 4
description: "Read the search terms on a campaign, get ranked recommendations from the control plane, turn them into drafts, and see what they found on my own small campaign"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads4/posts-meta.svg"
tags: "grok, google-ads, recommendations, search-terms, agency, automation"
hidden: false
slug: "grokgoogleads4"
---

# Part 4: search terms and recommendations

I added two reports to the control plane from [Part 2](/posts/grokgoogleads2/): search terms and ranked recommendations. I ran both on my own small campaign, Search - Game Night. The code is at the end of this post.

## Read the search terms

A search term is the exact words someone typed into Google before they saw my ad. Wasted spend often hides there. The control plane returns the report at `/v1/search_terms`, and Grok can ask for it as the tool `search_term_report`.

![](assets/images/grokgoogleads4/p4-01-search-terms.webp)
*I called `/v1/search_terms?days=7` and got the eight search terms that cost the most*

## Ask for recommendations

`/v1/recommend` ranks suggestions from the campaign reports. It applies three rules:

- A campaign that spent a lot with no conversions gets a suggested pause.
- With the default limits, a cost per conversion above $40 on at least $100 of spend gets a suggested budget cut of 20%.
- Expensive keywords or search terms get a note that suggests a negative keyword, which is a word I tell Google never to show my ad for.

Only the pause and the budget cut are draftable, which means the control plane can turn them into a draft. The notes are advice: I add negative keywords with the local agent from [Part 1](/posts/grokgoogleads1/).

The default limits suit a larger account, so I lowered them for a campaign that spends $1 a day ([Part 5](/posts/grokgoogleads5/) shows how).

![](assets/images/grokgoogleads4/p4-02-recommend.webp)
*I called `/v1/recommend` with the lowered limits: three notes, nothing draftable, and a warning that no conversions are recorded*

## Turn suggestions into drafts

Adding `materialize=true` turns the draftable suggestions into real drafts:

```bash
curl -H "Authorization: Bearer $TOKEN" \
  'http://127.0.0.1:8080/v1/recommend?max_drafts=3&materialize=true'
```

A draft changes nothing in Google Ads. Its CONFIRM code goes to my notification file or webhook, and only the separate approver token can use it ([Part 2](/posts/grokgoogleads2/)). Nothing is changed through the control plane until I send a CONFIRM code. The local agent from Part 1 does not go through the control plane, so it can change the account without one.

![](assets/images/grokgoogleads4/p4-03-materialize-drafts.webp)
*I ran it with `materialize=true` and no draft was created, because no rule proposed a write*

## Run it on my campaign

Search - Game Night spends $1 a day, with one ad group and five keywords. In the seven days to 13 December it had 715 impressions, 43 clicks and $7.12 of spend, with no conversions. Google reports impressions late, so they differed by a few between my runs (709, 712 and 715), as [Part 3](/posts/grokgoogleads3/) explains. Clicks and cost did not move.

One keyword did all the work: the broad-match "games to play with family over video call" got all 43 clicks. The other four had none. The search-term report shows what that keyword really matched:

| Search term | Clicks | Cost |
|-------------|--------|------|
| tech play games | 4 | $0.70 |
| houma city | 4 | $0.53 |
| online game | 2 | $0.42 |
| game | 1 | $0.23 |
| iphone game | 1 | $0.23 |
| best game for android | 1 | $0.22 |
| games to play | 1 | $0.22 |
| you game | 1 | $0.21 |

These eight terms account for 15 of the 43 clicks and $2.76 of the $7.12.

The recommend endpoint returned notes for negative keywords on "tech play games" and "houma city", a note to review the broad keyword, and a warning that 43 clicks with zero conversions probably means conversion tracking is missing. Nothing was draftable: the screenshot says the only rules that propose a write need about $15 of spend, and the campaign had spent $7.12.

My bot said nearly the same in its daily digest. Its own `recommend` report proposed nothing, because it does not have my lowered limits, so it worked from the digest. When I asked it to pause the campaign, it refused and wrote a proposal instead.

The reports cannot judge intent. "houma city" is plainly off-topic, but "games to play" looks like exactly what the ad is for, and a report cannot tell the difference. So I approve every change.

The two flagged terms cost $1.23 in a week, so this case is a rehearsal. As of 15 December 2026, I have added "houma city" and "tech play games" as exact-match negative keywords, by calling the local agent's `add_negative_keywords` function from Python ([Part 1](/posts/grokgoogleads1/)). I have not applied any other suggestion, and I have not touched the broad keyword.

## Who does what

![](assets/images/grokgoogleads4/p4-04-hybrid-raci.webp)
*Who does what when a bot and an agency share an account. In my case the agency is also me.*

- The agency plans the strategy and creative, runs the monthly experiments and adds negatives in bulk. I sign off on each.
- The bot watches: it sends the daily digest and runs the spend guard.
- I apply the changes to budget and status. The bot only proposes them.

## Series

- [Part 1](/posts/grokgoogleads1/): the local agent that answers questions about my account
- [Part 2](/posts/grokgoogleads2/): the control plane, with drafts and CONFIRM codes
- [Part 3](/posts/grokgoogleads3/): a record that survives restarts, alerts and Docker
- Part 4: recommendations from search terms (this post)
- [Part 5](/posts/grokgoogleads5/): a real account and a read-only bot

## The code

`control_plane/recommend.py` is copied unchanged from the file that I ran. It reads the account through `bot/google_ads_ops.py` and takes its spending limits from the `RECOMMEND_*` settings that [Part 5](/posts/grokgoogleads5/) lowers for a small account. I ran it on Python 3.14 against my real account with the read-only login, through `/v1/recommend`.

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

    Lower the informational ones for a small account. Keep RECOMMEND_MIN_CAMPAIGN_WASTE and
    RECOMMEND_BUDGET_TRIM_* high: they are the two rules that propose draftable writes
    (pause a campaign, trim a budget by 20%).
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

**Next:** [Part 5](/posts/grokgoogleads5/) goes live on my real account with a read-only bot, and it ends with what is left.
