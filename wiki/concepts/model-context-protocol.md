---
type: concept
slug: model-context-protocol
title: "Model Context Protocol"
description: "I use the Model Context Protocol (MCP) to connect AI models to external data sources, tools, and documentation."
posts: [fabriclakehouse5, fabriclakehouse6, fabriclakehouse7, bcmcp1, bcmcp2, bcmcp3, bcmcp6, bcmcp7, azurefoundryagent6, azurefoundryagent4]
status: current
checked: "2026-11-30"
source_hash: "c262356234c7"
generated_by: gemma4:12b
---

**Summary.** I use the Model Context Protocol (MCP) to connect AI models to external data sources, tools, and documentation. These implementations allow me to create specialized agents that can perform specific actions, such as managing inventory or processing legal intake, while maintaining strict control over the tools available to the model.

## The idea
- MCP servers provide a standardized way to expose tools and data to AI models.
- Specific tool configurations limit the scope of the AI to improve accuracy and reduce token consumption.
- Integrating multiple MCP servers allows an AI to consult different sources, such as official documentation, before processing data.
- Custom tools can act as a bridge between AI-generated drafts and final actions by requiring human approval.
- The Azure Functions MCP extension simplifies the process of turning Python functions into usable tools.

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
- The Fabric agent and the DeepSeek Harness differ in how they handle instruction constraints and missing data.
  > "**The tutorial's instructions did not stop the harness.** It treated them as advice and looked at the data." — fabriclakehouse6
  > "Question 3, California in 2023, found that the sales tables end in January 2014 and reported no sales, without inventing a figure." — fabriclakehouse6

## What I concluded
The Model Context Protocol provides a robust framework for building reliable AI agents by defining clear boundaries and specific tool sets. By combining MCP with careful configuration, I can ensure that AI models remain within their intended capabilities while interacting with complex systems.
