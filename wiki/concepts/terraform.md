---
type: concept
slug: terraform
title: "Terraform"
description: "I explore how Terraform manages infrastructure by applying it to Docker containers and Kubernetes environments."
posts: [terraformdocker5, terraformdocker6, terraformdocker7, terraformdocker, terraformdocker2, terraformdocker3, terraformdocker4]
status: current
checked: "2026-11-30"
source_hash: "7c25d24ed6e2"
generated_by: gemma4:12b
---

**Summary.** I explore how Terraform manages infrastructure by applying it to Docker containers and Kubernetes environments. These posts demonstrate how Terraform maintains a state file to synchronize the real world with my configuration files.

## The idea
- Terraform uses a state file to record resources and manage changes.
- The plan command reports intended changes without modifying the infrastructure.
- Terraform handles dependencies and scaling to ensure the desired state is met.
- State files contain sensitive information and require protection.
- Terraform interacts with different providers like Docker and Kubernetes to manage various resources.

## Claims
- The state file is the record of what Terraform created.
  > "That file is Terraform's memory." — terraformdocker
- A plan only reports what would happen and changes nothing.
  > "Plan changes nothing." — terraformdocker
- The state still holds secrets, so the store needs protection.
  > "The state is still a place for secrets." — terraformdocker6
- A resource deleted by hand is noticed at the next plan.
  > "This is why people use Terraform instead of clicking: if someone changes or deletes something by hand, the next plan shows it." — terraformdocker
- Scaling adds only the missing copies and leaves the running one alone.
  > "The container already running was not touched." — terraformdocker2
- A data source reads something that exists and does not create it.
  > "A data source reads something that already exists and does not create it." — terraformdocker7
- A lock is not a transaction.
  > "A lock is not a transaction." — terraformdocker6
- A command run in the dev directory cannot change prod.
  > "A command run in environments/dev cannot change prod, because prod's resources are not in dev's state." — terraformdocker5

## Where the posts differ
- The state moves from a local file in the first post to a shared PostgreSQL backend, with a lock and a separate credential for each environment.
  > "That file is Terraform's memory." — terraformdocker
  > "Now someone holding only dev's credentials cannot read prod's state at all." — terraformdocker6

## What I concluded
Terraform provides a reliable way to manage infrastructure by tracking state and enforcing desired configurations across different platforms. It requires careful management of state files, security, and environment isolation to ensure safe deployments.
