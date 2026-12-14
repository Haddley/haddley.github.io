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

The code for this post is at the end, in the section called **The code**.

## Summary

This series puts Grok, xAI's AI model, in front of one Google Ads campaign in two ways (a local agent and a hosted Grok Bot), plus a separate control plane that makes changes wait for your approval:

- **A local agent** runs in your terminal (Part 1). You ask about the account in plain English, and Grok calls tools that read it.
- **A control plane** (Parts 2 to 4) is an ordinary web server that you run. It has no AI in it. Docker packages it in Part 3.
- **A hosted Grok Bot** (Part 5) is xAI's own cloud agent. It reads the account on a schedule, using a read-only login.

A human decides what changes. I ran every step myself against my real account. The screenshots hide the keys, IDs, and email addresses.

| Post | What it adds |
|------|--------------|
| **1** | The local agent: a command-line program where you ask Grok about your campaigns, performance, and keywords |
| [2](/posts/grokgoogleads2/) | The control plane: a small web server that holds the right to make changes. Every change is a draft that needs a `CONFIRM` code from you |
| [3](/posts/grokgoogleads3/) | The control plane gets a record of changes that survives restarts, alerts, and a Docker setup |
| [4](/posts/grokgoogleads4/) | Ranked recommendations from search terms, added to the control plane, with a case study on my own campaign |
| [5](/posts/grokgoogleads5/) | A real Google Ads account, and the hosted Grok Bot that reads it on a schedule with a read-only key |

> **What is a control plane?** It is the part of a system that decides what is allowed to change, as opposed to the part that does the work. Here it is a small program meant to sit between an AI agent and your Google Ads account. When something should change, it does not change it straight away. It writes a **draft**, checks the draft against limits you set (for example a maximum daily budget), and waits for you to send a one-time `CONFIRM` code. Only then does the change happen, once, and the control plane records it in an audit log (a list of what changed, and when). It has no AI in it, so its rules do not depend on what a model says. The local agent in this post does not use it: it changes things straight from chat (see Step 7). Part 2 explains why, and lists the control plane's limits.

**Where this ended up:** a Grok Bot with a read-only key does the watching (Part 5), and the local agent answers questions. The control plane (Parts 2 to 4) is an optional extra that shows how to add an approval step before changes. I built and tested it, but nothing else in this series depends on it.

**What you need:** a computer with Python 3.10 to 3.14, an xAI API key, a Google Ads account, and a Google Cloud project. I used a Mac, and the commands in these posts are for macOS or Linux (bash or zsh). Windows may work, because Python, Docker Desktop, and the Google Ads library all run there, but I have not tried it. You would need PowerShell versions of a few commands: activating the virtual environment, setting environment variables, `curl`, and `chmod 600`. The Grok Bot in Part 5 is part of xAI's Premium subscription, and I used its macOS app (see my [Grok Bot posts](/posts/grokbot/)).

**What to expect:** my campaign spends $1 a day, so this is about checking that the machinery works, not about saving money. The numbers and screenshots are real, but they come from one small account, so they may not carry over to yours.

## This post: the local agent

The local agent is a command-line program that takes plain-English requests. Grok can call **tools**, which are named functions (list campaigns, performance, keywords, pause, budget). The program runs the tool that Grok picks and sends back the numbers from your Google Ads account, and Grok explains them.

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
*The three paths to Google Ads in this series. Part 1 is the top one: you, the local agent, Grok, and its tools. The Grok Bot and the control plane come later.*

## About the screenshots

Every screenshot in Parts 1 to 4 comes from a real run against my real Google Ads account and the real Grok API. The account is tiny: one search campaign, **Search - Game Night**, with a daily budget of $1.00. It has an older removed display campaign too, which shows up in some screenshots.

- **Hidden values.** A script renders each terminal window from the real output. It masks the customer ID, campaign IDs, API keys, email addresses, and the control-plane token, and it refuses to save an image if anything that looks like one survives. I also read every image with OCR (text recognition) as a second check.
- **Tidied commands.** The script makes the real calls on local ports of its own, then draws each command the way you would type it (for example port 8080, `$TOKEN`, and the default file paths). The numbers and answers under each command are what came back.
- **Read-only login.** The reads in Parts 1 to 4 used the read-only Google login from [Part 5](/posts/grokgoogleads5/). Only the two budget changes in [Part 2](/posts/grokgoogleads2/) used my admin login.
- **Grok varies.** Grok words its answers differently each time, so yours will not match mine line for line.
- **One real change.** I changed the live campaign once, in Part 2: the daily budget went from $1.00 to $1.10 and straight back to $1.00, through the `CONFIRM` step.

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

```bash
cd google-ads
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

> **Python versions:** `google-ads` 35.2.0 says it supports Python 3.10 to 3.14. I installed it on 3.12 and on 3.14, and the local agent ran against my real account on both. I did not try 3.10, 3.11, or 3.13. Python 3.15 does not work yet: pip refuses to install the package, because it sets an upper limit of below 3.15.

My Mac defaults to Python 3.15, which `google-ads` does not support yet, so the `.venv` above could not install it. I built a second environment on Python 3.12 instead:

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
```

### Live Google Ads credentials

1. Enable **Google Ads API** on a Google Cloud project  
2. Create an OAuth client of type **Desktop** in that same project (OAuth is how Google lets a program act for you without your password)  
3. Apply for **Explorer** access on the project's Google Ads API Overview page. It is Google's entry level for the API, and the default Test level cannot reach a real account  
4. Run `python scripts/generate_google_ads_yaml.py`  

`scripts/generate_google_ads_yaml.py` (in **The code**) writes a `google-ads.yaml` file that holds a refresh token (a long-lived pass that lets the program act for you). Never share or publish this file. If you reach the account only through a manager account, set `login_customer_id`; otherwise leave it blank.

> **Update:** an earlier version of this list had a step "copy a developer token from the Google Ads API Center". Google ended developer tokens on 9 September 2026, so that step no longer exists. [Part 5](/posts/grokgoogleads5/) tells the story.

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

Try: “How did we perform last 7 days?” or “Performance last 30 days.” I add “Read-only: do not change anything” to my prompts as a habit. The account has no conversion tracking set up, so a count of 0 means none were recorded, not that nothing converted. Part 4 comes back to this.

## Step 6 — Which keywords cost the most

![](assets/images/grokgoogleads1/p1-05-keyword-performance.png)
*Top keywords by cost, last 7 days. One broad-match keyword took all 43 clicks and $7.12. The other four had no impressions.*

This is a check people do by hand every week. The agent does it in one prompt. **Broad match** means that Google may show your ad for searches that are only loosely related to the keyword. With one keyword taking all the spend, the next step would be to look at the search terms behind it, which is what [Part 4](/posts/grokgoogleads4/) does.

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

- [x] A Python 3.10–3.14 virtual environment (for the live `google-ads` package) — done, Python 3.12  
- [x] `XAI_API_KEY` from console.x.ai — done, verified with a live call  
- [x] Google Ads API enabled + Desktop OAuth client + Explorer access (no developer token or manager account needed)  
- [x] Generate `google-ads.yaml` with the OAuth helper script — done, then `chmod 600` so that only my user can read it  
- [x] `python -m bot.main` → the campaign list matches the Google Ads web page — done, plus a removed campaign that the web page hides  
- [x] Try one tiny budget edit you can reverse — done in [Part 2](/posts/grokgoogleads2/), $1.00 → $1.10 → $1.00 through the control plane  

## Next

[Part 2](/posts/grokgoogleads2/) adds the control plane, a separate program that holds the right to make changes and asks for a `CONFIRM` code first. It is not part of the local agent, and in this series the two are not connected: the agent still changes the account directly, as Step 7 shows. I call the control plane myself with `curl`. The summary at the top of this post lists all five parts.

*Screenshots are captured from real runs of my `google-ads` project folder against my real Google Ads account, with keys, IDs, and email addresses hidden. Only the Python 3.12 shot is a plain terminal capture from my Mac.*

## The code

This is all the code for Part 1. It is copied from the files that I ran, with two changes: I left the offline demo mode out of `bot/google_ads_ops.py`, and `bot/main.py` is a short version of mine, without the terminal colours and the demo-mode checks. I ran this exact set on Python 3.14 against my real account with the read-only login. The Google Ads functions returned my campaigns, and the chat loop answered a real request through Grok. Create `bot/__init__.py` as an empty file.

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
```

### `scripts/generate_google_ads_yaml.py`

The one-time script from Step 2. It opens a Google sign-in in your browser and writes `google-ads.yaml`. It is the script I ran in [Part 5](/posts/grokgoogleads5/).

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

The calls to Google Ads. `set_campaign_status` and `update_campaign_budget` are the two functions that can change the account (Step 7).

```python
"""Google Ads API operations used as Grok tools."""

from __future__ import annotations

import os
from datetime import date, timedelta
from typing import Any


def _live_client():
    from google.ads.googleads.client import GoogleAdsClient

    yaml_path = os.getenv("GOOGLE_ADS_YAML", "./google-ads.yaml")
    return GoogleAdsClient.load_from_storage(yaml_path)


def _customer_id() -> str:
    cid = os.getenv("GOOGLE_ADS_CUSTOMER_ID", "").replace("-", "").strip()
    if not cid:
        raise ValueError("GOOGLE_ADS_CUSTOMER_ID is not set")
    return cid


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
) -> dict[str, Any]:
    """Performance metrics for one campaign or all campaigns."""
    client = _live_client()
    ga_service = client.get_service("GoogleAdsService")
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    end = date.today() - timedelta(days=1)
    start = end - timedelta(days=days - 1)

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
        WHERE segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'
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
    end = date.today() - timedelta(days=1)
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
    end = date.today() - timedelta(days=1)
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
- For pause/enable or budget changes, confirm the target campaign id/name and the exact change.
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
