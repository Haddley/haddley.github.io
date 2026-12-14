---
title: "Grok Google Ads Bot"
part: 2
description: "Night-watch digests, spend guards, draft→CONFIRM writes, an audit log, an optional Grok Bot on a schedule — and how this differs from hiring an ad agency"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads2/posts-meta.svg"
tags: "grok, google-ads, agents, control-plane, confirm, fastapi"
hidden: false
slug: "grokgoogleads2"
---

# Phase 2: night watch — control plane, CONFIRM tokens, and the Grok Bot

**Part 2 of 5.** Previous: [Phase 1](/posts/grokgoogleads1/) · Next: [Phase 3](/posts/grokgoogleads3/) · [Phase 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

The local agent from Part 1 is great while you are at the keyboard. It is a poor night watch:

- Laptop closed → no digests  
- “Just auto-optimize” → no seatbelt  
- No shared audit trail for budget changes  

> **What is a control plane?** It is the part of a system that decides what is allowed to change, as opposed to the part that does the work. Here it is a small web server meant to sit between an AI agent and your Google Ads account. A change does not happen straight away: the server writes a **draft**, checks it against limits you set, and waits for your one-time `CONFIRM` code. Then it makes the change once and records it. **It has no AI in it.** The AI pieces in this series are the local agent from Part 1 and, in [Part 5](/posts/grokgoogleads5/), xAI's hosted Grok Bot.

The control plane is a separate program on purpose: if the agent held the write rights itself, it could approve its own changes. But I have not wired either AI piece to it. The local agent from Part 1 still changes the account directly, the Grok Bot in Part 5 is read-only, and in these posts I call the control plane myself with `curl`.

Phase 2 adds three things:

1. **Control plane** — a small HTTP API you own (the bank vault)  
2. **CONFIRM protocol** — drafts and one-time tokens for every write  
3. **Grok Bot (optional)** — xAI's hosted agent, which can run digests and guards on a schedule. [Part 5](/posts/grokgoogleads5/) shows the read-only version I use.  

![](assets/images/grokgoogleads2/confirm-flow.png)
*Money moves stay human.*

## Trust model (the intent)

```text
READ   → automatic (digest, guard, lists, metrics)
WRITE  → create draft → human sends exact CONFIRM token → execute once
```

| Action | Auto? | Needs CONFIRM? |
|--------|-------|----------------|
| Digests / guards / lists | Yes | No |
| Pause / enable campaign | No | Yes |
| Change daily budget | No | Yes |
| Create new campaigns | Default deny | Yes + allow-list |

Even after CONFIRM, policy caps still apply (`MAX_DAILY_BUDGET`, `MAX_BUDGET_JUMP_PCT`, allow-listed actions only).

That is the intent. As Step 8 shows, the server cannot yet tell a human's CONFIRM from a bot's, so do not hand the token to an agent.

## Architecture

```text
You (curl)
   │  HTTP + bearer token
   ▼
Control plane (FastAPI on your host)  ← kill-switchable
   │  same Ads tools as Phase 1
   ▼
Google Ads API
```

Any program that holds the bearer token could call the control plane. In this series that is only me. The picture shows where it sits next to the other two paths:

![](assets/images/grokgoogleads2/architecture-overview.png)
*Three separate paths to Google Ads. The control plane (bottom) is not used by the other two. Step 8 lists the limits of this design.*

Why not give the Grok Bot the write rights itself? A control plane you host is easier to audit, rate-limit, and shut off. [Part 5](/posts/grokgoogleads5/) shows what I did in the end: the bot gets read rights only.

## About the screenshots

As in [Part 1](/posts/grokgoogleads1/), these shots come from my real Google Ads account with the keys and IDs hidden. A script starts the control plane on a local port, with the draft store on SQLite and a tight `MAX_DAILY_BUDGET=2` (my campaign spends $1 a day), and then calls it over HTTP.

- Steps 1 to 3 and the other reads use the read-only Google login from [Part 5](/posts/grokgoogleads5/).
- Steps 4 to 7 make **one real, tiny change** with my admin login: the daily budget of Search - Game Night goes from $1.00 to $1.10 through a `CONFIRM` code, and then back to $1.00 the same way.
- Before the first change the script checks that the budget is exactly $1.00. If anything fails halfway, it sets the budget back to $1.00 directly. Afterwards I read the campaign back with the read-only login: it was ENABLED at $1.00.

## Step 1 — Boot the control plane

```bash
source .venv312/bin/activate
export DEMO_MODE=0
export CONTROL_PLANE_TOKEN='choose-a-long-random-string'
export GOOGLE_ADS_CUSTOMER_ID=1234567890            # your 10-digit customer ID
export GOOGLE_ADS_YAML=~/google-ads-readonly.yaml   # read-only login while you only read
export MAX_DAILY_BUDGET=2                           # my campaign spends $1 a day
uvicorn control_plane.app:app --host 127.0.0.1 --port 8080
```

For Steps 4 to 6 the changes need an admin login, so point `GOOGLE_ADS_YAML` at your admin `google-ads.yaml` and restart.

![](assets/images/grokgoogleads2/p2-01-control-plane-boot.png)
*Uvicorn up. `GET /v1/health` returns the version and the draft store, which is SQLite by default.*

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/v1/health` | Liveness (no auth) |
| GET | `/v1/digest?days=7` | Campaigns + performance + keywords |
| GET | `/v1/guard` | Spend/CPA spikes + zero-conv sinks |
| POST | `/v1/drafts` | Create mutation draft + token |
| POST | `/v1/confirm` | Execute one draft |
| GET | `/v1/audit` | Event trail |

All routes except health require `Authorization: Bearer $CONTROL_PLANE_TOKEN`.

## Step 2 — Daily digest (read-only)

![](assets/images/grokgoogleads2/p2-02-digest.png)
*`GET /v1/digest?days=7` on my real account: two campaigns, and $7.12 of spend in seven days, all from Search - Game Night.*

This is what a morning schedule should call before writing prose.

## Step 3 — Spend guard

![](assets/images/grokgoogleads2/p2-03-spend-guard.png)
*`GET /v1/guard` compares 1-day and 7-day averages. On my account: 0.89 spent so far today, a 7-day daily average of about 1.02, and no alerts.*

Default thresholds (tune in code/playbook):

- Spend ≥ 120% of 7-day daily average → warn  
- Spend ≥ 150% → critical  
- CPA ≥ 130% of 7-day CPA (with meaningful spend) → warn  
- Campaign cost ≥ 30 with 0 conversions over 7d → info sink  

Guards **never** pause by themselves. They only recommend drafts. In my screenshot `cpa_7d` is `None` because the account has no recorded conversions.

## Step 4 — Create a draft (still no mutation)

![](assets/images/grokgoogleads2/p2-04-create-draft.png)
*`POST /v1/drafts` returns a one-time `confirm_token`, here `CONFIRM d_ef56f8-a1ce`. The draft proposes Search - Game Night daily budget $1.00 → $1.10. I masked the campaign ID, and I show `expires_at` as minutes from now, because the raw value is a Unix timestamp.*

Nothing in Google Ads has changed yet. The draft expires (default 30 minutes) and is single-use. A rise from $1.00 to $1.10 is 10 cents, which is why I chose it for the one real change.

## Step 5 — Wrong token must fail

![](assets/images/grokgoogleads2/p2-05-confirm-rejected.png)
*`CONFIRM d_dead-beef` → HTTP 400 Unknown draft_id.*

The code also rejects expired drafts, reused tokens, bad suffixes, actions that are not on the allow-list, and budget jumps over `MAX_BUDGET_JUMP_PCT`. I only tried the wrong-token case on the live account.

## Step 6 — Human CONFIRM executes once

![](assets/images/grokgoogleads2/p2-06-confirm-executed.png)
*The exact token → HTTP 200, `ok: true`, daily budget 1.0 → 1.1. I then read the campaign back from Google Ads, and it showed $1.10.*

This is the whole write path in one screenshot. That code is now used up, so it is safe to show.

Then I put the budget back the same way: a new draft for $1.10 → $1.00, a new `CONFIRM` code, and a read-back that showed $1.00 again. Both changes appear in Step 7.

## Step 7 — Audit trail

![](assets/images/grokgoogleads2/p2-07-audit-log.png)
*`draft_created` → `confirm_accepted` → `draft_executed`, twice: once for the rise and once for putting it back.*

The control plane keeps drafts and this trail in SQLite by default, so they survive a restart. [Part 3](/posts/grokgoogleads3/) shows that.

## Step 8 — Optional Grok Bot as night watch

A [Grok Bot computer](https://docs.grok.com/grok-bot/computers) is useful when you want persistence, schedules, and an optional browser, not because the Ads API needs a desktop. The design: the bot calls the control plane on a schedule. You do not need a Grok Bot for this, because any server could run the same schedule with `curl`.

![](assets/images/grokgoogleads2/p2-08-vm-schedules.png)
*The standing orders and cron-style schedules from my original design, where the bot calls the control plane. [Part 5](/posts/grokgoogleads5/) shows the read-only version I actually run.*

| When | Call | Output |
|------|------|--------|
| Daily 08:00 | `/v1/digest` | Morning summary + ≤3 drafts |
| Every 4 hours | `/v1/guard` | Alert on warn/critical |
| Monday 09:00 | digest 7d+28d | Weekly waste candidates as drafts |

![](assets/images/grokgoogleads2/p2-09-digest-message.png)
*The shape of morning message I want. My script fills a template I wrote with my real digest numbers, so the wording is mine, not Grok's. The bot's own scheduled messages are in [Part 5](/posts/grokgoogleads5/).*

### Known limits of this design

Before I put a cloud agent in front of the control plane, I read what it returns, and I found three problems:

- **The bot could approve its own change.** The response that creates a draft includes the `CONFIRM` code, and the same token also unlocks the confirm endpoint. Only the bot's instructions said a human must type the code, and nothing on the server enforced it.
- **The code could be guessed.** It has four hex characters, which is 65,536 possibilities, and the server does not limit wrong guesses.
- **A limit is missing.** My design notes promised a maximum number of changes per day. It is not implemented, and the default `MAX_DAILY_BUDGET` is 1000, which is far too high for a campaign that spends $1 a day. The low cap in Step 1 limits the damage from one bad budget, but nothing limits how many changes are made in a day.

I fixed none of these in the code. Until someone does, do not give a cloud agent the control-plane token. In [Part 5](/posts/grokgoogleads5/) I used a different plan: the bot reads the account directly, with a key that Google itself limits to read-only.

## Step 9 — Kill switches

![](assets/images/grokgoogleads2/p2-10-kill-switches.png)
*How to shut the system down fast.*

1. Rotate `CONTROL_PLANE_TOKEN`  
2. Stop uvicorn  
3. Pause Grok Bot schedules  
4. Revoke Google Ads API access (last resort)  

The read-only Grok Bot in [Part 5](/posts/grokgoogleads5/) has kill switches of its own.

## Bot stack vs hiring an ad agency

Phase 2 makes the bot feel “more like a team member.” It still is **not** an agency.

![](assets/images/grokgoogleads2/bot-vs-agency.png)
*Different products. Do not buy one expecting the other.*

| | **This stack** | **Ad agency** |
|--|----------------|---------------|
| Core job | Monitoring + guarded execution | Strategy + creative + media labor |
| Metaphor | Junior ops analyst that runs on a schedule | Media team + studio |
| Cost | APIs + your review time | Retainer and/or % of spend |
| Money moves | Code: draft → your CONFIRM | Process: AM / weekly call |
| Best at | Digests, speed, auditability | Positioning, ads, judgment |
| Weak at | Original strategy & creative | 24/7 watch, full transparency |

These are generalisations from my own use of the bot and from what I have read about agencies, not measurements.

### Recommended hybrid

| Layer | Owner |
|-------|--------|
| Strategy & creative | You or agency/freelancer |
| Daily digests & guards | Grok Bot (read-only, see [Part 5](/posts/grokgoogleads5/)) |
| Budget / pause | Bot proposes → **you apply it** (in the Google Ads web page, or through the control plane with a `CONFIRM` code) |
| Monthly experiments | Human |

> **Agency as brain. Bot as night watch. You apply the changes.**

## Security checklist before any real spend

- [ ] Strong unique `CONTROL_PLANE_TOKEN`  
- [ ] TLS + private network / tunnel; do not expose the port naked without auth beyond bearer  
- [ ] `DEMO_MODE=0` only after Ads OAuth verified  
- [ ] Tight `MAX_DAILY_BUDGET` and `MAX_BUDGET_JUMP_PCT`  
- [ ] Confirm allow-list is only the actions you want  
- [ ] Test wrong-token and expired-draft paths on production build  
- [ ] A cloud agent gets a **Read only** Google login, never your admin key. [Part 5](/posts/grokgoogleads5/) shows how to prove it  
- [ ] Never give a cloud agent the control-plane token until the CONFIRM code goes to you somewhere the agent cannot see (Step 8)  
- [ ] Know your four kill switches cold  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | Local Grok bot |
| **You are here** | CONFIRM + VM |
| [3](/posts/grokgoogleads3/) | SQLite · notify · Docker |
| [4](/posts/grokgoogleads4/) | Recommend · search terms · hybrid |
| [5](/posts/grokgoogleads5/) | Going live: real account, read-only Grok Bot |

## Closing

Phase 1 gave you a conversational way to read and change the account.  
Phase 2 adds a night watch with a confirmation step, within the limits listed in Step 8.

Grok reasons. Tools fetch. The control plane records and limits changes. You decide what changes.

*Screenshots are captured from real runs of the companion repo against my real Google Ads account, with keys, IDs, and email addresses hidden.*
