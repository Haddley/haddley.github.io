---
title: "Google Ads with Grok"
part: 1
description: "Build a local Grok agent that talks to Google Ads via tool calling — list campaigns, performance, keywords, pause, budget, keyword changes and negative keywords — with screenshots from a real run"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads1/posts-meta.svg"
tags: "grok, xai, google-ads, agents, function-calling"
hidden: false
slug: "grokgoogleads1"
---

# Part 1: a local Grok agent that talks to Google Ads

**Part 1 of 5.** Next: [Part 2](/posts/grokgoogleads2/) · [Part 3](/posts/grokgoogleads3/) · [Part 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

The code for this post is at the end, in the section called **The code**.

## Summary

This series puts Grok, xAI's AI model, in front of one Google Ads campaign in two ways (a local agent and a bot in xAI's Grok Bot app), plus a separate control plane that makes changes wait for your approval:

- **A local agent** runs in your terminal (Part 1). You ask about the account in plain English, and Grok calls tools that read it.
- **A control plane** (Parts 2 to 4) is an ordinary web server that you run. It has no AI in it. Docker packages it in Part 3.
- **A bot in Grok Bot** (Part 5). Grok Bot is xAI's own cloud agent app. The bot reads the account on a schedule, using a read-only login.

A human decides what changes, with one exception: the local agent changes the account directly when I ask it to, with no `CONFIRM` code. I ran every step myself against my real account. The screenshots hide the keys, IDs, and email addresses.

| Post | What it adds |
|------|--------------|
| **1** | The local agent: a command-line program where you ask Grok about your campaigns, performance, and keywords, and can add, pause, and remove keywords and negative keywords (tested offline and with validate-only calls, and the one live change was made from Python) |
| [2](/posts/grokgoogleads2/) | The control plane: a small web server that holds the right to make changes. Every change is a draft that needs a `CONFIRM` code from you |
| [3](/posts/grokgoogleads3/) | The control plane gets a record of changes that survives restarts, alerts, and a Docker setup |
| [4](/posts/grokgoogleads4/) | Ranked recommendations from search terms, added to the control plane, with a case study on my own campaign |
| [5](/posts/grokgoogleads5/) | A real Google Ads account, and a bot in Grok Bot that reads it on a schedule with a read-only key |

> **What is a control plane?** It is the part of a system that decides what is allowed to change, as opposed to the part that does the work. Here it is a small program meant to sit between an AI agent and your Google Ads account. When something should change, it does not change it straight away. It writes a **draft**, checks the draft against limits you set (for example a maximum daily budget), and waits for you to send a one-time `CONFIRM` code. Only then does the change happen, once, and the control plane records it in an audit log (a list of what changed, and when). It has no AI in it, so its rules do not depend on what a model says. The local agent in this post does not use it: it changes things straight from chat (see Step 7). Part 2 explains why, and lists the control plane's limits.

**Where this ended up:** a bot in Grok Bot with a read-only key does the watching (Part 5), and the local agent answers questions. The control plane (Parts 2 to 4) is an optional extra that shows how to add an approval step before changes. I built and tested it. Part 5 does not depend on it, but Parts 3 and 4 extend it, and the code in Part 2 imports files from both, so read Parts 2 to 4 as one program.

**What you need:** a computer with Python 3.10 to 3.14, an xAI API key, a Google Ads account, and a Google Cloud project. I used a Mac, and the commands in these posts are for macOS or Linux (bash or zsh). Windows may work, because Python, Docker Desktop, and the Google Ads library all run there, but I have not tried it. You would need PowerShell versions of a few commands: activating the virtual environment, setting environment variables, `curl`, and `chmod 600`. Grok Bot, the app that Part 5 uses, is part of xAI's Premium subscription, and I used its macOS app (see my [Grok Bot posts](/posts/grokbot/)).

**What to expect:** my campaign spends $1 a day, so this is about checking that the machinery works, not about saving money. The numbers and screenshots are real, but they come from one small account, so they may not carry over to yours.

## Words I use

The same word can mean different things in different places, so these are the meanings that I keep to in all five posts, on the privacy page, and in my [Grok Bot posts](/posts/grokbot/):

| Word | What it means here |
|------|--------------------|
| **Grok** | xAI's AI model. |
| **xAI** | The company that makes Grok. It became SpaceXAI in July 2026, and as of 15 December 2026 its Grok Bot page says SpaceXSI. I keep the name xAI because my API calls still go to `api.x.ai`. See [Grok Bot, Part 1](/posts/grokbot/). |
| **Grok Bot** | xAI's always-on agent product, which I use from its macOS app. It is the product, not one bot. |
| **bot** | One named bot inside Grok Bot, such as Chief of Staff or Tough Guy. In Parts 2 to 5, "the bot" is my bot named Google Ads. |
| **local agent** | The Part 1 program that I run in my terminal. Its code is in the `bot/` folder, but in the text I always call it the local agent. |
| **agent** | An AI program that takes actions, when I mean the general idea. |
| **control plane** | The web server from Part 2 that holds the right to make changes. It has no AI in it. |
| **Google Ads with Grok** | The name of this series of five posts. |
| **Grok Google Ads Bot** | The earlier name of this project. My privacy page still uses it, because it is the app name on Google's sign-in screen. |
| **admin login** | My own Google login, which can change my Ads account. Only the local agent and the control plane use it. |
| **read-only login** | A second Google login that I invited to my Ads account with the Read only access level. Its key file, `google-ads.yaml`, is the key that the bot holds (Part 5). |
| **tool** | A function that Grok can call through the API, such as `list_campaigns` (Part 1). |
| **command** | Something that the bot runs in its shell, such as `python vm_digest.py digest` (Part 5). |
| **cloud computer** | The computer at xAI where bot work runs. All of my bots share it. The app labels it "Bot's computer". |
| **my Mac** | My laptop. |
| **memories** | What a bot keeps between chats. My standing instructions became seven of them. |
| **routine** | A saved instruction plus a schedule, which the bot runs on its own. |
| **skill** | A saved playbook that a bot can follow, such as Library hold. |
| **template** | A shareable copy of a bot's setup. |

Two prompts that I quote in Part 5 keep my original words: in them, "Tools" means commands, and "my local bot" means the local agent.

## This post: the local agent

The local agent is a command-line program that takes plain-English requests. Grok can call **tools**, which are named functions (list campaigns, performance, keywords, pause, budget, keyword changes). The program runs the tool that Grok picks and sends back the numbers from your Google Ads account, and Grok explains them.

This is the foundation. Part 2 adds a control plane, which makes changes wait for a human `CONFIRM` code.

![](assets/images/grokgoogleads1/roadmap-phases.png)
*The series in five parts. This post is Part 1, the local agent.*

## How it fits together

```text
You (terminal)
   → Grok (xAI's AI model, with function calling)
        → tools (small Python functions)
             → Google Ads API
```

**Function calling** means that Grok can ask the program to run a named tool, such as `list_campaigns`, and the program sends the result back for Grok to explain.

![](assets/images/grokgoogleads1/architecture-overview.png)
*The three paths to Google Ads in this series. Part 1 is the top one: you, the local agent, Grok, and its tools. The bot in Grok Bot and the control plane come later.*

## About the screenshots

Every screenshot in Parts 1 to 4 comes from a real run against my real Google Ads account and the real Grok API. The account is tiny: one search campaign, **Search - Game Night**, with a daily budget of $1.00. It has an older removed display campaign too, which shows up in some screenshots.

- **Hidden values.** A script renders each terminal window from the real output. It masks the customer ID, campaign IDs, API keys, email addresses, and the control-plane token, and it refuses to save an image if anything that looks like one survives. I also read every image with OCR (text recognition) as a second check.
- **Tidied commands.** The script makes the real calls on local ports of its own, then draws each command the way you would type it (for example port 8080, `$TOKEN`, and the default file paths). The numbers and answers under each command are what came back.
- **Read-only login.** The reads in Parts 1 to 4 used the read-only Google login from [Part 5](/posts/grokgoogleads5/). Only the two budget changes in [Part 2](/posts/grokgoogleads2/) and the two negative keywords in Step 8 used my admin login.
- **Grok varies.** Grok words its answers differently each time, so yours will not match mine line for line.
- **Two real changes.** I changed the live campaign twice. In Part 2 the daily budget went from $1.00 to $1.10 and straight back to $1.00, through the `CONFIRM` step. In Step 8 I added two exact-match negative keywords with the local agent, with no `CONFIRM` code.

My account has a 10-digit customer ID, which I hide in every screenshot. [Part 5](/posts/grokgoogleads5/) tells the full story of connecting the real account.

The code lives in a folder called `google-ads/` on my Mac. It holds `bot/` (the local agent), `scripts/`, and `control_plane/` (from Part 2). It also has the script that I used to make the screenshots, which I have not included. It is a plain folder, not a published project, so the full code is in each post, in a section called **The code** at the end. My folder also has an offline demo mode with made-up data. The code in these posts leaves it out, because the screenshots do not use it.

## Step 1 — Scaffold

![](assets/images/grokgoogleads1/p1-01-project-scaffold.png)
*The project layout after the Part 1 setup.*

| File | Job |
|------|-----|
| `bot/main.py` | The terminal chat loop |
| `bot/grok_client.py` | Talks to xAI's API and runs the tools Grok asks for |
| `bot/tools.py` | The descriptions of the tools Grok can call |
| `bot/google_ads_ops.py` | The calls to Google Ads |

Create the `google-ads/` folder and each file from **The code** at the end of this post before you run `pip install`. Make `bot/__init__.py` an empty file.

```bash
cd google-ads
python3.12 -m venv .venv312        # any Python from 3.10 to 3.14 works
source .venv312/bin/activate
pip install -r requirements.txt
```

> **Python versions:** `google-ads` 35.2.0 says it supports Python 3.10 to 3.14. I installed it on 3.12 and on 3.14, and the local agent ran against my real account on both. I did not try 3.10, 3.11, or 3.13. Python 3.15 does not work yet: pip refuses to install the package, because it sets an upper limit of below 3.15.

My Mac defaults to Python 3.15, which `google-ads` 35.2.0 did not support when I wrote this on 14 December 2026, so I used Python 3.12 and named the environment `.venv312`. The later posts use that name.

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
```

### Live Google Ads credentials

Read [Part 5, Step 1](/posts/grokgoogleads5/) before you start. It adds settings that these four steps leave out, such as setting the consent screen to **In production**, so that the refresh token does not expire after seven days.

1. Enable **Google Ads API** on a Google Cloud project  
2. Apply for **Explorer** access on the project's Google Ads API Overview page. It is Google's entry level for the API, and the default Test level cannot reach a real account  
3. Create an OAuth client of type **Desktop** in that same project (OAuth is how Google lets a program act for you without your password)  
4. Run `python scripts/generate_google_ads_yaml.py`  

`scripts/generate_google_ads_yaml.py` (in **The code**) writes a `google-ads.yaml` file that holds a refresh token (a pass that lets the program act for you until I revoke it, or for seven days if the consent screen is still in Testing mode). Anyone who has this file can read my ad account, and with an admin login can change it and spend my money, until I revoke the access at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Never share or publish this file, and keep it out of git: put `.env`, `google-ads.yaml`, `data/`, `*.sqlite3`, and `.venv/` in a `.gitignore` file before your first commit. The `.env.example` that the scripts mention is the `.env` above with the values removed: copy it to `.env` and fill it in. If you reach the account only through a manager account, set `login_customer_id`; otherwise leave it blank.

> **No developer token needed:** Google ended developer tokens on 9 September 2026, so there is no step for one. [Part 5](/posts/grokgoogleads5/) walks through the whole connection.

Docs: [Google Ads API](https://developers.google.com/google-ads/api/docs/start) · [xAI function calling](https://docs.x.ai/developers/tools/function-calling)

## Step 3 — Tools Grok can call

![](assets/images/grokgoogleads1/p1-08-tool-catalog.png)
*The list of tools that Grok is told about.*

Each tool is a thin wrapper: check the inputs, call Google Ads, and return the result as JSON (structured text). The descriptions are in `bot/tools.py` and the Google Ads calls are in `bot/google_ads_ops.py`. The system prompt tells Grok to report only what the tools return. That is an instruction, not a guarantee, so check any number that matters.

## Step 4 — List campaigns

```bash
python -m bot.main
```

![](assets/images/grokgoogleads1/p1-03-list-campaigns.png)
*“list my campaigns and status” against my real account. The IDs are masked. The REMOVED campaign is an old one that the Google Ads web page hides.*

You should see IDs, names, status, channel, and daily budget. Behind the scenes the tool sends a GAQL query (Google Ads Query Language) for your account. Google Ads calls an account a *customer*, which is why the query uses your customer ID.

## Step 5 — Performance

![](assets/images/grokgoogleads1/p1-04-performance-7d.png)
*Seven days of real performance: 715 impressions, 43 clicks, $7.12 of spend, and no recorded conversions.*

Try: “How did we perform last 7 days?” or “Performance last 30 days.” I add “Read-only: do not change anything” to my prompts as a habit. That is a request to Grok, not a lock. The account has no conversion tracking set up, so a count of 0 means none were recorded, not that nothing converted. Part 4 comes back to this.

## Step 6 — Which keywords cost the most

![](assets/images/grokgoogleads1/p1-05-keyword-performance.png)
*Top keywords by cost, last 7 days. One broad-match keyword took all 43 clicks and $7.12. The other four had no impressions.*

This is a check people do by hand every week. The local agent does it in one prompt. **Broad match** means that Google may show your ad for searches that are only loosely related to the keyword. With one keyword taking all the spend, the next step would be to look at the search terms behind it, which is what [Part 4](/posts/grokgoogleads4/) does.

## Step 7 — Changing the account from chat

Part 1 lets the local agent change the live account straight from chat, with seven tools: `set_campaign_status` (pause or enable a campaign), `update_campaign_budget`, `add_negative_keywords` and `remove_negative_keywords` (Step 8), and `add_keywords`, `set_keyword_status`, and `remove_keywords` (Step 9). There is no second step in the code. When Grok decides to call one of these tools, the change happens in Google Ads at once.

I did not use the pause or budget tool on my live campaign. I wanted that change to go through the safer path, so I made it in [Part 2](/posts/grokgoogleads2/): the daily budget of Search - Game Night went from $1.00 to $1.10 and back, with a `CONFIRM` code for each change. The control plane does not handle negative keywords, so the negative keyword change in Step 8 did not go through it.

A budget cap sits in the code too: the local agent refuses any single budget over 10,000 account currency units. That cap is far too high for a $1 a day campaign, so Part 2 sets a much lower one.

:::watch-it In Part 1 one chat message can change the live campaign
If I type “pause Search - Game Night”, Grok can call the pause tool, and the campaign is paused at once. The code does not show me what is about to change, and it does not ask me to confirm. The only safeguards are two instructions to Grok: the system prompt says to confirm the campaign and the exact change first, and the tool's description says “Use only when the user clearly asks.” Grok may well ask first, but nothing in the code makes it. Grok could also pick the wrong campaign, or treat a question I did not mean as a command. Search terms and keyword text also come from outside, and Grok reads them while it holds write tools, so a hostile search term could try to steer it. Use a test or low-budget campaign while you learn.

Part 2 adds a second step. A change is first saved as a **draft**, and it happens only after I send a one-time `CONFIRM` code for that exact draft.
:::

If you do not want the local agent to be able to change anything, set `GOOGLE_ADS_YAML` in `.env` to the read-only login file from [Part 5](/posts/grokgoogleads5/). Google refuses changes from that login, so a pause, budget, or negative keyword request should fail. I ran every read in Parts 1 to 4 this way. Part 5 shows how I tested the limit, and that I tested only one kind of change.

## Step 8 — Negative keywords

A **negative keyword** tells Google not to show your ad for searches that match it. [Part 4](/posts/grokgoogleads4/) found two clear candidates on my campaign: the search terms "tech play games" ($0.70) and "houma city" ($0.53). Together they cost $1.23 in seven days and recorded no conversions. The account has no conversion tracking, so I cannot prove that the clicks were wasted, but neither term fits a free party-games site.

The local agent has three tools for this. `list_negative_keywords` reads what is set, `add_negative_keywords` adds words, and `remove_negative_keywords` takes them away. They work on a whole campaign, not on one ad group. Grok must choose a **match type** each time:

- **Exact** blocks only that exact search. My system prompt tells Grok to prefer it.
- **Phrase** blocks any search that contains the words, in that order.
- **Broad** blocks any search that contains all the words, in any order.

The code makes some checks of its own, not only Grok's instructions. It allows at most 20 words per call, and it adds none of them if any one is invalid (for example a word with quotes, brackets, or other characters that Google rejects). It skips words that are already set. And it refuses any word that would block one of the campaign's own keywords. Google does not apply close variants such as plurals to negative keywords, so the check compares whole words. On my campaign, "game" as a phrase negative would block my keyword "game night", so the tool refuses it. As an exact negative, "game" would be allowed.

![](assets/images/grokgoogleads1/p1-09-negative-keyword-checks.png)
*Top: the refusal, from a validate-only call (a request that asks Google whether a change would be allowed, without making it). Middle: the output of the real call that added the two words. Bottom: the read-back afterwards. The campaign ID is replaced by a placeholder.*

Before the real change I sent one validate-only request with a made-up word. Google accepted it, and a read-back showed that nothing had been created. Then, after I approved the exact words, I made one call to `add_negative_keywords` with my admin login: "houma city" and "tech play games", both exact match. It reported two created, and the Google Ads web page shows them:

![](assets/images/grokgoogleads1/p1-11-web-negative-keywords.png)
*The Google Ads web page, cropped to the list of negative keywords. Both are on the campaign (the Level column says Campaign) with exact match, which the page shows as square brackets.*

I made that call from Python, not by typing into the chat. In a chat test with the read-only login, Grok stopped and asked me to confirm the campaign, the two words, and the match type before it called any tool. I did not run the final "yes" through the chat. Reading the list does work through the chat:

![](assets/images/grokgoogleads1/p1-10-grok-lists-negatives.png)
*Grok reading the negative keywords back, through the `list_negative_keywords` tool.*

Two limits:

- **No CONFIRM code.** The control plane from [Part 2](/posts/grokgoogleads2/) handles only pause, enable, and budget changes, so for negative keywords your protection is the checks above and Grok asking first.
- **No saving yet.** Two words that cost $1.23 in a week are a tidy-up. I need more weeks of numbers before I can say that they changed anything.

To undo the change, ask the local agent to remove the words (the match type must be the one that was used to add them), or remove them in the Google Ads web page. I tested removal with a validate-only request: Google accepted it, and nothing was removed.

## Step 9 — Keywords

The local agent also has three tools for ordinary keywords. They work on one ad group, and Grok gets the ad group ID from `list_keywords`. `add_keywords` adds words, `set_keyword_status` pauses or enables them, and `remove_keywords` takes them out.

- **Adding can raise your spend.** A broad match keyword can cost far more than an exact one: in the case study in [Part 4](/posts/grokgoogleads4/), one broad keyword took all 43 clicks. The system prompt tells Grok to prefer exact match. The tool never sets a bid, so a new keyword uses the ad group's bid.
- **Pause before you remove.** A paused keyword can be switched back on. A removed keyword cannot: it has to be added again as a new keyword, without its history. The tool description and the system prompt both tell Grok to offer pausing first.
- **The code checks the same things as for negative keywords.** It allows at most 10 words per call, and it changes nothing if any word is invalid. It skips a word that is already in the ad group, and a word that is not in the ad group (the match type must be the keyword's own). It also refuses to add a keyword that a negative keyword on the campaign would block, so the two sets of tools cannot work against each other.

![](assets/images/grokgoogleads1/p1-12-keyword-checks.png)
*Real calls to the three tools on my account, made as validate-only requests with my admin login: Google was asked whether each change would be allowed, and nothing was changed. The last call shows a refusal, because "houma city" is already a negative keyword on the campaign.*

I tested these tools with offline tests and with the validate-only requests above, not by changing a real keyword. Like the negative keyword tools, they have no `CONFIRM` code, because the control plane from [Part 2](/posts/grokgoogleads2/) does not handle keywords.

## Step 10 — Going live

Everything above needs a working connection to a real Google Ads account. [Part 5](/posts/grokgoogleads5/) shows the connection that worked, step by step: Explorer access on your Google Cloud project, the refresh token, and the first real call. It also adds a read-only login for the bot in Grok Bot.

## What the local agent does *not* solve

The local agent works well while you are at the keyboard. It cannot do these things:

| Missing | What that means | Where the series deals with it |
|---------|-----------------|--------------------------------|
| Nothing runs while your laptop is closed | The local agent only works while you have it open in a terminal, so nobody checks the account overnight | The bot's scheduled reports in [Part 5](/posts/grokgoogleads5/) |
| No warning when spending jumps | If spend suddenly doubles, nothing tells you | The spend guard in [Part 2](/posts/grokgoogleads2/) and notifications in [Part 3](/posts/grokgoogleads3/) |
| No second check before a change | Whatever you type in chat changes the live account at once | Drafts and `CONFIRM` codes in [Part 2](/posts/grokgoogleads2/), but only if I call the control plane myself: the local agent still has no second check |
| No record of changes | The local agent does not keep a list of what was changed and when | The audit log in Parts [2](/posts/grokgoogleads2/) and [3](/posts/grokgoogleads3/), for changes that go through the control plane |

Parts 2 to 5 address these only in part. The control plane gives a second check and a record for the changes that go through it, and the local agent does not use it.

## Go-live checklist (Part 1)

How each item went is in [Part 5](/posts/grokgoogleads5/).

- [x] A Python 3.10–3.14 virtual environment (for the live `google-ads` package) — done, Python 3.12  
- [x] `XAI_API_KEY` from console.x.ai — done, verified with a live call  
- [x] Google Ads API enabled + Desktop OAuth client + Explorer access (no developer token or manager account needed)  
- [x] Generate `google-ads.yaml` with the OAuth helper script — done, then `chmod 600` so that only my user can read it  
- [x] `python -m bot.main` → the campaign list matches the Google Ads web page — done, plus a removed campaign that the web page hides  
- [x] Try one tiny budget edit you can reverse — done in [Part 2](/posts/grokgoogleads2/), $1.00 → $1.10 → $1.00 through the control plane  
- [x] Add negative keywords for the two clearest junk search terms — done in Step 8, two exact-match negatives  

## Next

[Part 2](/posts/grokgoogleads2/) adds the control plane, a separate program that holds the right to make changes and asks for a `CONFIRM` code first. It is not part of the local agent, and in this series the two are not connected: the local agent still changes the account directly, as Step 7 shows. I call the control plane myself with `curl`. The summary at the top of this post lists all five parts.

*Screenshots are captured from real runs of my `google-ads` project folder against my real Google Ads account, with keys, IDs, and email addresses hidden. Only the Python 3.12 shot is a plain terminal capture from my Mac.*

## The code

This is all the code for Part 1. The three longest listings are collapsed, so click a file name to open one. It is copied from the files that I ran, with two changes: I left the offline demo mode out of `bot/google_ads_ops.py`, and `bot/main.py` is a short version of mine, without the terminal colours and the demo-mode checks. I ran this exact set on Python 3.14 against my real account with the read-only login. The Google Ads functions returned my campaigns, and the chat loop answered a real request through Grok. The functions that change the account were checked in this set only up to the point where a change would be sent: they listed the two negative keywords, skipped words that were already set, and refused a word that would block one of my own keywords (or that a negative keyword would block). The real negative keyword add ran from my project folder, which has the same code plus the demo mode. Create `bot/__init__.py` as an empty file.

### `requirements.txt`

The packages to install. I left out `rich` and `cairosvg`, which only my own display and screenshot scripts use.

```text
openai>=1.40.0
# Live Ads API. google-ads 35.2.0 supports Python 3.10 to 3.14. On Python 3.15, pip stops
# with an error until Google adds support.
google-ads>=35.0.0
google-auth-oauthlib>=1.2.0
python-dotenv>=1.0.0
pyyaml>=6.0.0
fastapi>=0.115.0
uvicorn>=0.30.0
pydantic>=2.0.0
# Time-zone database for Python's zoneinfo (Windows and some slim images have none).
tzdata>=2024.1
```

### `scripts/generate_google_ads_yaml.py`

The one-time script from Step 2. It opens a Google sign-in in your browser and writes `google-ads.yaml`. It is the script I ran in [Part 5](/posts/grokgoogleads5/).

:::under-the-hood scripts/generate_google_ads_yaml.py
```python
#!/usr/bin/env python3
"""One-time helper: build google-ads.yaml and obtain an OAuth refresh token.

Prereqs:
  1. Google Cloud project with Google Ads API enabled
  2. OAuth 2.0 Desktop client ID + secret (from that same project)
  3. Explorer access applied for on that project's "Google Ads API Overview"
     page in Cloud Console (needed for production accounts)

Developer tokens were sunset on 2026-09-09: they are optional and ignored by the
API, and a manager account is no longer required. Leave them blank.
"""

from __future__ import annotations

import argparse
import pathlib
import sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "google-ads.yaml"


def prompt(label: str, default: str = "") -> str:
    suffix = f" [{default}]" if default else ""
    value = input(f"{label}{suffix}: ").strip()
    return value or default


def main() -> int:
    ap = argparse.ArgumentParser(description="Create a google-ads.yaml with an OAuth refresh token.")
    ap.add_argument("--out", default=str(OUT), help="file to write (default: ./google-ads.yaml)")
    ap.add_argument("--force", action="store_true", help="overwrite the file if it already exists")
    args = ap.parse_args()
    out_path = pathlib.Path(args.out).expanduser().resolve()
    if out_path.exists() and not args.force:
        print(f"{out_path} already exists. Choose another name with --out, or pass --force to overwrite.", file=sys.stderr)
        return 1

    print("=== Google Ads API credential setup ===\n")
    print("Create a Desktop OAuth client in Google Cloud Console and enable Google Ads API.")
    print("No developer token is needed any more (sunset 2026-09-09); leave it blank.\n")

    client_id = prompt("OAuth client_id")
    client_secret = prompt("OAuth client_secret")
    developer_token = prompt("Developer token (optional, ignored by the API; blank is fine)", "")
    login_customer_id = prompt(
        "login_customer_id (manager ID, no dashes; blank unless you go through a manager)", ""
    ).replace("-", "")

    if not all([client_id, client_secret]):
        print("client_id and client_secret are required.", file=sys.stderr)
        return 1

    print("\nStarting OAuth installed-app flow (browser will open)…")
    try:
        from google_auth_oauthlib.flow import InstalledAppFlow
    except ImportError:
        print("Install deps first: pip install -r requirements.txt google-auth-oauthlib")
        return 1

    # Google Ads API scope
    scopes = ["https://www.googleapis.com/auth/adwords"]
    flow = InstalledAppFlow.from_client_config(
        {
            "installed": {
                "client_id": client_id,
                "client_secret": client_secret,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": ["http://localhost"],
            }
        },
        scopes=scopes,
    )
    creds = flow.run_local_server(port=0)
    refresh_token = creds.refresh_token
    if not refresh_token:
        print("No refresh_token returned. Revoke prior access and retry.", file=sys.stderr)
        return 1

    data = {
        "client_id": client_id,
        "client_secret": client_secret,
        "refresh_token": refresh_token,
        "use_proto_plus": True,
    }
    if developer_token:
        data["developer_token"] = developer_token
    if login_customer_id:
        data["login_customer_id"] = login_customer_id

    out_path.write_text(yaml.safe_dump(data, sort_keys=False), encoding="utf-8")
    out_path.chmod(0o600)
    print(f"\nWrote {out_path} (owner-only permissions)")
    print("Keep this file private. It is gitignored.")
    print("Next: copy .env.example → .env, set XAI_API_KEY, then: python -m bot.main")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```
:::

### `bot/tools.py`

The descriptions of the tools that Grok can call (Step 3), and `run_tool`, which runs the tool that Grok picks.

```python
"""Tool schemas and dispatch for Grok function calling."""

from __future__ import annotations

import json
from typing import Any, Callable

from bot import google_ads_ops as ops

# OpenAI-compatible tool definitions (xAI Grok uses the same shape).
TOOL_DEFINITIONS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "list_campaigns",
            "description": "List Google Ads campaigns with status, channel, and daily budget.",
            "parameters": {
                "type": "object",
                "properties": {
                    "status_filter": {
                        "type": "string",
                        "description": "Optional: ENABLED, PAUSED, or REMOVED",
                    }
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_campaign_performance",
            "description": "Get impressions, clicks, cost, conversions for campaigns over the last N days.",
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {
                        "type": "string",
                        "description": "Optional campaign ID. Omit for all campaigns.",
                    },
                    "days": {
                        "type": "integer",
                        "description": "Lookback days (1-90). Default 7.",
                    },
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "set_campaign_status",
            "description": "Pause or enable a campaign. Use only when the user clearly asks.",
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {"type": "string"},
                    "status": {
                        "type": "string",
                        "enum": ["PAUSED", "ENABLED"],
                    },
                },
                "required": ["campaign_id", "status"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "update_campaign_budget",
            "description": "Set a campaign daily budget. Amount is in account currency (e.g. USD).",
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {"type": "string"},
                    "daily_budget": {
                        "type": "number",
                        "description": "New daily budget, e.g. 50.0",
                    },
                },
                "required": ["campaign_id", "daily_budget"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "list_negative_keywords",
            "description": "List the negative keywords already set on a campaign (or on all campaigns).",
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {"type": "string", "description": "Optional. Omit for all campaigns."},
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "add_negative_keywords",
            "description": (
                "Add negative keywords to ONE campaign, so its ads stop showing for searches that "
                "match them. This changes the live account at once. Use only after the user has "
                "approved the exact words, the campaign, and the match type. It refuses words that "
                "would block the campaign's own keywords."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {"type": "string"},
                    "keywords": {
                        "type": "array",
                        "items": {"type": "string"},
                        "maxItems": 20,
                        "description": "Words or phrases, without quotes or brackets.",
                    },
                    "match_type": {
                        "type": "string",
                        "enum": ["EXACT", "PHRASE", "BROAD"],
                        "description": (
                            "EXACT blocks only that exact search (the safest). PHRASE blocks any "
                            "search that contains the words in order. BROAD blocks any search that "
                            "contains all the words, in any order."
                        ),
                    },
                },
                "required": ["campaign_id", "keywords", "match_type"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "remove_negative_keywords",
            "description": (
                "Remove negative keywords from ONE campaign, so its ads can show for those searches "
                "again. This changes the live account at once. Use only after the user has approved "
                "the exact words, the campaign, and the match type. The match type must be the one "
                "the keyword was added with (see list_negative_keywords)."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {"type": "string"},
                    "keywords": {
                        "type": "array",
                        "items": {"type": "string"},
                        "maxItems": 20,
                        "description": "Words or phrases to remove, without quotes or brackets.",
                    },
                    "match_type": {"type": "string", "enum": ["EXACT", "PHRASE", "BROAD"]},
                },
                "required": ["campaign_id", "keywords", "match_type"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "add_keywords",
            "description": (
                "Add keywords to ONE ad group. This changes the live account at once and can raise spend, "
                "so a BROAD keyword can cost far more than an EXACT one. Use only after the user has approved "
                "the exact words, the ad group, and the match type. It never sets a bid, and it refuses words "
                "that a negative keyword on the campaign would block."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "ad_group_id": {"type": "string", "description": "From list_keywords."},
                    "keywords": {
                        "type": "array",
                        "items": {"type": "string"},
                        "maxItems": 10,
                        "description": "Words or phrases, without quotes or brackets.",
                    },
                    "match_type": {"type": "string", "enum": ["EXACT", "PHRASE", "BROAD"]},
                },
                "required": ["ad_group_id", "keywords", "match_type"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "set_keyword_status",
            "description": (
                "Pause or enable keywords in ONE ad group. This changes the live account at once and can be "
                "undone. Prefer it to removing. Use only after the user has approved the exact words, the ad "
                "group, and the match type. The match type must be the one the keyword has (see list_keywords)."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "ad_group_id": {"type": "string", "description": "From list_keywords."},
                    "keywords": {
                        "type": "array",
                        "items": {"type": "string"},
                        "maxItems": 10,
                        "description": "Words or phrases, without quotes or brackets.",
                    },
                    "match_type": {"type": "string", "enum": ["EXACT", "PHRASE", "BROAD"]},
                    "status": {"type": "string", "enum": ["PAUSED", "ENABLED"]},
                },
                "required": ["ad_group_id", "keywords", "match_type", "status"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "remove_keywords",
            "description": (
                "Remove keywords from ONE ad group. This changes the live account at once and CANNOT be undone: "
                "a removed keyword has to be added again as a new one, without its history. Prefer "
                "set_keyword_status with PAUSED. Use only after the user has approved the exact words, the ad "
                "group, and the match type."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "ad_group_id": {"type": "string", "description": "From list_keywords."},
                    "keywords": {
                        "type": "array",
                        "items": {"type": "string"},
                        "maxItems": 10,
                        "description": "Words or phrases, without quotes or brackets.",
                    },
                    "match_type": {"type": "string", "enum": ["EXACT", "PHRASE", "BROAD"]},
                },
                "required": ["ad_group_id", "keywords", "match_type"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "list_keywords",
            "description": "List keywords for the account or a specific campaign.",
            "parameters": {
                "type": "object",
                "properties": {
                    "campaign_id": {"type": "string"},
                    "limit": {"type": "integer", "description": "Max rows (default 50)."},
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "keyword_performance",
            "description": "Top keywords by cost over the last N days.",
            "parameters": {
                "type": "object",
                "properties": {
                    "days": {"type": "integer"},
                    "limit": {"type": "integer"},
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "search_term_report",
            "description": "Search terms that triggered ads, ranked by cost. Use to find negative keyword candidates.",
            "parameters": {
                "type": "object",
                "properties": {
                    "days": {"type": "integer"},
                    "limit": {"type": "integer"},
                },
                "additionalProperties": False,
            },
        },
    },
]

HANDLERS: dict[str, Callable[..., dict[str, Any]]] = {
    "list_campaigns": ops.list_campaigns,
    "get_campaign_performance": ops.get_campaign_performance,
    "set_campaign_status": ops.set_campaign_status,
    "update_campaign_budget": ops.update_campaign_budget,
    "add_negative_keywords": ops.add_negative_keywords,
    "list_negative_keywords": ops.list_negative_keywords,
    "remove_negative_keywords": ops.remove_negative_keywords,
    "add_keywords": ops.add_keywords,
    "set_keyword_status": ops.set_keyword_status,
    "remove_keywords": ops.remove_keywords,
    "list_keywords": ops.list_keywords,
    "keyword_performance": ops.keyword_performance,
    "search_term_report": ops.search_term_report,
}


def run_tool(name: str, arguments: str | dict[str, Any]) -> str:
    """Execute a tool and return a JSON string for the model."""
    if name not in HANDLERS:
        return json.dumps({"ok": False, "error": f"Unknown tool: {name}"})
    try:
        args = json.loads(arguments) if isinstance(arguments, str) else (arguments or {})
        result = HANDLERS[name](**args)
        return json.dumps(result, default=str)
    except TypeError as exc:
        return json.dumps({"ok": False, "error": f"Bad arguments: {exc}"})
    except Exception as exc:  # noqa: BLE001 — surface to model
        return json.dumps({"ok": False, "error": str(exc)})
```

### `bot/google_ads_ops.py`

The calls to Google Ads. Seven functions can change the account: `set_campaign_status`, `update_campaign_budget`, `add_negative_keywords`, `remove_negative_keywords`, `add_keywords`, `set_keyword_status`, and `remove_keywords` (Steps 7 to 9).

:::under-the-hood bot/google_ads_ops.py
```python
"""Google Ads API operations used as Grok tools."""

from __future__ import annotations

import os
import re
from datetime import date, datetime, timedelta, timezone
from typing import Any
from zoneinfo import ZoneInfo


def _live_client():
    from google.ads.googleads.client import GoogleAdsClient

    yaml_path = os.getenv("GOOGLE_ADS_YAML", "./google-ads.yaml")
    return GoogleAdsClient.load_from_storage(yaml_path)


def _customer_id() -> str:
    cid = os.getenv("GOOGLE_ADS_CUSTOMER_ID", "").replace("-", "").strip()
    if not cid:
        raise ValueError("GOOGLE_ADS_CUSTOMER_ID is not set")
    return cid


_TZ_CACHE: dict[str, str] = {}


def _today_in(time_zone: str, now: datetime | None = None) -> date:
    """The calendar date right now in the given time zone."""
    return (now or datetime.now(timezone.utc)).astimezone(ZoneInfo(time_zone)).date()


def _account_today() -> date:
    """Today's date in the account's own time zone.

    Google reports every day in the account's time zone, whatever this computer's clock says.
    If the time zone cannot be read, this falls back to the computer's date.
    """
    try:
        customer_id = _customer_id()
        if customer_id not in _TZ_CACHE:
            rows = _live_client().get_service("GoogleAdsService").search(
                customer_id=customer_id, query="SELECT customer.time_zone FROM customer"
            )
            for row in rows:
                _TZ_CACHE[customer_id] = row.customer.time_zone
                break
        return _today_in(_TZ_CACHE[customer_id])
    except Exception:  # noqa: BLE001
        return date.today()


def _ga_error(exc: Exception) -> dict[str, Any]:
    from google.ads.googleads.errors import GoogleAdsException

    if isinstance(exc, GoogleAdsException):
        messages = [err.message for err in exc.failure.errors]
        return {"ok": False, "error": "; ".join(messages) or str(exc)}
    return {"ok": False, "error": str(exc)}


def list_campaigns(status_filter: str | None = None) -> dict[str, Any]:
    """List campaigns for the configured customer."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()

    query = """
        SELECT
          campaign.id,
          campaign.name,
          campaign.status,
          campaign.advertising_channel_type,
          campaign_budget.amount_micros
        FROM campaign
        ORDER BY campaign.name
    """
    try:
        from google.ads.googleads.errors import GoogleAdsException

        rows = ga_service.search(customer_id=customer_id, query=query)
        campaigns = []
        for row in rows:
            status = row.campaign.status.name
            if status_filter and status.upper() != status_filter.upper():
                continue
            campaigns.append(
                {
                    "id": str(row.campaign.id),
                    "name": row.campaign.name,
                    "status": status,
                    "channel": row.campaign.advertising_channel_type.name,
                    "daily_budget": round(row.campaign_budget.amount_micros / 1_000_000, 2),
                }
            )
        return {"ok": True, "customer_id": customer_id, "campaigns": campaigns}
    except GoogleAdsException as exc:
        return _ga_error(exc)


def get_campaign_performance(
    campaign_id: str | None = None,
    days: int = 7,
    include_today: bool = False,
) -> dict[str, Any]:
    """Performance metrics for one campaign or all campaigns.

    By default the window is the last `days` full days, ending yesterday. With
    include_today=True it is today so far (`days` is ignored). Both use the account's time zone.
    """
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    if include_today:
        start = end = _account_today()
        date_filter = "segments.date DURING TODAY"
    else:
        end = _account_today() - timedelta(days=1)
        start = end - timedelta(days=days - 1)
        date_filter = f"segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'"

    where = f"AND campaign.id = {int(campaign_id)} " if campaign_id else ""
    query = f"""
        SELECT
          campaign.id,
          campaign.name,
          metrics.impressions,
          metrics.clicks,
          metrics.cost_micros,
          metrics.conversions,
          metrics.ctr,
          metrics.average_cpc
        FROM campaign
        WHERE {date_filter}
          {where}
        ORDER BY metrics.cost_micros DESC
    """
    try:
        from google.ads.googleads.errors import GoogleAdsException

        rows = ga_service.search(customer_id=customer_id, query=query)
        results = []
        for row in rows:
            results.append(
                {
                    "id": str(row.campaign.id),
                    "name": row.campaign.name,
                    "impressions": row.metrics.impressions,
                    "clicks": row.metrics.clicks,
                    "cost": round(row.metrics.cost_micros / 1_000_000, 2),
                    "conversions": row.metrics.conversions,
                    "ctr": round(row.metrics.ctr * 100, 2),
                    "avg_cpc": round(row.metrics.average_cpc / 1_000_000, 2),
                }
            )
        return {
            "ok": True,
            "from": start.isoformat(),
            "to": end.isoformat(),
            "results": results,
        }
    except GoogleAdsException as exc:
        return _ga_error(exc)


def set_campaign_status(campaign_id: str, status: str) -> dict[str, Any]:
    """Pause or enable a campaign. status: PAUSED | ENABLED."""
    status = status.upper().strip()
    if status not in {"PAUSED", "ENABLED"}:
        return {"ok": False, "error": "status must be PAUSED or ENABLED"}

    from google.protobuf import field_mask_pb2
    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    campaign_service = client.get_service("CampaignService")
    customer_id = _customer_id()

    op = client.get_type("CampaignOperation")
    campaign = op.update
    campaign.resource_name = campaign_service.campaign_path(customer_id, int(campaign_id))
    campaign.status = getattr(client.enums.CampaignStatusEnum, status)
    op.update_mask.CopyFrom(field_mask_pb2.FieldMask(paths=["status"]))

    try:
        response = campaign_service.mutate_campaigns(
            customer_id=customer_id, operations=[op]
        )
        return {
            "ok": True,
            "resource": response.results[0].resource_name,
            "status": status,
        }
    except GoogleAdsException as exc:
        return _ga_error(exc)


def update_campaign_budget(campaign_id: str, daily_budget: float) -> dict[str, Any]:
    """Set a campaign's daily budget in account currency units (e.g. 50.00)."""
    if daily_budget <= 0:
        return {"ok": False, "error": "daily_budget must be > 0"}
    if daily_budget > 10_000:
        return {
            "ok": False,
            "error": "Refusing budgets over 10000 in one step; raise the limit intentionally if needed.",
        }

    from google.protobuf import field_mask_pb2
    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    budget_service = client.get_service("CampaignBudgetService")
    customer_id = _customer_id()

    query = f"""
        SELECT campaign.id, campaign_budget.resource_name, campaign_budget.amount_micros
        FROM campaign
        WHERE campaign.id = {int(campaign_id)}
        LIMIT 1
    """
    try:
        rows = list(ga_service.search(customer_id=customer_id, query=query))
        if not rows:
            return {"ok": False, "error": f"Campaign {campaign_id} not found"}
        budget_rn = rows[0].campaign_budget.resource_name
        old = rows[0].campaign_budget.amount_micros / 1_000_000

        op = client.get_type("CampaignBudgetOperation")
        budget = op.update
        budget.resource_name = budget_rn
        budget.amount_micros = int(round(daily_budget * 1_000_000))
        op.update_mask.CopyFrom(field_mask_pb2.FieldMask(paths=["amount_micros"]))

        response = budget_service.mutate_campaign_budgets(
            customer_id=customer_id, operations=[op]
        )
        return {
            "ok": True,
            "resource": response.results[0].resource_name,
            "old_daily_budget": round(old, 2),
            "new_daily_budget": round(daily_budget, 2),
        }
    except GoogleAdsException as exc:
        return _ga_error(exc)


# --- Negative keywords -------------------------------------------------------------------
# A negative keyword tells Google never to show a campaign's ads for searches that contain
# those words. These go on the campaign (not an ad group), and they can be removed again in
# the Google Ads web page, or with remove_negative_keywords.

NEGATIVE_MATCH_TYPES = ("EXACT", "PHRASE", "BROAD")
MAX_NEGATIVES_PER_CALL = 20
_BAD_KEYWORD_CHARS = re.compile(r'[!@%^()={};~`<>?\\|,"\[\]]')


def _clean_keyword(text: Any) -> tuple[str | None, str | None]:
    """Return (cleaned text, None), or (None, why it was rejected)."""
    cleaned = " ".join(str(text).lower().split())
    if not cleaned:
        return None, "empty"
    if len(cleaned) > 80:
        return None, "longer than 80 characters"
    if len(cleaned.split()) > 10:
        return None, "more than 10 words"
    if _BAD_KEYWORD_CHARS.search(cleaned):
        return None, (
            "contains a character Google does not allow; do not add quotes or brackets, "
            "pass the match type separately"
        )
    return cleaned, None


def _would_block(negative: str, match_type: str, keyword: str) -> bool:
    """Would this negative stop ads for this positive keyword?

    Negative keywords do not use close variants (plurals, misspellings), so whole words are compared.
    """
    neg, kw = negative.split(), keyword.lower().split()
    if match_type == "EXACT":
        return neg == kw
    if match_type == "BROAD":
        return set(neg) <= set(kw)
    n = len(neg)  # PHRASE: the words appear together, in the same order
    return any(kw[i : i + n] == neg for i in range(len(kw) - n + 1))


def list_negative_keywords(campaign_id: str | None = None) -> dict[str, Any]:
    """List campaign-level negative keywords, for one campaign or all of them."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()
    where = f"AND campaign.id = {int(campaign_id)}" if campaign_id else ""

    query = f"""
        SELECT
          campaign.id,
          campaign.name,
          campaign_criterion.keyword.text,
          campaign_criterion.keyword.match_type
        FROM campaign_criterion
        WHERE campaign_criterion.type = 'KEYWORD'
          AND campaign_criterion.negative = TRUE
          AND campaign_criterion.status != 'REMOVED'
          {where}
        ORDER BY campaign.name, campaign_criterion.keyword.text
    """
    try:
        from google.ads.googleads.errors import GoogleAdsException

        rows = ga_service.search(customer_id=customer_id, query=query)
        found = [
            {
                "campaign_id": str(row.campaign.id),
                "campaign": row.campaign.name,
                "text": row.campaign_criterion.keyword.text.lower(),
                "match_type": row.campaign_criterion.keyword.match_type.name,
            }
            for row in rows
        ]
        return {"ok": True, "negative_keywords": found}
    except GoogleAdsException as exc:
        return _ga_error(exc)


def add_negative_keywords(
    campaign_id: str,
    keywords: list[str],
    match_type: str,
    validate_only: bool = False,
) -> dict[str, Any]:
    """Add negative keywords to one campaign. This changes the live account at once.

    Safety checks, before anything is sent:
    - at most 20 words or phrases per call, and each one must be valid;
    - nothing is added if a negative would block one of the campaign's own keywords;
    - words that are already negatives are skipped.
    validate_only=True asks Google whether the request would be accepted, without making it.
    """
    match_type = str(match_type).upper().strip()
    if match_type not in NEGATIVE_MATCH_TYPES:
        return {"ok": False, "error": "match_type must be EXACT, PHRASE or BROAD"}
    if isinstance(keywords, str):
        keywords = [keywords]
    if not keywords:
        return {"ok": False, "error": "keywords is empty"}
    if len(keywords) > MAX_NEGATIVES_PER_CALL:
        return {"ok": False, "error": f"At most {MAX_NEGATIVES_PER_CALL} negative keywords per call"}
    try:
        int(campaign_id)
    except (TypeError, ValueError):
        return {"ok": False, "error": "campaign_id must be a number"}

    wanted: list[str] = []
    invalid: list[dict[str, str]] = []
    for raw in keywords:
        text, why = _clean_keyword(raw)
        if text is None:
            invalid.append({"text": str(raw), "problem": why or "invalid"})
        elif text not in wanted:
            wanted.append(text)
    if invalid:
        return {"ok": False, "error": "Some keywords are not valid. Nothing was added.", "invalid": invalid}

    existing = list_negative_keywords(campaign_id)
    if not existing.get("ok"):
        return existing
    already = {(k["text"], k["match_type"]) for k in existing["negative_keywords"]}

    own = list_keywords(campaign_id=campaign_id, limit=200)
    if not own.get("ok"):
        return own
    if len(own["keywords"]) >= 200:
        return {
            "ok": False,
            "error": "This campaign has 200 or more keywords, too many to check for conflicts. "
            "Add these negatives in the Google Ads web page.",
        }

    conflicts = [
        {"negative": text, "would_block_your_keyword": kw["text"]}
        for text in wanted
        for kw in own["keywords"]
        if _would_block(text, match_type, kw["text"])
    ]
    if conflicts:
        return {
            "ok": False,
            "error": "These negatives would block the campaign's own keywords. Nothing was added.",
            "conflicts": conflicts,
        }

    skipped = [
        {"text": t, "reason": f"already a {match_type} negative keyword"}
        for t in wanted
        if (t, match_type) in already
    ]
    to_add = [t for t in wanted if (t, match_type) not in already]
    if not to_add:
        return {"ok": True, "campaign_id": str(campaign_id), "added": [], "skipped": skipped}

    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    criterion_service = client.get_service("CampaignCriterionService")
    campaign_path = client.get_service("CampaignService").campaign_path(
        _customer_id(), int(campaign_id)
    )
    operations = []
    for text in to_add:
        op = client.get_type("CampaignCriterionOperation")
        criterion = op.create
        criterion.campaign = campaign_path
        criterion.negative = True
        criterion.keyword.text = text
        criterion.keyword.match_type = getattr(client.enums.KeywordMatchTypeEnum, match_type)
        operations.append(op)

    request = client.get_type("MutateCampaignCriteriaRequest")
    request.customer_id = _customer_id()
    request.operations.extend(operations)
    request.validate_only = validate_only
    try:
        response = criterion_service.mutate_campaign_criteria(request=request)
    except GoogleAdsException as exc:
        return _ga_error(exc)
    return {
        "ok": True,
        "validate_only": validate_only,
        "campaign_id": str(campaign_id),
        "match_type": match_type,
        "added": [] if validate_only else to_add,
        "would_add": to_add if validate_only else [],
        "skipped": skipped,
        "resources_created": 0 if validate_only else len(response.results),
    }


def _negative_resource_names(campaign_id: str) -> dict[tuple[str, str], str]:
    """Map (text, match type) to the resource name of each campaign-level negative keyword."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    query = f"""
        SELECT
          campaign_criterion.resource_name,
          campaign_criterion.keyword.text,
          campaign_criterion.keyword.match_type
        FROM campaign_criterion
        WHERE campaign.id = {int(campaign_id)}
          AND campaign_criterion.type = 'KEYWORD'
          AND campaign_criterion.negative = TRUE
          AND campaign_criterion.status != 'REMOVED'
    """
    rows = ga_service.search(customer_id=_customer_id(), query=query)
    return {
        (row.campaign_criterion.keyword.text.lower(), row.campaign_criterion.keyword.match_type.name): row.campaign_criterion.resource_name
        for row in rows
    }


def remove_negative_keywords(
    campaign_id: str,
    keywords: list[str],
    match_type: str,
    validate_only: bool = False,
) -> dict[str, Any]:
    """Remove negative keywords from one campaign, so its ads can show for those searches again.

    This changes the live account at once. match_type must be the one each keyword was added with
    (see list_negative_keywords). Words that are not set as negatives are skipped.
    validate_only=True asks Google whether the request would be accepted, without making it.
    """
    match_type = str(match_type).upper().strip()
    if match_type not in NEGATIVE_MATCH_TYPES:
        return {"ok": False, "error": "match_type must be EXACT, PHRASE or BROAD"}
    if isinstance(keywords, str):
        keywords = [keywords]
    if not keywords:
        return {"ok": False, "error": "keywords is empty"}
    if len(keywords) > MAX_NEGATIVES_PER_CALL:
        return {"ok": False, "error": f"At most {MAX_NEGATIVES_PER_CALL} negative keywords per call"}
    try:
        int(campaign_id)
    except (TypeError, ValueError):
        return {"ok": False, "error": "campaign_id must be a number"}

    wanted: list[str] = []
    for raw in keywords:
        text, _ = _clean_keyword(raw)
        if text and text not in wanted:
            wanted.append(text)
    if not wanted:
        return {"ok": False, "error": "No usable keywords were given"}

    existing = list_negative_keywords(campaign_id)
    if not existing.get("ok"):
        return existing
    have = {(k["text"], k["match_type"]) for k in existing["negative_keywords"]}
    to_remove = [t for t in wanted if (t, match_type) in have]
    skipped = [
        {"text": t, "reason": f"not a {match_type} negative keyword on this campaign"}
        for t in wanted
        if (t, match_type) not in have
    ]
    if not to_remove:
        return {"ok": True, "campaign_id": str(campaign_id), "removed": [], "skipped": skipped}

    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    try:
        resources = _negative_resource_names(campaign_id)
        operations = []
        for text in to_remove:
            op = client.get_type("CampaignCriterionOperation")
            op.remove = resources[(text, match_type)]
            operations.append(op)
        request = client.get_type("MutateCampaignCriteriaRequest")
        request.customer_id = _customer_id()
        request.operations.extend(operations)
        request.validate_only = validate_only
        response = client.get_service("CampaignCriterionService").mutate_campaign_criteria(request=request)
    except GoogleAdsException as exc:
        return _ga_error(exc)
    return {
        "ok": True,
        "validate_only": validate_only,
        "campaign_id": str(campaign_id),
        "match_type": match_type,
        "removed": [] if validate_only else to_remove,
        "would_remove": to_remove if validate_only else [],
        "skipped": skipped,
        "resources_removed": 0 if validate_only else len(response.results),
    }


# --- Ordinary keywords -------------------------------------------------------------------
# These work on one ad group. Adding a keyword can raise spend, so a broad match keyword can cost
# far more than an exact one. Pausing a keyword can be undone; removing one cannot (the keyword has
# to be added again as a new one, without its history).

KEYWORD_STATUSES = ("PAUSED", "ENABLED")
MAX_KEYWORDS_PER_CALL = 10


def _prepare_keywords(
    ad_group_id: str, keywords: Any, match_type: str, limit: int
) -> tuple[list[str], str, dict[str, Any] | None]:
    """Check and tidy a request. Returns (words, match type, an error result or None)."""
    match_type = str(match_type).upper().strip()
    if match_type not in NEGATIVE_MATCH_TYPES:
        return [], match_type, {"ok": False, "error": "match_type must be EXACT, PHRASE or BROAD"}
    if isinstance(keywords, str):
        keywords = [keywords]
    if not keywords:
        return [], match_type, {"ok": False, "error": "keywords is empty"}
    if len(keywords) > limit:
        return [], match_type, {"ok": False, "error": f"At most {limit} keywords per call"}
    try:
        int(ad_group_id)
    except (TypeError, ValueError):
        return [], match_type, {"ok": False, "error": "ad_group_id must be a number"}
    wanted: list[str] = []
    invalid: list[dict[str, str]] = []
    for raw in keywords:
        text, why = _clean_keyword(raw)
        if text is None:
            invalid.append({"text": str(raw), "problem": why or "invalid"})
        elif text not in wanted:
            wanted.append(text)
    if invalid:
        return [], match_type, {"ok": False, "error": "Some keywords are not valid. Nothing was changed.", "invalid": invalid}
    return wanted, match_type, None


def _ad_group_campaign(ad_group_id: str) -> dict[str, Any]:
    """Find which campaign an ad group belongs to."""
    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    query = f"""
        SELECT campaign.id, campaign.name, ad_group.name
        FROM ad_group
        WHERE ad_group.id = {int(ad_group_id)}
        LIMIT 1
    """
    try:
        rows = list(client.get_service("GoogleAdsService").search(customer_id=_customer_id(), query=query))
    except GoogleAdsException as exc:
        return _ga_error(exc)
    if not rows:
        return {"ok": False, "error": f"Ad group {ad_group_id} not found"}
    row = rows[0]
    return {"ok": True, "campaign_id": str(row.campaign.id), "campaign": row.campaign.name, "ad_group": row.ad_group.name}


def _keyword_resources(ad_group_id: str) -> dict[tuple[str, str], str]:
    """Map (text, match type) to the resource name of each keyword in an ad group."""
    client = _live_client()
    query = f"""
        SELECT
          ad_group_criterion.resource_name,
          ad_group_criterion.keyword.text,
          ad_group_criterion.keyword.match_type
        FROM ad_group_criterion
        WHERE ad_group.id = {int(ad_group_id)}
          AND ad_group_criterion.type = 'KEYWORD'
          AND ad_group_criterion.negative = FALSE
          AND ad_group_criterion.status != 'REMOVED'
    """
    rows = client.get_service("GoogleAdsService").search(customer_id=_customer_id(), query=query)
    return {
        (r.ad_group_criterion.keyword.text.lower(), r.ad_group_criterion.keyword.match_type.name): r.ad_group_criterion.resource_name
        for r in rows
    }


def _keywords_in_ad_group(ad_group_id: str) -> dict[str, Any]:
    """The campaign of an ad group, and the keywords already in that ad group: {(text, match type): status}."""
    info = _ad_group_campaign(ad_group_id)
    if not info.get("ok"):
        return info
    found = list_keywords(campaign_id=info["campaign_id"], limit=200)
    if not found.get("ok"):
        return found
    if len(found["keywords"]) >= 200:
        return {
            "ok": False,
            "error": "This campaign has 200 or more keywords, too many to check safely. "
            "Make this change in the Google Ads web page.",
        }
    have = {
        (k["text"].lower(), k["match_type"]): k["status"]
        for k in found["keywords"]
        if k["ad_group_id"] == str(ad_group_id)
    }
    return {"ok": True, "campaign_id": info["campaign_id"], "have": have}


def _send_keyword_changes(operations: list, validate_only: bool):
    """Send ad group keyword changes to Google, or only ask whether they would be accepted."""
    client = _live_client()
    request = client.get_type("MutateAdGroupCriteriaRequest")
    request.customer_id = _customer_id()
    request.operations.extend(operations)
    request.validate_only = validate_only
    return client.get_service("AdGroupCriterionService").mutate_ad_group_criteria(request=request)


def add_keywords(
    ad_group_id: str,
    keywords: list[str],
    match_type: str,
    validate_only: bool = False,
) -> dict[str, Any]:
    """Add keywords to one ad group. This changes the live account at once.

    Checks before anything is sent: at most 10 per call and all valid; keywords already in the
    ad group are skipped; and nothing is added if a negative keyword on the campaign would block it.
    The keyword gets the ad group's bid, so this tool never sets a bid.
    """
    wanted, match_type, error = _prepare_keywords(ad_group_id, keywords, match_type, MAX_KEYWORDS_PER_CALL)
    if error:
        return error
    ctx = _keywords_in_ad_group(ad_group_id)
    if not ctx.get("ok"):
        return ctx
    negatives = list_negative_keywords(ctx["campaign_id"])
    if not negatives.get("ok"):
        return negatives
    blocked = [
        {"keyword": text, "blocked_by_negative": n["text"], "negative_match_type": n["match_type"]}
        for text in wanted
        for n in negatives["negative_keywords"]
        if _would_block(n["text"], n["match_type"], text)
    ]
    if blocked:
        return {
            "ok": False,
            "error": "A negative keyword on this campaign would block these keywords. Nothing was added.",
            "blocked": blocked,
        }
    skipped = [{"text": t, "reason": f"already a {match_type} keyword in this ad group"} for t in wanted if (t, match_type) in ctx["have"]]
    to_add = [t for t in wanted if (t, match_type) not in ctx["have"]]
    if not to_add:
        return {"ok": True, "ad_group_id": str(ad_group_id), "added": [], "skipped": skipped}

    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    ad_group_path = client.get_service("AdGroupService").ad_group_path(_customer_id(), int(ad_group_id))
    operations = []
    for text in to_add:
        op = client.get_type("AdGroupCriterionOperation")
        criterion = op.create
        criterion.ad_group = ad_group_path
        criterion.status = client.enums.AdGroupCriterionStatusEnum.ENABLED
        criterion.keyword.text = text
        criterion.keyword.match_type = getattr(client.enums.KeywordMatchTypeEnum, match_type)
        operations.append(op)
    try:
        response = _send_keyword_changes(operations, validate_only)
    except GoogleAdsException as exc:
        return _ga_error(exc)
    return {
        "ok": True,
        "validate_only": validate_only,
        "ad_group_id": str(ad_group_id),
        "match_type": match_type,
        "added": [] if validate_only else to_add,
        "would_add": to_add if validate_only else [],
        "skipped": skipped,
        "resources_created": 0 if validate_only else len(response.results),
    }


def _change_existing_keywords(
    ad_group_id: str,
    keywords: list[str],
    match_type: str,
    action: str,
    status: str | None,
    validate_only: bool,
) -> dict[str, Any]:
    """Shared by set_keyword_status (action "status") and remove_keywords (action "remove")."""
    wanted, match_type, error = _prepare_keywords(ad_group_id, keywords, match_type, MAX_KEYWORDS_PER_CALL)
    if error:
        return error
    ctx = _keywords_in_ad_group(ad_group_id)
    if not ctx.get("ok"):
        return ctx
    have = ctx["have"]
    skipped, to_change = [], []
    for t in wanted:
        if (t, match_type) not in have:
            skipped.append({"text": t, "reason": f"not a {match_type} keyword in this ad group"})
        elif action == "status" and have[(t, match_type)] == status:
            skipped.append({"text": t, "reason": f"already {status}"})
        else:
            to_change.append(t)
    key = "removed" if action == "remove" else "changed"
    if not to_change:
        return {"ok": True, "ad_group_id": str(ad_group_id), key: [], "skipped": skipped}

    from google.protobuf import field_mask_pb2
    from google.ads.googleads.errors import GoogleAdsException

    client = _live_client()
    try:
        resources = _keyword_resources(ad_group_id)
        operations = []
        for text in to_change:
            op = client.get_type("AdGroupCriterionOperation")
            if action == "remove":
                op.remove = resources[(text, match_type)]
            else:
                op.update.resource_name = resources[(text, match_type)]
                op.update.status = getattr(client.enums.AdGroupCriterionStatusEnum, status)
                op.update_mask.CopyFrom(field_mask_pb2.FieldMask(paths=["status"]))
            operations.append(op)
        response = _send_keyword_changes(operations, validate_only)
    except GoogleAdsException as exc:
        return _ga_error(exc)
    result = {
        "ok": True,
        "validate_only": validate_only,
        "ad_group_id": str(ad_group_id),
        "match_type": match_type,
        key: [] if validate_only else to_change,
        "would_" + ("remove" if action == "remove" else "change"): to_change if validate_only else [],
        "skipped": skipped,
    }
    if action == "status":
        result["status"] = status
    return result


def set_keyword_status(
    ad_group_id: str,
    keywords: list[str],
    match_type: str,
    status: str,
    validate_only: bool = False,
) -> dict[str, Any]:
    """Pause or enable keywords in one ad group. This changes the live account at once and can be undone."""
    status = str(status).upper().strip()
    if status not in KEYWORD_STATUSES:
        return {"ok": False, "error": "status must be PAUSED or ENABLED"}
    return _change_existing_keywords(ad_group_id, keywords, match_type, "status", status, validate_only)


def remove_keywords(
    ad_group_id: str,
    keywords: list[str],
    match_type: str,
    validate_only: bool = False,
) -> dict[str, Any]:
    """Remove keywords from one ad group. This changes the live account at once and CANNOT be undone.

    A removed keyword cannot be switched back on. It can only be added again as a new keyword,
    without its history. Pausing (set_keyword_status) is usually the better choice.
    """
    return _change_existing_keywords(ad_group_id, keywords, match_type, "remove", None, validate_only)


def list_keywords(campaign_id: str | None = None, limit: int = 50) -> dict[str, Any]:
    """List keywords with match type, status, and quality score when available."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()
    limit = max(1, min(int(limit), 200))
    where = f"AND campaign.id = {int(campaign_id)}" if campaign_id else ""

    query = f"""
        SELECT
          campaign.id,
          campaign.name,
          ad_group.id,
          ad_group.name,
          ad_group_criterion.keyword.text,
          ad_group_criterion.keyword.match_type,
          ad_group_criterion.status,
          ad_group_criterion.quality_info.quality_score
        FROM keyword_view
        WHERE ad_group_criterion.status != 'REMOVED'
          {where}
        ORDER BY campaign.name, ad_group.name
        LIMIT {limit}
    """
    try:
        from google.ads.googleads.errors import GoogleAdsException

        rows = ga_service.search(customer_id=customer_id, query=query)
        keywords = []
        for row in rows:
            qs = row.ad_group_criterion.quality_info.quality_score
            keywords.append(
                {
                    "campaign_id": str(row.campaign.id),
                    "campaign": row.campaign.name,
                    "ad_group_id": str(row.ad_group.id),
                    "ad_group": row.ad_group.name,
                    "text": row.ad_group_criterion.keyword.text,
                    "match_type": row.ad_group_criterion.keyword.match_type.name,
                    "status": row.ad_group_criterion.status.name,
                    "quality_score": qs if qs else None,
                }
            )
        return {"ok": True, "keywords": keywords}
    except GoogleAdsException as exc:
        return _ga_error(exc)


def keyword_performance(days: int = 7, limit: int = 25) -> dict[str, Any]:
    """Top keywords by cost over the last N days."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    limit = max(1, min(int(limit), 100))
    end = _account_today() - timedelta(days=1)
    start = end - timedelta(days=days - 1)

    query = f"""
        SELECT
          campaign.name,
          ad_group.name,
          ad_group_criterion.keyword.text,
          ad_group_criterion.keyword.match_type,
          metrics.impressions,
          metrics.clicks,
          metrics.cost_micros,
          metrics.conversions,
          metrics.ctr
        FROM keyword_view
        WHERE segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'
        ORDER BY metrics.cost_micros DESC
        LIMIT {limit}
    """
    try:
        from google.ads.googleads.errors import GoogleAdsException

        rows = ga_service.search(customer_id=customer_id, query=query)
        results = []
        for row in rows:
            results.append(
                {
                    "campaign": row.campaign.name,
                    "ad_group": row.ad_group.name,
                    "keyword": row.ad_group_criterion.keyword.text,
                    "match_type": row.ad_group_criterion.keyword.match_type.name,
                    "impressions": row.metrics.impressions,
                    "clicks": row.metrics.clicks,
                    "cost": round(row.metrics.cost_micros / 1_000_000, 2),
                    "conversions": row.metrics.conversions,
                    "ctr": round(row.metrics.ctr * 100, 2),
                }
            )
        return {
            "ok": True,
            "from": start.isoformat(),
            "to": end.isoformat(),
            "results": results,
        }
    except GoogleAdsException as exc:
        return _ga_error(exc)


def search_term_report(days: int = 7, limit: int = 25) -> dict[str, Any]:
    """Search terms report — queries that triggered ads."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    limit = max(1, min(int(limit), 100))
    end = _account_today() - timedelta(days=1)
    start = end - timedelta(days=days - 1)

    query = f"""
        SELECT
          campaign.id,
          campaign.name,
          search_term_view.search_term,
          metrics.impressions,
          metrics.clicks,
          metrics.cost_micros,
          metrics.conversions,
          metrics.ctr
        FROM search_term_view
        WHERE segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'
        ORDER BY metrics.cost_micros DESC
        LIMIT {limit}
    """
    try:
        from google.ads.googleads.errors import GoogleAdsException

        rows = ga_service.search(customer_id=customer_id, query=query)
        results = []
        for row in rows:
            results.append(
                {
                    "campaign_id": str(row.campaign.id),
                    "campaign": row.campaign.name,
                    "search_term": row.search_term_view.search_term,
                    "impressions": row.metrics.impressions,
                    "clicks": row.metrics.clicks,
                    "cost": round(row.metrics.cost_micros / 1_000_000, 2),
                    "conversions": row.metrics.conversions,
                    "ctr": round(row.metrics.ctr * 100, 2),
                }
            )
        return {
            "ok": True,
            "from": start.isoformat(),
            "to": end.isoformat(),
            "results": results,
        }
    except GoogleAdsException as exc:
        return _ga_error(exc)
```
:::

### `bot/grok_client.py`

The loop that sends your request to Grok, runs the tools it asks for, and returns the final answer.

```python
"""xAI Grok client with tool/function calling loop."""

from __future__ import annotations

import os
from typing import Any

from openai import OpenAI

from bot.tools import TOOL_DEFINITIONS, run_tool

SYSTEM_PROMPT = """You are a careful Google Ads campaign manager assistant powered by Grok.
You help the user understand and manage their Google Ads account using tools.

Rules:
- Prefer read-only tools first (list, performance) before any change.
- For pause/enable, budget, keyword or negative keyword changes, confirm the target campaign or ad group (id and name) and the
  exact change first, and make it only after the user says yes. For keywords that means the exact words and the match type.
- Prefer EXACT match unless the user asks for PHRASE or BROAD, because a BROAD keyword can spend far more. Never add a keyword
  or negative keyword the user has not approved.
- Removing a keyword cannot be undone. Offer to pause it instead.
- Never invent metrics; only report tool results.
- Summarize clearly with numbers and short recommendations.
- If a tool returns ok=false, explain the error and suggest the next fix (credentials, permissions, IDs).
- Customer account is configured in the environment; do not ask for secrets.
"""


def make_client() -> OpenAI:
    api_key = os.getenv("XAI_API_KEY")
    if not api_key:
        raise RuntimeError("XAI_API_KEY is not set. Copy .env.example to .env and add your key.")
    return OpenAI(api_key=api_key, base_url="https://api.x.ai/v1")


def chat_once(
    client: OpenAI,
    messages: list[dict[str, Any]],
    model: str | None = None,
    max_tool_rounds: int = 8,
) -> str:
    """Send messages, run any tool calls, return final assistant text."""
    model = model or os.getenv("XAI_MODEL", "grok-4")

    working = list(messages)
    for _ in range(max_tool_rounds):
        response = client.chat.completions.create(
            model=model,
            messages=working,
            tools=TOOL_DEFINITIONS,
            tool_choice="auto",
        )
        msg = response.choices[0].message
        tool_calls = msg.tool_calls or []

        if not tool_calls:
            return (msg.content or "").strip()

        # Append assistant message with tool_calls
        working.append(
            {
                "role": "assistant",
                "content": msg.content,
                "tool_calls": [
                    {
                        "id": tc.id,
                        "type": "function",
                        "function": {
                            "name": tc.function.name,
                            "arguments": tc.function.arguments or "{}",
                        },
                    }
                    for tc in tool_calls
                ],
            }
        )

        for tc in tool_calls:
            result = run_tool(tc.function.name, tc.function.arguments or "{}")
            working.append(
                {
                    "role": "tool",
                    "tool_call_id": tc.id,
                    "content": result,
                }
            )

    return "Stopped after too many tool rounds. Try a narrower request."


def build_system_messages() -> list[dict[str, Any]]:
    customer = os.getenv("GOOGLE_ADS_CUSTOMER_ID", "unknown")
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "system",
            "content": f"Configured Google Ads customer_id={customer} (no dashes).",
        },
    ]
```

### `bot/main.py`

The terminal chat loop. Run it with `python -m bot.main` (Step 4).

:::under-the-hood bot/main.py
```python
"""Minimal terminal chat loop for the local agent."""

from dotenv import load_dotenv

from bot.grok_client import build_system_messages, chat_once, make_client


def main() -> None:
    load_dotenv()
    client = make_client()
    history = build_system_messages()
    print("Type a request, or quit to exit.")
    while True:
        try:
            user = input("\nyou> ").strip()
        except EOFError:
            break
        if user.lower() in {"q", "quit", "exit"}:
            break
        if not user:
            continue
        history.append({"role": "user", "content": user})
        reply = chat_once(client, history)
        history.append({"role": "assistant", "content": reply})
        print("\n" + reply)


if __name__ == "__main__":
    main()
```
:::
