---
title: "Google Ads with Grok"
part: 1
description: "Build a terminal program that lets Grok ask for Python tools to read and change a real Google Ads account"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads1/posts-meta.svg"
tags: "grok, xai, google-ads, agents, function-calling"
hidden: false
slug: "grokgoogleads1"
---

# Part 1: a local Grok agent for Google Ads

I wrote a program that runs in my terminal. I type a question about my Google Ads campaign in plain English, Grok asks for a Python function, and my program runs it against my real account. Then I gave it functions that change the account, and I called one of them from Python to add two negative keywords to my live campaign. The code is at the end of this post.

In five posts I put Grok, xAI's AI model, in front of one Google Ads campaign in three ways. The local agent runs in my terminal (this post). The control plane (Parts 2 to 4) is a web server with no AI in it that holds the right to change the account. A bot in Grok Bot, xAI's cloud app for running agents, watches the account on a schedule with a read-only login (Part 5).

## What you need

- Python 3.10 to 3.14. I used 3.12, because the `google-ads` package did not support my Mac's default, 3.15, when I wrote this.
- An xAI API key from [console.x.ai](https://console.x.ai).
- A Google Ads account and a Google Cloud project.
- macOS or Linux commands (bash or zsh). I used a Mac.

My account is small: one search campaign, "Search - Game Night", with a daily budget of $1.00. A script drew the terminal screenshots from the real output, with IDs, keys and email addresses masked.

## How the local agent works

Grok never touches Google Ads itself. With every request my program sends Grok a list of tools, which are named Python functions such as `list_campaigns`. When a question needs one, Grok asks my program to run it, and my program runs it and sends the result back for Grok to explain. This is called function calling ([xAI docs](https://docs.x.ai/developers/tools/function-calling)).

My program is a small harness: the software around the model that holds the conversation, runs the tools and sends the results to Grok ([DeepSeek Harness, Part 4](/posts/deepseekharnessaccounting/) describes a harness in one picture). With Grok, the tools and a system prompt, it is an agent, which is why I call it the local agent.

```text
You (terminal)
   → my program, the harness
        ⇄ Grok, xAI's AI model: asks for a tool, then explains the result
        → tools (small Python functions)
             → Google Ads API
```

## 1. Scaffold the project

Four files in a `bot/` folder do the work: `main.py` is the chat loop, `grok_client.py` talks to xAI and runs the tools, `tools.py` describes them, and `google_ads_ops.py` makes the Google Ads calls. I created them from the code at the end of this post, made `bot/__init__.py` empty, and ran:

```bash
python3.12 -m venv .venv312        # any Python from 3.10 to 3.14 works
source .venv312/bin/activate
pip install -r requirements.txt
```

![](assets/images/grokgoogleads1/p1-01-project-scaffold.webp)
*The project layout after setup*

## 2. Configure the keys

I put the keys in a `.env` file:

```env
XAI_API_KEY=xai-...          # from https://console.x.ai
XAI_MODEL=grok-4
GOOGLE_ADS_CUSTOMER_ID=...   # the 10-digit ID from the account picker, without dashes
GOOGLE_ADS_YAML=./google-ads.yaml
```

For Google I followed the [start guide](https://developers.google.com/google-ads/api/docs/start): I enabled **Google Ads API** on a Google Cloud project, applied for **Explorer** access (the default Test level cannot reach a real account), created an OAuth client of type **Desktop**, and ran `python scripts/generate_google_ads_yaml.py`. Google ended developer tokens on 9 September 2026, so there is no step for one. I also set the OAuth consent screen to **In production**, because the refresh token of an app left in Testing mode expires after seven days. [Part 5](/posts/grokgoogleads5/) covers the whole connection.

The script writes `google-ads.yaml`, which holds a refresh token. Anyone who has this file can read my ad account, and with an admin login can change it and spend my money, until I revoke the access at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). I ran `chmod 600` on it, and I put `.env`, `google-ads.yaml`, `data/`, `*.sqlite3` and `.venv/` in a `.gitignore` before my first commit. The `.env.example` that the scripts mention is the `.env` above with the values removed.

## 3. The tools Grok can ask for

Each tool checks its inputs, calls Google Ads and returns JSON. The system prompt tells Grok to report only what the tools return. Grok can ignore that, so I check any number that matters.

![](assets/images/grokgoogleads1/p1-08-tool-catalog.webp)
*The tools that I send to Grok with every request*

## 4. List campaigns

I started the program with `python -m bot.main` and asked "list my campaigns and status".

![](assets/images/grokgoogleads1/p1-03-list-campaigns.webp)
*My real campaigns. The REMOVED one is old, and the Google Ads web page hides it.*

## 5. Performance

I asked "How did we perform last 7 days?" and added "Read-only: do not change anything", which Grok could ignore. The account has no conversion tracking, so 0 means none recorded. Google counts days in the account's time zone (America/Chicago) and my Mac clock was several hours ahead, so the spend guard in [Part 2](/posts/grokgoogleads2/) reads the account's time zone.

![](assets/images/grokgoogleads1/p1-04-performance-7d.webp)
*Seven days: 715 impressions, 43 clicks, $7.12 of spend and no recorded conversions*

## 6. Which keywords cost the most

![](assets/images/grokgoogleads1/p1-05-keyword-performance.webp)
*Top keywords by cost over seven days. One broad-match keyword took all 43 clicks and $7.12.*

Broad match lets Google show the ad for loosely related searches. [Part 4](/posts/grokgoogleads4/) looks at the search terms behind it.

## 7. Change the account from chat

Seven tools change the live account: `set_campaign_status`, `update_campaign_budget`, `add_negative_keywords`, `remove_negative_keywords`, `add_keywords`, `set_keyword_status` and `remove_keywords`. There is no second step in the code. When Grok asks for one of them, my program runs it and the change happens in Google Ads at once, with no CONFIRM code.

In the control plane from [Part 2](/posts/grokgoogleads2/), a change becomes a draft and happens only after I send a one-time CONFIRM code. The local agent does not use it. I did not use the pause or budget tool on my live campaign. I changed the budget through the control plane in Part 2, from $1.00 to $1.10 and back to $1.00. The local agent refuses any single budget over 10,000 account currency units, which is far too high for a $1 a day campaign.

:::watch-it One chat message can change the live campaign
If I type "pause Search - Game Night", Grok can ask for the pause tool, my program runs it, and the campaign pauses at once. The only safeguards are two instructions to Grok: the system prompt says to confirm the change first, and the tool description says "Use only when the user clearly asks." Nothing in the code makes Grok ask. It also reads search terms from outside while it holds write tools, so a hostile search term could try to steer it. Use a test or low-budget campaign while learning.
:::

To stop the local agent from changing anything, I set `GOOGLE_ADS_YAML` in `.env` to the read-only login file from Part 5, and I ran every read in Parts 1 to 4 this way. In Part 5 I tested that login with a validate-only campaign change: Google refused it with ACTION_NOT_PERMITTED and accepted it from the admin key. That is the only kind of change I tested.

## 8. Negative keywords

A negative keyword tells Google not to show the ad for searches that match it. In [Part 4](/posts/grokgoogleads4/) I found two candidates: the search terms "tech play games" ($0.70) and "houma city" ($0.53). Together they cost $1.23 in seven days and recorded no conversions. Neither term fits a free party-games site.

Grok must choose a match type each time: exact blocks only that search, phrase blocks searches that contain the words in order, and broad blocks searches that contain all the words in any order. My system prompt tells Grok to prefer exact. The code refuses any word that would block one of the campaign's own keywords: as a phrase negative, "game" would block my keyword "game night". It also allows at most 20 words per call, and adds none if any is invalid.

Before the real change I sent one validate-only request, which asks Google whether a change would be allowed without making it. Then I approved the exact words and made one call to `add_negative_keywords` with my admin login: "houma city" and "tech play games", both exact match. It reported two created.

![](assets/images/grokgoogleads1/p1-09-negative-keyword-checks.webp)
*Top: the refusal. Middle: the real call. Bottom: the read-back with the read-only login.*

![](assets/images/grokgoogleads1/p1-11-web-negative-keywords.webp)
*The Google Ads web page shows both on the campaign with exact match, which it draws as square brackets*

I made that call from Python. In a chat test with the read-only login, Grok asked me to confirm the campaign, the two words and the match type before it asked for any tool, and I did not run the final "yes". I cannot yet say that the two words saved anything, because I need more weeks of numbers. To undo the change I would ask the local agent to remove the words, or remove them in the Google Ads web page.

## 9. Keywords

Three tools handle ordinary keywords on one ad group: `add_keywords`, `set_keyword_status` and `remove_keywords`. Adding a keyword can raise my spend. A paused keyword can be switched back on, but a removed one has to be added again without its history, so the system prompt tells Grok to offer pausing first. The code refuses to add a keyword that a negative keyword on the campaign would block.

![](assets/images/grokgoogleads1/p1-12-keyword-checks.webp)
*Four validate-only calls with my admin login. The last was refused because "houma city" is already a negative keyword.*

I tested these tools with offline tests and validate-only requests. I did not change a real keyword.

## 10. Going live

Part 5 shows the real connection step by step: [a real account and a read-only bot](/posts/grokgoogleads5/).

## Limits, and what I checked

- Nothing runs while my laptop is closed. The bot in Part 5 runs on a schedule.
- Nothing warns me when spending jumps. The spend guard in Part 2 and the alerts in [Part 3](/posts/grokgoogleads3/) cover the control plane.
- The local agent has no second check before a change and keeps no record of changes. The control plane has both, but the local agent does not use it.
- I checked that my `XAI_API_KEY` worked on a live call and that the campaign list matched the Google Ads web page. Two things changed on the live account: the budget in Part 2 and the two negative keywords in this post.

## Series

- Part 1: the local agent that answers questions about my account (this post)
- [Part 2](/posts/grokgoogleads2/): the control plane, with drafts and CONFIRM codes
- [Part 3](/posts/grokgoogleads3/): a record that survives restarts, alerts and Docker
- [Part 4](/posts/grokgoogleads4/): recommendations from search terms
- [Part 5](/posts/grokgoogleads5/): a real account and a read-only bot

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

The one-time script from "2. Configure the keys". It opens a Google sign-in in your browser and writes `google-ads.yaml`. It is the script I ran in [Part 5](/posts/grokgoogleads5/).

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

The descriptions of the tools that Grok can ask for ("3. The tools Grok can ask for"), and `run_tool`, which runs the tool that Grok asks for.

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

The terminal chat loop. Run it with `python -m bot.main` ("4. List campaigns").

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
