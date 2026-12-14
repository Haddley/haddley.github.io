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

The code for this post is at the end, in the section called **The code**.

The local agent from Part 1 is great while you are at the keyboard. It cannot watch the account while you are away, and its code has no approval step:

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
WRITE  → create draft → you send the exact CONFIRM code → change made once
```

| Action | Auto? | Needs CONFIRM? |
|--------|-------|----------------|
| Digests / guards / lists | Yes | No |
| Pause / enable campaign | No | Yes |
| Change daily budget | No | Yes |
| Anything else (create campaigns, add keywords or negative keywords, change bids) | Not supported | The control plane only accepts the two actions above. The local agent from Part 1 can change keywords, but not through this server |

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

As in [Part 1](/posts/grokgoogleads1/), these shots come from my real Google Ads account with the keys and IDs hidden. A script starts the control plane on a local port, with the drafts kept in a SQLite database (a small database stored in one file) and a tight `MAX_DAILY_BUDGET=2` (my campaign spends $1 a day), and then calls it over HTTP.

- Steps 1 to 3 and the other reads use the read-only Google login from [Part 5](/posts/grokgoogleads5/).
- Steps 4 to 7 make **one real, tiny change** with my admin login: the daily budget of Search - Game Night goes from $1.00 to $1.10 through a `CONFIRM` code, and then back to $1.00 the same way.
- Before the first change the script checks that the budget is exactly $1.00. If anything fails halfway, it sets the budget back to $1.00 directly. Afterwards I read the campaign back with the read-only login: it was ENABLED at $1.00.

## Step 1 — Boot the control plane

```bash
source .venv312/bin/activate
export CONTROL_PLANE_TOKEN='choose-a-long-random-string'
export GOOGLE_ADS_CUSTOMER_ID=1234567890            # your 10-digit customer ID
export GOOGLE_ADS_YAML=~/google-ads-readonly.yaml   # read-only login while you only read
export MAX_DAILY_BUDGET=2                           # my campaign spends $1 a day
uvicorn control_plane.app:app --host 127.0.0.1 --port 8080
```

For Steps 4 to 6 the changes need an admin login, so point `GOOGLE_ADS_YAML` at your admin `google-ads.yaml` and restart.

![](assets/images/grokgoogleads2/p2-01-control-plane-boot.png)
*The server (uvicorn) is running. `GET /v1/health` returns the version and the draft store, which is SQLite by default.*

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
*`GET /v1/guard` compares 1-day and 7-day averages. On my account: $0.89 spent so far today, a 7-day daily average of about $1.02, and no alerts.*

Default limits (you can change them in the code):

- Spending today is 120% or more of the 7-day daily average → warning  
- Spending is 150% or more → critical  
- Cost per conversion (CPA) is 130% or more of the 7-day CPA, once spend is meaningful → warning  
- A campaign spent 30 or more (in your account's currency) over seven days with no conversions → a note  

Guards **never** pause by themselves. They only recommend drafts. In my screenshot `cpa_7d` is `None` because the account has no recorded conversions.

## Step 4 — Create a draft (nothing changes yet)

![](assets/images/grokgoogleads2/p2-04-create-draft.png)
*`POST /v1/drafts` returns a one-time CONFIRM code (the API field is called `confirm_token`), here `CONFIRM d_ef56f8-a1ce`. The draft proposes Search - Game Night daily budget $1.00 → $1.10. I masked the campaign ID, and I show `expires_at` as minutes from now, because the raw value is a Unix timestamp.*

Nothing in Google Ads has changed yet. The code has two parts: the draft ID (`d_ef56f8`) and a four-character ending (`a1ce`), and both must match. The draft expires (default 30 minutes) and is single-use. A rise from $1.00 to $1.10 is 10 cents, which is why I chose it for the one real change.

## Step 5 — A wrong code must fail

![](assets/images/grokgoogleads2/p2-05-confirm-rejected.png)
*`CONFIRM d_dead-beef` → HTTP 400 Unknown draft_id.*

The control plane also rejects expired drafts, reused codes, codes with a wrong ending, actions that are not on the allow-list, and budget jumps over `MAX_BUDGET_JUMP_PCT`. I only tried the wrong-code case on the live account.

## Step 6 — Your CONFIRM makes the change, once

![](assets/images/grokgoogleads2/p2-06-confirm-executed.png)
*The exact code → HTTP 200, `ok: true`, daily budget 1.0 → 1.1. I then read the campaign back from Google Ads, and it showed $1.10.*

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
*The shape of the morning message I want. My script fills a template I wrote with my real digest numbers, so the wording is mine, not Grok's. The bot's own scheduled messages are in [Part 5](/posts/grokgoogleads5/).*

### Known limits of this design

Before I put a cloud agent in front of the control plane, I read what it returns, and I found three problems:

- **The Grok Bot could approve its own change.** The response that creates a draft includes the `CONFIRM` code, and the same access token also works on the confirm path. Only the bot's instructions said a human must type the code, and nothing on the server enforced it.
- **The code could be guessed.** It has four characters (0 to 9 and a to f), which is 65,536 possibilities, and the server does not limit wrong guesses.
- **A limit is missing.** My design notes promised a maximum number of changes per day. It is not implemented, and the default `MAX_DAILY_BUDGET` is 1000, which is far too high for a campaign that spends $1 a day. The low cap in Step 1 limits the damage from one bad budget, but nothing limits how many changes are made in a day.

I fixed none of these in the code. Until someone does, do not give a cloud agent the control plane's access token. In [Part 5](/posts/grokgoogleads5/) I used a different plan: the Grok Bot reads the account directly, with a key that Google itself limits to read-only.

## Step 9 — Kill switches

A **kill switch** is a way to shut a system down fast when something goes wrong. Here are four, from the quickest to the last resort.

![](assets/images/grokgoogleads2/p2-10-kill-switches.png)
*The four kill switches.*

1. Change `CONTROL_PLANE_TOKEN` and restart the server (any program holding the old token stops working)  
2. Stop the server (uvicorn)  
3. Pause Grok Bot schedules  
4. Revoke Google Ads API access (last resort)  

The read-only Grok Bot in [Part 5](/posts/grokgoogleads5/) has its own kill switches: pause its routines, or remove its read-only login from the Google Ads account. My [privacy page](/posts/grokgoogleadsprivacy/) lists the steps.

## This setup versus hiring an ad agency

Between them, the Grok Bot and the control plane can feel “more like a team member.” They are still **not** an agency.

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
- [ ] Tight `MAX_DAILY_BUDGET` and `MAX_BUDGET_JUMP_PCT`  
- [ ] Check that the allow-list holds only the actions you want (today: pause or enable, and budget changes)  
- [ ] Test a wrong CONFIRM code and an expired draft on the setup you will actually use  
- [ ] A cloud agent gets a **Read only** Google login, never your admin key. [Part 5](/posts/grokgoogleads5/) shows how to prove it  
- [ ] Never give a cloud agent the control plane's access token until the CONFIRM code goes to you somewhere the agent cannot see (Step 8)  
- [ ] Know the four kill switches (Step 9)  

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

*Screenshots are captured from real runs of my `google-ads` project folder against my real Google Ads account, with keys, IDs, and email addresses hidden.*

## The code

The control plane's code is copied unchanged from the files that I ran. `app.py` also imports `notify` and `sqlite_store` from [Part 3](/posts/grokgoogleads3/) and `recommend` from [Part 4](/posts/grokgoogleads4/), and it uses `bot/google_ads_ops.py` from [Part 1](/posts/grokgoogleads1/), so add those files before you start it. Create `control_plane/__init__.py` as an empty file. I ran this exact set on Python 3.14 against my real account with the read-only login and called `/v1/health`, `/v1/digest`, `/v1/guard`, and `/v1/recommend`. The digest returned 401 without the token.

### `control_plane/drafts.py`

The drafts and the CONFIRM rules: how a code is made, when it expires, and what is checked before a change is made.

```python
"""In-memory draft store with one-time CONFIRM tokens.

For production, swap to SQLite/Postgres. Fine for single-process Phase 2.
"""

from __future__ import annotations

import hashlib
import secrets
import threading
import time
from dataclasses import asdict, dataclass, field
from typing import Any


@dataclass
class Draft:
    draft_id: str
    action: str
    args: dict[str, Any]
    preview: str
    token_suffix: str
    created_at: float
    expires_at: float
    status: str = "pending"  # pending | executed | failed | expired | cancelled
    result: dict[str, Any] | None = None
    action_hash: str = ""

    def confirm_phrase(self) -> str:
        return f"CONFIRM {self.draft_id}-{self.token_suffix}"

    def to_public(self) -> dict[str, Any]:
        return {
            "draft_id": self.draft_id,
            "action": self.action,
            "args": self.args,
            "preview": self.preview,
            "confirm_token": self.confirm_phrase(),
            "expires_at": self.expires_at,
            "status": self.status,
            "result": self.result,
        }


ALLOWED_ACTIONS = {
    "set_campaign_status",
    "update_campaign_budget",
}


class DraftStore:
    def __init__(self, ttl_seconds: int = 30 * 60) -> None:
        self._ttl = ttl_seconds
        self._lock = threading.Lock()
        self._drafts: dict[str, Draft] = {}
        self._audit: list[dict[str, Any]] = []

    @staticmethod
    def _hash_action(action: str, args: dict[str, Any]) -> str:
        raw = f"{action}:{sorted(args.items())}".encode()
        return hashlib.sha256(raw).hexdigest()[:16]

    def create(self, action: str, args: dict[str, Any], preview: str) -> Draft:
        if action not in ALLOWED_ACTIONS:
            raise ValueError(f"Action not allow-listed for drafts: {action}")
        draft_id = "d_" + secrets.token_hex(3)
        suffix = secrets.token_hex(2)
        now = time.time()
        draft = Draft(
            draft_id=draft_id,
            action=action,
            args=args,
            preview=preview,
            token_suffix=suffix,
            created_at=now,
            expires_at=now + self._ttl,
            action_hash=self._hash_action(action, args),
        )
        with self._lock:
            self._drafts[draft_id] = draft
            self._audit.append(
                {
                    "ts": now,
                    "event": "draft_created",
                    "draft_id": draft_id,
                    "action": action,
                    "preview": preview,
                }
            )
        return draft

    def get(self, draft_id: str) -> Draft | None:
        with self._lock:
            return self._drafts.get(draft_id)

    def confirm(self, phrase: str) -> Draft:
        """Parse 'CONFIRM d_abc-xy12' and mark for execution if valid."""
        phrase = phrase.strip()
        if not phrase.upper().startswith("CONFIRM "):
            raise ValueError("Phrase must start with CONFIRM ")
        body = phrase.split(None, 1)[1].strip()
        if "-" not in body:
            raise ValueError("Token format must be draftId-suffix")
        draft_id, suffix = body.rsplit("-", 1)

        with self._lock:
            draft = self._drafts.get(draft_id)
            if not draft:
                raise ValueError("Unknown draft_id")
            now = time.time()
            if draft.status != "pending":
                raise ValueError(f"Draft is not pending (status={draft.status})")
            if now > draft.expires_at:
                draft.status = "expired"
                raise ValueError("Draft expired")
            if not secrets.compare_digest(draft.token_suffix, suffix):
                self._audit.append(
                    {
                        "ts": now,
                        "event": "confirm_rejected",
                        "draft_id": draft_id,
                        "reason": "bad_token",
                    }
                )
                raise ValueError("Invalid confirm token")
            # Caller executes; we only validate here. Mark is done in mark_*.
            self._audit.append(
                {
                    "ts": now,
                    "event": "confirm_accepted",
                    "draft_id": draft_id,
                    "action": draft.action,
                }
            )
            return draft

    def mark(self, draft_id: str, status: str, result: dict[str, Any] | None) -> None:
        with self._lock:
            draft = self._drafts[draft_id]
            draft.status = status
            draft.result = result
            self._audit.append(
                {
                    "ts": time.time(),
                    "event": f"draft_{status}",
                    "draft_id": draft_id,
                    "result": result,
                }
            )

    def audit_tail(self, limit: int = 50) -> list[dict[str, Any]]:
        with self._lock:
            return list(self._audit[-limit:])
```

### `control_plane/guard_logic.py`

The arithmetic behind the spend guard in Step 3.

```python
"""Spend-guard calculation, shared by the control plane and the read-only VM bundle.

Pure function: takes the 1-day and 7-day performance blocks, returns the payload.
"""

from __future__ import annotations

from typing import Any


def _totals(block: dict[str, Any]) -> dict[str, Any]:
    rows = block.get("results") or []
    spend = sum(r.get("cost") or 0 for r in rows)
    conv = sum(r.get("conversions") or 0 for r in rows)
    clicks = sum(r.get("clicks") or 0 for r in rows)
    cpa = (spend / conv) if conv else None
    return {"spend": spend, "conversions": conv, "clicks": clicks, "cpa": cpa}


def compute_guard(d1: dict[str, Any], d7: dict[str, Any]) -> dict[str, Any]:
    """Anomaly checks: 1d vs 7d performance."""
    if not d1.get("ok") or not d7.get("ok"):
        return {"ok": False, "d1": d1, "d7": d7}

    t1, t7 = _totals(d1), _totals(d7)
    avg7 = {
        "spend": t7["spend"] / 7 if t7["spend"] else 0,
        "cpa": t7["cpa"],
    }
    alerts: list[dict[str, Any]] = []
    if avg7["spend"] and t1["spend"] >= avg7["spend"] * 1.5:
        alerts.append(
            {
                "severity": "critical",
                "code": "spend_spike_150",
                "message": f"1d spend {t1['spend']:.2f} >= 150% of 7d avg {avg7['spend']:.2f}",
            }
        )
    elif avg7["spend"] and t1["spend"] >= avg7["spend"] * 1.2:
        alerts.append(
            {
                "severity": "warn",
                "code": "spend_spike_120",
                "message": f"1d spend {t1['spend']:.2f} >= 120% of 7d avg {avg7['spend']:.2f}",
            }
        )

    if t1["cpa"] and avg7["cpa"] and t1["spend"] >= 20:
        if t1["cpa"] >= avg7["cpa"] * 1.3:
            alerts.append(
                {
                    "severity": "warn",
                    "code": "cpa_spike",
                    "message": f"1d CPA {t1['cpa']:.2f} >= 130% of 7d CPA {avg7['cpa']:.2f}",
                }
            )

    sinks = [
        r
        for r in (d7.get("results") or [])
        if (r.get("cost") or 0) >= 30 and (r.get("conversions") or 0) == 0
    ]
    for s in sinks[:5]:
        alerts.append(
            {
                "severity": "info",
                "code": "zero_conv_spend",
                "message": f"{s.get('name')}: cost={s.get('cost')} conv=0 over 7d",
                "campaign_id": s.get("id"),
            }
        )

    return {
        "ok": True,
        "today": t1,
        "avg_7d_daily_spend": avg7["spend"],
        "cpa_7d": avg7["cpa"],
        "alerts": alerts,
    }
```

### `control_plane/app.py`

The web server and its paths (Step 1). Start it with `uvicorn control_plane.app:app --host 127.0.0.1 --port 8080`.

```python
"""FastAPI control plane for digests, guards, drafts, CONFIRM, notify, recommend.

Run:
  uvicorn control_plane.app:app --host 127.0.0.1 --port 8080

Env:
  CONTROL_PLANE_TOKEN   shared bearer token (required)
  CONTROL_PLANE_DB      sqlite path (default ./data/control_plane.sqlite3)
  DRAFT_STORE           memory | sqlite (default sqlite)
  NOTIFY_WEBHOOK_URL / SLACK_WEBHOOK_URL / NOTIFY_FILE
  GOOGLE_ADS_*          same as bot/.env
  MAX_DAILY_BUDGET, MAX_BUDGET_JUMP_PCT, DRAFT_TTL_SECONDS
"""

from __future__ import annotations

import os
import re
from typing import Any

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from bot import google_ads_ops as ops
from control_plane.drafts import ALLOWED_ACTIONS, DraftStore
from control_plane.guard_logic import compute_guard
from control_plane.notify import notify
from control_plane.recommend import build_recommendations
from control_plane.sqlite_store import SqliteDraftStore

load_dotenv()

app = FastAPI(title="Google Ads Control Plane", version="0.3.0")

_ttl = int(os.getenv("DRAFT_TTL_SECONDS", "1800"))
_store_kind = os.getenv("DRAFT_STORE", "sqlite").lower().strip()
if _store_kind == "memory":
    store: DraftStore | SqliteDraftStore = DraftStore(ttl_seconds=_ttl)
else:
    store = SqliteDraftStore(ttl_seconds=_ttl)

MAX_DAILY_BUDGET = float(os.getenv("MAX_DAILY_BUDGET", "1000"))
MAX_BUDGET_JUMP_PCT = float(os.getenv("MAX_BUDGET_JUMP_PCT", "50"))


def require_auth(authorization: str | None = Header(default=None)) -> None:
    expected = os.getenv("CONTROL_PLANE_TOKEN", "")
    if not expected:
        raise HTTPException(500, "CONTROL_PLANE_TOKEN not configured on server")
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing Bearer token")
    token = authorization.removeprefix("Bearer ").strip()
    if token != expected:
        raise HTTPException(403, "Invalid token")


class DraftRequest(BaseModel):
    action: str
    args: dict[str, Any] = Field(default_factory=dict)
    preview: str = ""


class ConfirmRequest(BaseModel):
    phrase: str


class NotifyRequest(BaseModel):
    title: str
    body: str
    severity: str = "info"


@app.get("/v1/health")
def health() -> dict[str, Any]:
    info: dict[str, Any] = {
        "status": "ok",
        "customer_id": os.getenv("GOOGLE_ADS_CUSTOMER_ID", ""),
        "version": app.version,
        "draft_store": _store_kind,
    }
    if hasattr(store, "stats"):
        info["store"] = store.stats()  # type: ignore[union-attr]
    return info


@app.get("/v1/digest", dependencies=[Depends(require_auth)])
def digest(days: int = 7, notify_out: bool = False) -> dict[str, Any]:
    campaigns = ops.list_campaigns()
    perf = ops.get_campaign_performance(days=days)
    keywords = ops.keyword_performance(days=days, limit=15)
    search_terms = ops.search_term_report(days=days, limit=10)
    payload = {
        "ok": True,
        "days": days,
        "campaigns": campaigns,
        "performance": perf,
        "top_keywords": keywords,
        "search_terms": search_terms,
    }
    if notify_out:
        rows = (perf.get("results") or []) if perf.get("ok") else []
        spend = sum(r.get("cost") or 0 for r in rows)
        conv = sum(r.get("conversions") or 0 for r in rows)
        body = f"{days}d spend={spend:.2f} conv={conv} campaigns={len((campaigns or {}).get('campaigns') or [])}"
        payload["notification"] = notify(
            f"Ads digest ({days}d)",
            body,
            severity="info",
            extra={"spend": spend, "conversions": conv},
        )
    return payload


@app.get("/v1/guard", dependencies=[Depends(require_auth)])
def guard(notify_out: bool = False) -> dict[str, Any]:
    """Anomaly checks: 1d vs 7d performance."""
    d1 = ops.get_campaign_performance(days=1)
    d7 = ops.get_campaign_performance(days=7)
    payload = compute_guard(d1, d7)
    if not payload.get("ok"):
        return payload
    alerts = payload["alerts"]
    if notify_out and alerts:
        top = max(alerts, key=lambda a: {"critical": 3, "warn": 2, "info": 1}.get(a["severity"], 0))
        payload["notification"] = notify(
            f"Ads guard ({top['severity']})",
            "\n".join(f"- {a['message']}" for a in alerts[:8]),
            severity=top["severity"],
            extra={"alert_count": len(alerts)},
        )
    return payload


@app.get("/v1/search_terms", dependencies=[Depends(require_auth)])
def search_terms(days: int = 7, limit: int = 25) -> dict[str, Any]:
    return ops.search_term_report(days=days, limit=limit)


@app.get("/v1/recommend", dependencies=[Depends(require_auth)])
def recommend(max_drafts: int = 3, materialize: bool = False) -> dict[str, Any]:
    """Ranked proposals. If materialize=true, create real drafts for draftable actions."""
    rec = build_recommendations(max_drafts=max_drafts)
    if not rec.get("ok"):
        return rec
    created = []
    if materialize:
        for p in rec.get("draftable") or []:
            draft = store.create(p["action"], p["args"], p["preview"])
            created.append(draft.to_public())
    rec["drafts_created"] = created
    return rec


@app.post("/v1/notify", dependencies=[Depends(require_auth)])
def notify_endpoint(body: NotifyRequest) -> dict[str, Any]:
    return notify(body.title, body.body, severity=body.severity)


@app.post("/v1/drafts", dependencies=[Depends(require_auth)])
def create_draft(body: DraftRequest) -> dict[str, Any]:
    if body.action not in ALLOWED_ACTIONS:
        raise HTTPException(400, f"Action not allowed: {body.action}")

    if body.action == "update_campaign_budget":
        try:
            new_budget = float(body.args["daily_budget"])
        except (KeyError, TypeError, ValueError) as exc:
            raise HTTPException(400, f"daily_budget required: {exc}") from exc
        if new_budget <= 0 or new_budget > MAX_DAILY_BUDGET:
            raise HTTPException(
                400, f"daily_budget must be between 0 and {MAX_DAILY_BUDGET}"
            )

    preview = body.preview or f"{body.action} {body.args}"
    draft = store.create(body.action, body.args, preview)
    return {"ok": True, "draft": draft.to_public()}


@app.post("/v1/confirm", dependencies=[Depends(require_auth)])
def confirm(body: ConfirmRequest) -> dict[str, Any]:
    try:
        draft = store.confirm(body.phrase)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc

    if draft.action == "update_campaign_budget":
        cid = str(draft.args.get("campaign_id", ""))
        new_budget = float(draft.args["daily_budget"])
        listed = ops.list_campaigns()
        if not listed.get("ok"):
            store.mark(draft.draft_id, "failed", listed)
            raise HTTPException(502, f"Could not read campaigns: {listed}")
        current = next(
            (c for c in listed.get("campaigns", []) if c["id"] == cid),
            None,
        )
        if not current:
            store.mark(draft.draft_id, "failed", {"error": "campaign not found"})
            raise HTTPException(404, "campaign not found")
        old = float(current["daily_budget"])
        if old > 0:
            jump_pct = abs(new_budget - old) / old * 100
            if jump_pct > MAX_BUDGET_JUMP_PCT:
                result = {
                    "ok": False,
                    "error": f"Budget jump {jump_pct:.0f}% exceeds cap {MAX_BUDGET_JUMP_PCT}%",
                }
                store.mark(draft.draft_id, "failed", result)
                raise HTTPException(400, result["error"])

    handler = {
        "set_campaign_status": lambda: ops.set_campaign_status(
            **{k: draft.args[k] for k in ("campaign_id", "status")}
        ),
        "update_campaign_budget": lambda: ops.update_campaign_budget(
            **{k: draft.args[k] for k in ("campaign_id", "daily_budget")}
        ),
    }[draft.action]

    try:
        result = handler()
    except Exception as exc:  # noqa: BLE001
        store.mark(draft.draft_id, "failed", {"ok": False, "error": str(exc)})
        notify(
            "Ads CONFIRM failed",
            f"{draft.preview}: {exc}",
            severity="critical",
        )
        raise HTTPException(500, str(exc)) from exc

    status = "executed" if result.get("ok") else "failed"
    store.mark(draft.draft_id, status, result)
    notify(
        f"Ads CONFIRM {status}",
        f"{draft.preview}\n{result}",
        severity="ok" if status == "executed" else "critical",
        extra={"draft_id": draft.draft_id, "result": result},
    )
    return {"ok": result.get("ok", False), "draft_id": draft.draft_id, "result": result}


@app.get("/v1/audit", dependencies=[Depends(require_auth)])
def audit(limit: int = 50) -> dict[str, Any]:
    return {"ok": True, "events": store.audit_tail(limit=limit)}


CONFIRM_RE = re.compile(r"CONFIRM\s+(d_[a-f0-9]+-[a-f0-9]+)", re.I)


@app.post("/v1/confirm_text", dependencies=[Depends(require_auth)])
def confirm_text(body: dict[str, str]) -> dict[str, Any]:
    text = body.get("text", "")
    m = CONFIRM_RE.search(text)
    if not m:
        raise HTTPException(400, "No CONFIRM token found in text")
    return confirm(ConfirmRequest(phrase=f"CONFIRM {m.group(1)}"))
```
