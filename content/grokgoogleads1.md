---
title: "Grok Google Ads Bot"
part: 1
description: "Build a local Grok bot that manages Google Ads via tool calling — list campaigns, performance, keywords, pause and budget — with screenshots from a real run"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads1/posts-meta.svg"
tags: "grok, xai, google-ads, agents, function-calling"
hidden: false
slug: "grokgoogleads1"
---

# Phase 1: a local Grok bot that talks to Google Ads

**Part 1 of 5.** Next: [Phase 2](/posts/grokgoogleads2/) · [Phase 3](/posts/grokgoogleads3/) · [Phase 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

## Summary

This series builds a small bot that uses Grok, xAI's AI model, to look after one Google Ads campaign. You ask in plain English, Grok calls tools that read the account, and a human decides what changes. I ran every step myself, first on demo data and then on my real account.

| Post | What it adds |
|------|--------------|
| **1** | A command-line bot: ask Grok about your campaigns, performance, and keywords |
| [2](/posts/grokgoogleads2/) | A "control plane": a small server that holds the write rights, where every change is a draft that needs a `CONFIRM` code |
| [3](/posts/grokgoogleads3/) | A durable audit log, notifications, and a Docker setup |
| [4](/posts/grokgoogleads4/) | Ranked recommendations from search terms, with a case study on my own campaign |
| [5](/posts/grokgoogleads5/) | A real Google Ads account, and a Grok Bot that reads it on a schedule with a read-only key |

**What you need:** a Mac or Linux computer with Python 3.10 to 3.13, an xAI API key, a Google Ads account, and a Google Cloud project. The Grok Bot in Part 5 is part of xAI's Premium subscription (see my [Grok Bot posts](/posts/grokbot/)).

**What to expect:** my campaign spends $1 a day, so this is about checking that the machinery works, not about saving money. The numbers and screenshots are real, but they come from one small account, so they may not carry over to yours.

## This post: Phase 1

A command-line bot that takes plain-English requests. Grok calls structured **tools** (list campaigns, performance, keywords, pause, budget), and the bot returns numbers from Google Ads, or **demo data** while you wire up credentials.

Phase 1 is the foundation. Phase 2 adds always-on digests and a human `CONFIRM` step for money moves.

![](assets/images/grokgoogleads1/roadmap-phases.png)
*Roadmap: this post is Phase 1 — the local bot.*

## Architecture (Phase 1)

```text
You (terminal)
   → Grok (xAI chat + function calling)
        → tool schemas
             → Google Ads API ops
                  → live Ads API   OR   demo data if DEMO_MODE=1
```

![](assets/images/grokgoogleads1/architecture-overview.png)
*Full stack sketch. Phase 1 uses You → Grok → tools → Ads API.*

## Screenshot honesty

Steps 1 to 7 use **demo data** on purpose. The capture script turns on two switches and blanks the xAI key. That way every picture can be repeated exactly, and no key can end up in one:

| Switch | Meaning |
|--------|---------|
| `DEMO_MODE=1` | Ads tools return synthetic account data |
| `FORCE_DEMO_ROUTER=1` | An offline router stands in for Grok's function calling |

The demo account is called 847-293-3053. It is made up. That number is also the `ocid` in the web address of my real account, which I mistook for a customer ID (see the Watch it box in Step 2).

[Part 5](/posts/grokgoogleads5/) connects the real thing.

Companion repo layout lives under a `google-ads/` project with `bot/`, `scripts/capture_screenshots.py`, and a Phase 2 `control_plane/`.

## Step 1 — Scaffold

![](assets/images/grokgoogleads1/p1-01-project-scaffold.png)
*Repo layout after Phase 1 scaffolding.*

| File | Job |
|------|-----|
| `bot/main.py` | Rich CLI loop |
| `bot/grok_client.py` | xAI OpenAI-compatible client + tool loop |
| `bot/tools.py` | Function schemas Grok can call |
| `bot/google_ads_ops.py` | Ads API ops (demo-aware) |
| `bot/demo_data.py` | Synthetic campaigns for offline runs |
| `bot/demo_router.py` | Offline NL → tools when no xAI key |

```bash
cd google-ads
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

> **Python tip:** On very new Python (3.14+), `google-ads` may not publish wheels yet. Demo mode still runs. For live Ads API, use Python 3.10–3.13 until Google ships a matching build.

My Mac defaults to Python 3.15, so the `.venv` above could not install `google-ads`. I built a second environment on Python 3.12 instead:

```bash
python3.12 -m venv .venv312
source .venv312/bin/activate
pip install -r requirements.txt
```

![](assets/images/grokgoogleads1/live-01-python312-venv.png)
*Python 3.12 venv: `google-ads` 35.2.0 installs and `GoogleAdsClient` imports.*

## Step 2 — Configure environment

![](assets/images/grokgoogleads1/p1-02-env-config.png)
*`.env` shape (secrets redacted).*

```env
XAI_API_KEY=xai-...          # from https://console.x.ai
XAI_MODEL=grok-4
GOOGLE_ADS_CUSTOMER_ID=1234567890   # the 10-digit ID from the account picker, NOT the ocid in the URL
GOOGLE_ADS_YAML=./google-ads.yaml
DEMO_MODE=0                  # 1 for offline screenshots / CI
FORCE_DEMO_ROUTER=0          # 1 only when you lack an xAI key
```

### Live Google Ads credentials

1. Enable **Google Ads API** on a Google Cloud project  
2. Create OAuth client type **Desktop** in that same project  
3. Apply for **Explorer** access on the project's Google Ads API Overview page, which production accounts need  
4. Run `python scripts/generate_google_ads_yaml.py`  

That writes gitignored `google-ads.yaml` with a refresh token. If you reach the account only through a manager account, set `login_customer_id`; otherwise leave it blank.

> **Update:** an earlier version of this list had a step "copy a developer token from the Google Ads API Center". Google ended developer tokens on 9 September 2026, so that step no longer exists. [Part 5](/posts/grokgoogleads5/) tells the story.

:::watch-it The number in the URL is not your customer ID
I first used `ocid=8472933053` from the Google Ads web address as my customer ID. That was wrong: `ocid` is an internal number. The real customer ID is the 10-digit number in the account picker and in the browser tab title, and the API wants it without dashes.
:::

Docs: [Google Ads API](https://developers.google.com/google-ads/api/docs/start) · [xAI function calling](https://docs.x.ai/developers/tools/function-calling)

## Step 3 — Tools Grok can call

![](assets/images/grokgoogleads1/p1-08-tool-catalog.png)
*Tool catalog exposed to the model.*

Each tool is a thin wrapper: validate args → call Ads (or demo) → return JSON. The system prompt tells Grok to report only what the tools return. That is an instruction, not a guarantee, so check any number that matters.

## Step 4 — List campaigns

```bash
python -m bot.main
```

![](assets/images/grokgoogleads1/p1-03-list-campaigns.png)
*“list my campaigns and status” against the demo account.*

You should see ids, names, status, channel, and daily budget. In live mode the same tool hits GAQL against your real customer.

## Step 5 — Performance

![](assets/images/grokgoogleads1/p1-04-performance-7d.png)
*Seven-day performance table with totals and CPA.*

Try: “How did we perform last 7 days?” or “Performance last 30 days.”

## Step 6 — Keyword cost sinks

![](assets/images/grokgoogleads1/p1-05-keyword-performance.png)
*Top keywords by cost — notice zero-conversion spend candidates.*

This is a check people do by hand every week. The bot does it in one prompt.

## Step 7 — Mutate carefully (Phase 1 style)

Phase 1 allows direct tool mutations from chat (you are sitting at the keyboard). Phase 2 will **remove** unattended writes.

### Pause a campaign

![](assets/images/grokgoogleads1/p1-06-pause-campaign.png)
*Pause Competitor Conquest — ENABLED → PAUSED, then re-list.*

### Raise a budget

![](assets/images/grokgoogleads1/p1-07-budget-update.png)
*Daily budget Generic - NonBrand 120 → 150.*

Hard cap in code: refuse single budgets over 10,000 account currency units.

## Step 8 — Going live

Everything above ran on demo data. Connecting a real Google Ads account was a story of its own, because several of my setup notes were out of date. So it has its own post: [Part 5](/posts/grokgoogleads5/). It covers the manager account I did not need, the developer token that no longer exists, Google Cloud's Explorer access, the refresh token, and the first real call.

## What Phase 1 does *not* solve

| Gap | Why |
|-----|-----|
| Runs while laptop is closed | No scheduler yet |
| Safe unattended writes | Chat user = implicit approve |
| Anomaly paging | No `/v1/guard` yet |
| Team audit trail | No control-plane log yet |

That’s [Phase 2](/posts/grokgoogleads2/).

## Go-live checklist (Phase 1)

How each item went is in [Part 5](/posts/grokgoogleads5/).

- [x] Python 3.10–3.13 venv (for live `google-ads` package) — done, Python 3.12  
- [x] `XAI_API_KEY` from console.x.ai — done, verified with a live call  
- [x] Google Ads API enabled + Desktop OAuth client + Explorer access (no developer token or manager account needed)  
- [x] Generate `google-ads.yaml` via the OAuth helper script — done, then `chmod 600`  
- [x] `DEMO_MODE=0` and `FORCE_DEMO_ROUTER=0`  
- [x] `python -m bot.main` → list campaigns matches Ads UI — done, including a removed campaign the web page hides  
- [ ] Try one tiny budget edit you can reverse  

## Next

[Phase 2](/posts/grokgoogleads2/) adds the control plane and the `CONFIRM` step. The summary at the top of this post lists all five parts.

*Screenshots captured from a real run of the companion repo. The `p1-*` shots use the demo pipeline. The one `live-*` shot (Python 3.12) is from my real Mac. The real-account screenshots are in [Part 5](/posts/grokgoogleads5/).*
