---
type: post
slug: terraformdocker5
title: "Terraform on Your Laptop (Part 5)"
date: "2026-11-30"
series: Terraform on Your Laptop
part: 5
builds_on: ["terraformdocker4"]
topics: ["terraform", "kubernetes", "modules", "environments"]
tools: ["Terraform", "Kubernetes", "kind", "git"]
status: current
checked: "2026-11-30"
source_hash: "a129bcb8393f"
---

**Summary.** I run the site as dev, UAT and prod namespaces on one Kubernetes cluster, deployed from separate Terraform directories that pin a tagged version of one shared module. A change goes through UAT feedback before the fixed version is released to prod.

## What I did
- I created the cluster once in a platform directory with its own state.
- I created each environment from its own directory with its own state.
- I moved a change from dev to UAT and wrote simulated tester feedback.
- I released only the accepted version to prod with a saved plan.
- I rolled prod back and forward by changing its pin.

## Claims
- A command run in the dev directory cannot change prod.
  > "A command run in environments/dev cannot change prod, because prod's resources are not in dev's state."
- Pinning an environment to a module tag makes promotion a one-line change.
  > "It pins the environment to the tag v1.2.0 of the module's git repository."
- Prod never received the version the testers had not accepted.
  > "Prod skipped v1.1.0 altogether, because the testers had not accepted it."
- A rollback does not restore data.
  > "It does not put old data back."
- Namespaces separate objects, not the cluster.
  > "One cluster for all three. Namespaces separate the objects, and they do not separate the cluster."
- The UAT feedback in the post is simulated.
  > "These are the comments I wrote, to stand in for real feedback, and what each led to:"

## Outcome
A layout where a platform directory, a module and one directory per environment make promotion explicit and reviewable.

## Caveats
The UAT feedback is simulated. State is still local, which Part 6 addresses. The rolling updates lost a few requests that I did not investigate.
