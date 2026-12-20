# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server
npm run build        # Sync images + build static export
npm run lint         # Run ESLint
npm run check-links  # Find links to missing or hidden posts
npm run sync-images  # Copy content/assets/ to public/assets/
npm start            # Serve the built ./out directory
```

No test suite is configured.

## Architecture

This is a **Next.js 15 static site** (App Router, TypeScript) exported to `./out/` for GitHub Pages hosting.

**Content** lives in `/content/` as Markdown files (238+ posts). Each file uses YAML frontmatter:
```yaml
---
title: "..."
description: "..."
date: "YYYY-MM-DD"
categories: ["Azure", "AI"]
tags: "..."
slug: "post-slug"
image: "/assets/images/..."
---
```

The slug is derived from the filename by default; posts also support a `visible: false` flag to hide them.

**Routing:**
- `/` → `src/app/page.tsx` (home)
- `/posts` → `src/app/posts/page.tsx` (listing with search)
- `/posts/[slug]` → `src/app/posts/[slug]/page.tsx` (individual post, statically generated)
- `/posts/category/[slug]` → category-filtered listing
- `/categories` → categories overview
- `/wiki` → the wiki in `wiki/` as a graph (`src/components/wiki/`); `/wiki/posts/[slug]` and `/wiki/topics/[slug]` → its pages; `/wiki/graph.json` → the graph data, written at build time. Read only, and no model is called

**Data layer** (`src/lib/`):
- `posts.ts` — loads and filters Markdown files from `/content/`
- `markdown.ts` — converts Markdown to HTML via remark
- `categories.ts` — defines the 22+ category taxonomy (slug, name, description, icon, color, aliases)

**Rendering:** `src/components/MobiriseContentRenderer.tsx` is the core content renderer. It parses Markdown into sections (headings, paragraphs, images, code blocks, tables, references) and renders them using the legacy Mobirise CSS design system (Bootstrap 5 + custom theme CSS from `/public/assets/`). Code blocks use `react-syntax-highlighter` with Prism.

**Images:** Each post's images must live in `content/assets/images/<slug>/` — a subfolder named after the post slug. Images are copied to `public/assets/` by the `sync-images` script (runs automatically before `build`). `public/assets/` is gitignored.

- **Frontmatter `image:` field** — use root-relative: `/assets/images/<slug>/filename.ext`
- **Markdown body `![]()` tags** — use relative (no leading `/`): `assets/images/<slug>/filename.ext`

**Poster images with motion graphics.** Every poster has a static version (`poster.svg` or `posts-meta.svg`, the one `image:` points to) and, wherever motion tells the post's story, a motion version beside it (`poster-motion.svg` or `posts-meta-motion.svg`). Always generate and keep **both**. The motion file is found by name alone: it is the static file's name with `-motion` before `.svg`, in the same folder, and the frontmatter `image:` never points at it. When a post is rewritten, check that both posters still fit its story. `getBlogPostBySlug` in `src/lib/posts.ts` finds the motion sibling and sets `imageMotion`, and `posterOf()` in `src/lib/poster.ts` picks it. Three constants in that file decide where: `USE_MOTION_POSTERS` (false shows the static poster everywhere), `LIMIT_MOTION_POSTERS` (true: only the Featured cards, the banners, the category cover cards and the first `MOTION_POSTER_LIST_COUNT` posts of a list or search result move; false: every poster with a motion version moves) and `MOTION_POSTER_LIST_COUNT` (6). Visitors who prefer reduced motion get the static poster through `PosterPicture`. Open-graph previews always use the static poster. The motion should tell the post's story (bars that grow as answers are counted, then a tick), not decorate, it must start from an earlier state and end on the static picture, and it must stop under `prefers-reduced-motion`.

On phones, SVG diagrams are shown at least 640px wide and scroll sideways, so wide diagrams stay legible. A diagram drawn to fit a phone (about 440 units wide or less) opts out by adding `#narrow` to its address: `![](assets/images/<slug>/diagram.svg#narrow)`.

The renderer (`MobiriseContentRenderer.tsx`) normalises relative paths to root-relative at render time, so the live site works correctly. Using relative paths in the body also makes VS Code's Markdown preview resolve images correctly from the `content/` directory.

**Deployment:** Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and publishes `./out/` to GitHub Pages.

## Adding a New Post

Create a `.md` file in `/content/`. Use an existing post as a template for the frontmatter structure. Place any images in `content/assets/images/<slug>/` and reference them as `assets/images/<slug>/filename.ext` (relative, no leading `/`) in the Markdown body, and as `/assets/images/<slug>/filename.ext` (root-relative) in the frontmatter `image:` field. Run `npm run sync-images` if the post includes new images.

## Image Filenames

macOS screenshot filenames contain spaces and a narrow no-break space (`\u202f`) before "AM"/"PM". Before referencing new images in Markdown, rename them to replace all spaces and `\u202f` with hyphens using:

```python
import os
for f in os.listdir(folder):
    new = f.replace(' ', '-').replace('\u202f', '-')
    if new != f:
        os.rename(os.path.join(folder, f), os.path.join(folder, new))
```

Run this against both `content/assets/images/<slug>/` and `public/assets/images/<slug>/`.

If images are not yet in the content directory (e.g. still on the Desktop), move and rename in one step:

```python
import os, shutil
for f in os.listdir(src_folder):
    new = f.replace(' ', '-').replace('\u202f', '-')
    shutil.move(os.path.join(src_folder, f), os.path.join(dst_folder, new))
```

## Fixing Plain-Text Image References

When a post contains bare filenames instead of Markdown image syntax (e.g. `Screenshot 2026-03-01 at 9.22.58 AM.png` on its own line), the fix process is:

1. Check whether the files exist in `content/assets/images/<slug>/` — if not, find them (commonly on the Desktop) and move them there first.
2. Rename the files to replace spaces and `\u202f` with hyphens (see above).
3. View each image to determine an appropriate first-person caption.
4. Replace each bare filename with a proper `![]()` tag and italic caption:

```markdown
![](assets/images/<slug>/Screenshot-YYYY-MM-DD-at-H.MM.SS-AM.png)
*I clicked Yes to apply the change*
```

## Post Structure — PROMPT Blocks

When a post describes a Claude Code session, use a `PROMPT` fenced code block to show the prompt that was entered:

````markdown
```PROMPT
Describe the scene
```
````

Follow each prompt block with the screenshots showing what happened next.

## Head First Callouts

Posts can use Head First-style callout boxes, rendered by `MobiriseContentRenderer.tsx`. Open a box with `:::type Optional title` on its own line and close it with `:::`. The body is ordinary Markdown (text, lists, tables, code, images, Mermaid), and boxes can nest.

| Type | Use it for |
|------|-----------|
| `brain-power` | A question that makes the reader think before the explanation |
| `no-dumb-questions` | Q&A built from questions a real reader would ask (`**Q: ...**` then `A: ...`) |
| `watch-it` | A trap or gotcha |
| `pencil` | An exercise ("Sharpen your pencil"); put the answer in a nested `:::answer` box |
| `answer` | A collapsed "Show the answer" box, nested inside `pencil` |
| `fireside-chat` | A dialogue between two parts of a system (`**Speaker:** line`) |
| `bullet-points` | A short recap at the end of a section |
| `under-the-hood` | Collapsed deep-dive detail that most readers can skip |
| `test-drive` | Try it now: steps for the reader to run in a live demo or notebook right after it appears |
| `side-by-side` | A wrapper, not a box: on screens 992px and wider, its `test-drive` boxes sit on the right (staying in view while the reader scrolls) and everything else, such as an intro line and a `:::demo`, on the left. Narrower screens stack them |

A `:::demo minigpt` … `:::` block embeds the full live MiniGPT demo (`src/components/MiniGPTDemo.tsx`): text, the wheel with temperature and top-p, attention heads, and early guesses. A `:::demo minigpt1` … `:::` block embeds the simpler wheel-only demo (`src/components/MiniGPTWheelDemo.tsx`), used early in Part 1: editable text starting at `go`, its wheel, and spinning once or ten times. A `:::demo minigpt12` … `:::` block embeds the same wheel demo with temperature and top-k sliders added (`<MiniGPTWheelDemo settings />`). A `:::demo minigpt-logits` … `:::` block adds a table beside the wheel that follows each of the six biggest scores (logits) through temperature, top-k, and softmax to its chance (`<MiniGPTWheelDemo settings scores />`). A `:::demo minigpt3` … `:::` block embeds the final-hidden-state demo (`src/components/MiniGPTHiddenStateDemo.tsx`): text and temperature and top-k go in, and it shows the final hidden state multiplied by one letter's `lm_head` answer card (the reader picks the letter) to make that letter's score, then the chances, with no wheel. A `:::demo minigpt-blocks` … `:::` block runs only the first 0 to 4 blocks (`src/components/MiniGPTBlocksDemo.tsx`), showing the last hidden state after each block, the chances, and greedy writing; the engine's `forward(ids, { blocks, off, mlpOff })` supports this, switching heads off, and switching MLPs off. `:::demo minigpt-mlp` and `:::demo minigpt-heads` embed `src/components/MiniGPTSwitchesDemo.tsx`, which switches block MLPs or attention heads off and compares the chances and greedy writing with the real model. `:::demo minigpt-qkv` embeds `src/components/MiniGPTAttentionDemo.tsx`: one head's query, keys, scores, shares and collected values for a chosen block, head and position (the engine's `inspect` option). `:::demo minigpt-embed` embeds `src/components/MiniGPTEmbedDemo.tsx`: a chosen letter's token embedding plus its position embedding making the input embedding. `:::demo minigpt-ids` embeds `src/components/MiniGPTIdsDemo.tsx`: typed letters becoming IDs, with the 65-letter vocabulary. The annotated-code pictures (`annotated-*.svg`) annotate the notebook's Python in the handwritten-notes style, one per layer. Part 1 shows no TypeScript code: the demos run `src/lib/minigptEngine.ts`, a copy of the notebook's arithmetic, but the post explains only the Python. All of them load the exhibit model from `public/minigpt-demo/`, and share their loading and wheel-drawing code in `src/components/minigptShared.tsx`.

````markdown
:::pencil Draw a head
Fill in the grid.

:::answer
The answer.
:::
:::
````

## The MiniGPT series

The MiniGPT posts' slugs do not match their part numbers, because a new Part 2 was inserted after the series was published. The slugs are permanent URLs, linked from other posts, so they stay as they are:

| Part | Slug (file) | Code folder in [minigpt-series](https://github.com/Haddley/minigpt-series) |
|---|---|---|
| 1 | `minigpt` | `part1-running/` |
| 2 | `minigpt-grown` | `part2-growing/` |
| 3 | `minigpt2` | `part3-tokenisers/` |
| 4 | `minigpt3` | `part4-mlx/` |
| 5 | `minigpt4` | `part5-modern-block/` |
| 6 | `minigpt5` | `part6-distillation/` |
| 7 | `minigpt6` | `part7-sliding-window/` |

Two companion posts sit alongside the series, outside its numbering: `minigpt7` ("MiniGPT, rewritten to be read": the code that runs the model, rewritten for readability) and `minigpt8` ("MiniGPT, grown in code you can read": the training, using minigpt7's program as a black box). Their code is in the minigpt-series repo's `readable/` folder; each `.py` is the source, and `build_readable_notebook.py <program>.py` rebuilds and reruns its notebook.

All code and follow-along workbooks live in the minigpt-series repo, named by part number (`minigpt_follow_along_3.ipynb` for Part 3). `public/minigpt-demo/` on this site holds only the trained exhibit model files (`exhibit.pt`, `exhibit.gguf`, and `weights.bin` with `manifest.json` for the live demo).

## Internal Links

When linking to other posts within Markdown content, always use absolute root-relative paths — never relative `.html` file references. Relative links like `machineLearning1.html` resolve incorrectly against the current post's URL.

`npm run build` first runs `scripts/check-links.mjs`, which stops the build (and so the deploy) when a visible post, a topic page or a page in `src/` links to a missing or hidden post, category or topic page. It does not check `#anchors`. Before hiding or removing a post, remove the links to it.

Use: `[Link text](/posts/<slug>/)`
Not: `[Link text](otherPost.html)`

## Writing Style

When editing blog post content, use first-person active voice throughout — e.g. "I ran", "I clicked", "I selected". Avoid passive voice and third-person descriptions.

Avoid contractions — write "do not" rather than "don't", "it is" rather than "it's", "whatever is" rather than "whatever's", and so on. This applies to blog post content and to Claude's own conversational responses while working in this repository, not just published prose.

## Categories

Categories are defined in `src/lib/categories.ts`. Each post frontmatter uses the category **name** (not slug) in the `categories` array. The current taxonomy (25 categories):

| Name | Slug |
|------|------|
| .NET | dotnet |
| Python | python |
| Java | java |
| SQL | sql |
| JavaScript | javascript |
| React | react |
| Angular | angular |
| TypeScript | typescript |
| PHP | php |
| Azure | azure |
| AWS | aws |
| AI | ai |
| Power Platform | power-platform |
| Microsoft Dynamics | microsoft-dynamics |
| Business Central | business-central |
| Microsoft 365 | microsoft-365 |
| DevOps | devops |
| Mobile | mobile |
| IOT | iot |
| Maps | maps |
| 3D printing | 3d-printing |
| macOS | macos |
| Firebase | firebase |
| 3D | 3d |

**Rules:**
- Use the exact category name from the table above — names are matched exactly by `getCategoryByName()` in `src/lib/categories.ts`
- ML is not a standalone category — use `AI` and add `machine-learning` as a tag
- Docker is not a standalone category — use `DevOps` and add `docker` as a tag
- Do not invent new category names; update `src/lib/categories.ts` first if a new category is needed

## Tags

Tags are stored in the frontmatter `tags:` field as a **comma-separated string**:
```yaml
tags: "chatgpt, openai, prompt-engineering, llm"
```

The parser in `src/lib/posts.ts` splits on commas, so space-separated values without commas become a single tag.

**Rules:**
- Lowercase, hyphenated for multi-word terms: `machine-learning`, `al-language`, `azure-functions`
- 3–6 tags per post — more specific than categories, capturing tools, patterns, and named technologies
- Do not duplicate the category name as a tag (e.g. don't tag an AI post with `ai`)
- Tags are rendered as Bootstrap `badge bg-secondary` chips on post pages and in search results — no UI changes needed when adding tags

**Common mistakes found in a 2026-06-06 audit of all 254 posts (now fixed):**
- 55 posts had a tag that duplicated the category name (e.g. `java` tag on a Java-category post) — always remove these
- 16 posts had fewer than 3 tags — always ensure 3–6 specific tags
- 3 posts used space-separated tags without commas (e.g. `"angular typescript testing"`) — parser treats the whole string as one tag
- 2 posts exceeded 6 tags — trim to the most specific/distinctive ones

## Key Configuration

- `next.config.ts` — static export (`output: 'export'`), trailing slashes, unoptimized images
- `tailwind.config.ts` — scans `src/**`
- Path alias `@/*` maps to `./src/*`
