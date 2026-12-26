---
type: post
slug: copilotstudioresearch1
title: "Copilot Studio: What One Question Costs"
date: "2026-12-22"
builds_on: ["deepseekharness"]
topics: ["copilot-studio-costs", "harness-comparison", "llm-pricing-analysis", "agent-development"]
tools: ["Copilot Studio", "DeepSeek Harness", "Microsoft Copilot", "Azure Bot Service"]
status: current
checked: "2026-12-26"
source_hash: "84b2043e7b17"
generated_by: gemma4:12b
---

**Summary.** I compared the costs of running a single question on the Microsoft Copilot harness versus the standard harness and a DeepSeek model. I found that the Copilot harness was significantly more expensive for a simple web search than the other options.

## What I did
- I built a custom agent on the Microsoft Copilot harness with specific instructions.
- I built an agent on the standard harness to compare costs.
- I ran the same question through both agents and the DeepSeek Harness.
- I analyzed the billing data and the number of credits consumed for each run.
- I evaluated the accuracy of the agents' responses to technical questions.

## Claims
- The Copilot harness cost between 0.85 and 0.94 dollars for one answer.
  > "**Microsoft Copilot harness agent:** between $0.85 and $0.94 for one answer (84.59 and 94.31 Copilot Credits in two runs)."
- The DeepSeek Harness cost about 3 cents for the same question.
  > "**DeepSeek V4.1 Flash in DeepSeek Harness:** about 3 cents a run ($0.031, measured on three runs)."
- The second question showed a much smaller cost gap between the two systems.
  > "About 27 to 30 times on question 1 and about 8 times on question 2."
- The standard-harness agent cost 2 credits per question.
  > "The standard-harness figure is 2 credits a question, from 6.00 billed credits over three runs of one question."
- The Copilot-harness cost is based on a variable number of steps at runtime.
  > "The agent runs on a harness that chooses each step at runtime, so the step count and the cost vary from question to question."
- I verified that all three setups provided correct answers on the specific facts I checked.
  > "I asked three setups the same question about Copilot Studio, and all three gave answers that were right on the two facts that I checked."

## Outcome
I concluded that the Copilot harness is significantly more expensive than the standard harness or DeepSeek for simple tasks. I also confirmed that the cost gap varies depending on the complexity of the question.

## Caveats
The figures are estimates based on my specific measurements and not official quotes.
