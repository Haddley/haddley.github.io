---
title: "Grok Google Ads Bot"
part: 1
description: "Build a local Grok bot that manages Google Ads via tool calling — list campaigns, performance, keywords, pause and budget — with screenshots from a real run"
date: "2025-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads1/posts-meta.svg"
tags: "grok, xai, google-ads, agents, function-calling, python, automation"
hidden: false
slug: "grokgoogleads1"
---

# Phase 1: a local Grok bot that talks to Google Ads

**Part 1 of 4.** Next: [Phase 2](/posts/grokgoogleads2/) · [Phase 3](/posts/grokgoogleads3/) · [Phase 4](/posts/grokgoogleads4/).

A CLI bot that accepts natural-language requests, calls structured **tools** (list campaigns, performance, keywords, pause, budget), and returns numbers from Google Ads — or **demo data** while you wire credentials.

Phase 1 is the foundation. Phase 2 adds always-on digests and a hard human `CONFIRM` gate for money moves.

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

I ran the full setup pipeline and **captured every shot while executing the flows**.

Because live xAI + Google Ads OAuth secrets were not in the environment at capture time, the walkthrough uses:

| Switch | Meaning |
|--------|---------|
| `DEMO_MODE=1` | Ads tools return deterministic synthetic account data |
| `FORCE_DEMO_ROUTER=1` | Offline router stands in for Grok function-calling |

The **tool layer and CLI are real**. Swap in `XAI_API_KEY` + `google-ads.yaml` and turn demo flags off for production.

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

## Step 2 — Configure environment

![](assets/images/grokgoogleads1/p1-02-env-config.png)
*`.env` shape (secrets redacted).*

```env
XAI_API_KEY=xai-...          # from https://console.x.ai
XAI_MODEL=grok-4
GOOGLE_ADS_CUSTOMER_ID=8472933053
GOOGLE_ADS_YAML=./google-ads.yaml
DEMO_MODE=0                  # 1 for offline screenshots / CI
FORCE_DEMO_ROUTER=0          # 1 only when you lack an xAI key
```

### Live Google Ads credentials

1. Enable **Google Ads API** on a Google Cloud project  
2. Create OAuth client type **Desktop**  
3. Copy a **developer token** from Google Ads API Center  
4. Run `python scripts/generate_google_ads_yaml.py`  

That writes gitignored `google-ads.yaml` with a refresh token. If you access the client only via an MCC, set `login_customer_id`.

URL crumbs like `ocid=8472933053&euid=…&__u=…`: keep **`ocid`** as customer id; ignore the rest for API work.

Docs: [Google Ads API](https://developers.google.com/google-ads/api/docs/start) · [xAI function calling](https://docs.x.ai/developers/tools/function-calling)

## Step 3 — Tools Grok can call

![](assets/images/grokgoogleads1/p1-08-tool-catalog.png)
*Tool catalog exposed to the model.*

Each tool is a thin wrapper: validate args → call Ads (or demo) → return JSON. Grok never invents rows when the tool succeeds; the system prompt forbids it.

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

This is where a junior buyer spends time every week. The bot surfaces it in one prompt.

## Step 7 — Mutate carefully (Phase 1 style)

Phase 1 allows direct tool mutations from chat (you are sitting at the keyboard). Phase 2 will **remove** unattended writes.

### Pause a campaign

![](assets/images/grokgoogleads1/p1-06-pause-campaign.png)
*Pause Competitor Conquest — ENABLED → PAUSED, then re-list.*

### Raise a budget

![](assets/images/grokgoogleads1/p1-07-budget-update.png)
*Daily budget Generic - NonBrand 120 → 150.*

Hard cap in code: refuse single budgets over 10,000 account currency units.

## What Phase 1 does *not* solve

| Gap | Why |
|-----|-----|
| Runs while laptop is closed | No scheduler yet |
| Safe unattended writes | Chat user = implicit approve |
| Anomaly paging | No `/v1/guard` yet |
| Team audit trail | No control-plane log yet |

That’s [Phase 2](/posts/grokgoogleads2/).

## Go-live checklist (Phase 1)

- [ ] Python 3.10–3.13 venv (for live `google-ads` package)  
- [ ] `XAI_API_KEY` from console.x.ai  
- [ ] Google Ads API enabled + Desktop OAuth + developer token  
- [ ] Generate `google-ads.yaml` via the OAuth helper script  
- [ ] `DEMO_MODE=0` and `FORCE_DEMO_ROUTER=0`  
- [ ] `python -m bot.main` → list campaigns matches Ads UI  
- [ ] Try one tiny budget edit you can reverse  

## Series

| Post | Topic |
|------|--------|
| **You are here** | Phase 1 — local Grok + Ads tools |
| [2](/posts/grokgoogleads2/) | CONFIRM + VM |
| [3](/posts/grokgoogleads3/) | SQLite · notify · Docker |
| [4](/posts/grokgoogleads4/) | Recommend · hybrid |

*Screenshots captured from a real run of the companion repo’s demo pipeline.*
