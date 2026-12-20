---
type: post
slug: terraformdocker
title: "Terraform on Your Laptop (Part 1)"
date: "2026-11-29"
series: Terraform on Your Laptop
part: 1
builds_on: []
topics: ["terraform", "infrastructure-as-code", "docker"]
tools: ["Terraform", "Docker Desktop", "nginx"]
status: current
checked: "2026-11-30"
source_hash: "e8149b6506f3"
---

**Summary.** I write one small Terraform file that pulls the public nginx image and runs it in Docker Desktop. I then use plan, apply, a port change, a container deleted by hand and destroy to see how Terraform behaves.

## What I did
- I installed nothing but Terraform and used the Docker provider against Docker Desktop.
- I ran init, fmt, validate, plan and apply on a file with an image and a container.
- I changed the published port and saw the container replaced.
- I deleted the container by hand and let the next plan put it back.
- I destroyed everything and noted what stayed behind.

## Claims
- Terraform makes the real world match what I describe in a file.
  > "I write down the things I want, and Terraform makes the real world match."
- A plan changes nothing; it only reports what would happen.
  > "Plan changes nothing."
- Changing the published port replaces the container instead of updating it.
  > "Docker cannot change the published port of a running container, so Terraform cannot update it in place."
- A resource deleted by hand is noticed at the next plan.
  > "This is why people use Terraform instead of clicking: if someone changes or deletes something by hand, the next plan shows it."
- The state file is Terraform's record of what it made.
  > "That file is Terraform's memory."
- validate names the line, the typo and the fix.
  > "Terraform named the line, the typo and the fix."

## Outcome
A first working picture of init, plan, apply, drift and destroy on a machine with no cloud account.

## Caveats
Nothing here runs against a cloud. The state file is local, and Part 6 moves it into a shared, locked database.
