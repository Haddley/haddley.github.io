---
type: post
slug: copilotstudioresearch1
title: "Copilot Studio: What One Question Costs"
date: "2026-12-22"
builds_on: ["deepseekharness"]
topics: ["copilot-studio", "cost-analysis", "harness-comparison", "llm-pricing"]
tools: ["Copilot Studio", "DeepSeek", "Azure Bot Service"]
status: current
checked: "2026-12-26"
source_hash: "445c6f496cf5"
generated_by: gemma4:12b
---

**Summary.** I compared the costs of running a single question across three different agent setups: a standard-harness agent, a DeepSeek-powered agent, and a Copilot-harness agent. I found that the Copilot-harness agent costs significantly more than the other two options for the same task.

## What I did
- I built three different agent setups to test the same question.
- I measured the cost of a single question across all three setups.
- I performed a second, more complex question to analyze the cost ratio.
- I verified the technical differences between the standard and Copilot harnesses.
- I analyzed the official documentation to confirm the technical limits of each harness.

## Claims
- The Copilot-harness agent costs about 42 to 47 times more than the standard-harness agent for one question.
  > "So the standard-harness agent is the cheapest, DeepSeek is a cent or so dearer, and the Copilot-harness agent costs about 27 to 30 times as much as DeepSeek and about 42 to 47 times as much as the standard-harness agent."
- The first question cost 94.31 credits on the Copilot-harness agent.
  > "The answer to my question cost **94.31 credits**, which is about $0.94 at $0.01 a credit."
- The standard-harness agent cost 6.00 credits for three runs of one question.
  > "That comes from the admin center, which billed my three published runs of one question at 6.00 credits."
- The standard-harness agent performed less work than the Copilot-harness agent on a short, bounded lookup.
  > "On it, the standard-harness agent answered in about 5 to 15 seconds in four runs, each time with a precise answer, and it did less work than the Copilot-harness agent."
- The Copilot-harness agent cost is an estimate because the harness chooses each step at runtime.
  > "The agent runs on a harness that chooses each step at runtime, so the step count and the cost vary from question to question."

## Outcome
I concluded that the Copilot-harness agent is significantly more expensive than the standard-harness agent for simple tasks. I determined that the choice of harness significantly impacts the cost of the agent.

## Caveats
I cannot say what other questions would cost on the standard-harness because I only tested one question.
