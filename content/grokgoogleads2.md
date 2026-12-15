---
title: "Google Ads with Grok"
part: 2
description: "A small web server that holds the right to change my Google Ads account: drafts, CONFIRM codes, a spend guard, and an audit log"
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

> **What is a control plane?** It is the part of a system that decides what is allowed to change, as opposed to the part that does the work. Here it is a small web server meant to sit between an AI agent and your Google Ads account. A change does not happen straight away: the server writes a **draft**, checks it against limits you set, and waits for your one-time `CONFIRM` code. Then it makes the change once and records it. **It has no AI in it.** The AI pieces in this series are the local agent from Part 1 and, in [Part 5](/posts/grokgoogleads5/), a bot in xAI's Grok Bot app.

The control plane is a separate program on purpose: if the agent held the write rights itself, it could approve its own changes. But I have not wired either AI piece to it. The local agent from Part 1 still changes the account directly, the bot in Part 5 is read-only, and in these posts I call the control plane myself with `curl`.

Part 2 adds two things, and describes a third that I did not use:

1. **The control plane itself**: a small web server that you run, like a vault that holds the right to change the account  
2. **The CONFIRM step**: every change is first saved as a draft, and it happens only when you send that draft's one-time code  
3. **A bot in Grok Bot that calls the control plane** (not used): Step 8 describes the design and the problems that I found in it. [Part 5](/posts/grokgoogleads5/) shows the read-only bot that I use instead  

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

Even after CONFIRM, limits still apply: a maximum daily budget (`MAX_DAILY_BUDGET`, which has no default), a maximum jump per change (`MAX_BUDGET_JUMP_PCT`), a limit on changes per day (`MAX_CHANGES_PER_DAY`), and only the actions on a short approved list (an **allow-list**).

That is the intent. The server has two secrets: the proposer's token (`CONTROL_PLANE_TOKEN`), which can read and create drafts, and the approver's token (`CONTROL_PLANE_APPROVER_TOKEN`), which only confirms. Never give an AI agent the approver's token.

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

A program that holds the proposer's token (`CONTROL_PLANE_TOKEN`) can read through the control plane and create drafts. Only a program that holds the approver's token (`CONTROL_PLANE_APPROVER_TOKEN`) can confirm one. In this series both are mine. The picture shows where it sits next to the other two paths:

![](assets/images/grokgoogleads2/architecture-overview.png)
*Three separate paths to Google Ads. The control plane (bottom) is not used by the other two. Step 8 lists the limits of this design.*

Why not give the bot the write rights itself? A control plane you host is easier to keep a record of, to limit, and to shut off. [Part 5](/posts/grokgoogleads5/) shows what I did in the end: the bot gets read rights only.

## About the screenshots

As in [Part 1](/posts/grokgoogleads1/), these shots come from my real Google Ads account with the keys and IDs hidden. A script starts the control plane on a local port, with the drafts kept in a SQLite database (a small database stored in one file) and a tight `MAX_DAILY_BUDGET=2` (my campaign spends $1 a day), and then calls it over HTTP.

- Steps 1 to 3 and the other reads use the read-only Google login from [Part 5](/posts/grokgoogleads5/).
- Steps 4 to 7 make **one real, tiny change** with my admin login: the daily budget of Search - Game Night goes from $1.00 to $1.10 through a `CONFIRM` code, and then back to $1.00 the same way.
- Before the first change the script checks that the budget is exactly $1.00. If anything fails halfway, it sets the budget back to $1.00 directly. Afterwards I read the campaign back with the read-only login: it was ENABLED at $1.00.

## Step 1 — Boot the control plane

```bash
source .venv312/bin/activate
export CONTROL_PLANE_TOKEN="$(openssl rand -hex 32)"
export CONTROL_PLANE_APPROVER_TOKEN="$(openssl rand -hex 32)"   # a different secret, and only you hold it
export GOOGLE_ADS_CUSTOMER_ID=1234567890            # your 10-digit customer ID
export GOOGLE_ADS_YAML=~/google-ads-readonly.yaml   # read-only login while you only read
export MAX_DAILY_BUDGET=2                           # my campaign spends $1 a day
export RETURN_CONFIRM_CODE=1                        # a demo only: return the CONFIRM code in the create response
uvicorn control_plane.app:app --host 127.0.0.1 --port 8080
```

For Steps 4 to 6 the changes need an admin login, so point `GOOGLE_ADS_YAML` at your admin `google-ads.yaml` and restart. Without `RETURN_CONFIRM_CODE=1`, the code goes to `NOTIFY_FILE` or a webhook ([Part 3](/posts/grokgoogleads3/)), and the server refuses to create a draft when it has nowhere to send the code.

![](assets/images/grokgoogleads2/p2-01-control-plane-boot.png)
*The server (uvicorn) is running. `GET /v1/health` returns the version and the draft store, which is SQLite by default.*

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/v1/health` | Is it running? (no login needed; it returns the version and the draft store, and no customer ID) |
| GET | `/v1/digest?days=7` | Campaigns, performance, and keywords |
| GET | `/v1/guard` | Spending jumps, cost-per-conversion jumps, and campaigns that spend with no conversions |
| POST | `/v1/drafts` | Save a proposed change as a draft, and send its CONFIRM code to the notification channel |
| POST | `/v1/confirm` | Make the change in one draft (needs its CONFIRM code and the approver's token) |
| GET | `/v1/audit` | The record of drafts and changes |

Every path except health needs the header `Authorization: Bearer $CONTROL_PLANE_TOKEN`. The one exception is `/v1/confirm`, which needs `Authorization: Bearer $CONTROL_PLANE_APPROVER_TOKEN` instead.

## Step 2 — Daily digest (read-only)

![](assets/images/grokgoogleads2/p2-02-digest.png)
*`GET /v1/digest?days=7` on my real account: two campaigns, and $7.12 of spend in seven days, all from Search - Game Night.*

A digest is a short summary of the account. This is the data a morning summary would be built from.

## Step 3 — Spend guard

![](assets/images/grokgoogleads2/p2-03-spend-guard.png)
*`GET /v1/guard` before the fix described in Step 8. Its "today" figure was the full day of 13 December: $0.89, against a 7-day daily average of about $1.02, and no alerts.*

Default limits (you can change them in the code):

- Spending today so far is 120% or more of the 7-day daily average → warning  
- Spending is 150% or more → critical  
- Cost per conversion (CPA) is 130% or more of the 7-day CPA, once spend is meaningful → warning  
- A campaign spent 30 or more (in your account's currency) over seven days with no conversions → a note  

Guards **never** pause by themselves. They only raise alerts. In my screenshot `cpa_7d` is `None` because the account has no recorded conversions.

## Step 4 — Create a draft (nothing changes yet)

![](assets/images/grokgoogleads2/p2-04-create-draft.png)
*`POST /v1/drafts` returns a one-time CONFIRM code (the API field is called `confirm_token`), here `CONFIRM d_ef56f8-a1ce`. The draft proposes Search - Game Night daily budget $1.00 → $1.10. I masked the campaign ID, and I show `expires_at` as minutes from now, because the raw value is a Unix timestamp.*

This screenshot is from before the two-secret fix in Step 8: the response carried the code. It carries the code now only with `RETURN_CONFIRM_CODE=1`. Nothing in Google Ads has changed yet. The code has two parts: the draft ID (`d_ef56f8`) and a four-character ending (`a1ce`), and both must match. The draft expires (default 30 minutes) and is single-use. A rise from $1.00 to $1.10 is 10 cents, which is why I chose it for the one real change.

## Step 5 — A wrong code must fail

![](assets/images/grokgoogleads2/p2-05-confirm-rejected.png)
*`CONFIRM d_dead-beef` → HTTP 400 Unknown draft_id.*

The control plane also rejects expired drafts, reused codes, codes with a wrong ending, actions that are not on the allow-list, and budget jumps over `MAX_BUDGET_JUMP_PCT`. I only tried the wrong-code case on the live account.

## Step 6 — Your CONFIRM makes the change, once

![](assets/images/grokgoogleads2/p2-06-confirm-executed.png)
*The exact code → HTTP 200, `ok: true`, daily budget 1.0 → 1.1. I then read the campaign back from Google Ads, and it showed $1.10.*

This is the whole write path in one screenshot. That code is now used up, so it is safe to show. In this run both calls used one token. After the fix in Step 8, the confirm call needs the approver's token.

Then I put the budget back the same way: a new draft for $1.10 → $1.00, a new `CONFIRM` code, and a read-back that showed $1.00 again. Both changes appear in Step 7.

## Step 7 — The audit trail (the record of what happened)

![](assets/images/grokgoogleads2/p2-07-audit-log.png)
*`draft_created` → `confirm_accepted` → `draft_executed`, twice: once for the rise and once for putting it back.*

The control plane keeps drafts and this trail in SQLite by default, so they survive a restart. [Part 3](/posts/grokgoogleads3/) shows that.

## Step 8 — Optional: a bot that watches the account

[Grok Bot](https://docs.grok.com/grok-bot/computers) is xAI's agent app. A bot in it runs on a cloud computer at xAI that all of my bots share, so it keeps working when your laptop is closed, and it can run tasks on a schedule. My original design had the bot call the control plane on a schedule. You do not need a bot for that, because any server could run the same schedule with `curl`.

![](assets/images/grokgoogleads2/p2-08-vm-schedules.png)
*The standing instructions and routines from my original design, where the bot calls the control plane every day at 08:00, every 4 hours, and every Monday at 09:00. The times use cron notation: `0 8 * * *` means every day at 08:00. [Part 5](/posts/grokgoogleads5/) shows the read-only version I actually run.*

### Known limits of this design

Before I put a bot in front of the control plane, I read what it returns, and I found three problems:

- **The bot could approve its own change.** The response that creates a draft included the `CONFIRM` code, and the same access token also worked on the confirm path. Only the bot's instructions said a human must type the code, and nothing on the server enforced it. I fixed this one with two secrets: only the approver's token can confirm, and the code goes to the notification channel, not back to the caller.
- **The code could be guessed.** It has four characters (0 to 9 and a to f), which is 65,536 possibilities, and the server did not limit wrong guesses. That matters only if the code stops coming back in the create response, because the response hands it to the caller. I fixed this one: a draft is now locked after five wrong codes.
- **A limit is missing.** My design notes promised a maximum number of changes per day. It was not implemented, and the default `MAX_DAILY_BUDGET` was 1000, which is far too high for a campaign that spends $1 a day. I fixed this one too: there is no default cap now, and `MAX_CHANGES_PER_DAY` limits the changes in 24 hours.

I fixed all three problems after a review, which also found a few more (the next section). A bot may hold the proposer's token. It must never hold the approver's token. All of my bots share one cloud computer, so a token stored there is visible to every bot, not only the one that needs it. A bot with the proposer's token can still read the digest and the audit log, create drafts, and send notifications, so it could flood you with drafts or messages. In [Part 5](/posts/grokgoogleads5/) I used a different plan: the bot reads the account directly, with a key that Google itself limits to read-only.

### What I fixed after a review

I had this post and its code reviewed, and the review found more problems than the three above. I wrote a test for each one, ran the tests against my code as it stood, and then fixed the code. The tests are in `tests/test_control_plane_fixes.py`, in **The code**. They use fake data and a temporary database, so they cannot touch my account.

| Problem | What I changed |
|---------|----------------|
| A bot that held the token could approve its own change. One token did everything, and the response that created a draft returned the code. | There are two tokens. Only the approver's token works on `/v1/confirm`, and it must differ from the proposer's. The code goes to `NOTIFY_FILE` or a webhook, not back in the response (`RETURN_CONFIRM_CODE=1` returns it for demos). The notification describes the change from the draft's arguments, not from the proposer's note. A draft is refused when its code has nowhere to go. Both tokens are compared in constant time. |
| The SQLite store lost its record of a refused code, an unknown draft, and an expired draft. The error that I raised inside the database block rolled the write back. | The store now decides inside the block and raises after the write is saved. |
| A code could be guessed, because nothing limited wrong guesses. | A draft is locked after five wrong codes (`MAX_WRONG_CODES`), in both stores. |
| `/v1/health`, which needs no login, returned my customer ID. | It no longer does. |
| `/v1/confirm_text` confirmed a draft from any text that contained a code. | I deleted it. Nothing used it. |
| The default `MAX_DAILY_BUDGET` was 1000. | There is no default now. The server refuses budget drafts until I set one. |
| Nothing limited the number of changes in a day. | `MAX_CHANGES_PER_DAY` (default 3) refuses more executed changes in 24 hours. |
| The spend guard took its days from my computer's clock. Google counts days in the account's time zone, which is US Central for my account, many hours behind my computer, so for part of every day the two disagree about the date. | The code reads the account's time zone once and counts every day in it. "Today" is today so far (`segments.date DURING TODAY`), and the seven-day window ends on the account's yesterday. The guard screenshot above is from before this change. |
| `notify()` said that it never raises, but a value that is not JSON made it raise. | It now turns such a value into text. |

The first run is the tests against my code as it was. The second is after the fixes.

```text
FAIL  sqlite_records_a_wrong_code
FAIL  sqlite_records_an_expired_draft
FAIL  sqlite_records_an_unknown_draft
FAIL  sqlite_locks_a_draft_after_five_wrong_codes
FAIL  memory_locks_a_draft_after_five_wrong_codes
PASS  a_correct_code_still_works_after_four_misses
FAIL  sqlite_counts_executed_changes
FAIL  health_does_not_return_the_customer_id
FAIL  there_is_no_confirm_text_endpoint
FAIL  budget_drafts_need_an_explicit_cap
FAIL  a_third_change_in_a_day_is_refused
FAIL  the_guard_asks_for_today_not_yesterday
FAIL  the_today_query_uses_during_today
FAIL  a_day_is_counted_in_the_account_time_zone
FAIL  reports_end_the_day_before_the_accounts_today
FAIL  the_time_zone_is_read_once_and_a_failure_falls_back_to_the_computer_clock
FAIL  notify_survives_an_extra_that_is_not_json
FAIL  only_the_approver_token_can_confirm
FAIL  the_create_response_does_not_hand_back_the_code
FAIL  a_misleading_note_cannot_hide_what_the_draft_does
FAIL  a_draft_is_refused_when_the_code_has_nowhere_to_go
PASS  the_demo_switch_still_returns_the_code
FAIL  recommend_does_not_hand_back_the_code_either

2 of 23 checks passed
```

```text
PASS  sqlite_records_a_wrong_code
PASS  sqlite_records_an_expired_draft
PASS  sqlite_records_an_unknown_draft
PASS  sqlite_locks_a_draft_after_five_wrong_codes
PASS  memory_locks_a_draft_after_five_wrong_codes
PASS  a_correct_code_still_works_after_four_misses
PASS  sqlite_counts_executed_changes
PASS  health_does_not_return_the_customer_id
PASS  there_is_no_confirm_text_endpoint
PASS  budget_drafts_need_an_explicit_cap
PASS  a_third_change_in_a_day_is_refused
PASS  the_guard_asks_for_today_not_yesterday
PASS  the_today_query_uses_during_today
PASS  a_day_is_counted_in_the_account_time_zone
PASS  reports_end_the_day_before_the_accounts_today
PASS  the_time_zone_is_read_once_and_a_failure_falls_back_to_the_computer_clock
PASS  notify_survives_an_extra_that_is_not_json
PASS  only_the_approver_token_can_confirm
PASS  the_create_response_does_not_hand_back_the_code
PASS  a_misleading_note_cannot_hide_what_the_draft_does
PASS  a_draft_is_refused_when_the_code_has_nowhere_to_go
PASS  the_demo_switch_still_returns_the_code
PASS  recommend_does_not_hand_back_the_code_either

23 of 23 checks passed
```

The problem in the first row is fixed, and the live check below shows it. What a bot can still do with the proposer's token is create drafts and read. The notification that you receive describes the change from the draft's arguments, so a bot cannot hide what a draft does behind a harmless note, but you still have to read it before you send the code.

The tests use fake data. I also ran the fixed code against my real account, read-only, and nothing changed. I found the time-zone problem that way: before the last fix, "yesterday" and "today so far" came back with identical totals, which cannot happen by chance. On 14 December at about 4 PM in the account's time zone, the fixed code returned this:

```text
last full day (13 December)  $0.89, 6 clicks
today so far (14 December)   $0.60, 4 clicks
seven full days (7 to 13)    $7.12, 43 clicks
guard: today $0.60, 7-day daily average $1.02, no alerts
```

The $0.89 in the guard screenshot above is the 13 December figure, so that run's "today" was the last full day. I also started the fixed server on a spare port with the read-only key and a temporary database. `/v1/health` returned no customer ID, a budget draft was refused because `MAX_DAILY_BUDGET` was not set, `/v1/confirm_text` returned 404, and a wrong CONFIRM code appeared in the audit as `confirm_rejected`.

For the two secrets I started the server with both tokens and a temporary notification file, created a draft, and tried to confirm it. I never confirmed it with the right token, so nothing was attempted against Google:

```text
create a draft with the proposer's token      200, and no code in the response
the notification to the human              Set campaign 1 to PAUSED, and the CONFIRM code
confirm with the proposer's token          403 Invalid approver token (even with the right code)
confirm with a wrong token                 403 Invalid approver token
the approver's token, with a bogus code    400 Unknown draft_id (it passed authentication)
the approver's token on /v1/audit          403 Invalid token
the audit log, read by the proposer        no code in it
```

## Step 9 — Kill switches

A **kill switch** is a way to shut a system down fast when something goes wrong. Here are four, from the quickest to the last resort.

![](assets/images/grokgoogleads2/p2-10-kill-switches.png)
*The four kill switches.*

1. Change `CONTROL_PLANE_TOKEN` and restart the server (any program holding the old token stops working), and change `CONTROL_PLANE_APPROVER_TOKEN` if you think that it leaked  
2. Stop the server (uvicorn)  
3. Pause the bot's routines  
4. Revoke Google Ads API access (last resort) at [myaccount.google.com/permissions](https://myaccount.google.com/permissions)  

The read-only bot in [Part 5](/posts/grokgoogleads5/) has its own kill switches: pause its routines, or remove its read-only login from the Google Ads account. My [privacy page](/posts/grokgoogleadsprivacy/) lists the steps.

## Security checklist before any real spend

- [ ] A strong unique `CONTROL_PLANE_TOKEN` and a different `CONTROL_PLANE_APPROVER_TOKEN`  
- [ ] Use HTTPS (TLS) on a private network or tunnel. Do not expose the port to the internet with only the access token protecting it  
- [ ] Tight `MAX_DAILY_BUDGET`, `MAX_BUDGET_JUMP_PCT`, and `MAX_CHANGES_PER_DAY`  
- [ ] Check that the allow-list holds only the actions you want (today: pause or enable, and budget changes)  
- [ ] Test a wrong CONFIRM code and an expired draft on the setup you will actually use  
- [ ] A bot gets a **Read only** Google login, never your admin key. [Part 5](/posts/grokgoogleads5/) shows how to prove it  
- [ ] Never give a bot the approver's token, and check that the CONFIRM code goes to you somewhere the bot cannot see (Step 8)  
- [ ] Know the four kill switches (Step 9)  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | The local agent: ask Grok about your account |
| **You are here** | The control plane: drafts, CONFIRM codes, spend guard |
| [3](/posts/grokgoogleads3/) | A record that survives restarts, alerts, and Docker |
| [4](/posts/grokgoogleads4/) | Recommendations from search terms, with a case study |
| [5](/posts/grokgoogleads5/) | Going live: real account, read-only bot |

## Closing

Part 1 gave you a way to ask Grok about the account and, if you choose, change it from chat.  
Part 2 adds a separate control plane: changes become drafts that need your CONFIRM code, and every change is recorded. It has the limits listed in Step 8, and nothing else in this series calls it. Parts 3 and 4 extend the same program, so read Parts 2 to 4 as one control plane.

Grok reasons. Tools fetch. The control plane records and limits changes. Through the control plane, you decide what changes, and the local agent from Part 1 can still change the account directly.

**Next:** [Part 3](/posts/grokgoogleads3/) makes the drafts survive restarts and runs the server in Docker. Parts 4 and 5 follow.

*Screenshots are captured from real runs of my `google-ads` project folder against my real Google Ads account, with keys, IDs, and email addresses hidden.*

## The code

The control plane's code is copied from my project folder, after the fixes in Step 8. The listings are collapsed, so click a file name to open one. `app.py` also imports `notify` and `sqlite_store` from [Part 3](/posts/grokgoogleads3/) and `recommend` from [Part 4](/posts/grokgoogleads4/), and it uses `bot/google_ads_ops.py` from [Part 1](/posts/grokgoogleads1/), so add those files before you start it. Create `control_plane/__init__.py` as an empty file. I ran this exact set on Python 3.14 against my real account with the read-only login and called `/v1/health`, `/v1/digest`, `/v1/guard`, and `/v1/recommend`. The digest returned 401 without the token. That run did not exercise the draft and confirm code. The two budget changes shown above ran it before the fixes, and the tests in the last listing run it with fake data after them.

### `control_plane/drafts.py`

The drafts and the CONFIRM rules: how a code is made, when it expires, and what is checked before a change is made.

:::under-the-hood control_plane/drafts.py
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
    status: str = "pending"  # pending | executed | failed | expired | cancelled | locked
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

# A draft is locked after this many wrong codes, so a code cannot be guessed.
MAX_WRONG_CODES = 5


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
            now = time.time()
            if not draft:
                self._audit.append(
                    {"ts": now, "event": "confirm_rejected", "draft_id": draft_id, "reason": "unknown_draft"}
                )
                raise ValueError("Unknown draft_id")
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
                misses = sum(
                    1
                    for e in self._audit
                    if e.get("draft_id") == draft_id and e.get("event") == "confirm_rejected"
                )
                if misses >= MAX_WRONG_CODES:
                    draft.status = "locked"
                    self._audit.append({"ts": now, "event": "draft_locked", "draft_id": draft_id})
                    raise ValueError("Too many wrong codes: draft locked")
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

    def count_executed_since(self, since: float) -> int:
        """How many drafts were executed at or after this time (seconds since 1970)."""
        with self._lock:
            return sum(1 for e in self._audit if e.get("event") == "draft_executed" and e["ts"] >= since)

    def audit_tail(self, limit: int = 50) -> list[dict[str, Any]]:
        with self._lock:
            return list(self._audit[-limit:])
```
:::

### `control_plane/guard_logic.py`

The arithmetic behind the spend guard in Step 3.

:::under-the-hood control_plane/guard_logic.py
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
:::

### `control_plane/app.py`

The web server and its paths (Step 1). Start it with `uvicorn control_plane.app:app --host 127.0.0.1 --port 8080`.

:::under-the-hood control_plane/app.py
```python
"""FastAPI control plane for digests, guards, drafts, CONFIRM, notify, recommend.

Run:
  uvicorn control_plane.app:app --host 127.0.0.1 --port 8080

Env:
  CONTROL_PLANE_TOKEN   the proposer's bearer token: read, and create drafts (required)
  CONTROL_PLANE_APPROVER_TOKEN  the approver's bearer token: confirm a draft (required, must differ,
                        and must never be given to a bot)
  RETURN_CONFIRM_CODE   1 returns the CONFIRM code in the create response (demos only); by default
                        it goes to NOTIFY_FILE or a webhook, where the proposer cannot read it
  CONTROL_PLANE_DB      sqlite path (default ./data/control_plane.sqlite3)
  DRAFT_STORE           memory | sqlite (default sqlite)
  NOTIFY_WEBHOOK_URL / SLACK_WEBHOOK_URL / NOTIFY_FILE
  GOOGLE_ADS_*          same as bot/.env
  MAX_DAILY_BUDGET      required before any budget draft is accepted (no default)
  MAX_CHANGES_PER_DAY   most changes that may run in 24 hours (default 3)
  MAX_BUDGET_JUMP_PCT, DRAFT_TTL_SECONDS
"""

from __future__ import annotations

import os
import secrets
import time
from typing import Any

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from bot import google_ads_ops as ops
from control_plane.drafts import ALLOWED_ACTIONS, DraftStore
from control_plane.guard_logic import compute_guard
from control_plane.notify import has_channel, notify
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

MAX_BUDGET_JUMP_PCT = float(os.getenv("MAX_BUDGET_JUMP_PCT", "50"))


def _max_daily_budget() -> float | None:
    """The cap on one campaign's daily budget. There is no default: unset means no budget drafts."""
    raw = os.getenv("MAX_DAILY_BUDGET", "").strip()
    return float(raw) if raw else None


def _max_changes_per_day() -> int:
    return int(os.getenv("MAX_CHANGES_PER_DAY", "3"))


def _bearer(authorization: str | None) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing Bearer token")
    return authorization.removeprefix("Bearer ").strip()


def _same(given: str, expected: str) -> bool:
    return secrets.compare_digest(given.encode(), expected.encode())


def require_auth(authorization: str | None = Header(default=None)) -> None:
    """The proposer's token. It can read and create drafts. It cannot confirm one."""
    expected = os.getenv("CONTROL_PLANE_TOKEN", "")
    if not expected:
        raise HTTPException(500, "CONTROL_PLANE_TOKEN not configured on server")
    if not _same(_bearer(authorization), expected):
        raise HTTPException(403, "Invalid token")


def require_approver(authorization: str | None = Header(default=None)) -> None:
    """The approver's token. Only a human holds it, and only /v1/confirm accepts it."""
    approver = os.getenv("CONTROL_PLANE_APPROVER_TOKEN", "")
    if not approver:
        raise HTTPException(500, "CONTROL_PLANE_APPROVER_TOKEN not configured on server")
    if _same(approver, os.getenv("CONTROL_PLANE_TOKEN", "")):
        raise HTTPException(500, "CONTROL_PLANE_APPROVER_TOKEN must differ from CONTROL_PLANE_TOKEN")
    if not _same(_bearer(authorization), approver):
        raise HTTPException(403, "Invalid approver token")


def _return_code() -> bool:
    return os.getenv("RETURN_CONFIRM_CODE", "").strip().lower() in {"1", "true", "yes"}


def _require_a_way_to_deliver_the_code() -> None:
    if not _return_code() and not has_channel():
        raise HTTPException(
            500,
            "No way to deliver the CONFIRM code. Set NOTIFY_FILE or a webhook, "
            "or set RETURN_CONFIRM_CODE=1 for a demo.",
        )


def _describe(action: str, args: dict[str, Any]) -> str:
    """What a draft will really do, worked out here from its arguments, not from the proposer's note."""
    if action == "set_campaign_status":
        return f"Set campaign {args.get('campaign_id')} to {args.get('status')}"
    if action == "update_campaign_budget":
        return f"Set the daily budget of campaign {args.get('campaign_id')} to {args.get('daily_budget')}"
    return f"{action} {args}"


def _publish(draft: Any) -> dict[str, Any]:
    """What the caller of the API sees. The CONFIRM code goes to the human, not back to the caller."""
    public = draft.to_public()
    if _return_code():
        return public
    public.pop("confirm_token", None)
    public["confirm"] = "The CONFIRM code was sent to the notification channel, not returned here."
    result = notify(
        "Ads draft waiting for CONFIRM",
        f"{_describe(draft.action, draft.args)}\nProposer's note: {draft.preview}\n{draft.confirm_phrase()}",
        severity="warn",
        extra={"draft_id": draft.draft_id},
    )
    if not result.get("ok"):
        store.mark(draft.draft_id, "failed", {"ok": False, "error": "could not deliver the CONFIRM code"})
        raise HTTPException(502, "Could not deliver the CONFIRM code, so the draft was cancelled")
    return public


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
    """Anomaly checks: today so far against the average of the last 7 full days."""
    d1 = ops.get_campaign_performance(days=1, include_today=True)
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
        _require_a_way_to_deliver_the_code()
        for p in rec.get("draftable") or []:
            draft = store.create(p["action"], p["args"], p["preview"])
            created.append(_publish(draft))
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
        cap = _max_daily_budget()
        if cap is None:
            raise HTTPException(
                400,
                "MAX_DAILY_BUDGET is not set. Set it to the most that one campaign may "
                "spend in a day, and restart the server.",
            )
        if new_budget <= 0 or new_budget > cap:
            raise HTTPException(400, f"daily_budget must be between 0 and {cap}")

    _require_a_way_to_deliver_the_code()
    preview = body.preview or f"{body.action} {body.args}"
    draft = store.create(body.action, body.args, preview)
    return {"ok": True, "draft": _publish(draft)}


@app.post("/v1/confirm", dependencies=[Depends(require_approver)])
def confirm(body: ConfirmRequest) -> dict[str, Any]:
    try:
        draft = store.confirm(body.phrase)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc

    done = store.count_executed_since(time.time() - 24 * 3600)
    limit = _max_changes_per_day()
    if done >= limit:
        result = {"ok": False, "error": f"Daily change limit reached: {done} of {limit} in the last 24 hours"}
        store.mark(draft.draft_id, "failed", result)
        notify("Ads CONFIRM blocked", f"{draft.preview}\n{result['error']}", severity="warn")
        raise HTTPException(429, result["error"])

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
```
:::

### `tests/test_control_plane_fixes.py`

The 23 checks from Step 8. Run them with `python tests/test_control_plane_fixes.py`. They use fake data and a temporary database, and they replace `load_dotenv` so that the app does not read your real `.env`.

:::under-the-hood tests/test_control_plane_fixes.py
```python
"""Checks for the problems found in review of the control plane.

Run: python tests/test_control_plane_fixes.py   (no network, no Google Ads account)

Each check uses fake data and a temporary database, so nothing touches the real account.
"""
import contextlib
import importlib
import os
import sys
import tempfile
import time
import traceback
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

TMP = Path(tempfile.mkdtemp(prefix="cp-fixes-"))
os.environ["CONTROL_PLANE_DB"] = str(TMP / "app.sqlite3")
os.environ["DRAFT_STORE"] = "sqlite"
os.environ["CONTROL_PLANE_TOKEN"] = "test-token"
os.environ["CONTROL_PLANE_APPROVER_TOKEN"] = "test-approver-token"
os.environ["RETURN_CONFIRM_CODE"] = "1"  # most checks run as a demo; the checks below set the real mode themselves
os.environ["GOOGLE_ADS_CUSTOMER_ID"] = "1234567890"
os.environ.pop("NOTIFY_FILE", None)
os.environ.pop("NOTIFY_WEBHOOK_URL", None)
os.environ.pop("SLACK_WEBHOOK_URL", None)
os.environ.pop("MAX_DAILY_BUDGET", None)
os.environ.pop("MAX_CHANGES_PER_DAY", None)

import dotenv  # noqa: E402

dotenv.load_dotenv = lambda *args, **kwargs: False  # the app must not read the real .env in a test

from control_plane.drafts import DraftStore  # noqa: E402
from control_plane.sqlite_store import SqliteDraftStore  # noqa: E402

RESULTS = []


def check(fn):
    try:
        fn()
        RESULTS.append((fn.__name__, True, ""))
    except Exception as exc:  # noqa: BLE001
        RESULTS.append((fn.__name__, False, f"{type(exc).__name__}: {exc}"))
        if os.getenv("VERBOSE"):
            traceback.print_exc()
    return fn


def raises(exc_type, fn, *args, **kwargs):
    try:
        fn(*args, **kwargs)
    except exc_type as exc:
        return exc
    raise AssertionError(f"expected {exc_type.__name__}, nothing was raised")


@contextlib.contextmanager
def patched(obj, **replacements):
    """Replace attributes for one check, and always put the originals back."""
    saved = {name: getattr(obj, name) for name in replacements}
    for name, value in replacements.items():
        setattr(obj, name, value)
    try:
        yield
    finally:
        for name, value in saved.items():
            setattr(obj, name, value)


@contextlib.contextmanager
def env(**values):
    """Set environment variables for one check (None removes one), and always restore them."""
    saved = {k: os.environ.get(k) for k in values}
    for k, v in values.items():
        if v is None:
            os.environ.pop(k, None)
        else:
            os.environ[k] = v
    try:
        yield
    finally:
        for k, v in saved.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v


def sqlite_store(**kw):
    return SqliteDraftStore(db_path=TMP / f"s{time.time_ns()}.sqlite3", **kw)


def events(store):
    return [e["event"] for e in store.audit_tail(200)]


@check
def sqlite_records_a_wrong_code():
    store = sqlite_store()
    d = store.create("set_campaign_status", {"campaign_id": "1", "status": "PAUSED"}, "pause")
    raises(ValueError, store.confirm, f"CONFIRM {d.draft_id}-0000")
    assert "confirm_rejected" in events(store), events(store)


@check
def sqlite_records_an_expired_draft():
    store = sqlite_store(ttl_seconds=-1)
    d = store.create("set_campaign_status", {"campaign_id": "1", "status": "PAUSED"}, "pause")
    raises(ValueError, store.confirm, d.confirm_phrase())
    assert store.get(d.draft_id).status == "expired"
    assert "draft_expired" in events(store), events(store)


@check
def sqlite_records_an_unknown_draft():
    store = sqlite_store()
    raises(ValueError, store.confirm, "CONFIRM d_000000-abcd")
    assert "confirm_rejected" in events(store), events(store)


def _locks(store):
    d = store.create("set_campaign_status", {"campaign_id": "1", "status": "PAUSED"}, "pause")
    for _ in range(5):
        raises(ValueError, store.confirm, f"CONFIRM {d.draft_id}-0000")
    exc = raises(ValueError, store.confirm, d.confirm_phrase())  # the right code, after five misses
    assert "locked" in str(exc).lower(), str(exc)
    assert store.get(d.draft_id).status == "locked"


@check
def sqlite_locks_a_draft_after_five_wrong_codes():
    _locks(sqlite_store())


@check
def memory_locks_a_draft_after_five_wrong_codes():
    _locks(DraftStore())


@check
def a_correct_code_still_works_after_four_misses():
    store = sqlite_store()
    d = store.create("set_campaign_status", {"campaign_id": "1", "status": "PAUSED"}, "pause")
    for _ in range(4):
        raises(ValueError, store.confirm, f"CONFIRM {d.draft_id}-0000")
    assert store.confirm(d.confirm_phrase()).draft_id == d.draft_id


@check
def sqlite_counts_executed_changes():
    store = sqlite_store()
    d = store.create("set_campaign_status", {"campaign_id": "1", "status": "PAUSED"}, "pause")
    store.confirm(d.confirm_phrase())
    store.mark(d.draft_id, "executed", {"ok": True})
    assert store.count_executed_since(time.time() - 60) == 1
    assert store.count_executed_since(time.time() + 60) == 0


def load_app():
    import control_plane.app as app_module

    return importlib.reload(app_module)


@check
def health_does_not_return_the_customer_id():
    app = load_app()
    body = app.health()
    assert "customer_id" not in body, body
    assert "1234567890" not in str(body), body


@check
def there_is_no_confirm_text_endpoint():
    app = load_app()
    paths = {getattr(r, "path", "") for r in app.app.routes}
    assert "/v1/confirm_text" not in paths, paths


@check
def budget_drafts_need_an_explicit_cap():
    from fastapi import HTTPException

    os.environ.pop("MAX_DAILY_BUDGET", None)
    app = load_app()
    body = app.DraftRequest(action="update_campaign_budget", args={"campaign_id": "1", "daily_budget": 5})
    exc = raises(HTTPException, app.create_draft, body)
    assert exc.status_code == 400 and "MAX_DAILY_BUDGET" in str(exc.detail), exc.detail
    os.environ["MAX_DAILY_BUDGET"] = "2"
    over = app.DraftRequest(action="update_campaign_budget", args={"campaign_id": "1", "daily_budget": 5})
    assert raises(HTTPException, app.create_draft, over).status_code == 400
    ok = app.DraftRequest(action="update_campaign_budget", args={"campaign_id": "1", "daily_budget": 1.5})
    assert app.create_draft(ok)["ok"] is True
    os.environ.pop("MAX_DAILY_BUDGET", None)


@check
def a_third_change_in_a_day_is_refused():
    from fastapi import HTTPException

    os.environ["MAX_CHANGES_PER_DAY"] = "2"
    app = load_app()
    fake = lambda campaign_id, status: {"ok": True, "campaign_id": campaign_id}  # noqa: E731
    try:
        with patched(app.ops, set_campaign_status=fake):
            codes = []
            for i in range(3):
                body = app.DraftRequest(action="set_campaign_status", args={"campaign_id": str(i), "status": "PAUSED"})
                codes.append(app.create_draft(body)["draft"]["confirm_token"])
            assert app.confirm(app.ConfirmRequest(phrase=codes[0]))["ok"]
            assert app.confirm(app.ConfirmRequest(phrase=codes[1]))["ok"]
            exc = raises(HTTPException, app.confirm, app.ConfirmRequest(phrase=codes[2]))
            assert exc.status_code == 429, exc.status_code
    finally:
        os.environ.pop("MAX_CHANGES_PER_DAY", None)


@check
def the_guard_asks_for_today_not_yesterday():
    app = load_app()
    seen = []

    def fake(campaign_id=None, days=7, include_today=False):
        seen.append((days, include_today))
        return {"ok": True, "results": []}

    with patched(app.ops, get_campaign_performance=fake):
        app.guard()
    assert (1, True) in seen, seen
    assert (7, False) in seen, seen


@check
def the_today_query_uses_during_today():
    from bot import google_ads_ops as ops

    queries = []

    class Service:
        def search(self, customer_id, query):
            queries.append(query)
            return []

    class Client:
        def get_service(self, name):
            return Service()

    with patched(ops, demo_mode=lambda: False, _live_client=lambda: Client(), _customer_id=lambda: "1234567890"):
        ops.get_campaign_performance(days=1, include_today=True)
        ops.get_campaign_performance(days=1)
    campaign_queries = [q for q in queries if "FROM campaign" in q]
    assert "DURING TODAY" in campaign_queries[0], campaign_queries[0]
    assert "DURING TODAY" not in campaign_queries[1] and "BETWEEN" in campaign_queries[1], campaign_queries[1]


def fake_google(queries, time_zone="America/Chicago"):
    """A stand-in for the Google Ads client that records each query and answers the time zone one."""

    class Row:
        customer = SimpleNamespace(time_zone=time_zone)

    class Service:
        def search(self, customer_id, query):
            queries.append(query)
            return [Row()] if "customer.time_zone" in query else []

    class Client:
        def get_service(self, name):
            return Service()

    return Client()


@check
def a_day_is_counted_in_the_account_time_zone():
    from datetime import datetime, timezone

    from bot import google_ads_ops as ops

    now = datetime(2026, 12, 14, 22, 11, tzinfo=timezone.utc)
    assert ops._today_in("America/Chicago", now).isoformat() == "2026-12-14"  # the account
    assert ops._today_in("Pacific/Auckland", now).isoformat() == "2026-12-15"  # my computer


@check
def reports_end_the_day_before_the_accounts_today():
    from datetime import date

    from bot import google_ads_ops as ops

    queries = []
    with patched(ops, demo_mode=lambda: False, _live_client=lambda: fake_google(queries),
                 _customer_id=lambda: "1234567890", _account_today=lambda: date(2026, 12, 14)):
        ops.get_campaign_performance(days=7)
    campaign_query = [q for q in queries if "FROM campaign" in q][0]
    assert "BETWEEN '2026-12-07' AND '2026-12-13'" in campaign_query, campaign_query


@check
def the_time_zone_is_read_once_and_a_failure_falls_back_to_the_computer_clock():
    from datetime import date

    from bot import google_ads_ops as ops

    ops._TZ_CACHE.clear()
    queries = []
    with patched(ops, _live_client=lambda: fake_google(queries), _customer_id=lambda: "1234567890"):
        ops._account_today()
        ops._account_today()
    assert sum("customer.time_zone" in q for q in queries) == 1, queries

    def broken():
        raise RuntimeError("no network")

    ops._TZ_CACHE.clear()
    with patched(ops, _live_client=broken, _customer_id=lambda: "1234567890"):
        assert ops._account_today() == date.today()
    ops._TZ_CACHE.clear()


@check
def notify_survives_an_extra_that_is_not_json():
    from control_plane.notify import notify

    os.environ["NOTIFY_FILE"] = str(TMP / "n.jsonl")
    try:
        out = notify("title", "body", extra={"x": object()})
    finally:
        os.environ.pop("NOTIFY_FILE", None)
    assert isinstance(out, dict) and out["deliveries"], out


def a_status_draft(app, preview="note", campaign_id="7"):
    return app.DraftRequest(action="set_campaign_status", args={"campaign_id": campaign_id, "status": "PAUSED"}, preview=preview)


@check
def only_the_approver_token_can_confirm():
    from fastapi import HTTPException

    app = load_app()
    assert app.require_approver("Bearer test-approver-token") is None
    assert raises(HTTPException, app.require_approver, "Bearer test-token").status_code == 403  # the proposer's token
    assert raises(HTTPException, app.require_approver, None).status_code == 401
    assert raises(HTTPException, app.require_auth, "Bearer test-approver-token").status_code == 403  # and the reverse
    with env(CONTROL_PLANE_APPROVER_TOKEN=None):
        assert raises(HTTPException, app.require_approver, "Bearer anything").status_code == 500
    with env(CONTROL_PLANE_APPROVER_TOKEN="test-token"):  # the same secret twice is no separation at all
        assert raises(HTTPException, app.require_approver, "Bearer test-token").status_code == 500


@check
def the_create_response_does_not_hand_back_the_code():
    notes = TMP / "notes-1.jsonl"
    app = load_app()
    with env(RETURN_CONFIRM_CODE=None, NOTIFY_FILE=str(notes)):
        draft = app.create_draft(a_status_draft(app))["draft"]
    assert "confirm_token" not in draft and "CONFIRM d_" not in str(draft), draft
    assert f"CONFIRM {draft['draft_id']}-" in notes.read_text(), "the code did not reach the notification file"


@check
def a_misleading_note_cannot_hide_what_the_draft_does():
    notes = TMP / "notes-2.jsonl"
    app = load_app()
    with env(RETURN_CONFIRM_CODE=None, NOTIFY_FILE=str(notes)):
        app.create_draft(a_status_draft(app, preview="Harmless: tidy a label", campaign_id="42"))
    text = notes.read_text()
    assert "Set campaign 42 to PAUSED" in text and "Harmless: tidy a label" in text, text


@check
def a_draft_is_refused_when_the_code_has_nowhere_to_go():
    from fastapi import HTTPException

    app = load_app()
    before = app.store.stats()["drafts"]
    with env(RETURN_CONFIRM_CODE=None, NOTIFY_FILE=None, NOTIFY_WEBHOOK_URL=None, SLACK_WEBHOOK_URL=None):
        exc = raises(HTTPException, app.create_draft, a_status_draft(app))
    assert exc.status_code == 500 and "CONFIRM code" in str(exc.detail), exc.detail
    assert app.store.stats()["drafts"] == before, "a draft was stored that nobody can confirm"


@check
def the_demo_switch_still_returns_the_code():
    app = load_app()
    with env(RETURN_CONFIRM_CODE="1"):
        draft = app.create_draft(a_status_draft(app))["draft"]
    assert draft["confirm_token"].startswith("CONFIRM d_"), draft


@check
def recommend_does_not_hand_back_the_code_either():
    notes = TMP / "notes-3.jsonl"
    app = load_app()
    proposal = {"action": "set_campaign_status", "args": {"campaign_id": "1", "status": "PAUSED"}, "preview": "x"}
    fake = lambda max_drafts=3: {"ok": True, "draftable": [proposal]}  # noqa: E731
    with patched(app, build_recommendations=fake), env(RETURN_CONFIRM_CODE=None, NOTIFY_FILE=str(notes)):
        made = app.recommend(materialize=True)["drafts_created"]
    assert len(made) == 1 and "confirm_token" not in made[0], made
    assert "CONFIRM d_" in notes.read_text()


def main() -> int:
    width = max(len(n) for n, _, _ in RESULTS)
    for name, ok, msg in RESULTS:
        print(f"{'PASS' if ok else 'FAIL'}  {name:<{width}}  {msg}")
    failed = [n for n, ok, _ in RESULTS if not ok]
    print(f"\n{len(RESULTS) - len(failed)} of {len(RESULTS)} checks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
```
:::
