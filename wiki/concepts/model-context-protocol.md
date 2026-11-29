---
type: concept
slug: model-context-protocol
title: "Model Context Protocol"
description: "I use the Model Context Protocol (MCP) to connect AI models to external data sources, tools, and documentation."
posts: [fabriclakehouse5, fabriclakehouse6, fabriclakehouse7, bcmcp1, bcmcp2, bcmcp3, bcmcp6, bcmcp7, azurefoundryagent6, azurefoundryagent4]
status: current
checked: "2026-11-29"
source_hash: "34bb9352a30a"
generated_by: gemma4:12b
---

**Summary.** I use the Model Context Protocol (MCP) to connect AI models to external data sources, tools, and documentation. These implementations allow AI assistants to perform complex tasks like inventory lookups, data analysis, and automated posting while maintaining strict control over the tools they can access.

## The idea
- MCP servers provide a standardized way to expose functions and data to AI models.
- Specific configurations limit the toolset available to an AI to improve performance and reduce token consumption.
- Integrating multiple MCP servers allows an AI to consult different sources, such as internal data and external documentation, sequentially.
- Custom tools can bridge the gap between AI-generated drafts and final actions by requiring human intervention.
- MCP extensions simplify the process of turning standard code, such as Python functions, into usable tools for agents.

## Claims
- The Azure Functions MCP extension simplifies the process of turning a Python function into a tool.
  > "I chose an Azure Function, because the Functions MCP extension turns a Python function into an MCP tool with one decorator." — azurefoundryagent4
- The configuration limits the tools available to the AI.
  > "A configuration limits the tools." — bcmcp1
- A small list of understood tools is better than a large list of unknown tools.
  > "Ten tools you understand are better than four hundred you do not." — bcmcp1
- The AI can now access official documentation to understand specific actions.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- The AI uses both servers sequentially to provide a complete answer.
  > "It used both, one after the other: Learn for what the action does, Business Central for what is in *this* order." — bcmcp3
- The AI is limited to three requests per order within a thirty minute window.
  > "**Three asks per order.** The AI may ask for the same order at most three times in half an hour." — bcmcp7
- The tool's body is one function that does three things in order, and nothing can skip a step.
  > "The tool's body is one function that does three things in order, and nothing can skip a step, because there is no other way in." — bcmcp6
- The agent successfully saves data to a blob container when using the MCP tool.
  > "The function wrote a file to the `intakes` container." — azurefoundryagent4

## Where the posts differ
- The Fabric agent uses a different approach to data access compared to the custom harness, which allows for more complex analysis via shell access.
  > "It sees a tool with a name and a description, and the Fabric data agent behind it turns the question into SQL, runs it and returns the answer as a tool result." — fabriclakehouse5
  > "In three of six runs, the harness needed more rows than my tool returns, so it used its shell: it copied my Azure sign-in files and ran `sqlcmd` itself." — fabriclakehouse7

## What I concluded
The Model Context Protocol provides a robust framework for integrating AI agents with real-world systems and data. By carefully configuring these tools and implementing human-in-the-loop safeguards, I can create reliable and safe automated workflows.
