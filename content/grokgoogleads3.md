---
title: "Google Ads with Grok"
part: 3
description: "Making the control plane easier to run: a record of drafts and changes that survives restarts (SQLite), alerts to a file or Slack, and a Docker setup"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads3/posts-meta.svg"
tags: "grok, google-ads, sqlite, docker, slack, fastapi"
hidden: false
slug: "grokgoogleads3"
---

# Part 3: running it for real — a lasting record, alerts, and Docker

**Part 3 of 5.** Previous: [Part 2](/posts/grokgoogleads2/) · Next: [Part 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

The code for this post is at the end, in the section called **The code**.

Part 2 showed the CONFIRM step working on my real account. Part 3 adds what a real setup would need: storage that survives a restart (SQLite, a small database kept in one file), alerts sent to a file or to Slack, and Docker, which packages the control plane in a **container** so it runs the same way anywhere and can be restarted without losing its record of changes.

> **Note:** the `p3-01`, `p3-03`, and `p3-04` screenshots come from the same real-account capture as [Part 2](/posts/grokgoogleads2/), with keys and IDs hidden. I also ran the Docker setup for real on my Mac, first with made-up Ads data and then against my real account with the read-only key (see the two sections below). I have not run the Slack webhook.

## What shipped

| What it does | How |
|--------------|-----|
| Drafts and the record of changes survive restarts | SQLite is the default (`DRAFT_STORE=sqlite`), and `DRAFT_STORE=memory` turns it off |
| Alerts | write to a file (`NOTIFY_FILE`), and/or post to a Slack webhook (a web address that Slack gives you, which accepts messages) |
| Send the digest and spend-guard alerts to you | add `?notify_out=true` to the request |
| An alert whenever a CONFIRM runs | automatic, whether it succeeds or fails |
| The CONFIRM code for a new draft | sent to the same file or webhook, because the create response no longer carries it (`RETURN_CONFIRM_CODE=1` returns it, for demos). Send it only to a channel that a bot cannot read |
| Run it in Docker | a `Dockerfile` and a `docker-compose.yml` |

## Check that SQLite is in use

![](assets/images/grokgoogleads3/p3-01-sqlite-health.png)
*`/v1/health` on my control plane: the version, `draft_store=sqlite`, and counts from the database, all zero at the start.*

```bash
export DRAFT_STORE=sqlite
export CONTROL_PLANE_DB=./data/control_plane.sqlite3
export NOTIFY_FILE=./data/notifications.jsonl
export CONTROL_PLANE_TOKEN="$(openssl rand -hex 32)"
uvicorn control_plane.app:app --host 127.0.0.1 --port 8080
```

## Docker Compose

![](assets/images/grokgoogleads3/p3-02-docker-compose.png)
*Docker Compose gives the container a `/data` folder (a Docker **volume**, storage that outlives the container) for the SQLite file and the alert log, and shares the key file `google-ads.yaml` with it as read-only.*

```bash
docker compose up --build -d
curl -s http://127.0.0.1:8080/v1/health
```

The container uses Python 3.12, which the Google Ads library supports (see [Part 1](/posts/grokgoogleads1/)).

## Running the Docker setup for real

I ran the compose file on my Mac as written above. I used a clean copy of the project, made-up Ads data (an offline mode in my folder that the code in these posts leaves out), and a throwaway access token, so none of my real credentials were involved. The first build took 5 minutes 34 seconds, mostly downloading the base image and packages.

![](assets/images/grokgoogleads3/live-01-docker-compose-up.png)
*The final setup. The Docker image (the packaged program) holds only the code, with no `.env` and no key file, and the container runs as an unprivileged user.*

Then I called the API, made a draft, and restarted things:

![](assets/images/grokgoogleads3/live-02-docker-api-and-restart.png)
*The draft and its audit event survived a `docker restart`, and also a full `docker compose down` and `up`, which creates a new container.*

The run found three problems in my own files:

- **The port was open to the whole network.** The compose file published `8080:8080`, which listens on every network interface, with the access token as the only lock. It now publishes `127.0.0.1:8080:8080`, so only my Mac can reach it.
- **There was no `.dockerignore`.** The Dockerfile copies only the folders it needs, so no secrets reached the image. But Docker still received the whole project folder as its build context (everything it is handed when it builds the image): 459 MB, including `.env`, the key file, and two virtual environments. I added a `.dockerignore`. A second build from my real project folder then sent Docker 333 kB instead of about 459 MB, and the image still held only the code.
- **The container ran as root**, the all-powerful user inside a container. It now runs as an unprivileged user, `app` (uid 10001). My first version of that change crash-looped, because the code files I copied in kept their owner-only permissions (`600`) from my Mac, and the new user could not read them. The fix is one line: `RUN chmod -R a+rX /app`. The strict-permission key file, mounted read-only, was still readable. That was on Docker Desktop for Mac. On a Linux host a bind-mounted file (one shared from your computer into the container) keeps its real owner, so I expect a `600` file owned by someone else to be unreadable. I did not test that.

### Upgrading from the root version

A named volume created by the old root version stays root-owned, and the new user cannot write to it. I simulated that. The new image started and `/v1/health` returned 200, so the API looked fine, but creating a draft failed with HTTP 500. One command fixes it, and the earlier data is kept:

![](assets/images/grokgoogleads3/live-03-docker-root-owned-volume.png)
*A root-owned volume: healthy on the surface, but every write fails, until the volume is handed to uid 10001.*

### Against my real account

Then I ran the container against my real Google Ads account. I used the **read-only** key from [Part 5](/posts/grokgoogleads5/) (you make it in Step 2 of that post) instead of my admin key, because reading is all I needed to prove, and a read-only key cannot change the account even if something goes wrong. The container got its own throwaway `.env` and access token, and it received the key file as a read-only mount.

![](assets/images/grokgoogleads3/live-04-docker-real-account.png)
*The container read my real account. Its numbers matched what I read from my Mac with the same key.*

I made only read calls: health, the digest, the spend guard, and the recommendations. The container and my Mac agreed on the clicks and the cost, and the impressions were within five of each other, because Google reports them late. The container's logs held no secrets, and the key file was not inside the image.

One thing to watch: the compose file's `env_file: .env` passes the whole `.env` into the container, including secrets the control plane never uses, such as an xAI key. For anything real, give the container its own `.env`.

What I did not test: the Slack webhook, any write through the container, and a Linux host.

:::watch-it A test that prints nothing is not a pass
The first time I tested the non-root image, every request failed and my script printed empty results, and I nearly read that as the test being done. The container was crash-looping, and its log said "Permission denied". A test should stop and show the logs when the thing under test is not running.
:::

:::watch-it Check that a cleanup really cleaned up
After Docker Desktop's engine crashed and restarted, a test volume I had removed was back, with its data. `docker compose down -v` would not remove it, because the volume had lost its Compose labels. I only noticed because I listed the volumes before my second run. Remove such a volume with `docker volume rm`, and list volumes after any cleanup.
:::

## Send the digest to a file

![](assets/images/grokgoogleads3/p3-03-notify-digest.png)
*`GET /v1/digest?days=7&notify_out=true` adds one line of JSON (structured text) to the alert file, or posts to Slack. Here the file holds my real seven-day numbers: $7.12 spent, 0 conversions, 2 campaigns.*

## The record after a CONFIRM

![](assets/images/grokgoogleads3/p3-04-sqlite-audit.png)
*The two budget changes from Part 2, read back from the SQLite audit table: draft → CONFIRM → executed, twice. The long resource name is masked.*

:::watch-it The audit table missed refused codes
The SQLite store that I first built in this post lost the audit row for a refused code and for an expired draft, because an error that I raised inside the database block rolled the write back. A review found it, and I fixed it ([Part 2](/posts/grokgoogleads2/) shows the tests). The listing below is the fixed store.
:::

## Production checklist

1. Change `CONTROL_PLANE_TOKEN` from any example value to a long random one  
2. Use HTTPS (TLS) on a private network or tunnel  
3. Back up the SQLite file  
4. Keep budget caps tight. `MAX_DAILY_BUDGET` has no default, so set it to a small multiple of your real daily budget, and keep `MAX_CHANGES_PER_DAY` low  
5. Do not give a bot the approver's token, and check that the CONFIRM code goes to you somewhere the bot cannot see (see [Part 2, Step 8](/posts/grokgoogleads2/)). All of my bots share one cloud computer, so a token stored there is visible to every bot  
6. Run the container as an unprivileged user, and test that it can still read its code and write to `/data`  
7. Give the container its own `.env`. `env_file: .env` passes every variable in it, including secrets the container never uses  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | The local agent: ask Grok about your account |
| [2](/posts/grokgoogleads2/) | The control plane: drafts, CONFIRM codes, spend guard |
| **3** | A record that survives restarts, alerts, and Docker |
| [4](/posts/grokgoogleads4/) | Recommendations from search terms, with a case study |
| [5](/posts/grokgoogleads5/) | Going live: real account, read-only bot |

## The code

These are the files that I built and ran above. `sqlite_store.py` and `notify.py` are copied from my project folder after the fixes that [Part 2](/posts/grokgoogleads2/) describes. The Dockerfile copies `bot/`, `control_plane/`, and `scripts/` from the earlier parts. Install the packages in Part 1's `requirements.txt` first.

### `control_plane/sqlite_store.py`

The SQLite store for drafts and the audit log. It is used when `DRAFT_STORE=sqlite`.

```python
"""SQLite-backed draft + audit store (Phase 3 production default)."""

from __future__ import annotations

import hashlib
import json
import os
import secrets
import sqlite3
import threading
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from control_plane.drafts import ALLOWED_ACTIONS, MAX_WRONG_CODES, Draft


def _default_db_path() -> Path:
    return Path(os.getenv("CONTROL_PLANE_DB", "./data/control_plane.sqlite3"))


class SqliteDraftStore:
    def __init__(self, db_path: Path | None = None, ttl_seconds: int = 30 * 60) -> None:
        self._ttl = ttl_seconds
        self._path = db_path or _default_db_path()
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self._path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._lock, self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS drafts (
                  draft_id TEXT PRIMARY KEY,
                  action TEXT NOT NULL,
                  args_json TEXT NOT NULL,
                  preview TEXT NOT NULL,
                  token_suffix TEXT NOT NULL,
                  created_at REAL NOT NULL,
                  expires_at REAL NOT NULL,
                  status TEXT NOT NULL,
                  result_json TEXT,
                  action_hash TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS audit (
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  ts REAL NOT NULL,
                  event TEXT NOT NULL,
                  draft_id TEXT,
                  payload_json TEXT
                );
                """
            )

    @staticmethod
    def _hash_action(action: str, args: dict[str, Any]) -> str:
        raw = f"{action}:{sorted(args.items())}".encode()
        return hashlib.sha256(raw).hexdigest()[:16]

    def _row_to_draft(self, row: sqlite3.Row) -> Draft:
        return Draft(
            draft_id=row["draft_id"],
            action=row["action"],
            args=json.loads(row["args_json"]),
            preview=row["preview"],
            token_suffix=row["token_suffix"],
            created_at=row["created_at"],
            expires_at=row["expires_at"],
            status=row["status"],
            result=json.loads(row["result_json"]) if row["result_json"] else None,
            action_hash=row["action_hash"],
        )

    def _audit(self, conn: sqlite3.Connection, event: str, draft_id: str | None, payload: dict[str, Any]) -> None:
        conn.execute(
            "INSERT INTO audit (ts, event, draft_id, payload_json) VALUES (?, ?, ?, ?)",
            (time.time(), event, draft_id, json.dumps(payload, default=str)),
        )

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
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT INTO drafts (
                  draft_id, action, args_json, preview, token_suffix,
                  created_at, expires_at, status, result_json, action_hash
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    draft.draft_id,
                    draft.action,
                    json.dumps(draft.args),
                    draft.preview,
                    draft.token_suffix,
                    draft.created_at,
                    draft.expires_at,
                    draft.status,
                    None,
                    draft.action_hash,
                ),
            )
            self._audit(
                conn,
                "draft_created",
                draft.draft_id,
                {"action": action, "preview": preview},
            )
        return draft

    def get(self, draft_id: str) -> Draft | None:
        with self._lock, self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM drafts WHERE draft_id = ?", (draft_id,)
            ).fetchone()
            return self._row_to_draft(row) if row else None

    def confirm(self, phrase: str) -> Draft:
        phrase = phrase.strip()
        if not phrase.upper().startswith("CONFIRM "):
            raise ValueError("Phrase must start with CONFIRM ")
        body = phrase.split(None, 1)[1].strip()
        if "-" not in body:
            raise ValueError("Token format must be draftId-suffix")
        draft_id, suffix = body.rsplit("-", 1)

        # An exception raised inside "with conn" rolls the write back, so the audit rows for a
        # refused code would be lost. Decide inside the block, and raise after it has committed.
        error: str | None = None
        draft: Draft | None = None
        with self._lock, self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM drafts WHERE draft_id = ?", (draft_id,)
            ).fetchone()
            now = time.time()
            if not row:
                self._audit(conn, "confirm_rejected", draft_id, {"reason": "unknown_draft"})
                error = "Unknown draft_id"
            else:
                draft = self._row_to_draft(row)
                if draft.status != "pending":
                    error = f"Draft is not pending (status={draft.status})"
                elif now > draft.expires_at:
                    conn.execute(
                        "UPDATE drafts SET status = ? WHERE draft_id = ?",
                        ("expired", draft_id),
                    )
                    self._audit(conn, "draft_expired", draft_id, {})
                    error = "Draft expired"
                elif not secrets.compare_digest(draft.token_suffix, suffix):
                    self._audit(conn, "confirm_rejected", draft_id, {"reason": "bad_token"})
                    misses = conn.execute(
                        "SELECT COUNT(*) AS c FROM audit WHERE draft_id = ? AND event = 'confirm_rejected'",
                        (draft_id,),
                    ).fetchone()["c"]
                    if misses >= MAX_WRONG_CODES:
                        conn.execute(
                            "UPDATE drafts SET status = ? WHERE draft_id = ?",
                            ("locked", draft_id),
                        )
                        self._audit(conn, "draft_locked", draft_id, {})
                        error = "Too many wrong codes: draft locked"
                    else:
                        error = "Invalid confirm token"
                else:
                    self._audit(conn, "confirm_accepted", draft_id, {"action": draft.action})
        if error or draft is None:
            raise ValueError(error or "Unknown draft_id")
        return draft

    def mark(self, draft_id: str, status: str, result: dict[str, Any] | None) -> None:
        with self._lock, self._connect() as conn:
            conn.execute(
                "UPDATE drafts SET status = ?, result_json = ? WHERE draft_id = ?",
                (status, json.dumps(result, default=str) if result is not None else None, draft_id),
            )
            self._audit(conn, f"draft_{status}", draft_id, {"result": result})

    def count_executed_since(self, since: float) -> int:
        """How many drafts were executed at or after this time (seconds since 1970)."""
        with self._lock, self._connect() as conn:
            return conn.execute(
                "SELECT COUNT(*) AS c FROM audit WHERE event = 'draft_executed' AND ts >= ?",
                (since,),
            ).fetchone()["c"]

    def audit_tail(self, limit: int = 50) -> list[dict[str, Any]]:
        with self._lock, self._connect() as conn:
            rows = conn.execute(
                "SELECT ts, event, draft_id, payload_json FROM audit ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        out: list[dict[str, Any]] = []
        for row in reversed(list(rows)):
            payload = json.loads(row["payload_json"] or "{}")
            item = {"ts": row["ts"], "event": row["event"], "draft_id": row["draft_id"]}
            item.update(payload)
            out.append(item)
        return out

    def stats(self) -> dict[str, Any]:
        with self._lock, self._connect() as conn:
            drafts = conn.execute("SELECT COUNT(*) AS c FROM drafts").fetchone()["c"]
            pending = conn.execute(
                "SELECT COUNT(*) AS c FROM drafts WHERE status = 'pending'"
            ).fetchone()["c"]
            executed = conn.execute(
                "SELECT COUNT(*) AS c FROM drafts WHERE status = 'executed'"
            ).fetchone()["c"]
            audit = conn.execute("SELECT COUNT(*) AS c FROM audit").fetchone()["c"]
        return {
            "db_path": str(self._path.resolve()),
            "drafts": drafts,
            "pending": pending,
            "executed": executed,
            "audit_events": audit,
        }
```

### `control_plane/notify.py`

The alerts: one line of JSON to a file, and optionally a post to a Slack webhook.

```python
"""Outbound notifications for digests, guards, and confirm events.

Supports:
  - Generic webhook JSON POST (Slack-compatible incoming webhook shape optional)
  - Local file sink for demos/screenshots (NOTIFY_FILE=path)
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def _webhook_url() -> str:
    return (
        os.getenv("NOTIFY_WEBHOOK_URL", "").strip()
        or os.getenv("SLACK_WEBHOOK_URL", "").strip()
    )


def _file_sink() -> Path | None:
    raw = os.getenv("NOTIFY_FILE", "").strip()
    return Path(raw) if raw else None


def has_channel() -> bool:
    """True if a notification would reach a file or a webhook, so that a human can be told something."""
    return bool(_file_sink() or _webhook_url())


def _slack_payload(title: str, body: str, severity: str = "info") -> dict[str, Any]:
    emoji = {"info": "ℹ️", "warn": "⚠️", "critical": "🚨", "ok": "✅"}.get(severity, "ℹ️")
    text = f"{emoji} *{title}*\n{body}"
    return {"text": text}


def notify(
    title: str,
    body: str,
    *,
    severity: str = "info",
    extra: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Send a notification. Never raises to callers — returns delivery status."""
    ts = datetime.now(timezone.utc).isoformat()
    record = {
        "ts": ts,
        "title": title,
        "body": body,
        "severity": severity,
        "extra": extra or {},
    }
    deliveries: list[dict[str, Any]] = []

    sink = _file_sink()
    if sink:
        try:
            sink.parent.mkdir(parents=True, exist_ok=True)
            with sink.open("a", encoding="utf-8") as fh:
                fh.write(json.dumps(record, default=str) + "\n")
            deliveries.append({"channel": "file", "ok": True, "path": str(sink)})
        except (OSError, TypeError, ValueError) as exc:
            deliveries.append({"channel": "file", "ok": False, "error": str(exc)})

    url = _webhook_url()
    if url:
        payload = _slack_payload(title, body, severity)
        if extra:
            payload["attachments"] = [
                {
                    "color": {
                        "critical": "#e11d48",
                        "warn": "#f59e0b",
                        "ok": "#22c55e",
                        "info": "#38bdf8",
                    }.get(severity, "#38bdf8"),
                    "text": json.dumps(extra, default=str)[:1500],
                }
            ]
        try:
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode(),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                deliveries.append(
                    {"channel": "webhook", "ok": 200 <= resp.status < 300, "status": resp.status}
                )
        except urllib.error.URLError as exc:
            deliveries.append({"channel": "webhook", "ok": False, "error": str(exc)})
        except Exception as exc:  # noqa: BLE001
            deliveries.append({"channel": "webhook", "ok": False, "error": str(exc)})

    if not deliveries:
        deliveries.append({"channel": "none", "ok": True, "note": "no NOTIFY_FILE or webhook configured"})

    return {"ok": all(d.get("ok") for d in deliveries), "deliveries": deliveries, "record": record}
```

### `Dockerfile`

The image: Python 3.12, an unprivileged user, and the `/data` folder.

```dockerfile
FROM python:3.12-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DRAFT_STORE=sqlite \
    CONTROL_PLANE_DB=/data/control_plane.sqlite3

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY bot ./bot
COPY control_plane ./control_plane
COPY scripts ./scripts
# COPY keeps the host's file modes. Many files here are owner-only (600), which an unprivileged user cannot read.
RUN chmod -R a+rX /app

# Run as an unprivileged user. /data is owned by that user, so a NEW named volume inherits it.
# A volume created by an older root image stays root-owned: see the chown note in the blog (Part 3).
RUN groupadd --system --gid 10001 app \
 && useradd --system --uid 10001 --gid app --no-create-home app \
 && mkdir -p /data \
 && chown app:app /data
VOLUME ["/data"]
USER app

EXPOSE 8080
CMD ["uvicorn", "control_plane.app:app", "--host", "0.0.0.0", "--port", "8080"]
```

### `docker-compose.yml`

The Compose file from the screenshot above.

```yaml
services:
  control-plane:
    build: .
    ports:
      # Localhost only. Never publish this port to the whole network: a bearer token is the only lock.
      - "127.0.0.1:8080:8080"
    env_file:
      - .env
    environment:
      DRAFT_STORE: sqlite
      CONTROL_PLANE_DB: /data/control_plane.sqlite3
      # Prefer file notify in compose demos; set SLACK_WEBHOOK_URL in .env for Slack
      NOTIFY_FILE: /data/notifications.jsonl
    volumes:
      - cp-data:/data
      # Mount live Ads creds when ready (read-only)
      - ./google-ads.yaml:/app/google-ads.yaml:ro
    restart: unless-stopped

volumes:
  cp-data:
```

### `.dockerignore`

What Docker must not receive as its build context.

```text
# Keep secrets and bulk out of the Docker build context
.env
.env.*
!.env.example
google-ads*.yaml
.venv/
.venv312/
__pycache__/
*.pyc
data/
blog/
docs/
tests/
vm_bundle/
vm_bundle.zip
NOTES-*.md
.git
.DS_Store
```

**Next:** [Part 4](/posts/grokgoogleads4/) adds search terms and ranked recommendations, with a case study on my own campaign.
