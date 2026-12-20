---
type: post
slug: terraformdocker2
title: "Terraform on Your Laptop (Part 2)"
date: "2026-11-29"
series: Terraform on Your Laptop
part: 2
builds_on: ["terraformdocker"]
topics: ["terraform", "docker", "aspnet-core"]
tools: ["Terraform", "Docker Desktop", "ASP.NET Core"]
status: current
checked: "2026-11-30"
source_hash: "d1ad0efd01d8"
---

**Summary.** I put a small C# web site into Terraform on Docker Desktop. I change its title and colour, then its code, then scale it to three copies, and look at what Terraform replaces each time.

## What I did
- I wrote a minimal ASP.NET Core site and a Dockerfile, built by Terraform.
- I changed the title and colour through variables and saw only the container replaced.
- I edited the C# and saw the image rebuilt and the container replaced.
- I scaled from one copy to three and saw only the missing copies added.
- I deleted a copy by hand and saw exactly that copy recreated.

## Claims
- A change to the C# code makes Terraform rebuild the image and replace the container.
  > "The fingerprint of my files changed, so Terraform rebuilt the image."
- The dependency between image and container sets the order without being written down.
  > "Then, because the container uses the image ID, it replaced the container too."
- Scaling adds only the missing copies and leaves the running one alone.
  > "The container already running was not touched."
- A copy deleted by hand is recreated by itself.
  > "Terraform noticed that copy 2 was gone and planned to put back exactly that one."
- Replacing containers leaves a gap in service.
  > "Replacement means a gap. Terraform destroys the old container and then creates the new one, so for a moment the site is down."

## Outcome
Terraform applies only what depends on a change, and the plan says in advance what that is.

## Caveats
Replacement means downtime, which Part 4 addresses with Kubernetes. Building images inside Terraform is a shortcut for a demo.
