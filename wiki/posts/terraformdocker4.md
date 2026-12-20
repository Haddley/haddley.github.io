---
type: post
slug: terraformdocker4
title: "Terraform on Your Laptop (Part 4)"
date: "2026-11-29"
series: Terraform on Your Laptop
part: 4
builds_on: ["terraformdocker3"]
topics: ["terraform", "kubernetes", "kind"]
tools: ["Terraform", "Kubernetes", "kind", "kubectl"]
status: current
checked: "2026-11-30"
source_hash: "2e6ee34f1ed2"
---

**Summary.** I let Terraform create a Kubernetes cluster and the objects in it. Then I delete a pod, delete a Deployment, scale, roll out new code and break a copy, to see what Terraform does and what Kubernetes does.

## What I did
- I created a kind cluster, the database, a Secret, a Deployment and a Service from one Terraform configuration.
- I deleted a pod by hand and watched Kubernetes replace it with no Terraform involved.
- I deleted the Deployment and let Terraform restore it.
- I scaled by changing a number in Terraform and let Kubernetes start the pods.
- I rolled out new code and measured the requests, then broke one copy and watched the probes.

## Claims
- Docker Desktop's Kubernetes is a setting Terraform cannot create, so I used a kind cluster.
  > "Terraform cannot create it, and I did not switch it on."
- Terraform did not need to notice a deleted pod.
  > "Terraform did not notice and did not need to."
- Kubernetes does not recreate a deleted Deployment.
  > "Nothing in Kubernetes recreated it, because the Deployment was the thing that asked for the pods."
- Scaling was one change in place.
  > "One change in place, nothing destroyed."
- One request of 349 failed during the rolling update.
  > "One request out of 349 failed, about 12 seconds into the run, as the old pods were being stopped."
- Probes deal with a pod that is running but unhealthy.
  > "A pod that is running but unhealthy is a runtime problem, and the probes handle it."

## Outcome
Terraform declares the objects and acts when I run it. Kubernetes watches the pods all the time. They meet at the Deployment.

## Caveats
The cluster and its objects are in one configuration, the database sits outside the cluster, and the image is loaded into the node as a shortcut.
