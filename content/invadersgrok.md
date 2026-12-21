---
title: "Space Invaders with Grok"
description: "Giving Grok 4.5 in DeepSeek Harness the same PRD and PDD that I gave three other tools, and playing the Space Invaders game it built from one prompt"
date: "2026-12-21"
categories: ["AI", "JavaScript"]
tags: "grok, deepseek-harness, vibe-coding, game-development, canvas"
hidden: false
slug: "invadersgrok"
image: "/assets/images/invadersgrok/poster.svg"
---

I have built the same Space Invaders game with several tools. In [the first Space Invaders post](/posts/invaders/) I used OpenCode and Claude Code. In [DeepSeek Harness](/posts/deepseekharness/) I used a harness that runs its own tools. This time I used DeepSeek Harness again, but I chose Grok 4.5 as the model.

You can [play the game that Grok built](/invaders-grok/index.html), with one small fix that I describe below. Click Start, use the arrow keys or A and D to move, and press Space to fire.

## The setup

I created a workspace named `invaders-grok` that held two files, `PRD.md` and `PDD.md`. They are the same product requirements document and product design document that I gave the earlier builds. I left the mode on Standard and the permission on Workspace Write.

![](assets/images/invadersgrok/new-session.webp)
*I started a new session in the invaders-grok workspace and typed the same prompt as before*

DeepSeek Harness lets me choose the model and the effort. I chose Grok 4.5 with High effort.

![](assets/images/invadersgrok/model-and-effort.webp)
*I opened the model picker: Model is Grok 4.5 and Effort is High*

```PROMPT
Build invaders game see PRD.md and PDD.md
```

## What happened

Grok read both documents, then wrote itself a to-do list of four items. It created the folder structure and started writing files, beginning with `constants.js`, `sprites.js`, `audio.js` and `input.js`.

![](assets/images/invadersgrok/building.webp)
*It read PRD.md and PDD.md, made a to-do list and started writing the source files*

It finished in one turn. The footer showed 13 steps, 1 minute 44 seconds of LLM time and 505K input tokens. The build produced 14 files. I did not ask for any changes.

![](assets/images/invadersgrok/finished.webp)
*All four to-dos were complete, and the reply described the game and how to serve it*

Grok's reply summarised the game like this:

- The player moves with the arrow keys or A and D, and fires with Space. Only one bullet can be in flight. The player has 3 lives and is invulnerable for a short time after a respawn.
- Scoring is 30, 20 and 10 points by alien type, plus a random bonus for the mystery UFO. The hi-score is kept in `localStorage`.
- There are 4 destructible shields.
- A mystery UFO crosses the screen every 15 to 25 seconds.
- Each wave starts lower, up to a cap, with a short "WAVE N" screen between waves.
- All of the sound is synthesised.

The reply also said to serve the folder over HTTP, because ES modules need it.

## Playing it

I played a round. The three kinds of alien, the four shields, the UFO, the score and the lives all appeared.

![](assets/images/invadersgrok/game.webp)
*A round in progress, before the fix: score 140, hi-score 50, wave 1 and 3 lives*

There was one odd thing. A green horizontal line crossed the cannon instead of running underneath it. In `engine.js` the code drew the ground line 10 pixels below the top of the cannon, and the cannon is 24 pixels tall.

Afterwards I asked Claude Code to fix it. It moved the line to just below the cannon, which is a change of a few lines in `engine.js`. The rule that ends the game when an alien reaches the ground is separate, and it is unchanged. The game that you can play has this fix.

![](assets/images/invadersgrok/ground-line-fixed.webp)
*After the fix, the cannon stands on the line*

I have not tested the game as much as the earlier ones. In those builds I found the bugs by playing, and I do not yet know whether this one has the UFO sound that keeps playing after the saucer leaves the screen.

For one prompt, I think it is a good result.

:::bullet-points Recap
- I gave Grok 4.5, running in DeepSeek Harness, the same PRD, PDD and prompt as the earlier builds.
- It built a playable game in one turn, with 14 files.
- The ground line crossed the cannon. I had Claude Code move it below the cannon.
- I have played one round, so I cannot say yet whether it has the bugs the earlier builds had.
:::

## References

- [Space Invaders](/posts/invaders/): the same game built with OpenCode and Claude Code
- [DeepSeek Harness](/posts/deepseekharness/): the harness that I used here
- [Play the game that Grok built](/invaders-grok/index.html)
- [Space Invaders — Wikipedia](https://en.wikipedia.org/wiki/Space_Invaders): the 1978 Taito original
