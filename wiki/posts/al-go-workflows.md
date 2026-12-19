---
type: post
slug: al-go-workflows
title: "AL-Go workflows"
date: "2026-12-17"
builds_on: ["al-go-pte", "leaflet", "mapextension"]
topics: ["ci-cd-pipelines", "automated-testing", "github-actions", "business-central-deployment"]
tools: ["AL-Go", "GitHub Actions", "Business Central", "Azure Portal", "Microsoft Entra", "Leaflet"]
status: current
checked: "2026-12-17"
source_hash: "b940dc27d86e"
generated_by: gemma4:12b
---

**Summary.** I demonstrate how to use AL-Go workflows to automate the lifecycle of Business Central applications. I show how to build, test, and deploy apps to both sandbox and production environments using GitHub Actions.

## What I did
- I set up a repository using the AL-Go-PTE template.
- I created and updated two apps with unit tests and custom logic.
- I configured Azure and GitHub environments for secure deployment.
- I released 1.0.0, 1.1.0 and 1.2.0, and published each to Production with Publish To Environment.
- I integrated page scripting to validate UI behavior during the build.
- I removed the sign-in setup after the demo: the Business Central application records, the app registration, the GitHub secrets and environments, and the token.

## Claims
- I used GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building."
- A commit made by a workflow with its own token does not trigger another workflow.
  > "A: A commit that a workflow makes with its own token does not start another workflow."
- My apps were published through the automation API, whose extension upload Microsoft lists as deprecated.
  > "Microsoft lists the extension upload in that API as deprecated, with removal planned for 2027 release wave 1."
- I enabled a setting to automatically unpublish old versions in the sandbox.
  > "I turned it on for the sandbox only, where new builds pile up, and left Production as it was."
- The Page Scripting tool can replay recordings to check values on a page.
  > "The Page Scripting tool in Business Central records what I do in the web client, and AL-Go can replay the recording in the build."
- A green job status does not always mean that an action was successfully performed.
  > "Read the annotations, because a green job can still have done nothing."
- An end-to-end test, a recorded page script, runs in the build beside the unit tests.
  > "It built both apps, and all 10 unit tests and the page script passed."
- After the demo I removed everything that let GitHub sign in to Business Central.
  > "When I had finished, I removed everything that let GitHub sign in to Business Central."

## Outcome
I built a pipeline that builds and tests both apps on each push, replays a page script, and deploys to a sandbox. A release reaches Production when I run Publish To Environment. After the demo I removed the sign-in setup, so the repository no longer deploys.

## Caveats
The page script does not look at the map. The direct Google tile address is outside the Google Maps terms and is for demonstration only. The deployment used the automation API, whose extension upload Microsoft plans to remove in 2027 release wave 1.
