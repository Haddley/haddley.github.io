---
title: "Grok Google Ads Bot"
part: 2
description: "A small web server that holds the right to change my Google Ads account: drafts, CONFIRM codes, a spend guard, and an audit log. Also how this differs from hiring an ad agency"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads2/posts-meta.svg"
tags: "grok, google-ads, agents, control-plane, confirm, fastapi"
hidden: false
slug: "grokgoogleads2"
---

# Part 2: a control plane with drafts and CONFIRM codes

**Part 2 of 5.** Previous: [Part 1](/posts/grokgoogleads1/) · Next: [Part 3](/posts/grokgoogleads3/) · [Part 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

The local agent from Part 1 is great while you are at the keyboard. It cannot watch the account while you are away, and it has no safeguards:

- When the laptop is closed, nothing produces a daily summary (a **digest**) of the account  
- If an AI is allowed to change things on its own, nothing stops a bad change  
- There is no record of who changed a budget, or when  

> **What is a control plane?** It is the part of a system that decides what is allowed to change, as opposed to the part that does the work. Here it is a small web server meant to sit between an AI agent and your Google Ads account. A change does not happen straight away: the server writes a **draft**, checks it against limits you set, and waits for your one-time `CONFIRM` code. Then it makes the change once and records it. **It has no AI in it.** The AI pieces in this series are the local agent from Part 1 and, in [Part 5](/posts/grokgoogleads5/), xAI's hosted Grok Bot.

The control plane is a separate program on purpose: if the agent held the write rights itself, it could approve its own changes. But I have not wired either AI piece to it. The local agent from Part 1 still changes the account directly, the Grok Bot in Part 5 is read-only, and in these posts I call the control plane myself with `curl`.

Part 2 adds three things:

1. **The control plane itself**: a small web server that you run, like a vault that holds the right to change the account  
2. **The CONFIRM step**: every change is first saved as a draft, and it happens only when you send that draft's one-time code  
3. **An optional Grok Bot**: xAI's hosted agent, which can run digests and spend checks on a schedule. [Part 5](/posts/grokgoogleads5/) shows the read-only version I use  

![](assets/images/grokgoogleads2/confirm-flow.png)
*A change is spotted or requested, saved as a draft, approved by you with a code, and then made once.*

## Trust model (the intent)

```text
READ   → automatic (digest, spend guard, lists, numbers)
WRITE  → create draft → human sends exact CONFIRM token → execute once
```

| Action | Auto? | Needs CONFIRM? |
|--------|-------|----------------|
| Digests / guards / lists | Yes | No |
| Pause / enable campaign | No | Yes |
| Change daily budget | No | Yes |
| Anything else (create campaigns, add keywords, change bids) | Not supported | The control plane only accepts the two actions above |

Even after CONFIRM, limits still apply: a maximum daily budget (`MAX_DAILY_BUDGET`), a maximum jump per change (`MAX_BUDGET_JUMP_PCT`), and only the actions on a short approved list (an **allow-list**).

That is the intent. As Step 8 shows, the server cannot yet tell a human's CONFIRM from a bot's, so do not give an AI agent the control plane's access token (`CONTROL_PLANE_TOKEN`).

## Architecture

```text
You (curl)
   │  HTTP + access token
   ▼
Control plane (FastAPI on your host)  ← you can shut it off
   │  same Ads tools as Part 1
   ▼
Google Ads API
```

Any program that holds the access token (`CONTROL_PLANE_TOKEN`) could call the control plane. In this series that is only me. The picture shows where it sits next to the other two paths:

![](assets/images/grokgoogleads2/architecture-overview.png)
*Three separate paths to Google Ads. The control plane (bottom) is not used by the other two. Step 8 lists the limits of this design.*

Why not give the Grok Bot the write rights itself? A control plane you host is easier to keep a record of, to limit, and to shut off. [Part 5](/posts/grokgoogleads5/) shows what I did in the end: the bot gets read rights only.

## About the screenshots

As in [Part 1](/posts/grokgoogleads1/), these shots come from my real Google Ads account with the keys and IDs hidden. A script starts the control plane on a local port, with the drafts kept in a SQLite database file and a tight `MAX_DAILY_BUDGET=2` (my campaign spends $1 a day), and then calls it over HTTP.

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
| GET | `/v1/health` | Is it running? (no login needed) |
| GET | `/v1/digest?days=7` | Campaigns, performance, and keywords |
| GET | `/v1/guard` | Spending jumps, cost-per-conversion jumps, and campaigns that spend with no conversions |
| POST | `/v1/drafts` | Save a proposed change as a draft, and return its CONFIRM code |
| POST | `/v1/confirm` | Make the change in one draft (needs its CONFIRM code) |
| GET | `/v1/audit` | The record of drafts and changes |

Every path except health needs the header `Authorization: Bearer $CONTROL_PLANE_TOKEN`, which is how the access token is sent.

## Step 2 — Daily digest (read-only)

![](assets/images/grokgoogleads2/p2-02-digest.png)
*`GET /v1/digest?days=7` on my real account: two campaigns, and $7.12 of spend in seven days, all from Search - Game Night.*

A digest is a short summary of the account. This is the data a morning summary would be built from.

## Step 3 — Spend guard

![](assets/images/grokgoogleads2/p2-03-spend-guard.png)
*`GET /v1/guard` compares 1-day and 7-day averages. On my account: 0.89 spent so far today, a 7-day daily average of about 1.02, and no alerts.*

Default limits (you can change them in the code):

- Spending today is 120% or more of the 7-day daily average → warning  
- Spending is 150% or more → critical  
- Cost per conversion (CPA) is 130% or more of the 7-day CPA, once spend is meaningful → warning  
- A campaign spent 30 or more over seven days with no conversions → a note  

Guards **never** pause by themselves. They only recommend drafts. In my screenshot `cpa_7d` is `None` because the account has no recorded conversions.

## Step 4 — Create a draft (nothing changes yet)

![](assets/images/grokgoogleads2/p2-04-create-draft.png)
*`POST /v1/drafts` returns a one-time `confirm_token`, here `CONFIRM d_ef56f8-a1ce`. The draft proposes Search - Game Night daily budget $1.00 → $1.10. I masked the campaign ID, and I show `expires_at` as minutes from now, because the raw value is a Unix timestamp.*

Nothing in Google Ads has changed yet. The draft expires (default 30 minutes) and is single-use. A rise from $1.00 to $1.10 is 10 cents, which is why I chose it for the one real change.

## Step 5 — Wrong token must fail

![](assets/images/grokgoogleads2/p2-05-confirm-rejected.png)
*`CONFIRM d_dead-beef` → HTTP 400 Unknown draft_id.*

The code also rejects expired drafts, reused codes, codes with a wrong ending, actions that are not on the allow-list, and budget jumps over `MAX_BUDGET_JUMP_PCT`. I only tried the wrong-token case on the live account.

## Step 6 — Your CONFIRM makes the change, once

![](assets/images/grokgoogleads2/p2-06-confirm-executed.png)
*The exact token → HTTP 200, `ok: true`, daily budget 1.0 → 1.1. I then read the campaign back from Google Ads, and it showed $1.10.*

This is the whole write path in one screenshot. That code is now used up, so it is safe to show.

Then I put the budget back the same way: a new draft for $1.10 → $1.00, a new `CONFIRM` code, and a read-back that showed $1.00 again. Both changes appear in Step 7.

## Step 7 — The audit trail (the record of what happened)

![](assets/images/grokgoogleads2/p2-07-audit-log.png)
*`draft_created` → `confirm_accepted` → `draft_executed`, twice: once for the rise and once for putting it back.*

The control plane keeps drafts and this trail in SQLite by default, so they survive a restart. [Part 3](/posts/grokgoogleads3/) shows that.

## Step 8 — Optional: a Grok Bot that watches the account

A [Grok Bot](https://docs.grok.com/grok-bot/computers) is xAI's hosted agent. It runs on its own computer in xAI's cloud, so it keeps working when your laptop is closed, and it can run tasks on a schedule. My original design had it call the control plane on a schedule. You do not need a Grok Bot for that, because any server could run the same schedule with `curl`.

![](assets/images/grokgoogleads2/p2-08-vm-schedules.png)
*The standing instructions and schedules from my original design, where the bot calls the control plane. The times use cron notation: `0 8 * * *` means every day at 08:00. [Part 5](/posts/grokgoogleads5/) shows the read-only version I actually run.*

| When | Call | Output |
|------|------|--------|
| Daily 08:00 | `/v1/digest` | A morning summary, plus up to 3 suggested drafts |
| Every 4 hours | `/v1/guard` | An alert if the guard reports a warning or a critical alert |
| Monday 09:00 | 7-day and 28-day digests | A weekly list of possible wasted spend, as suggested drafts |

![](assets/images/grokgoogleads2/p2-09-digest-message.png)
*The shape of morning message I want. My script fills a template I wrote with my real digest numbers, so the wording is mine, not Grok's. The bot's own scheduled messages are in [Part 5](/posts/grokgoogleads5/).*

### Known limits of this design

Before I put a cloud agent in front of the control plane, I read what it returns, and I found three problems:

- **The Grok Bot could approve its own change.** The response that creates a draft includes the `CONFIRM` code, and the same access token also works on the confirm path. Only the bot's instructions said a human must type the code, and nothing on the server enforced it.
- **The code could be guessed.** It has four characters (0 to 9 and a to f), which is 65,536 possibilities, and the server does not limit wrong guesses.
- **A limit is missing.** My design notes promised a maximum number of changes per day. It is not implemented, and the default `MAX_DAILY_BUDGET` is 1000, which is far too high for a campaign that spends $1 a day. The low cap in Step 1 limits the damage from one bad budget, but nothing limits how many changes are made in a day.

I fixed none of these in the code. Until someone does, do not give a cloud agent the control plane's access token. In [Part 5](/posts/grokgoogleads5/) I used a different plan: the Grok Bot reads the account directly, with a key that Google itself limits to read-only.

## Step 9 — Ways to shut it down fast

![](assets/images/grokgoogleads2/p2-10-kill-switches.png)
*How to shut the system down fast.*

1. Change `CONTROL_PLANE_TOKEN` (any program holding the old one stops working)  
2. Stop the server (uvicorn)  
3. Pause Grok Bot schedules  
4. Revoke Google Ads API access (last resort)  

The read-only Grok Bot in [Part 5](/posts/grokgoogleads5/) has its own ways to shut it down.

## This setup versus hiring an ad agency

Part 2 makes the bot feel “more like a team member.” It still is **not** an agency.

![](assets/images/grokgoogleads2/bot-vs-agency.png)
*Different products. Do not buy one expecting the other.*

| | **This stack** | **Ad agency** |
|--|----------------|---------------|
| Core job | Monitoring, plus changes that wait for your CONFIRM | Strategy, creative, and the hands-on work of running campaigns |
| Metaphor | Junior ops analyst that runs on a schedule | Media team + studio |
| Cost | APIs + your review time | Retainer and/or % of spend |
| Money moves | Code: draft, then your CONFIRM | Process: your account manager, and a weekly call |
| Best at | Daily summaries, speed, and a record of every change | Positioning, ads, judgment |
| Weak at | Original strategy & creative | 24/7 watch, full transparency |

These are generalisations from my own use of the bot and from what I have read about agencies, not measurements.

### Recommended hybrid

| Layer | Owner |
|-------|--------|
| Strategy & creative | You or agency/freelancer |
| Daily digests & guards | Grok Bot (read-only, see [Part 5](/posts/grokgoogleads5/)) |
| Budget / pause | Bot proposes → **you apply it** (in the Google Ads web page, or through the control plane with a `CONFIRM` code) |
| Monthly experiments | Human |

> **Agency plans. Bot watches. You apply the changes.**

## Security checklist before any real spend

- [ ] Strong unique `CONTROL_PLANE_TOKEN`  
- [ ] Use HTTPS (TLS) on a private network or tunnel. Do not expose the port to the internet with only the access token protecting it  
- [ ] Turn off demo mode (`DEMO_MODE=0`) only after the Google sign-in (OAuth) works  
- [ ] Tight `MAX_DAILY_BUDGET` and `MAX_BUDGET_JUMP_PCT`  
- [ ] Check that the allow-list holds only the actions you want (today: pause or enable, and budget changes)  
- [ ] Test a wrong CONFIRM code and an expired draft on the setup you will actually use  
- [ ] A cloud agent gets a **Read only** Google login, never your admin key. [Part 5](/posts/grokgoogleads5/) shows how to prove it  
- [ ] Never give a cloud agent the control plane's access token until the CONFIRM code goes to you somewhere the agent cannot see (Step 8)  
- [ ] Know the four ways to shut it down (Step 9)  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | The local agent: ask Grok about your account |
| **You are here** | The control plane: drafts, CONFIRM codes, spend guard |
| [3](/posts/grokgoogleads3/) | A record that survives restarts, alerts, and Docker |
| [4](/posts/grokgoogleads4/) | Recommendations from search terms, with a case study |
| [5](/posts/grokgoogleads5/) | Going live: real account, read-only Grok Bot |

## Closing

Part 1 gave you a way to ask Grok about the account and, if you choose, change it from chat.  
Part 2 adds a separate control plane: changes become drafts that need your CONFIRM code, and every change is recorded. It has the limits listed in Step 8, and nothing else in this series is connected to it.

Grok reasons. Tools fetch. The control plane records and limits changes. You decide what changes.

*Screenshots are captured from real runs of the companion repo against my real Google Ads account, with keys, IDs, and email addresses hidden.*
