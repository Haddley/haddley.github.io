---
title: "Grok Google Ads Bot"
part: 1
description: "Build a local Grok agent that talks to Google Ads via tool calling — list campaigns, performance, keywords, pause and budget — with screenshots from a real run"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads1/posts-meta.svg"
tags: "grok, xai, google-ads, agents, function-calling"
hidden: false
slug: "grokgoogleads1"
---

# Part 1: a local Grok agent that talks to Google Ads

**Part 1 of 5.** Next: [Part 2](/posts/grokgoogleads2/) · [Part 3](/posts/grokgoogleads3/) · [Part 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

## Summary

This series puts Grok, xAI's AI model, in front of one Google Ads campaign in two ways, plus a separate safety layer for changes:

- **A local agent** runs in your terminal (Part 1). You ask about the account in plain English, and Grok calls tools that read it.
- **A control plane** (Parts 2 to 4) is an ordinary web server that you run. It has no AI in it. Docker packages it in Part 3.
- **A hosted Grok Bot** (Part 5) is xAI's own cloud agent. It reads the account on a schedule, using a read-only login.

A human decides what changes. I ran every step myself against my real account. The screenshots hide the keys, IDs, and email addresses.

| Post | What it adds |
|------|--------------|
| **1** | The local agent: a command-line program where you ask Grok about your campaigns, performance, and keywords |
| [2](/posts/grokgoogleads2/) | The control plane: a small web server that holds the right to make changes. Every change is a draft that needs a `CONFIRM` code from you |
| [3](/posts/grokgoogleads3/) | The control plane gets a durable audit log, notifications, and a Docker setup |
| [4](/posts/grokgoogleads4/) | Ranked recommendations from search terms, added to the control plane, with a case study on my own campaign |
| [5](/posts/grokgoogleads5/) | A real Google Ads account, and the hosted Grok Bot that reads it on a schedule with a read-only key |

> **What is a control plane?** It is the part of a system that decides what is allowed to change, as opposed to the part that does the work. Here it is a small program meant to sit between an AI agent and your Google Ads account. When something should change, it does not change it straight away. It writes a **draft**, checks the draft against limits you set (for example a maximum daily budget), and waits for you to send a one-time `CONFIRM` code. Only then does the change happen, once, and the control plane records it in an audit log. It has no AI in it, so its rules do not depend on what a model says. The local agent in this post does not use it: it changes things straight from chat (see Step 7). Part 2 explains why, and lists the control plane's limits.

**Where this ended up:** a Grok Bot with a read-only key does the watching (Part 5), and the local agent answers questions. The control plane (Parts 2 to 4) is an optional extra that shows how to add an approval step before changes. I built and tested it, but nothing else in this series depends on it.

**What you need:** a computer with Python 3.10 to 3.14, an xAI API key, a Google Ads account, and a Google Cloud project. I used a Mac, and the commands in these posts are for macOS or Linux (bash or zsh). Windows may work, because Python, Docker Desktop, and the Google Ads library all run there, but I have not tried it. You would need PowerShell versions of a few commands: activating the virtual environment, setting environment variables, `curl`, and `chmod 600`. The Grok Bot in Part 5 is part of xAI's Premium subscription, and I used its macOS app (see my [Grok Bot posts](/posts/grokbot/)).

**What to expect:** my campaign spends $1 a day, so this is about checking that the machinery works, not about saving money. The numbers and screenshots are real, but they come from one small account, so they may not carry over to yours.

## This post: the local agent

The local agent: a command-line program that takes plain-English requests. Grok calls structured **tools** (list campaigns, performance, keywords, pause, budget), and the agent returns numbers from your Google Ads account. (The repo also has an offline demo mode with made-up data, for testing without credentials. I did not use it for these screenshots.)

This is the foundation. Part 2 adds a control plane, which makes changes wait for a human `CONFIRM` code.

![](assets/images/grokgoogleads1/roadmap-phases.png)
*The series in five parts. This post is Part 1, the local agent.*

## How it fits together

```text
You (terminal)
   → Grok (xAI chat + function calling)
        → tool schemas
             → Google Ads API ops
                  → live Ads API   (or made-up demo data if DEMO_MODE=1)
```

**Function calling** means that Grok can ask the program to run a named tool, such as `list_campaigns`, and the program sends the result back for Grok to explain.

![](assets/images/grokgoogleads1/architecture-overview.png)
*The three paths to Google Ads in this series. Part 1 is the top one: you, the local agent, Grok, and its tools. The Grok Bot and the control plane come later.*

## About the screenshots

Every screenshot in Parts 1 to 4 comes from a real run against my real Google Ads account and the real Grok API. The account is tiny: one search campaign, **Search - Game Night**, with a daily budget of $1.00. It has an older removed display campaign too, which shows up in some screenshots.

- **Hidden values.** A script renders each terminal window from the real output. It masks the customer ID, campaign IDs, API keys, email addresses, and the control-plane token, and it refuses to save an image if anything that looks like one survives. I also read every image with OCR (text recognition) as a second check.
- **Tidied commands.** The script makes the real calls on local ports of its own, then draws each command the way you would type it (for example port 8080, `$TOKEN`, and the default file paths). The numbers and answers under each command are what came back.
- **Read-only login.** The reads in Parts 1 to 4 used the read-only Google login from [Part 5](/posts/grokgoogleads5/). Only the two budget changes in [Part 2](/posts/grokgoogleads2/) used my admin login.
- **Grok varies.** Grok words its answers differently each time, so yours will not match mine line for line.
- **One real change.** I changed the live campaign once, in Part 2: the daily budget went from $1.00 to $1.10 and straight back to $1.00, through the `CONFIRM` step.

My account has a 10-digit customer ID, which I hide in every screenshot. [Part 5](/posts/grokgoogleads5/) tells the full story of connecting the real account.

The companion repo has a `google-ads/` project with `bot/`, `scripts/capture_case_study.py`, and a Part 2 `control_plane/`.

## Step 1 — Scaffold

![](assets/images/grokgoogleads1/p1-01-project-scaffold.png)
*The project layout after the Part 1 setup.*

| File | Job |
|------|-----|
| `bot/main.py` | The terminal chat loop (it uses the Rich library) |
| `bot/grok_client.py` | Talks to xAI's API and runs the tools Grok asks for |
| `bot/tools.py` | The descriptions of the tools Grok can call |
| `bot/google_ads_ops.py` | The calls to Google Ads (they can use demo data instead) |
| `bot/demo_data.py` | Synthetic campaigns for offline runs |
| `bot/demo_router.py` | Picks a tool from plain English, without Grok, when there is no xAI key |

```bash
cd google-ads
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

> **Python versions:** `google-ads` 35.2.0 says it supports Python 3.10 to 3.14. I installed it on 3.12 and on 3.14, and the bot ran against my real account on both. I did not try 3.10, 3.11, or 3.13. Python 3.15 does not work yet: pip refuses to install the package, because it sets an upper limit of below 3.15. Demo mode needs no Google Ads library, so it still runs on 3.15.

My Mac defaults to Python 3.15, which `google-ads` does not support yet, so the `.venv` above could not install it. (My own `requirements.txt` also skipped `google-ads` on 3.14 and newer. That was a mistake, because 3.14 works, and I have fixed the file.) I built a second environment on Python 3.12 instead:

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
GOOGLE_ADS_CUSTOMER_ID=1234567890   # the 10-digit ID from the account picker, without dashes
GOOGLE_ADS_YAML=./google-ads.yaml
DEMO_MODE=0                  # 1 for offline testing with made-up data
FORCE_DEMO_ROUTER=0          # 1 only when you lack an xAI key
```

### Live Google Ads credentials

1. Enable **Google Ads API** on a Google Cloud project  
2. Create OAuth client type **Desktop** in that same project  
3. Apply for **Explorer** access on the project's Google Ads API Overview page, which production accounts need  
4. Run `python scripts/generate_google_ads_yaml.py`  

That writes a `google-ads.yaml` file, kept out of git, that holds a refresh token (a long-lived pass that lets the program act for you). If you reach the account only through a manager account, set `login_customer_id`; otherwise leave it blank.

> **Update:** an earlier version of this list had a step "copy a developer token from the Google Ads API Center". Google ended developer tokens on 9 September 2026, so that step no longer exists. [Part 5](/posts/grokgoogleads5/) tells the story.

Docs: [Google Ads API](https://developers.google.com/google-ads/api/docs/start) · [xAI function calling](https://docs.x.ai/developers/tools/function-calling)

## Step 3 — Tools Grok can call

![](assets/images/grokgoogleads1/p1-08-tool-catalog.png)
*Tool catalog exposed to the model.*

Each tool is a thin wrapper: validate args → call Ads → return JSON. The system prompt tells Grok to report only what the tools return. That is an instruction, not a guarantee, so check any number that matters.

## Step 4 — List campaigns

```bash
python -m bot.main
```

![](assets/images/grokgoogleads1/p1-03-list-campaigns.png)
*“list my campaigns and status” against my real account. The IDs are masked. The REMOVED campaign is an old one that the Google Ads web page hides.*

You should see IDs, names, status, channel, and daily budget. Behind the scenes the tool sends a GAQL query (Google Ads Query Language) for your customer.

## Step 5 — Performance

![](assets/images/grokgoogleads1/p1-04-performance-7d.png)
*Seven days of real performance: 715 impressions, 43 clicks, $7.12 of spend, and no recorded conversions.*

Try: “How did we perform last 7 days?” or “Performance last 30 days.” I add “Read-only: do not change anything” to my prompts as a habit. The account has no conversion tracking set up, so a count of 0 means none were recorded, not that nothing converted. Part 4 comes back to this.

## Step 6 — Which keywords cost the most

![](assets/images/grokgoogleads1/p1-05-keyword-performance.png)
*Top keywords by cost, last 7 days. One broad-match keyword took all 43 clicks and $7.12. The other four had no impressions.*

This is a check people do by hand every week. The bot does it in one prompt. With one keyword taking all the spend, the next step would be to look at the search terms behind it, which is what [Part 4](/posts/grokgoogleads4/) does.

## Step 7 — Changing the account from chat

Part 1 lets the local agent change the live account straight from chat, with two tools: `set_campaign_status` (pause or enable) and `update_campaign_budget`. There is no second step. When Grok decides to call one of these tools, the change happens in Google Ads at once.

I did not use those two chat tools on my live campaign. I wanted my one real change to go through the safer path, so I made it in [Part 2](/posts/grokgoogleads2/): the daily budget of Search - Game Night went from $1.00 to $1.10 and back, with a `CONFIRM` code for each change.

A budget cap sits in the code too: the agent refuses any single budget over 10,000 account currency units. That cap is far too high for a $1 a day campaign, so Part 2 sets a much lower one.

:::watch-it In Part 1 one chat message can change the live campaign
If I type “pause Search - Game Night”, Grok can call the pause tool, and the campaign is paused at once. The code does not show me what is about to change, and it does not ask me to confirm. The only safeguards are two instructions to Grok: the system prompt says to confirm the campaign and the exact change first, and the tool's description says “Use only when the user clearly asks.” Grok may well ask first, but nothing in the code makes it. Grok could also pick the wrong campaign, or treat a question I did not mean as a command.

Part 2 adds a second step. A change is first saved as a **draft**, and it happens only after I send a one-time `CONFIRM` code for that exact draft.
:::

If you do not want the agent to be able to change anything, set `GOOGLE_ADS_YAML` in `.env` to the read-only login file from [Part 5](/posts/grokgoogleads5/). Google refuses changes from that login, so a pause or budget request would fail. I ran every read in Parts 1 to 4 this way. Part 5 shows how I tested the limit, and that I tested only one kind of change.

## Step 8 — Going live

Everything above needs a working connection to a real Google Ads account. Getting that connection was a story of its own, because several of my setup notes were out of date. So it has its own post: [Part 5](/posts/grokgoogleads5/). It covers the manager account I did not need, the developer token that no longer exists, Google Cloud's Explorer access, the refresh token, and the first real call.

## What the local agent does *not* solve

The local agent works well while you are at the keyboard. It cannot do these things:

| Missing | What that means | Where the series deals with it |
|---------|-----------------|--------------------------------|
| Nothing runs while your laptop is closed | The agent only works while you have it open in a terminal, so nobody checks the account overnight | The Grok Bot's scheduled reports in [Part 5](/posts/grokgoogleads5/) |
| No warning when spending jumps | If spend suddenly doubles, nothing tells you | The spend guard in [Part 2](/posts/grokgoogleads2/) and notifications in [Part 3](/posts/grokgoogleads3/) |
| No second check before a change | Whatever you type in chat changes the live account at once | Drafts and `CONFIRM` codes in [Part 2](/posts/grokgoogleads2/) |
| No record of changes | The agent does not keep a list of what was changed and when | The audit log in Parts [2](/posts/grokgoogleads2/) and [3](/posts/grokgoogleads3/) |

Parts 2 to 5 address these.

## Go-live checklist (Part 1)

How each item went is in [Part 5](/posts/grokgoogleads5/).

- [x] Python 3.10–3.14 venv (for live `google-ads` package) — done, Python 3.12  
- [x] `XAI_API_KEY` from console.x.ai — done, verified with a live call  
- [x] Google Ads API enabled + Desktop OAuth client + Explorer access (no developer token or manager account needed)  
- [x] Generate `google-ads.yaml` via the OAuth helper script — done, then `chmod 600`  
- [x] `DEMO_MODE=0` and `FORCE_DEMO_ROUTER=0`  
- [x] `python -m bot.main` → list campaigns matches Ads UI — done, including a removed campaign the web page hides  
- [x] Try one tiny budget edit you can reverse — done in [Part 2](/posts/grokgoogleads2/), $1.00 → $1.10 → $1.00 through the control plane  

## Next

[Part 2](/posts/grokgoogleads2/) adds the control plane, a separate program that holds the right to make changes and asks for a `CONFIRM` code first. It is not part of the local agent, and in this series the two are not connected: the agent still changes the account directly, as Step 7 shows. I call the control plane myself with `curl`. The summary at the top of this post lists all five parts.

*Screenshots are captured from real runs of the companion repo against my real Google Ads account, with keys, IDs, and email addresses hidden. Only the Python 3.12 shot is a plain terminal capture from my Mac.*
