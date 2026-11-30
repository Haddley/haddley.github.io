---
type: post
slug: fabriclakehouse5
title: "Microsoft Fabric (Part 5)"
date: "2026-11-28"
part: 5
builds_on: ["fabriclakehouse4", "fabriclakehouse6", "fabriclakehouse7"]
topics: ["microsoft-fabric", "copilot-studio", "agent-orchestration", "llm-evaluation"]
tools: ["Microsoft Fabric", "Copilot Studio", "DeepSeek Harness", "Model Context Protocol", "SQL"]
status: current
checked: "2026-11-30"
source_hash: "ef86b166ecfa"
generated_by: gemma4:12b
---

**Summary.** I connect a Fabric data agent to Copilot Studio to create a multi-layered agent architecture. I compare this setup against a direct connection using the DeepSeek Harness to evaluate costs, complexity, and performance.

## What I did
- I connected a published Fabric data agent to Copilot Studio as a tool.
- I configured the tool description and instructions to ensure the orchestrator selects the correct tool.
- I tested the Copilot Studio agent against a set of golden prompts.
- I compared the Copilot Studio results and costs against the DeepSeek Harness implementation.

## Claims
- The Copilot Studio agent uses a tool description to decide which tool to call.
  > "The orchestrator routes on this text."
- The Copilot Studio route requires more infrastructure and licenses than the harness route.
  > "The Copilot route needed both."
- The Copilot Studio route involves two models per question instead of one.
  > "So a question to Copilot goes through two models:"
- The Copilot Studio route is slower than the Fabric agent alone due to delegated calls.
  > "The Copilot route took under a minute, though I did not time it properly."
- The Copilot Studio route provides additional features like Teams integration and per-user permissions.
  > "What the harness does not give me is what Copilot Studio adds: Teams and Microsoft 365 as places to ask, an evaluation tab, and per-user permissions that I did not have to build."
- The results from Copilot Studio matched the results from the Fabric agent and my SQL.
  > "The figures match the Fabric agent's and my SQL: 9,389,789.94 for the United States, 9,061,000.72 for Australia and so on."

## Outcome
I built a Copilot Studio agent that successfully calls a Fabric data agent as a tool. I concluded that while Copilot Studio offers more enterprise features, the DeepSeek Harness is a simpler and cheaper choice for a single user.

## Caveats
I did not time the Copilot Studio responses with a stopwatch, so I only know they took under a minute.
