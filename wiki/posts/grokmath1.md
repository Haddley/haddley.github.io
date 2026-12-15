---
type: post
slug: grokmath1
title: "Math with Grok (Part 1)"
date: "2026-12-16"
series: Math with Grok
part: 1
builds_on: [grokgoogleads1]
topics: [tools, harness, agent, skills, found-and-called, shell-tools]
tools: [Grok Bot, Python, calc.py]
status: current
checked: "2026-12-16"
source_hash: "1a9c647315bf"
generated_by: manual
---

**Summary.** I defined a model, a harness, an agent and a tool once, and asked two questions of every tool: how is it found, and how is it called. Then I wrote a small exact-arithmetic program, calc.py, tested it, copied it to a Grok Bot's cloud computer, checked the copy with SHA-256, told the bot about it with a skill and a memory note, and asked the bot to show the commands that it ran.

## What I did
- I defined the model, the harness, the agent and the tool, and listed how four setups in which I gave a model a tool answer found and called.
- I created a bot named Math and wrote calc.py, which uses only the standard library and refuses what it does not understand.
- I tested calc.py against Python's fractions module and broke it on purpose 11 ways to see whether the tests noticed.
- I pasted the program into a message with its SHA-256, and the bot wrote it to /workspace/calc and ran the self-test.
- I told the bot about the program in a skill and a memory note, then asked it to use the program and show the commands.

## Claims
- A tool is something that a harness runs when the model suggests it.
  > "A tool is something that a harness runs when the model suggests it."
- The model cannot run anything itself.
  > "It reads and writes text, and it cannot run anything itself."
- An agent is a harness with a model, instructions and tools.
  > "A harness with a model, instructions and tools added."
- Every tool raises two questions, how it is found and how it is called.
  > "How is it found? That is how the harness and the model learn that the tool exists and when to use it."
- The Grok Bot docs list MCP support but do not seem to explain how to write a server.
  > "The docs list what Grok Bot supports (MCP support), but they do not seem to explain how to write a server."
- The tests pass on two Pythons and catch all 11 deliberate mistakes.
  > "11 of 11 deliberate mistakes were caught."
- Both copies matched my SHA-256 hashes on the first try.
  > "Both hashes matched on the first try. The self-test passed."
- The bot saved the skill from the six parts that I wrote.
  > "I wrote the six parts in my message."
- Nothing forces the bot to use the program.
  > "Nothing forces the bot to use the program. The skill and the note only ask."
- All of my bots share one computer and one skill library.
  > "All of my bots share one computer and one skill library."

## Outcome
A plain program on the bot's computer, checked byte for byte, with a skill and a memory note that tell the bot where it is, and a request that shows the commands that the bot ran.

## Caveats
Part 5 tests the bot with and without the skill. The post does not show whether the program is used without the skill, and the docs do not say how a bot chooses one of its own skills.
