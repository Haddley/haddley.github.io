---
type: post
slug: terraformdocker6
title: "Terraform on Your Laptop (Part 6)"
date: "2026-11-30"
series: Terraform on Your Laptop
part: 6
builds_on: ["terraformdocker5"]
topics: ["terraform", "remote-state", "postgresql", "kubernetes"]
tools: ["Terraform", "PostgreSQL", "Docker Desktop", "kind"]
status: current
checked: "2026-11-30"
source_hash: "3545d3cd8233"
---

**Summary.** I move the state of Part 5's four directories from local files into PostgreSQL, using Terraform's pg backend. I test the lock, per-directory credentials, a killed apply and a teammate's fresh clone.

## What I did
- I created the PostgreSQL state store with Terraform, keeping its own state local.
- I migrated four local state files and checked that every plan still said no changes.
- I ran two commands at once and saw the second refused and a third wait.
- I tried dev's credentials against prod's state.
- I killed an apply mid-way, then recovered, and I cloned the repository as a teammate.

## Claims
- The images for a local S3-compatible server would not pull, so I used the pg backend.
  > "I tried a local S3-compatible server first, and the images would not pull: minio/minio failed to pull from Docker Hub, and the copy on Quay asked for a login."
- The second command was refused by the lock at once.
  > "The second command was refused at once."
- With this backend the lock information describes the waiting command, not the holder.
  > "It describes my second command, a plan, not the apply that holds the lock."
- Dev's credentials cannot read prod's state.
  > "Now someone holding only dev's credentials cannot read prod's state at all."
- A killed apply released the lock but left a resource Terraform did not know about.
  > "The lock was not left behind."
- A lock is not a transaction.
  > "A lock is not a transaction."
- The state still holds secrets, so the store needs protecting.
  > "The state is still a place for secrets."
- A fresh clone read the same state with no local state files.
  > "The clone saw exactly what I saw, with zero local state files."

## Outcome
Remote state with a lock and per-directory credentials makes the state shared and the environments separate, and it does not make secrets or crashes safe by itself.

## Caveats
One PostgreSQL container has no replication or backups, and this backend keeps one copy of each state. I did not test the cloud backends.
