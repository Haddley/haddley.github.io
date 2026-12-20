---
type: post
slug: terraformdocker7
title: "Terraform on Your Laptop (Part 7)"
date: "2026-11-30"
series: Terraform on Your Laptop
part: 7
builds_on: ["terraformdocker6"]
topics: ["terraform", "kubernetes", "terraform-test", "ci-cd"]
tools: ["Terraform", "Kubernetes", "PostgreSQL", "GitHub Actions"]
status: current
checked: "2026-11-30"
source_hash: "cf8c2b5e2410"
---

**Summary.** I try five Terraform odds and ends on the Kubernetes environments from the series: for_each against count, terraform test for the shared module, a pipeline with a gate before prod, a data source that reads another directory's state, and terraform import.

## What I did
- I removed the middle copy with count and with for_each and compared the plans.
- I added input validation and mocked-provider tests to the module and planted a bug to see a test fail.
- I wrote the pipeline stages as a script and ran a bad change, dev, UAT and prod with an approval gate.
- I read the platform's outputs through terraform_remote_state, first refused and then with a read-only grant.
- I imported a volume cleanly and tried, without success, to import an orphaned container.

## Claims
- With count, removing the middle copy made Terraform want to rebuild two.
  > "I removed one copy and Terraform wanted to rebuild two."
- With for_each, the other copies kept their container IDs.
  > "blue and amber kept the container IDs they had before, so Terraform did not touch them"
- A test only helps if it fails when something is wrong.
  > "A test only helps if it fails when something is wrong."
- Mocked tests check what the module asks for, not what the provider does.
  > "It checks what my module asks for, not what the provider does with it."
- Prod stopped at the approval gate and nothing was applied.
  > "Prod still served version 1.2.0."
- The GitHub Actions workflow was not run on GitHub.
  > "I did not run it on GitHub."
- A data source reads something that exists and does not create it.
  > "A data source reads something that already exists and does not create it."
- The dev role could read but not change the platform state.
  > "It can read the platform's state, and it cannot change it or look at another environment's."
- Import of the orphaned container wanted to replace it.
  > "The provider could not fill in the container's environment, network and volumes from the one that already existed, so it saw a difference in each and wanted to replace the very container I was adopting."
- Importing the volume adopted it with nothing created or destroyed.
  > "That is import working as it should: the resource is adopted, and nothing is created or destroyed."

## Outcome
Each of the five has a place in the series, and each was tried for real except the GitHub workflow.

## Caveats
No workflow ran on GitHub, the approval is simulated, the tests are mocked, and cloud backends are still untested.
