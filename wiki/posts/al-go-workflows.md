---
type: post
slug: al-go-workflows
title: "AL-Go workflows"
date: "2026-12-17"
builds_on: ["al-go-pte", "mapextension"]
topics: ["ci-cd-pipelines", "business-central-automation", "github-actions", "automated-testing"]
tools: ["AL-Go", "GitHub Actions", "Business Central", "Microsoft Entra", "Leaflet", "Google Maps"]
status: current
checked: "2026-12-16"
source_hash: "73141c793cba"
generated_by: gemma4:12b
---

**Summary.** I demonstrate how to use AL-Go workflows to automate the lifecycle of Business Central applications. I show how to build, test, deploy, and release apps using GitHub Actions and the Business Central automation API.

## What I did
- I set up a demo repository using the AL-Go-PTE template.
- I created two apps, one for math calculations and one for customer locations.
- I configured a Microsoft Entra app to provide the necessary permissions for automation.
- I configured GitHub environments and secrets to manage deployment targets.
- I released 1.0.0 and 1.1.0 and published each to Production with Publish To Environment.

## Claims
- I used GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building."
- A commit made by a workflow using its own token does not trigger another workflow.
  > "A: A commit that a workflow makes with its own token does not start another workflow."
- Microsoft lists the extension upload in the automation API, which my deployment used, as deprecated.
  > "Microsoft lists the extension upload in that API as deprecated, with removal planned for 2027 release wave 1."
- I used a specific workflow to update the system files instead of editing them manually.
  > "*I ran Update AL-Go System Files, and left Direct Commit unticked*"
- The 'Source' column indicates if the source code is available for download from that page.
  > "A: The column says whether the source code of an app can be downloaded from that page."
- The (Production) suffix on the GitHub environment name stops CI/CD deploying to Production.
  > "The name in brackets tells AL-Go that this is production, so CI/CD does not deploy to it."

## Outcome
I built a pipeline that builds and tests both apps on each push and deploys to a sandbox. A release reaches Production when I run Publish To Environment.

## Caveats
The deployment used the automation API, whose extension upload Microsoft plans to remove in 2027 release wave 1. The direct Google tile address is outside the Google Maps terms and is for demonstration only.
