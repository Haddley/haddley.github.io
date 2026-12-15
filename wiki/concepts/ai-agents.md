---
type: concept
slug: ai-agents
title: "AI agents"
description: "I explore the practical implementation of AI agents, ranging from multi-agent systems in Copilot Studio and cloud agents such as Grok Bot to hybrid architectures using local and cloud models."
posts: [grokmath1, grokmath4, grokbot2, grokbot, copilotagentsreality, copilotstudiostl, copilotstudioteam, deepseekharnesshybrid, specdriven3, specdriven4, specdriven1, deepseekharnessollama]
status: current
checked: "2026-12-16"
manual: true
---

**Summary.** I explore the practical implementation of AI agents, ranging from multi-agent systems in Copilot Studio and cloud agents such as Grok Bot to hybrid architectures using local and cloud models. My posts highlight that successful agent deployment depends on precise scope management, high-quality data preparation, and robust, spec-driven development workflows.

## The idea
- Multi-agent systems improve manageability by assigning narrow, specific roles to each agent.
- Hybrid architectures can use local models for small, well-defined tasks to manage costs and reliability.
- Spec-driven tools provide different levels of rigor and proactive clarification when handling complex requirements.
- Cloud agents with a computer need skills, schedules, and vault-backed secrets as well as prompts.
- Real-world agent performance often fails due to poor data preparation and lack of clear constraints.
- A human must still verify agent output as it does not provide a complete explanation of its logic.
- The model only suggests a tool call, and the harness runs it. A harness with a model, instructions and tools added is an agent.
- An agent does not use a tool without an instruction, such as a skill or a request that names the tool.

## Claims
- A team of agents makes instructions easier to manage because each agent has a narrow job.
  > "Every part is small enough to read, test and change on its own." — copilotstudioteam
- The hybrid model works if the tasks are small and clearly defined.
  > "The short answer: it works, provided the pieces are small and written down exactly." — deepseekharnesshybrid
- BMAD is the only tool that asks for clarification instead of making silent decisions.
  > "**It is the only tool that actually asked.** Every ambiguity I tracked across this series — bitwise/word-size scope, negative-number representation, sample-vs-population standard deviation — BMAD stopped and asked me directly, as real choices, rather than silently deciding (OpenSpec) or silently deciding with written rationale (Spec-Kit)." — specdriven3
- The local model required more detail because a specification for a cloud model is too loose for a 30-billion-parameter model.
  > "A specification good enough for a frontier cloud model can be far too loose for a 30-billion-parameter local model." — deepseekharnessollama
- A person must still check the output because it does not explain everything.
  > "It does not explain everything, so a person still has to check the output." — copilotagentsreality
- More knowledge sources do not automatically result in a better agent.
  > "More knowledge sources are not automatically better." — copilotagentsreality
- Cloud agents can learn browser workflows on a hosted computer as skills.
  > "Grok Bot can watch you work on the cloud computer and turn the demo into a skill." — grokbot2
- Grok Bot is a cloud agent with a desktop front end, not work that runs on my laptop.
  > "Calling it only a "desktop agent" is misleading — it is a cloud agent with a desktop front end." — grokbot
- A write-capable grant is not read-only, so instructions are only manners, and the real limit belongs in the credentials.
  > "the instructions I give it are my main brake, and instructions are manners, not locks." — grokbot
- A tool is something that a harness runs when the model suggests it.
  > "A tool is something that a harness runs when the model suggests it." — grokmath1
- An agent is a harness with a model, instructions and tools.
  > "A harness with a model, instructions and tools added." — grokmath1
- A new bot needed an instruction to use a tool, in both ways that I tried.
  > "Both ways need an instruction." — grokmath4

## Where the posts differ
- Different tools handle ambiguity differently, with some making silent decisions while others proactively seek clarification.
  > "OpenSpec did not ask a single clarifying question." — specdriven1
  > "**It is the only tool that actually asked.** Every ambiguity I tracked across this series — bitwise/word-size scope, negative-number representation, sample-vs-population standard deviation — BMAD stopped and asked me directly, as real choices, rather than silently deciding (OpenSpec) or silently deciding with written rationale (Spec-Kit)." — specdriven3
- Local models require significantly more detailed documentation than cloud models to achieve successful builds.
  > "A specification good enough for a frontier cloud model can be far too loose for a 30-billion-parameter local model." — deepseekharnessollama
- Spec-driven coding agents and computer-using cloud agents solve different layers of the same problem: written specs versus live app control on a hosted machine.
  > "A specification good enough for a frontier cloud model can be far too loose for a 30-billion-parameter local model." — deepseekharnessollama
  > "A routine is a saved instruction plus a schedule." — grokbot2

## What I concluded
Successful AI agents require a shift from simple prompts to rigorous, spec-driven development and clear task decomposition. Reliability is achieved when developers focus on high-quality data, narrow agent scopes, robust verification, and — for computer-using cloud agents such as Grok Bot — skills, schedules, vault-backed secrets, and a clear split between the client app and the hosted microVM.

