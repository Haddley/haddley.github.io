---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore Business Central development through the lenses of core accounting functionality, automated deployment workflows, and advanced AI integration."
posts: [accounting5, accounting6, accounting7, al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6]
status: current
checked: "2026-12-27"
source_hash: "99f40fa33584"
generated_by: gemma4:12b
---

**Summary.** I explore Business Central development through the lenses of core accounting functionality, automated deployment workflows, and advanced AI integration. I demonstrate how to build robust systems by combining automated CI/CD pipelines with controlled AI tools to manage complex business processes.

## The idea
- Automate the application lifecycle using GitHub Actions and the automation API.
- Integrate AI models with Business Central using MCP servers and specific tool configurations.
- Control AI behavior by limiting available tools and providing specific work instructions.
- Ensure data integrity by using human-in-the-loop tools for final transaction postings.
- Manage complex accounting requirements like intercompany transactions and stock movements.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- I demonstrate how to use an MCP server configuration to limit the tools available to an AI assistant.
  > "A configuration limits the tools." — bcmcp1
- I built the request_posting tool to ensure a human must review and approve a transaction before the system executes a web API call.
  > "The body is one function: check, ask, post." — bcmcp6
- I use a copy of a practice company to ensure that AI testing does not affect real data.
  > "You are about to let an AI create and post documents." — bcmcp5
- I used a third company in Business Central to handle the consolidation and manual entries for intercompany transactions.
  > "**Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal." — accounting7
- I demonstrate how to provide the AI with a company's specific way of working by using plain text files for SOPs.
  > "It did a decent job, with nothing written down." — bcmcp4
- The AI can only call tools that are explicitly included in the configuration list.
  > "If a tool is not on the list, the AI is never offered it, so it has nothing to call." — bcmcp1

## What I concluded
Business Central development involves a mix of rigorous accounting logic and modern technical infrastructure. By combining automated deployment pipelines with carefully constrained AI tools, developers can create powerful and safe automation for complex business tasks.
