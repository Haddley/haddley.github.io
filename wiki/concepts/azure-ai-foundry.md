---
type: concept
slug: azure-ai-foundry
title: "Azure AI Foundry"
description: "I explore Azure AI Foundry as a platform for building and deploying agents, ranging from simple prompt-based agents to complex multi-agent systems."
posts: [azurefoundryagent8, azurefoundryagent7, foundry-where-to-start, azurefoundryagent6, azurefoundryagent4, azurefoundryagent5, azurefoundryagent2, azurefoundryagent3, azuresearchvector, powerautomateai]
status: current
checked: "2026-12-20"
source_hash: "0766cd56dc21"
generated_by: gemma4:12b
---

**Summary.** I explore Azure AI Foundry as a platform for building and deploying agents, ranging from simple prompt-based agents to complex multi-agent systems. My posts detail how I use the platform to integrate various tools, manage search indexes, and automate workflows.

## The idea
- Azure AI Foundry supports both open cross-platform standards and Microsoft-specific infrastructure.
- The platform allows for the creation of hosted agents that run custom Python code in a dedicated sandbox.
- I use the Agent2Agent protocol to coordinate multiple specialist agents under a supervisor.
- The platform integrates with Azure AI Search to provide context for retrieval-augmented generation.
- Azure AI Foundry can connect to external systems like Power Automate to automate business processes.

## Claims
- I recommend keeping core logic in open layers to ensure portability.
  > "So I would put the valuable logic in the open layer, and let Foundry carry the plumbing." — foundry-where-to-start
- I built a hosted agent in Microsoft Foundry that uses my own Python code and runs in a dedicated sandbox.
  > "In this post I build a hosted agent, which is my own Python code that Foundry runs." — azurefoundryagent3
- I built a supervisor agent in Microsoft Foundry that coordinates six specialist agents using the Agent2Agent protocol.
  > "At high effort they asked on 9 of 12 in one run and 8 of 12 in another, and on 5 of the 11 follow-up turns, where LangChain's specialists asked on all 11." — azurefoundryagent5
- The supervisor design is the better choice if documents are too large for one prompt or if cost is a primary concern.
  > "If the documents did not fit in one prompt, or if the cost mattered more than the last six answers, the supervisor would be the answer." — azurefoundryagent5
- I used Azure AI Search with vector embeddings to provide the agent with the necessary context.
  > "A: It turns each chunk of a document, and later each question, into a list of numbers that stands for its meaning." — azuresearchvector
- I integrated the AI model call into the Power Automate workflow.
  > "I added an Azure AI Foundry model call to a Power Automate Flow." — powerautomateai
- The agent successfully retrieved information and cited correct page and line numbers.
  > "I checked every citation against the transcript pages, and they were right." — azurefoundryagent3
- The agent successfully cited the Benefit_Options.pdf document as the source for its answer.
  > "The agent cited Benefit_Options.pdf, and its answer was that health insurance costs are deducted from each paycheck." — azuresearchvector

## Where the posts differ
- The IQ module's provided code is outdated and lacks a project connection.
  > "Its tool snippet fails with a 401 because it leaves out a project connection, and its `agent` call style is already deprecated." — azurefoundryagent6
- Some features like workflows are being retired in 2026.
  > "Module 6 teaches workflows, and they retire on 1 December 2026." — foundry-where-to-start

## What I concluded
Azure AI Foundry provides a robust environment for building sophisticated, multi-agent systems that can integrate with external tools and data sources. While the platform offers powerful features like the Agent2Agent protocol, it requires careful configuration of rules and infrastructure to ensure accuracy.
