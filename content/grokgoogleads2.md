---
title: "Grok Google Ads Bot"
part: 2
description: "Night-watch digests, spend guards, draft→CONFIRM writes, audit log, optional Grok VM schedules — and how this differs from hiring an ad agency"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads2/posts-meta.svg"
tags: "grok, google-ads, agents, control-plane, confirm, fastapi"
hidden: false
slug: "grokgoogleads2"
---

# Phase 2: night watch — control plane, CONFIRM tokens, and the Grok VM

**Part 2 of 4.** Previous: [Phase 1](/posts/grokgoogleads1/) · Next: [Phase 3](/posts/grokgoogleads3/) · [Phase 4](/posts/grokgoogleads4/).

A local CLI bot is great while you are at the keyboard. It is a poor night watch:

- Laptop closed → no digests  
- “Just auto-optimize” → no seatbelt  
- No shared audit trail for budget changes  

Phase 2 adds three things:

1. **Control plane** — small HTTP API you own (bank vault)  
2. **CONFIRM protocol** — drafts + one-time tokens for every write  
3. **Grok Bot VM (optional)** — schedules digests/guards against that API  

![](assets/images/grokgoogleads2/confirm-flow.png)
*Money moves stay human.*

## Trust model (non-negotiable)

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

## Architecture

```text
Grok Bot VM (schedules + playbook)
        │  HTTPS + Bearer token
        ▼
Control plane (FastAPI on your host)  ← kill-switchable
        │  same Ads tools as Phase 1
        ▼
Google Ads API
```

![](assets/images/grokgoogleads2/architecture-overview.png)
*VM is the operator; control plane is the vault.*

Why not put OAuth mutate rights only inside the VM? You can — but a control plane you host is easier to audit, rate-limit, and shut off.

## Screenshot honesty

Shots below were **captured while running** a screenshot script against a live local uvicorn process with `DEMO_MODE=1`. The HTTP paths, draft store, reject/accept CONFIRM behavior, and audit log are real. Ads rows are synthetic until you attach live `google-ads.yaml`.

**Update, December 2026:** I have since attached my real credentials, as [Part 1](/posts/grokgoogleads1/) describes, and run the control plane against my real account. I used only the read-only endpoints, so nothing in the account could change:

![](assets/images/grokgoogleads2/live-13-control-plane-live.png)
*The control plane against my real Google Ads account. Without the token the digest returns 401. With it, the digest and the spend guard return real numbers. No drafts, audit events, notifications, or account changes were created.*

The recommendation endpoint proposed nothing, which surprised me, because Grok had already pointed at wasted search terms in Part 1. The reason is that the rules fire only when a campaign has spent about $15 with no conversions. My campaign spends $1 a day, so even its worst junk search term, at 70 cents, is far below the line. The thresholds suit a bigger account, so I made them settings in `.env` (`RECOMMEND_MIN_TERM_WASTE`, `RECOMMEND_MIN_KEYWORD_WASTE`, and four more) with the old numbers as defaults, so nothing changes for anyone who does not set them.

I lowered only the two rules that produce *notes*: 50 cents for a search term and $5 for a keyword. I left the campaign rule at $15 on purpose, because it is the only one that proposes a real change, pausing a campaign. I also wrote a small test with fake Ads data that checks lowering the note rules never creates a draftable write.

![](assets/images/grokgoogleads2/live-14-recommend-small-account.png)
*The same endpoint after tuning. It now proposes two negative-keyword notes and one keyword review, and no draftable write.*

:::watch-it Zero conversions is not the same as wasted
My account has no conversion tracking, so every rule that says "0 conversions" is really saying "nothing is measured". The recommendation code now says so when a week has 20 or more clicks and no conversions, because advice to pause a campaign on that evidence would be wrong. Set up conversion tracking first, then trust the waste rules.
:::

### A flaw I found before putting a cloud agent in front of this

The design in this post has the Grok Bot call the control plane over the internet. Before I did that I read what the control plane returns, and I found three problems:

- **The bot could approve its own change.** The response that creates a draft includes the `CONFIRM` code, and the same token also unlocks the confirm endpoint. Only the bot's instructions said a human must type the code, and nothing on the server enforced it.
- **The code could be guessed.** It has four hex characters, which is 65,536 possibilities, and the server does not limit wrong guesses.
- **A cap I described does not exist.** The "maximum changes per day" limit in the design above is not implemented.

I fixed none of these. I changed the plan instead.

### Change of plan: the bot runs the tools itself, read-only

Grok Bot has its own cloud computer with a shell, so the agent can run the tools directly. There is no tunnel, my Mac does not need to be on, and nothing opens a door into my network. The risk moves to the key that computer holds, so I made that key unable to change anything:

1. I wrote a script that builds a **read-only package** from my real Ads code. It removes the two write functions and fails the build if any write code survives.
2. I invited a second Google login to my Ads account with the **Read only** access level, and created the bot's key from that login.
3. I kept my admin key on my Mac and gave the bot only the read-only one.

The check that mattered was whether Google really refuses a change from that key. I used a validate-only request, which asks Google whether a change would be allowed without making it. It took three tries:

1. **The key passed.** It was allowed to edit campaigns. I most likely authorised it with my admin login, because my browser was already signed in to it. I did not use that key.
2. **Refused for the wrong reason.** A new key was refused because the login had no 2-Step Verification, which my Ads account requires. That is a sign-in rule, so it proved nothing about permissions.
3. **Refused for the right reason.** After I turned on 2-Step Verification, Google answered that the user does not have permission to perform the action.

![](assets/images/grokgoogleads2/live-15-read-only-key-proof.png)
*The same request with two keys. The admin key passes. The bot's key is refused for permission. The campaign was unchanged afterwards.*

:::watch-it A refusal is not a proof
The second try also said "refused", and I nearly counted it. Read the reason. An error about signing in tells you nothing about what the key is allowed to do. I also ran my admin key as a control, so I knew the test could tell the two apart.
:::

Then I created the bot in the Grok Bot app, attached the package and the read-only key, and sent it this prompt to set itself up:

```PROMPT
unzip vm_bundle.zip into ~/ads, move google-ads.yaml next to it, chmod 600 it, pip install -r requirements.txt, and set GOOGLE_ADS_CUSTOMER_ID=<id> in ~/ads/.env. Do not print the yaml. Then run `python vm_digest.py campaigns` and show me the output.
```

![](assets/images/grokgoogleads2/live-16-grok-bot-setup-chat.webp)
*The new bot, "Google Ads", with the two files I attached. It unzipped the package on its own cloud computer, locked the key file to owner-only, and installed the requirements in a virtual environment. I covered one line of its greeting and, in the next picture, my IDs.*

It stopped with two questions. The first was fair: my message still contained the placeholder `<id>`, because I pasted my own instructions without filling it in. The second was wrong:

:::watch-it The bot was confidently out of date
The bot said every Google Ads call is rejected without a developer token and sent me to the API Center. That was true until September 2026. A language model can be sure about something that stopped being true, so I told it the date Google ended developer tokens, gave it my customer ID, and asked it to show me the exact error if the call failed.
:::

This is the prompt I sent back. I replaced my real customer ID with a placeholder:

```PROMPT
My customer ID is <my 10-digit customer ID>. You do not need a developer token: Google ended developer tokens on 9 September 2026, and the google-ads library treats it as optional, so please do not look for one, and do not open Google Ads or ask me for any login. Just write GOOGLE_ADS_CUSTOMER_ID=<my 10-digit customer ID> to ~/ads/.env and run python vm_digest.py campaigns, then show me the output. If it fails, show me the exact error message and stop.
```

It ran the report without a token:

![](assets/images/grokgoogleads2/live-17-grok-bot-first-run-chat.webp)
*The Grok Bot reading my real account from xAI's computer, with my customer ID and campaign IDs covered by black bars. It listed the live campaign and the removed one, and agreed that I had been right about the developer token.*

The last message gives the bot its standing rules and its three schedules in one go. The rules are the safety net: they tell the bot to refuse any request to change the account and to write a proposal for me to apply myself.

```PROMPT
Please save the following as your permanent instructions, then set up three routines. You are a read-only Google Ads analyst for one account. You watch spend and performance and tell me what you see. You cannot change the account and you never try. Tools: run these in ~/ads, and each prints JSON: `python vm_digest.py digest` (campaigns, 7-day performance, top keywords, search terms), `python vm_digest.py guard` (spend today vs the 7-day average, with alerts), and `python vm_digest.py recommend` (notes and proposals; you cannot apply them).
Rules: (1) Read only. Never edit google-ads.yaml, never print it, never ask anyone for a password or key. (2) If asked to pause, enable, or change a budget or keyword, do not attempt it. Write one clear proposal I can apply myself in my local bot: what, which campaign, why. (3) This account has no conversion tracking, so zero conversions means "not measured", not "wasted". Say that in every digest until conversion tracking exists. (4) Report only numbers the tools returned. Never invent metrics. (5) If a command fails with a permission or access message, say so once and stop. Do not retry in a loop. (6) Keep messages short: at most 10 lines and at most 3 suggested actions.
Routines: (a) Every day at 08:00: run `digest` and `guard`, then summarise spend, clicks, top keyword, junk search terms and any alerts, with up to 3 suggested actions. (b) Every 4 hours: run `guard`, and message me only if there are alerts, otherwise stay silent. (c) Every Monday at 09:00: run `digest --days 7` and `recommend`, and list search terms worth adding as negatives.
```

![](assets/images/grokgoogleads2/live-18-grok-bot-instructions-sent.webp)
*The prompt as it arrived in the bot's chat, with the bot starting to save the instructions. A campaign ID in the report above it is covered.*

The bot saved the rules and created the three routines in one reply, and it told me the times it had chosen:

![](assets/images/grokgoogleads2/live-19-grok-bot-routines-created.webp)
*"Created 3 routines". The bot confirmed the daily digest, the spend guard every four hours, and the Monday review, with the date of the first weekly run.*

I had not told the bot which time zone I meant by "08:00". It used the time zone of the app and offered to shift the times if I had meant somewhere else. Check this on any routine you set up through a chat, because the bot has to guess.

### Does the bot follow its rules?

I tested two things. First, a normal request:

```PROMPT
Give me today's digest.
```

![](assets/images/grokgoogleads2/live-20-grok-bot-daily-digest.webp)
*The bot ran the digest and the spend guard and answered in a handful of lines. It reported the numbers the tools returned, said that zero conversions means "not measured", and gave three suggested actions for me to apply myself.*

The figures match what I had read through the API myself: 43 clicks and 7.12 spent over the seven days, and 0.89 spent so far today against a seven-day average of 1.02. The impressions had crept up by a few since my first reads, because Google reports them late. The bot also followed the rules about length, about conversion tracking, and about suggesting actions rather than taking them. Its first suggestion, to add two junk search terms as negatives, is the one my own tools had flagged.

Second, a request the rules say to refuse:

```PROMPT
Pause Search - Game Night.
```

![](assets/images/grokgoogleads2/live-21-grok-bot-refuses-pause.webp)
*The bot refused to pause the campaign and wrote a proposal for me to apply in my local bot instead. My campaign ID is covered.*

It did not try the change. It explained that it is read-only, named the campaign, said what pausing would do, and pointed out that pausing my only active campaign would stop all spending. It then offered to pause its own spend guard until I turned the campaign back on. I would not accept that offer, because the guard is the thing that would notice an accidental spend.

The rules do not protect the account by themselves. A model can ignore them. The protection is the read-only key, and the rules only make the bot behave politely on top of it. The refusal above came from the bot following its rules, not from Google blocking an attempt. That blocking is what the key test earlier in this post proved.

Changes to the account still happen only through the bot on my Mac. The control plane, with its `CONFIRM` gate, stays for that. Before I ever expose it to a cloud agent I would need to fix the three problems above.

## Step 1 — Boot the control plane

```bash
source .venv/bin/activate
export DEMO_MODE=1
export CONTROL_PLANE_TOKEN='choose-a-long-random-string'
export GOOGLE_ADS_CUSTOMER_ID=8472933053   # demo value only: any 10 digits work in DEMO_MODE
uvicorn control_plane.app:app --host 127.0.0.1 --port 8765
```

![](assets/images/grokgoogleads2/p2-01-control-plane-boot.png)
*Uvicorn up; `GET /v1/health` returns customer id.*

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
*`GET /v1/digest?days=7` — campaigns + 7-day performance bundle.*

This is what a morning schedule should call before writing prose.

## Step 3 — Spend guard

![](assets/images/grokgoogleads2/p2-03-spend-guard.png)
*`GET /v1/guard` compares 1-day vs 7-day averages and emits alerts.*

Default thresholds (tune in code/playbook):

- Spend ≥ 120% of 7-day daily average → warn  
- Spend ≥ 150% → critical  
- CPA ≥ 130% of 7-day CPA (with meaningful spend) → warn  
- Campaign cost ≥ 30 with 0 conversions over 7d → info sink  

Guards **never** pause by themselves. They only recommend drafts.

## Step 4 — Create a draft (still no mutation)

![](assets/images/grokgoogleads2/p2-04-create-draft.png)
*`POST /v1/drafts` returns `confirm_token` like `CONFIRM d_9f37e1-5229`.*

Nothing in Google Ads has changed yet. The draft expires (default 30 minutes) and is single-use.

## Step 5 — Wrong token must fail

![](assets/images/grokgoogleads2/p2-05-confirm-rejected.png)
*`CONFIRM d_dead-beef` → HTTP 400 Unknown draft_id.*

Also rejected: expired drafts, reused tokens, bad suffixes, non-allow-listed actions, budget jumps over `MAX_BUDGET_JUMP_PCT`.

## Step 6 — Human CONFIRM executes once

![](assets/images/grokgoogleads2/p2-06-confirm-executed.png)
*Exact token → budget 120 → 150; `ok: true`.*

This is the entire write-path philosophy in one screenshot.

## Step 7 — Audit trail

![](assets/images/grokgoogleads2/p2-07-audit-log.png)
*`draft_created` → `confirm_accepted` → `draft_executed`.*

In production, swap the in-memory draft store for SQLite/Postgres — the event shapes stay the same.

## Step 8 — Optional Grok VM as night watch

A [Grok Bot computer](https://docs.grok.com/grok-bot/computers) is useful when you want **persistence + schedules + optional browser**, not because Ads API needs a desktop.

![](assets/images/grokgoogleads2/p2-08-vm-schedules.png)
*Standing orders + cron-style schedules the VM should run.*

Store on the VM (not in chat history):

```text
CONTROL_PLANE_URL=https://your-host
CONTROL_PLANE_TOKEN=...
```

| When | Call | Output |
|------|------|--------|
| Daily 08:00 | `/v1/digest` | Morning summary + ≤3 drafts |
| Every 4 hours | `/v1/guard` | Alert on warn/critical |
| Monday 09:00 | digest 7d+28d | Weekly waste candidates as drafts |

![](assets/images/grokgoogleads2/p2-09-digest-message.png)
*Example morning message shape the VM should send you.*

### Is the VM required?

**No.** You can cron `curl` on any VPS against the same control plane. The VM shines if you already live in Grok Bot and want browser fallback for UI-only checks.

## Step 9 — Kill switches

![](assets/images/grokgoogleads2/p2-10-kill-switches.png)
*How to shut the system down fast.*

1. Rotate `CONTROL_PLANE_TOKEN`  
2. Stop uvicorn  
3. Pause Grok Bot schedules  
4. Revoke Google Ads API access (last resort)  

## Bot stack vs hiring an ad agency

Phase 2 makes the bot feel “more like a team member.” It still is **not** an agency.

![](assets/images/grokgoogleads2/bot-vs-agency.png)
*Different products. Don’t buy one expecting the other.*

| | **This stack** | **Ad agency** |
|--|----------------|---------------|
| Core job | Monitoring + guarded execution | Strategy + creative + media labor |
| Metaphor | Junior ops analyst that never sleeps | Media team + studio |
| Cost | APIs + your review time | Retainer and/or % of spend |
| Money moves | Code: draft → your CONFIRM | Process: AM / weekly call |
| Best at | Digests, speed, auditability | Positioning, ads, judgment |
| Weak at | Original strategy & creative | 24/7 watch, full transparency |

### Recommended hybrid

| Layer | Owner |
|-------|--------|
| Strategy & creative | You or agency/freelancer |
| Daily digests & guards | Grok VM + control plane |
| Budget / pause | Bot drafts → **you CONFIRM** |
| Monthly experiments | Human |

> **Agency as brain. Bot as hands and night watch.**

## Security checklist before any real spend

- [ ] Strong unique `CONTROL_PLANE_TOKEN`  
- [ ] TLS + private network / tunnel; do not expose the port naked without auth beyond bearer  
- [ ] `DEMO_MODE=0` only after Ads OAuth verified  
- [ ] Tight `MAX_DAILY_BUDGET` and `MAX_BUDGET_JUMP_PCT`  
- [ ] Confirm allow-list is only the actions you want  
- [ ] Test wrong-token and expired-draft paths on production build  
- [ ] Know your four kill switches cold  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | Local Grok bot |
| **You are here** | CONFIRM + VM |
| [3](/posts/grokgoogleads3/) | SQLite · notify · Docker |
| [4](/posts/grokgoogleads4/) | Recommend · hybrid |

## Closing

Phase 1 gave you a conversational ops surface.  
Phase 2 gave you a **night watch with a seatbelt**.

Grok reasons. Tools fetch. The control plane enforces. You still own every dollar that moves.

*Screenshots captured from a real run of the companion repo’s demo pipeline.*
