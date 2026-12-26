---
type: post
slug: copilotstudioresearch1
title: "Copilot Studio: What One Question Costs"
date: "2026-12-22"
builds_on: ["deepseekharness"]
topics: ["copilot-studio", "cost-analysis", "harness-comparison", "llm-pricing"]
tools: ["Copilot Studio", "DeepSeek", "Azure Bot Service", "Microsoft 365 Copilot"]
status: current
checked: "2026-12-26"
source_hash: "0e8f8bbc4190"
generated_by: gemma4:12b
---

**Summary.** I compared the costs of running a single question across three different agent setups: a standard-harness agent, a DeepSeek-powered agent, and a Copilot-harness agent. I found that the Copilot-harness agent costs significantly more than the other two options for the same task.

## What I did
- I built and tested three different agent setups to answer the same question.
- I measured the credit consumption and cost for each agent.
- I performed a second, more complex question to analyze the cost ratio.
- I verified the technical differences between the standard and Copilot harnesses.

## Claims
- The Copilot-harness agent is much more expensive than the standard-harness agent.
  > "So the standard-harness agent is the cheapest, DeepSeek is a cent or so dearer, and the Copilot-harness agent costs about 27 to 30 times as much as DeepSeek and about 42 to 47 times as much as the standard-harness agent."
- The first question cost the Copilot-harness agent about 94 credits.
  > "The answer to my question cost **94.31 credits**, which is about $0.94 at $0.01 a credit."
- The standard-harness agent cost about 0.02 dollars for the first question.
  > "The standard-harness cost is 2 credits, which is $0.02, a question."
- The DeepSeek-powered agent cost about 0.03 dollars for the first question.
  > "All three gave answers that were right on the two facts that I checked, so the only real difference was the cost of one question:"
- The Copilot-harness agent cost about 0.85 dollars on a second run.
  > "After the answer it read **84.59 credits, about $0.85**."
- The standard-harness agent performed less work and was faster on the second question.
  > "On it, the standard-harness agent answered in about 5 to 15 seconds in four runs, each time with a precise answer, and it did less work than the Copilot-harness agent."
- The Copilot-harness agent cost is an estimate because the step count varies by question.
  > "The agent runs on a harness that chooses each step at runtime, so the step count and the cost vary from question to question."

## Outcome
I concluded that the Copilot-harness agent is significantly more expensive than the standard-harness agent for simple tasks. I also determined that the cost ratio between the two harnesses changes depending on the complexity of the question.

## Caveats
The cost figures are estimates rather than fixed quotes because the Copilot-harness selects steps at runtime.
