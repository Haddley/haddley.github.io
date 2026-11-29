---
type: concept
slug: kubernetes
title: "Kubernetes"
description: "I use a kind cluster on Docker Desktop, created by Terraform, to see what Kubernetes does that Terraform does not."
posts: [terraformdocker4, terraformdocker5]
status: current
checked: "2026-11-30"
manual: true
---

**Summary.** I use a kind cluster on Docker Desktop, created by Terraform, to see what Kubernetes does that Terraform does not.

## The idea
- Terraform cannot create Docker Desktop's built-in Kubernetes.
- Kubernetes replaces a deleted pod on its own.
- Kubernetes does not recreate a deleted Deployment.
- Probes handle a running but unhealthy pod.

## Claims
- Terraform cannot create Docker Desktop's built-in Kubernetes.
  > "Terraform cannot create it, and I did not switch it on." — terraformdocker4
- Kubernetes replaces a deleted pod on its own.
  > "Terraform did not notice and did not need to." — terraformdocker4
- Kubernetes does not recreate a deleted Deployment.
  > "Nothing in Kubernetes recreated it, because the Deployment was the thing that asked for the pods." — terraformdocker4
- Probes handle a running but unhealthy pod.
  > "A pod that is running but unhealthy is a runtime problem, and the probes handle it." — terraformdocker4
- Namespaces separate objects, not the cluster.
  > "One cluster for all three. Namespaces separate the objects, and they do not separate the cluster." — terraformdocker5

## What I concluded
Terraform declares the objects when I run it. Kubernetes keeps the pods running all the time.
