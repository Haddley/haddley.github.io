---
type: concept
slug: business-central-development
title: "Business Central development"
description: "I build, test and deploy Business Central apps, connect AI assistants to Business Central, and integrate it with Azure."
posts: [al-go-workflows, bcmcp1, bcmcp2, bcmcp3, bcmcp4, bcmcp5, bcmcp6, bcmcp7, businesscentralbusinessevents, azurefunctionsbc2]
status: current
checked: "2026-12-17"
source_hash: "9c33c69f78af"
generated_by: gemma4:12b
---

**Summary.** I build, test and deploy Business Central apps, connect AI assistants to Business Central, and integrate it with Azure. The posts cover AL-Go workflows with tests, MCP servers with limited tool lists and a human approval step, business events and an Azure Function.

## The idea
- Automate the application lifecycle using GitHub Actions and AL-Go workflows.
- Integrate AI models with specific tool constraints to ensure safe and accurate data processing.
- Implement human-in-the-loop safeguards to bridge the gap between AI drafts and final actions.
- Utilize Azure Functions and modern HttpClient patterns to handle external media and data.
- Leverage custom events to notify external systems of real-time changes within Business Central.

## Claims
- I use GitHub Actions to handle the build process instead of a local machine.
  > "This time GitHub Actions did the building." — al-go-workflows
- A recorded page script runs end to end in the build, beside the unit tests.
  > "It built both apps, and all 10 unit tests and the page script passed." — al-go-workflows
- CI/CD deploys to a sandbox, and Production takes a release.
  > "CI/CD deploys to sandbox environments. Production takes a release and Publish To Environment." — al-go-workflows
- A short list of tools that I understand is better than every tool.
  > "Ten tools you understand are better than four hundred you do not." — bcmcp1
- The AI has nothing to call for a tool that is not on the list.
  > "If a tool is not on the list, the AI is never offered it, so it has nothing to call." — bcmcp1
- The AI can now access official documentation to understand specific actions.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- A human must review and approve a transaction before the system executes a web API call to post the order.
  > "That is on purpose, but a draft that nobody can post is only half a job." — bcmcp6
- The system blocks any order that fails a predefined rule.
  > "Any fail means the order is blocked." — bcmcp7
- The [ExternalBusinessEvent] attribute makes custom events available for external integration.
  > "This attribute marks a business event as available for external integration through the Business Central API." — businesscentralbusinessevents
- The extension handles both base64 and binary image formats for QR codes.
  > "✅ **Dual Format Support:** Handles both base64 and binary image responses" — azurefunctionsbc2
- I used modern HttpClient patterns instead of deprecated codeunits.
  > "✅ **Modern BC Patterns:** Uses HttpClient (not deprecated Azure Functions codeunits)" — azurefunctionsbc2

## What I concluded
AL-Go can build, test and deploy my apps from GitHub. When an AI works with Business Central, I limit its tools and keep a person in charge of posting.
