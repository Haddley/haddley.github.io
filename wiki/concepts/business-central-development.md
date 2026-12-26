---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore Business Central development through the lenses of core accounting functionality, automated deployment workflows, and advanced AI integration."
posts: [accounting5, accounting6, accounting7, al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6]
status: current
checked: "2026-12-26"
source_hash: "2903c31501c0"
generated_by: gemma4:12b
---

**Summary.** I explore Business Central development through the lenses of core accounting functionality, automated deployment workflows, and advanced AI integration. I demonstrate how to build robust systems that combine automated CI/CD pipelines with intelligent, human-verified AI interactions.

## The idea
- Automate the application lifecycle using GitHub Actions and AL-Go workflows.
- Integrate AI models with Business Central using MCP servers and specific tool configurations.
- Implement human-in-the-loop safeguards to ensure AI-generated drafts are reviewed before posting.
- Manage complex accounting requirements like stock counts and consolidated reporting.
- Use sandboxed environments to safely test AI capabilities against real-world data.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- I demonstrate how to use an MCP server configuration to limit the tools available to an AI assistant.
  > "A configuration limits the tools." — bcmcp1
- I built the request_posting tool to ensure a human must review and approve a transaction before the system executes a web API call.
  > "That is on purpose, but a draft that nobody can post is only half a job." — bcmcp6
- I tested how Business Central handles cost of goods sold, stock transfers, and stock counts.
  > "**The short answer:** all three gave the right figures." — accounting5
- I used a third company and a manual journal to handle eliminations in Business Central.
  > "**Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal." — accounting7
- I use a copy of a practice company to ensure that AI testing does not affect real data.
  > "You are about to let an AI create and post documents." — bcmcp5
- I added Microsoft Learn as a second MCP server so the AI can consult official documentation.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- I implemented a tool body that functions as a single unit to check, ask, and post in order.
  > "The body is one function: check, ask, post." — bcmcp6

## What I concluded
Business Central development involves balancing automated deployment pipelines with rigorous accounting controls. I show that integrating AI into the ecosystem is most effective when you limit the tool scope and enforce human verification for final actions.
