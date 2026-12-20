---
type: post
slug: sharepointknowledgebase
title: "SharePoint Knowledge Base"
date: "2026-12-20"
builds_on: ["localagent2", "azurefoundryagent7", "azurefoundryagent8"]
topics: ["sharepoint-knowledge-base", "llm-wiki-pattern", "copilot-integration", "corpus-mapping"]
tools: ["SharePoint", "Microsoft Copilot", "Microsoft Dynamics 365 Sales", "Microsoft Dataverse", "Claude Code"]
status: current
checked: "2026-12-20"
source_hash: "29af80e86807"
generated_by: gemma4:12b
---

**Summary.** I examine the Microsoft preview of the SharePoint Knowledge Base, which uses Copilot to transform scattered team information into a structured set of linked pages. I compare this feature to the LLM Wiki pattern and discuss the implications of using AI-generated content as context for agents.

## What I did
- I reviewed Microsoft documentation and announcements regarding the SharePoint Knowledge Base preview.
- I compared the SharePoint Knowledge Base to the LLM Wiki pattern and to the corpus map in a research paper that Microsoft links to.
- I compared it with the wikis in my own projects.
- I noted what Microsoft has not said about the preview, such as a date for general availability.

## Claims
- The SharePoint Knowledge Base uses Copilot to turn scattered files, emails, and meetings into a small set of linked pages.
  > "The idea is to turn those sources into **a small set of linked pages** about the team's guidance, decisions and procedures."
- In the paper's test with GPT-5.5, its LLM Wiki used fewer tokens than the raw files but did not give better answers, and the corpus map did better on both.
  > "The corpus map did better on both."
- I built an AI Agent for a client that implements a similar pattern using Dynamics 365 Sales and SharePoint.
  > "It is built on a customised version of Microsoft Dynamics 365 Sales and on Microsoft SharePoint, and it stores its wiki pages in Microsoft Dataverse."
- The SharePoint Knowledge Base belongs to a site rather than a specific person.
  > "A knowledge base belongs to a **site**, not to a person."
- I have not used the SharePoint Knowledge Base feature myself.
  > "I have not used SharePoint Knowledge Base, although I have read what I could find from Microsoft about it."
- The current preview does not provide a date for general availability.
  > "It gives no date for general availability."

## Outcome
I concluded that the SharePoint Knowledge Base has the same shape as the LLM Wiki pattern, but the method may not be the same, and Microsoft has not said enough about how the pages are made. It is a preview with several unknowns, including its future availability.

## Caveats
I have not analyzed how Copilot processes email or confirmed the specific number of credits a task takes.
