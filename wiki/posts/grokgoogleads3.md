---
type: post
slug: grokgoogleads3
title: "Google Ads with Grok (Part 3)"
date: "2026-12-14"
series: Google Ads with Grok
part: 3
builds_on: [grokgoogleads2]
topics: [sqlite, docker, alerts, audit-log]
tools: [SQLite, Docker, Slack webhook, FastAPI]
status: current
checked: "2026-12-16"
source_hash: "c613210f7b9b"
generated_by: manual
---

**Summary.** I moved the control plane's drafts and audit record into SQLite so they survive a restart, added alerts to a file or Slack webhook, and packaged it with Docker Compose. The CONFIRM code now goes to the notification file or webhook, not the create-draft response. A review found that my SQLite store lost the audit row for a refused code, and I fixed it. I ran the container against my real account with the read-only key and made only read calls.

## What I did
- I started the control plane with SQLite and checked `/v1/health` for `draft_store=sqlite`.
- I sent alerts and the CONFIRM code to a notification file, with an optional Slack webhook.
- I read the two Part 2 budget changes back from the SQLite audit table and fixed the lost audit rows.
- I ran the container with made-up data, found and fixed three problems, and tested the upgrade from a root-owned volume.
- I ran the container against my real account with the read-only key and compared it with my Mac.

## Claims
- SQLite is the default store, and memory is the opt-out.
  > "It is the default (DRAFT_STORE=sqlite), and DRAFT_STORE=memory turns it off."
- The approver token is accepted only by the confirm endpoint.
  > "The approver token, which must differ, is accepted only by /v1/confirm."
- The create-draft response no longer carries the CONFIRM code unless a demo setting is on.
  > "The create-draft response no longer carries it, unless I set RETURN_CONFIRM_CODE=1 for a demo."
- A bot holding only the proposer token cannot approve its own change.
  > "A bot that holds only the proposer token cannot approve its own change."
- The SQLite store lost the audit row for a refused code until a review found it.
  > "When a CONFIRM code was refused, I raised the error inside the database transaction, so the transaction rolled back and the audit row for the refusal was lost."
- The draft and its audit event survived a restart and a new container.
  > "The draft and its audit event survived the restart and the new container"
- The container no longer runs as root.
  > "The container ran as root. It now runs as an unprivileged user, app (uid 10001)."
- A root-owned volume from the old image made every write fail while health looked fine.
  > "the new image started and /v1/health returned 200, but creating a draft failed with HTTP 500"
- The real-account run used only reads.
  > "I made only read calls: health, the digest, the spend guard and the recommendations."
- I did not test Slack, a write through the container, or a Linux host.
  > "I did not test the Slack webhook, a write through the container, or a Linux host."

## Outcome
A control plane that keeps its record across restarts, sends the CONFIRM code to a notification channel, and runs in a container as an unprivileged user.

## Caveats
Slack alerts were never run. The first container runs used made-up Ads data from an offline mode that the posted code leaves out. The compose file still passes the whole .env into the container. The listings are the fixed files, not the first versions.
