---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore various facets of Business Central development, ranging from automated deployment workflows and integration with AI models to external system notifications."
posts: [al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6, bcmcp7, businesscentralbusinessevents, azurefunctionsbc2]
status: current
checked: "2026-12-16"
source_hash: "81fab4615236"
generated_by: gemma4:12b
---

**Summary.** I explore various facets of Business Central development, ranging from automated deployment workflows and integration with AI models to external system notifications. I also demonstrate how to build robust integrations with Azure Functions and implement safety layers for automated processes.

## The idea
- Automate the application lifecycle using GitHub Actions and the Business Central automation API.
- Integrate AI models with Business Central using MCP servers and specific tool configurations.
- Implement safety mechanisms and human-in-the-loop steps for AI-driven actions.
- Notify external systems of internal changes using the ExternalBusinessEvent attribute.
- Develop extensions that interact with external services like Azure Functions to handle media and data.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- The [ExternalBusinessEvent] attribute makes custom events available for external integration.
  > "This attribute marks a business event as available for external integration through the Business Central API." — businesscentralbusinessevents
- The extension handles both base64 and binary image formats.
  > "✅ **Dual Format Support:** Handles both base64 and binary image responses" — azurefunctionsbc2
- A small, specific list of tools is more effective and manageable than providing the AI with every available option.
  > "Ten tools you understand are better than four hundred you do not." — bcmcp1
- The AI can now access official documentation to understand specific actions.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- The tool ensures that a human must review and approve a transaction before the system executes a web API call.
  > "That is on purpose, but a draft that nobody can post is only half a job." — bcmcp6
- The system blocks any order that fails a predefined rule.
  > "Any fail means the order is blocked." — bcmcp7
- The system automatically creates QR codes when they are missing.
  > "✅ **Auto-Generation:** Creates QR codes on-demand when missing" — azurefunctionsbc2

## What I concluded
Business Central development allows for sophisticated automation and integration through both standard features and custom extensions. By combining these tools with careful safety measures, developers can create powerful, AI-assisted workflows that remain secure and reliable.
