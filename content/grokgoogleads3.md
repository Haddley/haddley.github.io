---
title: "Grok Google Ads Bot"
part: 3
description: "Making the Ads control plane easier to run for real: a durable SQLite audit, file or Slack notifications, and a Docker Compose setup"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads3/posts-meta.svg"
tags: "grok, google-ads, sqlite, docker, slack, fastapi"
hidden: false
slug: "grokgoogleads3"
---

# Phase 3: running it for real — SQLite, notify, Docker

**Part 3 of 5.** Previous: [Phase 2](/posts/grokgoogleads2/) · Next: [Phase 4](/posts/grokgoogleads4/) · [Going live](/posts/grokgoogleads5/).

Phase 2 showed the CONFIRM step working on my real account. Phase 3 adds what a real deployment would need: durable storage, outbound alerts, and a container you can restart without losing audit history.

> **Note:** the `p3-01`, `p3-03`, and `p3-04` screenshots come from the same real-account capture as [Part 2](/posts/grokgoogleads2/), with keys and IDs hidden. I also ran the Docker setup for real on my Mac, first in demo mode and then against my real account with the read-only key (see the two sections below). I have not run the Slack webhook.

## What shipped

| Capability | How |
|------------|-----|
| Durable drafts + audit | `DRAFT_STORE=sqlite` |
| Notifications | `NOTIFY_FILE` and/or Slack webhook URL |
| Send the digest and spend-guard alerts to you | add `?notify_out=true` to the request |
| Confirm events notify | automatic on execute/fail |
| Container deploy | Dockerfile + docker-compose.yml |

## SQLite health

![](assets/images/grokgoogleads3/p3-01-sqlite-health.png)
*`/v1/health` on my control plane: version, draft_store=sqlite, and DB stats, all zero at the start.*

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

## Running the Docker setup for real

I ran the compose file on my Mac as written above. I used a clean copy of the project, demo mode, and a throwaway token, so none of my real credentials were involved. The first build took 5 minutes 34 seconds, mostly downloading the base image and packages.

![](assets/images/grokgoogleads3/live-01-docker-compose-up.png)
*The final setup. The image holds only the code, with no `.env` and no key file, and the container runs as an unprivileged user.*

Then I called the API, made a draft, and restarted things:

![](assets/images/grokgoogleads3/live-02-docker-api-and-restart.png)
*The draft and its audit event survived a `docker restart`, and also a full `docker compose down` and `up`, which creates a new container.*

The run found three problems in my own files:

- **The port was open to the whole network.** The compose file published `8080:8080`, which listens on every network interface, with a bearer token as the only lock. It now publishes `127.0.0.1:8080:8080`, so only my Mac can reach it.
- **There was no `.dockerignore`.** The Dockerfile copies only the folders it needs, so no secrets reached the image. But Docker still received the whole project folder as its build context: 459 MB, including `.env`, the key file, and two virtual environments. I added a `.dockerignore`. A second build from my real project folder then sent Docker 333 kB instead of about 459 MB, and the image still held only the code.
- **The container ran as root.** It now runs as an unprivileged user, `app` (uid 10001). My first version of that change crash-looped, because the code files I copied in kept their owner-only permissions (`600`) from my Mac, and the new user could not read them. The fix is one line: `RUN chmod -R a+rX /app`. The strict-permission key file, mounted read-only, was still readable. That was on Docker Desktop for Mac. On a Linux host a bind-mounted file keeps its real owner, so I expect a `600` file owned by someone else to be unreadable. I did not test that.

### Upgrading from the root version

A named volume created by the old root version stays root-owned, and the new user cannot write to it. I simulated that. The new image started and `/v1/health` returned 200, so the API looked fine, but creating a draft failed with HTTP 500. One command fixes it, and the earlier data is kept:

![](assets/images/grokgoogleads3/live-03-docker-root-owned-volume.png)
*A root-owned volume: healthy on the surface, but every write fails, until the volume is handed to uid 10001.*

### Against my real account

Then I ran the container in live mode, with `DEMO_MODE=0`, against my real Google Ads account. I used the **read-only** key from [Part 5](/posts/grokgoogleads5/) instead of my admin key, because reading is all I needed to prove, and a read-only key cannot change the account even if something goes wrong. The container got its own throwaway `.env` and token, and it received the key file as a read-only mount.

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

## Notify on digest

![](assets/images/grokgoogleads3/p3-03-notify-digest.png)
*`GET /v1/digest?days=7&notify_out=true` appends JSON to NOTIFY_FILE (or posts to Slack). Here the file holds my real seven-day numbers: $7.12 spent, 0 conversions, 2 campaigns.*

## Durable audit after CONFIRM

![](assets/images/grokgoogleads3/p3-04-sqlite-audit.png)
*The two budget changes from Part 2, read back from the SQLite audit table: draft → CONFIRM → executed, twice. The long resource name is masked.*

## Production checklist

![](assets/images/grokgoogleads3/p3-05-prod-checklist.png)
*Minimum bar before real spend.*

1. Rotate `CONTROL_PLANE_TOKEN` off any demo default  
2. TLS / private network  
3. `DEMO_MODE=0` only after OAuth verified  
4. Backup the SQLite DB  
5. Keep budget caps tight. The default `MAX_DAILY_BUDGET` is 1000, which is far too high for a small account  
6. Do not give a cloud agent the control-plane token until the CONFIRM code goes to you somewhere the agent cannot see (see [Part 2, Step 8](/posts/grokgoogleads2/))  
7. Run the container as an unprivileged user, and test that it can still read its code and write to `/data`  
8. Give the container its own `.env`. `env_file: .env` passes every variable in it, including secrets the container never uses  

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | Local Grok bot |
| [2](/posts/grokgoogleads2/) | CONFIRM + VM |
| **3** | SQLite · notify · Docker |
| [4](/posts/grokgoogleads4/) | Recommend · search terms · hybrid |
| [5](/posts/grokgoogleads5/) | Going live: real account, read-only Grok Bot |
