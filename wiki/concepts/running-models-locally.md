---
type: concept
slug: running-models-locally
title: "Running models locally with Ollama"
description: "I have explored using Ollama to serve local models for various applications, including game development and blog assistants."
posts: [localagent2, deepseekharnesshybrid, deepseekharnessollama, orchestration1, orchestration3, rag1, agenticaiforprofessionals2, localagent, LLM-Wiki, claudecode11]
status: current
checked: "2026-12-20"
source_hash: "00120381502e"
generated_by: gemma4:12b
---

**Summary.** I have explored using Ollama to serve local models for various applications, including game development and blog assistants. These experiments show that local models can perform complex tasks reliably when the instructions are specific and the scope of the work is well-defined.

## The idea
- Ollama allows for the execution of complex tasks like game development without external data transmission or API costs.
- Smaller local models require much more detailed documentation and specific instructions to succeed compared to cloud models.
- Local models are reliable for specific, well-defined tasks but may struggle with broad or loosely defined requirements.
- Local models can successfully process large amounts of tokens and produce high-quality code in a single pass.
- The choice of model size impacts performance, where larger models provide better accuracy but require more hardware resources.

## Claims
- Ollama provides a specific command to run Claude Code with a local model.
  > "Ollama added a `launch claude` command that starts Claude Code backed by a local model instead of the Anthropic API." — claudecode11
- The local model produced a working game that matches the specifications.
  > "The screen matched the specification: five rows of aliens, the red UFO crossing the top, arched green shields taking damage, the score and wave counter, and the lives shown as small cannons." — deepseekharnessollama
- The local model produced the exact same code as the reference build except for minor formatting.
  > "Apart from blank lines and final newlines, they were the same, line for line, in all 14 files." — deepseekharnessollama
- The local model required more detail because a specification for a cloud model is too loose for a 30-billion-parameter model.
  > "A specification good enough for a frontier cloud model can be far too loose for a 30-billion-parameter local model." — deepseekharnessollama
- Local models are reliable only when the job is small and has one thing to get right.
  > "The local model is reliable when a job is small and has one thing to get right." — deepseekharnesshybrid
- The local model successfully processed approximately 2 million tokens with an 81% cache hit rate.
  > "The local model took just over an hour for the same game." — deepseekharnessollama
- The 1.5B model failed a simple category question; the 3B did not.
  > "called tools redundantly, hit the round limit, and returned an empty response" — localagent
- A 27B model was too slow for live chat, so 9B is the ceiling.
  > "27B was the original plan, and it downloads and runs fine directly on the server — but through this chat widget, a one-word reply took over three minutes and I gave up waiting." — localagent
- The local model produced a working game without requiring any iterations.
  > "Running a 30B coder model locally through Ollama and Claude Code produced a working game with no iteration needed." — claudecode11

## Where the posts differ
- The posts show a trade-off between model size and speed, where larger models provide better accuracy but are slower for real-time interactions.
  > "27B was the original plan, and it downloads and runs fine directly on the server — but through this chat widget, a one-word reply took over three minutes and I gave up waiting." — localagent
  > "*I read the summary — full feature set, cooked in 3m 40s*" — claudecode11

## What I concluded
Running models locally with Ollama is a viable way to eliminate API costs and ensure privacy while performing complex coding tasks. Success depends on providing highly detailed specifications to compensate for the limitations of smaller local models.
