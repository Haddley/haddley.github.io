---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore various facets of Business Central development, ranging from automated deployment workflows and integration with Azure Functions to advanced AI integration."
posts: [al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6, bcmcp7, businesscentralbusinessevents, azurefunctionsbc2]
status: current
checked: "2026-12-16"
source_hash: "2b5093b24b1e"
generated_by: gemma4:12b
---

**Summary.** I explore various facets of Business Central development, ranging from automated deployment workflows and integration with Azure Functions to advanced AI integration. My posts demonstrate how to build robust, secure, and automated systems that enhance the capabilities of the platform.

## The idea
- Automate the application lifecycle using GitHub Actions and the automation API.
- Integrate AI models with specific tool sets to perform tasks like inventory lookups and order creation.
- Implement safety layers and human-in-the-loop requirements for AI-generated actions.
- Utilize external integrations like Azure Functions to handle complex tasks like QR code generation.
- Leverage specific attributes to notify external systems of real-time changes within Business Central.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- A small, specific list of tools is more effective and manageable than providing the AI with every available option.
  > "Ten tools you understand are better than four hundred you do not." — bcmcp1
- The AI can only call tools that are explicitly included in the configuration list.
  > "If a tool is not on the list, the AI is never offered it, so it has nothing to call." — bcmcp1
- The AI can now access official documentation to understand specific actions.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- The tool ensures that a human must review and approve a transaction before the system executes a web API call to post the order.
  > "That is on purpose, but a draft that nobody can post is only half a job." — bcmcp6
- The system blocks any order that fails a predefined rule.
  > "Any fail means the order is blocked." — bcmcp7
- The [ExternalBusinessEvent] attribute makes custom events available for external integration.
  > "This attribute marks a business event as available for external integration through the Business Central API." — businesscentralbusinessevents
- The extension handles both base64 and binary image formats.
  > "✅ **Dual Format Support:** Handles both base64 and binary image responses" — azurefunctionsbc2

## What I concluded
Business Central development allows for sophisticated automation and integration through both standard features and modern technologies like AI and Azure Functions. By implementing strict safety protocols and clear configuration boundaries, developers can create powerful tools that remain secure and reliable.
