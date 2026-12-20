---
type: concept
slug: running-models-locally
title: "Running models locally with Ollama"
description: "I have explored using Ollama to serve local models for various applications, including game development and blog assistants."
posts: [localagent2, deepseekharnesshybrid, deepseekharnessollama, orchestration1, orchestration3, rag1, agenticaiforprofessionals2, localagent, LLM-Wiki, claudecode11]
status: current
checked: "2026-12-20"
source_hash: "8362d7c8caed"
generated_by: gemma4:12b
---

**Summary.** I have explored using Ollama to serve local models for various applications, including game development and blog assistants. These experiments show that local models can perform complex tasks reliably when the requirements are well-defined and the hardware can support the model size.

## The idea
- Ollama allows for the execution of local models without external data transmission or API costs.
- Smaller local models require more detailed documentation and specific instructions to succeed compared to larger cloud models.
- Local models are reliable for specific, well-defined tasks that have a single goal.
- Local models can successfully generate large amounts of code and perform complex drafting tasks.
- Hardware capacity, such as sufficient RAM, is necessary to run larger local models effectively.

## Claims
- Ollama provides a specific command to run Claude Code with a local model.
  > "Ollama added a `launch claude` command that starts Claude Code backed by a local model instead of the Anthropic API." — claudecode11
- The local model produced a working game without requiring any iterations.
  > "Running a 30B coder model locally through Ollama and Claude Code produced a working game with no iteration needed." — claudecode11
- The local model produced a working game that matches the specifications.
  > "The screen matched the specification: five rows of aliens, the red UFO crossing the top, arched green shields taking damage, the score and wave counter, and the lives shown as small cannons." — deepseekharnessollama
- The local model required more detail because a specification for a cloud model is too loose for a 30-billion-parameter model.
  > "A specification good enough for a frontier cloud model can be far too loose for a 30-billion-parameter local model." — deepseekharnessollama
- Local models are reliable only when the job is small and has one thing to get right.
  > "The local model is reliable when a job is small and has one thing to get right." — deepseekharnesshybrid
- The local model produced the exact same code as the reference build except for minor formatting.
  > "Apart from blank lines and final newlines, they were the same, line for line, in all 14 files." — deepseekharnessollama
- The local model successfully processed approximately 2 million tokens with an 81% cache hit rate.
  > "The status bar recorded 42 steps in a single turn, about 2 million tokens processed, an 81% cache hit rate, and a generation speed of around 22 tokens per second on my M1 Max Mac Studio." — deepseekharnessollama
- The 30B model required over 41 GB of memory to run.
  > "Ollama was using 41.48 GB of memory to run the 30B model — essentially the whole machine." — claudecode11

## Where the posts differ
- The posts show a range of model sizes, from 1.5B and 3B models for chat assistants to 30B models for complex code generation.
  > "called tools redundantly, hit the round limit, and returned an empty response" — localagent
  > "Ollama was using 41.48 GB of memory to run the 30B model — essentially the whole machine." — claudecode11

## What I concluded
Running models locally with Ollama provides a viable way to eliminate API costs and ensure privacy while performing complex tasks. Success depends on matching the specific capabilities of the local model with well-defined prompts and sufficient hardware resources.
