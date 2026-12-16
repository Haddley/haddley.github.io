---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I explore advanced Business Central development by integrating AI models, automating deployment workflows, and building robust external integrations."
posts: [al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6, bcmcp7, businesscentralbusinessevents, azurefunctionsbc2]
status: current
checked: "2026-12-16"
source_hash: "f5ca2c03b45c"
generated_by: gemma4:12b
---

**Summary.** I explore advanced Business Central development by integrating AI models, automating deployment workflows, and building robust external integrations. My posts demonstrate how to create secure, controlled environments where AI can assist with tasks while maintaining strict human oversight and data integrity.

## The idea
- Automate the application lifecycle using GitHub Actions and AL-Go workflows.
- Integrate AI models like DeepSeek using MCP servers with restricted tool sets.
- Implement human-in-the-loop systems to ensure AI actions are reviewed before execution.
- Use external integrations like Azure Functions to extend functionality such as QR code generation.
- Leverage specific attributes like ExternalBusinessEvent to notify external systems of changes.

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
- The review card shows the user exactly what values will change in the system.
  > "Below it the card says what will change: stock of 1936-S from 584 to 582, and Adatum's balance due from 397.17 to 794.34 (it already owed 397.17 from the earlier order)." — bcmcp7
- The [ExternalBusinessEvent] attribute makes custom events available for external integration.
  > "This attribute marks a business event as available for external integration through the Business Central API." — businesscentralbusinessevents
- The extension handles both base64 and binary image formats.
  > "✅ **Dual Format Support:** Handles both base64 and binary image responses" — azurefunctionsbc2

## What I concluded
Modern Business Central development combines automated DevOps pipelines with sophisticated AI integrations and robust external web services. These technologies allow developers to create powerful, scalable systems that maintain high levels of security and accuracy.
