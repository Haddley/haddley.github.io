---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore Business Central development through the lenses of functional evaluation, automated deployment workflows, and advanced AI integration."
posts: [accounting5, accounting6, accounting7, al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6]
status: current
checked: "2026-12-26"
source_hash: "142b4fd6cf9a"
generated_by: gemma4:12b
---

**Summary.** I explore Business Central development through the lenses of functional evaluation, automated deployment workflows, and advanced AI integration. I demonstrate how to build robust systems by combining automated CI/CD pipelines with controlled AI agents that interact with Business Central data.

## The idea
- Automate the application lifecycle using GitHub Actions and the automation API.
- Integrate AI models with Business Central using MCP servers and specific tool configurations.
- Control AI behavior by limiting available tools and providing specific work instructions.
- Ensure safety in AI-driven processes by using human-in-the-loop posting tools.
- Evaluate core accounting functionality and internal controls within the platform.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- I used the screen interface for Business Central during my testing of stock movements.
  > "I used the screens in Business Central." — accounting5
- I demonstrate how to use an MCP server configuration to limit the tools available to an AI assistant.
  > "A configuration limits the tools." — bcmcp1
- The AI can only call tools that are explicitly included in the configuration list.
  > "If a tool is not on the list, the AI is never offered it, so it has nothing to call." — bcmcp1
- I added Microsoft Learn as a second MCP server to allow the AI to consult official documentation.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- I demonstrate how to provide the AI with a company's specific way of working using plain text files.
  > "It did a decent job, with nothing written down." — bcmcp4
- I built the request_posting tool to ensure a human must review and approve a transaction before the system executes a web API call.
  > "That is on purpose, but a draft that nobody can post is only half a job." — bcmcp6
- I use a copy of a practice company to ensure that AI testing does not affect real data.
  > "You are about to let an AI create and post documents." — bcmcp5

## What I concluded
Business Central development involves a mix of rigorous functional configuration and modern technical integrations. By utilizing automated workflows and controlled AI interfaces, developers can create powerful, safe, and efficient systems.
