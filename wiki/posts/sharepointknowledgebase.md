---
type: post
slug: sharepointknowledgebase
title: "SharePoint Knowledge Base"
date: "2026-12-20"
builds_on: ["localagent2", "azurefoundryagent7", "azurefoundryagent8"]
topics: ["sharepoint-knowledge-base", "copilot-integration", "llm-wiki-pattern", "information-architecture"]
tools: ["SharePoint", "Microsoft Copilot", "Microsoft Dynamics 365", "Microsoft Dataverse", "Claude Code"]
status: current
checked: "2026-12-20"
source_hash: "e43d477d9570"
generated_by: gemma4:12b
---

**Summary.** I explore the Microsoft preview of SharePoint Knowledge Base, which uses Copilot to transform scattered team information into a structured set of linked pages. I compare this approach to the LLM Wiki pattern and discuss the current limitations and future outlook of the feature.

## What I did
- I reviewed Microsoft's documentation and announcements regarding the SharePoint Knowledge Base preview.
- I compared the SharePoint Knowledge Base architecture to the LLM Wiki pattern.
- I described the wikis and the AI Agent that I have built.

## Claims
- The SharePoint Knowledge Base uses Copilot to turn scattered files, emails, and meetings into a small set of linked pages.
  > "The idea is to turn those sources into **a small set of linked pages** about the team's guidance, decisions and procedures."
- The system allows users to define the purpose, sources, and questions the knowledge base should address.
  > "In Copilot in SharePoint you give it a name, a purpose, links to the sources, the questions it should answer and how to organise it."
- Access to a knowledge base page does not automatically follow the permissions of the underlying source files.
  > "Access to a page does not follow from access to the files behind it:"
- I have built an AI Agent for a client that implements a similar pattern using Dynamics 365 and SharePoint.
  > "I have, however, built an AI Agent for a client that implements this type of pattern."
- I have not used the SharePoint Knowledge Base feature myself.
  > "I have not used SharePoint Knowledge Base, although I have read what I could find from Microsoft about it."
- The current preview does not provide a date for general availability.
  > "It gives no date for general availability."

## Outcome
I concluded that while the SharePoint Knowledge Base follows a promising pattern for organizing information, it is currently in a preview state with several unknown variables regarding its future availability and cost structure.

## Caveats
I have not analyzed how Copilot processes email or used the specific SharePoint Knowledge Base feature myself.
