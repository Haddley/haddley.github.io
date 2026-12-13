---
title: "Grok Google Ads Bot"
part: 3
description: "Production hardening for the Ads control plane — SQLite durable audit, Slack/file notifications, Docker Compose deploy"
date: "2025-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads3/posts-meta.svg"
tags: "grok, google-ads, sqlite, docker, slack, fastapi, production"
hidden: false
slug: "grokgoogleads3"
---

# Phase 3: production hardening — SQLite, notify, Docker

**Part 3 of 4.** Previous: [Phase 2](/posts/grokgoogleads2/) · Next: [Phase 4](/posts/grokgoogleads4/).

Phase 2 proved the CONFIRM seatbelt. Phase 3 makes the control plane **survivable in production**: durable storage, outbound alerts, and a container you can restart without losing audit history.

## What shipped

| Capability | How |
|------------|-----|
| Durable drafts + audit | `DRAFT_STORE=sqlite` |
| Notifications | `NOTIFY_FILE` and/or Slack webhook URL |
| Digest/guard paging | `?notify_out=true` |
| Confirm events notify | automatic on execute/fail |
| Container deploy | Dockerfile + docker-compose.yml |

## SQLite health

![](assets/images/grokgoogleads3/p3-01-sqlite-health.png)
*`/v1/health` reports version, draft_store=sqlite, and DB stats.*

```bash
export DRAFT_STORE=sqlite
export CONTROL_PLANE_DB=./data/control_plane.sqlite3
export NOTIFY_FILE=./data/notifications.jsonl
export CONTROL_PLANE_TOKEN='long-random-token'
uvicorn control_plane.app:app --host 127.0.0.1 --port 8080
```

## Docker Compose

![](assets/images/grokgoogleads3/p3-02-docker-compose.png)
*Compose mounts `/data` for SQLite + notification log and read-only `google-ads.yaml`.*

```bash
docker compose up --build -d
curl -s http://127.0.0.1:8080/v1/health
```

Image is Python 3.12 so the live Google Ads client installs cleanly.

## Notify on digest

![](assets/images/grokgoogleads3/p3-03-notify-digest.png)
*`GET /v1/digest?days=7&notify_out=true` appends JSON to NOTIFY_FILE (or posts Slack).*

## Durable audit after CONFIRM

![](assets/images/grokgoogleads3/p3-04-sqlite-audit.png)
*Draft → CONFIRM → audit rows on disk.*

## Production checklist

![](assets/images/grokgoogleads3/p3-05-prod-checklist.png)
*Minimum bar before real spend.*

1. Rotate `CONTROL_PLANE_TOKEN` off any demo default  
2. TLS / private network  
3. `DEMO_MODE=0` only after OAuth verified  
4. Backup the SQLite DB  
5. Keep budget caps tight  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | Local Grok bot |
| [2](/posts/grokgoogleads2/) | CONFIRM + VM |
| **3** | SQLite · notify · Docker |
| [4](/posts/grokgoogleads4/) | Recommend · search terms · hybrid |
