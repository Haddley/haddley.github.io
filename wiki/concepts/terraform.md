---
type: concept
slug: terraform
title: "Terraform"
description: "I use Terraform on a laptop, against Docker Desktop and a kind cluster, to learn plan, apply, drift, modules, environments and remote state."
posts: [terraformdocker, terraformdocker2, terraformdocker3, terraformdocker5, terraformdocker6, terraformdocker7]
status: current
checked: "2026-11-30"
manual: true
---

**Summary.** I use Terraform on a laptop, against Docker Desktop and a kind cluster, to learn plan, apply, drift, modules, environments and remote state.

## The idea
- Terraform makes the real world match a file.
- A plan only reports what would change.
- Data survives replacing containers when it lives in a volume.
- A command in one directory cannot change another environment.

## Claims
- Terraform makes the real world match a file.
  > "I write down the things I want, and Terraform makes the real world match." — terraformdocker
- A plan only reports what would change.
  > "Plan changes nothing." — terraformdocker
- Data survives replacing containers when it lives in a volume.
  > "The data survived because it lives in the database, not in the containers." — terraformdocker3
- A command in one directory cannot change another environment.
  > "A command run in environments/dev cannot change prod, because prod's resources are not in dev's state." — terraformdocker5
- A lock is not a transaction.
  > "A lock is not a transaction." — terraformdocker6
- State still holds secrets.
  > "The state is still a place for secrets." — terraformdocker6
- A test only helps if it fails when something is wrong.
  > "A test only helps if it fails when something is wrong." — terraformdocker7

## What I concluded
Terraform declares and applies what I ask when I run it. The series builds from one container to separate environments with shared, locked state.
