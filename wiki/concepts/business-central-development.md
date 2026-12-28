---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore Business Central development through the lens of automated workflows, robust internal controls, and advanced AI integration."
posts: [accounting5, accounting6, accounting7, al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6]
status: current
checked: "2026-12-28"
source_hash: "ae96054c19a6"
generated_by: gemma4:12b
---

**Summary.** I explore Business Central development through the lens of automated workflows, robust internal controls, and advanced AI integration. I demonstrate how to build reliable systems using AL-Go for deployment and custom tools to bridge the gap between AI-generated drafts and final actions.

## The idea
- Automate the application lifecycle using AL-Go and GitHub Actions.
- Implement strict internal controls to manage stock, costs, and reporting.
- Integrate AI models using MCP servers to perform tasks like inventory lookups.
- Use specific tool configurations to limit AI capabilities and ensure safety.
- Bridge the gap between AI drafts and final actions with human-in-the-loop tools.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- I use a specific configuration to limit the tools available to the AI.
  > "A configuration limits the tools." — bcmcp1
- I built the request_posting tool to ensure a human must review and approve a transaction before the system executes a web API call.
  > "That is on purpose, but a draft that nobody can post is only half a job." — bcmcp6
- Business Central requires a stock closing entry to move the difference to the ledger.
  > "The difference reached the ledger only when I posted a stock closing entry, and it went to an asset account, not a cost." — accounting5
- Business Central approved my request immediately because I only used one user.
  > "**Business Central:** with one user, my own request was approved at once." — accounting6
- I created a third company and used a manual journal to handle eliminations in Business Central.
  > "**Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal." — accounting7
- The AI successfully identified the stock level and list price for a specific item.
  > "It found the item, read the stock (586) and the list price (192.80) and answered." — bcmcp2
- I use a copy of a practice company to ensure the AI does not affect real data.
  > "You are about to let an AI create and post documents." — bcmcp5

## What I concluded
Effective Business Central development combines automated deployment pipelines with rigorous internal controls and intentional AI integration. By using specific tool configurations and human-in-the-loop processes, you can create a safe and efficient environment for both users and AI assistants.
