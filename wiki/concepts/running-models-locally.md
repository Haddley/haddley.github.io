---
type: concept
slug: running-models-locally
title: "Running models locally with Ollama"
description: "I have explored using Ollama to run models locally for various applications, including game development and blog assistants."
posts: [localagent2, deepseekharnesshybrid, deepseekharnessollama, orchestration1, orchestration3, rag1, agenticaiforprofessionals2, localagent, LLM-Wiki, claudecode11]
status: current
checked: "2026-12-19"
source_hash: "2243d88a9215"
generated_by: gemma4:12b
---

**Summary.** I have explored using Ollama to run models locally for various applications, including game development and blog assistants. These experiments show that local models can perform complex tasks reliably when the requirements are well-defined and the model size is appropriate for the hardware.

## The idea
- Ollama allows for local execution of models to eliminate API costs and data transmission.
- Smaller local models require more detailed documentation and specific instructions to succeed.
- Local models are reliable for specific, well-defined tasks but may struggle with broad instructions.
- Hardware capacity, such as high RAM, is necessary to run larger models like 30B parameters locally.
- Local models can produce high-quality code and functional applications in a single pass.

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
- The 3B model did not fail a simple category question, while the 1.5B model did.
  > "called tools redundantly, hit the round limit, and returned an empty response" — localagent
- A 27B model was too slow for live chat, so 9B is the ceiling.
  > "27B was the original plan, and it downloads and runs fine directly on the server — but through this chat widget, a one-word reply took over three minutes and I gave up waiting." — localagent

## Where the posts differ
- The posts show a range of acceptable model sizes, from 1.5B to 30B, depending on the specific use case like live chat versus offline generation.
  > "called tools redundantly, hit the round limit, and returned an empty response" — localagent
  > "27B was the original plan, and it downloads and runs fine directly on the server — but through this chat widget, a one-word reply took over three minutes and I gave up waiting." — localagent

## What I concluded
Running models locally with Ollama is a viable way to eliminate costs and ensure privacy while maintaining high performance. Success depends on matching the model size to the specific task and providing highly detailed instructions for smaller local models.
