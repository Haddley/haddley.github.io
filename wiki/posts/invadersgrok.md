---
type: post
slug: invadersgrok
title: "Space Invaders with Grok"
date: "2026-12-21"
builds_on: ["invaders", "deepseekharness"]
topics: ["llm-prompting", "game-development", "ai-agents"]
tools: ["Grok 4.5", "DeepSeek Harness"]
status: current
checked: "2026-12-21"
source_hash: "5708fd839e88"
generated_by: gemma4:12b
---

**Summary.** I had Grok 4.5, running in DeepSeek Harness, build the Space Invaders game. I found that the model produced a playable game in a single turn using the same requirements as previous builds.

## What I did
- I used DeepSeek Harness with Grok 4.5 to build the game.
- I provided the same PRD and PDD documents used in previous versions.
- I set the model to Grok 4.5 with High effort.
- I played one round of the game to evaluate the output.

## Claims
- I used Grok 4.5 with a high effort setting.
  > "I chose Grok 4.5 with High effort."
- The model produced a playable game with 14 files in one turn.
  > "It built a playable game in one turn, with 14 files."
- The ground line crossed the cannon, and I had Claude Code move it below the cannon.
  > "The ground line crossed the cannon. I had Claude Code move it below the cannon."
- I have only played one round of the game.
  > "I have played one round, so I cannot say yet whether it has the bugs the earlier builds had."
- The game features synthesized audio.
  > "All of the sound is synthesised."
- The high score is stored in local storage.
  > "The hi-score is kept in `localStorage`."

## Outcome
Grok 4.5 built a playable version of Space Invaders from a single prompt. Its own summary lists shields, a mystery UFO and synthesised sound, and I have played one round. The ground line crossed the cannon, and I had Claude Code move it below.

## Caveats
I do not know if the game has specific bugs like the UFO sound issue because I have not tested it as extensively as previous builds.
