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
checked: "2026-12-15"
source_hash: "cf48ddc13688"
generated_by: manual
---

**Summary.** I gave the control plane a record that survives restarts, alerts to a file or Slack, and a Docker setup. Running it in Docker found three problems in my own files. A later review found that the SQLite store lost the audit row for a refused code, and I fixed it.

## What I did
- I switched the drafts and audit log to SQLite and checked that they survive a restart.
- I added a notification file and an optional Slack webhook.
- I ran the container with made-up data and then against my real account with the read-only key.
- I fixed the root user, an open port and a volume ownership problem that the run exposed.

## Claims
- SQLite is the default store, and memory is the opt-out.
  > "SQLite is the default (DRAFT_STORE=sqlite), and DRAFT_STORE=memory turns it off"
- The container no longer runs as root.
  > "It now runs as an unprivileged user, app (uid 10001)."
- The container run used only reads on my real account.
  > "I made only read calls: health, the digest, the spend guard, and the recommendations."
- The container and my Mac agreed, except for late-reported impressions.
  > "the impressions were within five of each other, because Google reports them late"
- The SQLite store lost audit rows for refused codes until a review found it.
  > "The SQLite store that I first built in this post lost the audit row for a refused code and for an expired draft, because an error that I raised inside the database block rolled the write back."
- The compose file passes the whole environment file into the container.
  > "One thing to watch: the compose file's env_file: .env passes the whole .env into the container, including secrets the control plane never uses, such as an xAI key."
- I did not test Slack, any write, or a Linux host.
  > "What I did not test: the Slack webhook, any write through the container, and a Linux host."

## Outcome
A control plane that keeps its record across restarts and runs in a container as an unprivileged user.

## Caveats
Slack alerts were never run. The compose file still passes the whole .env into the container. The listings are the fixed files, not the first versions.
