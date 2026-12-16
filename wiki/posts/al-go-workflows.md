---
type: post
slug: al-go-workflows
title: "AL-Go workflows"
date: "2026-12-17"
builds_on: ["al-go-pte", "mapextension"]
topics: ["ci-cd-pipelines", "business-central-development", "github-actions", "automated-testing"]
tools: ["AL-Go", "GitHub Actions", "Business Central", "Microsoft Entra", "Leaflet", "Google Maps"]
status: current
checked: "2026-12-16"
source_hash: "73141c793cba"
generated_by: gemma4:12b
---

**Summary.** I demonstrate how to use AL-Go workflows to automate the lifecycle of Business Central applications. I show how to build, test, and deploy apps using GitHub Actions and Microsoft Entra integration.

## What I did
- I set up a repository using the AL-Go-PTE template.
- I created two apps, one for math calculations and one for customer locations.
- I configured a Microsoft Entra app and GitHub secrets for deployment.
- I automated the release process to both sandbox and production environments.

## Claims
- I used GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building."
- A commit made by a workflow with its own token does not trigger another workflow.
  > "A: A commit that a workflow makes with its own token does not start another workflow."
- I used a specific tile address for Google Maps to show a hybrid style.
  > "In the tile address for Google Maps, `lyrs=y` is the hybrid style: satellite pictures with names on top."
- I learned that a green job can still result in no installation if secrets are not set before the run.
  > "GitHub reads repository secrets when a run is queued, so that run never saw it."
- I used a specific workflow to publish the current release to production.
  > "*I published the current release to Production*"
- I used a specific workflow to update the system files and remove unnecessary steps.
  > "*I ran Update AL-Go System Files, and left Direct Commit unticked*"

## Outcome
I built a pipeline that builds and tests both apps on each push and deploys to a sandbox. A release reaches Production when I run Publish To Environment.

## Caveats
The use of a direct Google Maps tile address is for demonstration only and may violate terms of service for production use. The deployment used the Business Central automation API, whose extension upload Microsoft lists as deprecated.
