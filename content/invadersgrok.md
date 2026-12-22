---
title: "Space Invaders with Grok"
description: "Giving Grok 4.5 in DeepSeek Harness the same PRD and PDD that I gave three other tools, and playing the Space Invaders game it built in about two minutes"
date: "2026-12-21"
categories: ["AI", "JavaScript"]
tags: "grok, deepseek-harness, vibe-coding, game-development, canvas"
hidden: false
slug: "invadersgrok"
image: "/assets/images/invadersgrok/poster.svg"
---

I have built the same Space Invaders game with several tools. In [the first Space Invaders post](/posts/invaders/) I used OpenCode and Claude Code. In [DeepSeek Harness](/posts/deepseekharness/) I used a harness that runs its own tools. This time I used DeepSeek Harness again, but I chose Grok 4.5 as the model.

You can [play the game that Grok built](/invaders-grok/index.html). It starts as soon as the page loads. Use the arrow keys or A and D to move, and press Space to fire.

## The setup

I created a workspace named `invaders-grok` that held two files, [`PRD.md`](https://github.com/Haddley/haddley.github.io/blob/main/public/invaders-grok/PRD.md) and [`PDD.md`](https://github.com/Haddley/haddley.github.io/blob/main/public/invaders-grok/PDD.md). They are the same product requirements document and product design document that I gave the earlier builds. I left the mode on Standard and the permission on Workspace Write, and I chose Grok 4.5 with High effort.

```PROMPT
Build invaders game see PRD.md and PDD.md
```

![](assets/images/invadersgrok/new-session.webp)
*I started a new session in the invaders-grok workspace and typed the prompt*

### The two documents

Here are both documents in full, so that you can see exactly what Grok was given. Each box opens when you click it.

:::under-the-hood PRD.md
````markdown
# Product Requirements Document — Space Invaders

**Version:** 1.0 (retrospective)
**Date:** 2026-06-19
**Status:** Shipped

---

## 1. Overview

A faithful browser-based recreation of the 1978 Taito Space Invaders arcade game. The product runs entirely client-side with no build step, no dependencies, and no server — open `index.html` and play.

---

## 2. Goals

- Reproduce the core feel of the original arcade game in a modern browser.
- Use only vanilla browser APIs (Canvas, ES Modules, Web Audio). No frameworks, no bundler.
- Ship a complete game loop: start → play → wave progression → game over.

---

## 3. Users

Single player, desktop browser. No account, no install, no network required.

---

## 4. Functional Requirements

### 4.1 Alien Formation
- 50 aliens arranged in a 5-row × 10-column grid.
- Three visual types (squid, crab, octopus) assigned by row.
- Aliens move as a synchronized group: horizontal until a wall is hit, then step down and reverse.
- Movement speed increases as aliens are killed.
- Aliens shoot projectiles at the player at a regular interval.
- If any alien reaches the player's ground line, the game ends immediately.

### 4.2 Player
- Player cannon moves left/right via keyboard (arrow keys or A/D).
- Player fires one bullet at a time (Space bar); no bullet while one is in flight.
- Player has 3 lives. On death, respawn after 1.5 s with 2 s of invulnerability.
- Player death is triggered by an alien bullet hitting the cannon.

### 4.3 Scoring
- Alien score values: squid (rows 0–1) = 30 pts, crab (rows 2–3) = 20 pts, octopus (row 4) = 10 pts.
- UFO = random bonus score (defined per-spawn).
- Score displayed live in HUD. Hi-score persists across sessions via `localStorage`.

### 4.4 Shields
- Four destructible shields positioned between player and aliens.
- Each shield is damaged block-by-block by bullets (player and alien).
- Aliens physically erode shields as they descend into them.
- Shields persist across waves.

### 4.5 Mystery UFO
- A UFO periodically flies across the top of the screen (random interval 15–25 s).
- Shooting it awards bonus points and plays a distinct sound.
- Only one UFO is active at a time.

### 4.6 Wave Progression
- Clearing all aliens triggers a 1.5 s wave-transition screen, then the next wave begins.
- Each wave, aliens spawn one row lower (capped at 3 rows of descent).
- Alien shoot interval and base speed remain constant; natural difficulty comes from spawn position and speed scaling.

### 4.7 HUD
- Score, hi-score, wave number, and lives count displayed at all times.
- Game-over overlay shows final score, new hi-score callout if applicable, and a Restart button.
- Wave transition overlay shows "WAVE N" for 1.5 s.

### 4.8 Audio
- All audio synthesized via Web Audio API — no audio files.
- Sounds: player shoot, alien death (noise burst), player death (long noise), alien march (4-note sequence), UFO loop (LFO-modulated oscillator), UFO death.
- March tempo scales with remaining alien count.
- Audio context unlocked on first user interaction.

### 4.9 Sprites
- All entities rendered as pixel art on an HTML5 Canvas (800 × 600).
- Aliens have two animation frames toggled at 500 ms intervals (walking animation).
- Three alien designs (squid / crab / octopus) faithful to the arcade original.

---

## 5. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Zero dependencies | No npm packages, no CDN imports |
| No build step | `index.html` opens directly in browser |
| Canvas size | 800 × 600 px |
| Module system | ES Modules (`type="module"`) |
| Hi-score persistence | `localStorage` |
| Audio | Web Audio API only (no `.mp3`/`.ogg` files) |

---

## 6. Out of Scope

- Mobile / touch controls
- Multiplayer
- High-score leaderboard (server-side)
- Sound settings / mute toggle
- Difficulty selection
- Saved game state

---

## 7. Success Criteria

- Game runs end-to-end: start → multiple waves → game over → restart.
- All five alien types shoot, die with sound/explosion, and award correct score.
- Shields degrade visibly under fire and from alien descent.
- UFO appears, can be shot, awards score.
- Hi-score survives a page refresh.
- No audio files referenced — all sound synthesized at runtime.
````
:::

:::under-the-hood PDD.md
````markdown
# Product Design Document — Space Invaders

**Version:** 1.0 (retrospective)
**Date:** 2026-06-19
**Status:** Shipped

---

## 1. Architecture Overview

The game is a single-file entry point (`index.html`) loading one ES Module (`src/engine.js`), which imports everything else. There is no bundler and no build step.

```
index.html
└── src/engine.js          ← GameEngine class + entry point
    ├── src/constants.js   ← all numeric tuning values
    ├── src/sprites.js     ← ASCII pixel-art definitions + drawSprite()
    ├── src/audio.js       ← AudioManager singleton
    ├── src/input.js       ← InputHandler singleton
    └── src/entities/
        ├── entity.js      ← base class
        ├── player.js
        ├── alien.js
        ├── bullet.js
        ├── alienBullet.js
        ├── explosion.js
        ├── shield.js
        └── ufo.js
```

---

## 2. Entity System

All game objects extend `Entity(x, y, width, height)` and implement `update(deltaTime)` and `draw(ctx)`. The engine stores all live entities in a single flat array (`this.entities`). Each frame:

1. All entities are updated.
2. Dead entities (those that set `this.dead = true`) are filtered out.
3. Remaining entities are drawn.

This avoids separate lists per type and keeps entity lifecycle uniform. Filtering by type (`instanceof`) is used only for collision queries, where the set is small and the cost is negligible.

---

## 3. Game State Machine

```
START ──► PLAYING ──► WAVE_TRANSITION ──► PLAYING
                  └──► GAMEOVER
```

| State | Behaviour |
|---|---|
| `START` | Loop runs but `update()` is skipped. Waits for `engine.start()`. |
| `PLAYING` | Full `update()` + `draw()` each frame. |
| `WAVE_TRANSITION` | `draw()` only + wave overlay for 1500 ms, then `_startNextWave()`. |
| `GAMEOVER` | Loop continues (to keep `requestAnimationFrame` alive) but no update or draw. Message overlay shown. |

State is a string on `GameEngine`. All transitions are explicit assignments in `checkGameConditions()`, `endGame()`, and `restart()`.

---

## 4. Game Loop

```js
mainLoop(timestamp) {
    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;
    if (state === 'PLAYING') { update(deltaTime); draw(); }
    else if (state === 'WAVE_TRANSITION') { /* countdown, draw, overlay */ }
    requestAnimationFrame(mainLoop);
}
```

Delta time (ms since last frame) is passed to all `update()` calls so movement and timers are frame-rate independent.

---

## 5. Alien Movement

**Decision: engine-managed, not entity-managed.**

`Alien.update()` is a no-op. The engine moves all alive aliens as a single group:

1. Compute current speed: `min(MAX, BASE * sqrt(total / alive))`.
2. Test whether any alien would exceed the canvas edge at that speed.
3. If yes: shift all aliens down by `ALIEN_SPEED_Y`, reverse `alienDirection`.
4. If no: shift all aliens horizontally by `speed * alienDirection`.

This replicates the original arcade behavior where the alien swarm moves together and speeds up as it thins out. The sqrt formula approximates the original hardware effect (fewer entities = faster CPU loop) in a way that feels authentic without being exponential.

---

## 6. Collision Detection

AABB (axis-aligned bounding box) via `overlaps(a, b)`. Checked once per frame in `checkCollisions()` after entity updates.

| Check | Action |
|---|---|
| Player bullet vs alien | Bullet + alien dead; score added; explosion spawned |
| Player bullet vs UFO | Bullet + UFO dead; score added; explosion spawned |
| Player bullet vs shield | Bullet dead; shield block erased |
| Alien bullet vs shield | Bullet dead; shield block erased |
| Alien bullet vs player | Bullet dead; player dead; life deducted; explosion spawned |
| Alien rect vs shield | Shield blocks overlapping alien rect erased (descent erosion) |

Player collision is skipped during the invulnerability window post-respawn.

---

## 7. Shield Destruction

Each `Shield` holds a `this.blocks[row][col]` boolean grid (6 rows × 12 cols, each block 6 × 6 px).

- **`hitTest(x, y, w, h)`** — walks the grid, maps bullet rect to block coordinates, erases overlapping blocks, returns `true` on any hit. Stops the bullet.
- **`eraseOverlap(x, y, w, h)`** — erases all blocks covered by a given rect. Called by the engine when an alien descends into a shield.
- Shields are excluded from `_startNextWave()` cleanup — they intentionally persist with accumulated damage.

---

## 8. Sprite Rendering

Sprites are defined as arrays of strings (one string per row), where `'X'` = filled pixel and `' '` = empty.

```js
const ALIEN_B = [
  ' X       X ',
  '  X     X  ',
  // ...
];
```

`drawSprite(ctx, x, y, w, h, pixels, color)` renders each `'X'` as a 3 × 3 filled rectangle, centered within the entity's bounding box. This approach:
- Requires no image assets.
- Is trivially editable (change a character, change the sprite).
- Produces the chunky pixel aesthetic of the original.

Aliens have two frames (stored in `this.frames[0]` and `this.frames[1]`), toggled via `Math.floor(Date.now() / 500) % 2` in `Alien.draw()`.

---

## 9. Audio Design

`AudioManager` (singleton, `src/audio.js`) wraps the Web Audio API. All audio is synthesized at runtime.

| Sound | Synthesis method |
|---|---|
| Player shoot | Square oscillator, 800 → 200 Hz exponential ramp, 150 ms |
| Alien death | White noise buffer, bandpass filter at 600 Hz, 350 ms |
| Player death | White noise buffer, lowpass filter at 600 Hz, 900 ms |
| Alien march | Square oscillator, 4-step sequence [320, 260, 220, 190 Hz], 80 ms per beat |
| UFO (loop) | Sawtooth oscillator at 400 Hz, LFO (sine, 8 Hz) modulating frequency ±120 Hz |
| UFO death | Square oscillator, 700 → 80 Hz exponential ramp, 500 ms |

**March tempo** scales with alien count: `interval = max(100, 800 * alive/total)` ms. At full formation: 800 ms/beat. Last alien: 100 ms/beat.

**Frequency doubling:** The arcade originals used 160/130/110/100 Hz. These were doubled to 320/260/220/190 Hz because laptop speakers roll off below ~200 Hz, making the fundamentals inaudible at original pitch.

The `AudioContext` is created immediately but `resume()` is called on the first user interaction (keydown/click) to satisfy browser autoplay policies.

---

## 10. Wave Progression

| Parameter | Behaviour |
|---|---|
| `waveYOffset` | Increases by one alien-row height per wave (capped at 3 rows via `MAX_WAVE_DESCENT`) |
| Alien speed | Unchanged base; naturally faster per speed-scaling formula with full grid |
| Shields | Not reset — persist with accumulated damage |
| Alien shoot interval | Unchanged (1500 ms) |
| UFO interval | Re-randomised (15–25 s) on each wave |

Wave transition: engine enters `WAVE_TRANSITION` for 1500 ms (displays "WAVE N"), then calls `_startNextWave()` which removes aliens/bullets/UFOs while keeping shields and player.

---

## 11. Configuration

All tuning values are centralised in `src/constants.js`. Key values:

| Constant | Value | Purpose |
|---|---|---|
| `CANVAS_WIDTH/HEIGHT` | 800 / 600 | Canvas dimensions |
| `ALIEN_ROWS/COLS` | 5 / 10 | Formation size |
| `ALIEN_SPEED_X` | 1 px/frame | Base horizontal speed |
| `ALIEN_SPEED_Y` | 10 px | Vertical drop per wall hit |
| `LIVES` | 3 | Starting lives |
| `RESPAWN_DELAY` | 1500 ms | Pause before respawn |
| `INVULNERABLE_DURATION` | 2000 ms | Post-respawn grace period |
| `SHIELD_COUNT` | 4 | Number of shields |
| `UFO_MIN/MAX_INTERVAL` | 15000 / 25000 ms | UFO spawn range |
````
:::

## What happened

Grok read both documents, built the game and stopped. The harness showed "Ran for 2m 03s".

It produced 15 files: `index.html`, `style.css` and 13 JavaScript files. Its reply described the controls, the waves and the sound, and ended with "No build step or dependencies — vanilla Canvas + ES modules."

![](assets/images/invadersgrok/finished.webp)
*Grok's reply, with the controls table and the list of files it produced. The harness shows how long it ran: 2m 03s*

| Key | Action |
|---|---|
| Left arrow or A | Move left |
| Right arrow or D | Move right |
| Space | Fire |
| Restart Game button | Appears after game over |

## Playing it

I opened the game and played it. It worked the first time. I did not ask Grok for any changes, so everything in the game came from the prompt and the same PRD and PDD.

![](assets/images/invadersgrok/game.webp)
*A round in progress: score 60, wave 1 and 2 lives left. The UFO is at the top, and the four shields are in place*

The screen shows what I would expect from the design documents:

- Five rows of ten aliens, in cyan, yellow and magenta.
- Four shields that the bullets chip away.
- A red UFO that crosses the top of the screen.
- A score, a hi-score, the wave and the lives, starting at 3.

Grok also said that each wave shows a "WAVE N" message for 1.5 seconds and then starts one row lower, up to a limit of 3 rows, and that all of the sound comes from the Web Audio API.

:::bullet-points Recap
- I gave Grok 4.5, running in DeepSeek Harness, the same PRD, PDD and prompt as the earlier builds.
- It finished in 2 minutes 3 seconds and produced 15 files.
- The game worked the first time, and I did not ask for any changes.
:::

## References

- [Space Invaders](/posts/invaders/): the same game built with OpenCode and Claude Code
- [DeepSeek Harness](/posts/deepseekharness/): the harness that I used here
- [Play the game that Grok built](/invaders-grok/index.html)
- [PRD.md](https://github.com/Haddley/haddley.github.io/blob/main/public/invaders-grok/PRD.md): the product requirements document that I gave Grok
- [PDD.md](https://github.com/Haddley/haddley.github.io/blob/main/public/invaders-grok/PDD.md): the product design document that I gave Grok
- [Space Invaders — Wikipedia](https://en.wikipedia.org/wiki/Space_Invaders): the 1978 Taito original
