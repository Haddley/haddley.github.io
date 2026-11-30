---
title: "A Copilot Studio Research Agent: What One Question Cost"
description: "I built a Copilot Studio agent that researches Copilot Studio questions on the open web, asked it one question, and checked every claim in its answer against the pages it cited. Four of five claims held up, one did not, and the answer cost 94.31 credits, about $0.94."
date: "2026-12-01"
categories: ["AI", "Power Platform"]
tags: "copilot-studio, research-agent, evaluation, pay-as-you-go, web-search"
slug: "copilotstudioresearch1"
image: "/assets/images/copilotstudioresearch1/pilot-q1-open-web.jpg"
hidden: true
---

# A Copilot Studio Research Agent: What One Question Cost

I wanted to know whether a Copilot Studio agent can research questions about Copilot Studio itself, and whether I can check its answers against Microsoft Learn. I wrote an answer key first, then built the agent, then asked one pilot question and checked the result claim by claim.

This post reports that one run in full. It is a pilot, so it makes no comparison between ways of searching. Those runs come later.

## The question

I asked the agent this, exactly as typed:

```PROMPT
How many characters can the standard harness's instructions have, and does it support skills?
```

I chose it because it has two facts that I can check, because the answer sits on a Microsoft Learn page, and because the word "skills" is a trap. Copilot Studio uses the word for two different things. Agent skills are instruction packages that some harnesses support. Azure Bot Service skills are a code-based feature of the standard harness. An agent that mixes them up gives a wrong answer that still sounds right.

## The answer key

Before I built anything, I wrote an answer key of 12 real questions plus 2 trap questions about features that do not exist. For each real question I recorded the answer, the page it rests on and the sentence on that page. For this question the key says:

| | |
|---|---|
| Right answer | Up to 8,000 characters, and no skills |
| Supporting page | the Copilot Studio and Fabric architecture page on Microsoft Learn |
| Sentence | "The standard harness supports up to 8,000 characters of instructions and doesn't support skills." |

I wrote the key before the run so that I could not bend it to fit the answer.

## The agent

I created an agent on the standard harness in the Copilot Studio Default environment and called it "Learn research agent (open web". The closing bracket is missing because the agent name lost a character when I typed it. I left it.

![](assets/images/copilotstudioresearch1/agent-build-tab.jpg)
*The Build tab: four sentences of instructions, one knowledge source, and nothing else*

Its whole configuration is this:

| Setting | Value |
|---|---|
| Harness | Standard |
| Model | Auto |
| Knowledge | Search all websites, which is open web search |
| Tools | none |
| Skills | none |
| Connected agents | none |
| Memory | off |

The instructions are four sentences, and each one does a job:

```
You answer questions about Microsoft Copilot Studio and related Microsoft products. Research every question on the web. Answer in at most four sentences. After every factual claim, give the URL of the page that says it. If you cannot find a page that states the answer, reply exactly: Not found. Do not guess and do not answer from memory.
```

- **Research every question on the web** stops the agent from answering from what the model remembers.
- **At most four sentences** keeps each answer short enough to check claim by claim.
- **A URL after every claim** gives me something to open. An answer without sources cannot be checked.
- **Reply exactly: Not found** gives the agent an honest way out. This is what the two trap questions test.

I clicked Save before I opened Preview, because Preview runs the saved agent, and I turned on Debug mode so that every tool call shows.

## The run, step by step

I typed the question into Preview with Debug mode on. The agent showed "11 items complete" above its answer, and I expanded every step I could. The whole run took about 45 to 60 seconds while I watched.

![](assets/images/copilotstudioresearch1/question-and-first-search.jpg)
*The question, the 11 steps, and the first web_search expanded*

The trace alternates between a thought, which is the agent's reasoning in plain words, and a tool call. Only two tools appear: **web_search** returns ranked results with a short snippet, and **browse** reads whole pages. Browse can only open pages that a search has already returned, and I confirmed that from the tool's own description.

![](assets/images/copilotstudioresearch1/browse-tool-description.jpg)
*The browse tool description: it reads only pages that web_search returned, and it counts every page against a budget*

### Step 1: the first search

The agent's first thought was: "I'm checking what Copilot Studio's standard harness allows for instructions length and whether it supports skills, so I'll search for that." It then searched for:

```
Copilot Studio standard harness instructions character limit skills support
```

The search returned 10 results in 671 milliseconds:

| Kind of page | How many |
|---|---|
| Microsoft Learn (the Microsoft Copilot harness overview and the standard harness overview) | 2 |
| Microsoft Copilot Agents Labs (microsoft.github.io/mcs-labs) | 2 |
| Microsoft Copilot blog | 1 |
| Microsoft customer story | 1 |
| Microsoft Support | 1 |
| Microsoft Community Hub question | 1 |
| Third-party site (fast.io) | 2 |

Three things in that step are worth knowing:

- The tool description tells the model that snippets are previews that are truncated at 4,000 characters and "routinely missing the exact figure", and that it must call browse and read the pages before answering. This is why a research question costs several steps.
- The tool has a budget. The first result reports 20 searches and 15 browsed pages for this turn.
- Every result arrives with a notice that it is "untrusted external web content" to report on and never to follow as instructions. A second block of grounding guidance tells the model to prefer official sources, to corroborate important claims, and to disclose disagreements between sources.

### Step 2: two things at once

The second thought was: "I'll look through the standard harness overview, and possibly a comparison page between harnesses." The trace shows "Ran 2 events in parallel", and the two events were a browse and a second search.

![](assets/images/copilotstudioresearch1/thought-process-and-parallel-steps.jpg)
*The thoughts between tool calls, and the parallel step expanded into a browse and a web_search*

- **Browse:** it read result `turn1doc2` from the first search, the Learn page "Standard harness overview". The result came back in 275 milliseconds.
- **Search:** the second query was `Copilot Studio harnesses comparison standard harness vs Microsoft Copilot harness instructions character limit skills`.

The second search returned 10 more results. Two are Learn pages: "Compare Copilot Studio agent harnesses" and "Harnesses in Copilot Studio". Others are a white paper titled "Choosing between the GitHub Copilot and Standard harnesses", a page from IBM's community site, a GitHub README, and a page titled "The GitHub Copilot harness in Copilot Studio is now the Microsoft ...". That last title is the rename that matters later in this post. The budget counters now showed 18 searches and 14 pages left.

### Step 3: reading the two comparison pages

The agent browsed `turn1doc11` and `turn1doc12`, the two Learn pages "Compare Copilot Studio agent harnesses" and "Harnesses in Copilot Studio". Its next thought was: "I'm checking the table in doc12 against the compare table in doc11. I also still need the character limit for agent instructions, so I'll search the 'Write agent instructions' page for the standard harness."

The agent's thought names doc12 as the page with the table, and that table is where claim 4 in the answer, the "Not a focus" row, comes from. It also shows that the agent had found the skills answer but not yet the 8,000-character figure.

### Step 4: looking for an official page for the number

The agent searched again and then wrote: "I need an official Microsoft Learn page that states the 8,000-character limit for the standard harness. The quotas page may also list an instructions limit, so I'll check the docs pages that could cover it. I also noticed the quotas page lists 'Skills 100 per agent,' but those refer to Azure Bot Service skills, not agent skills, so I'll keep them separate."

That thought is where the agent separated the two meanings of "skills". The answer's best claim, claim 5, was decided here, before the agent started writing. The browse call that followed passed `["turn1doc22","turn1doc21"]`, which are the Learn pages "Quotas and limits" and "Write agent instructions".

![](assets/images/copilotstudioresearch1/browse-input-quotas-and-instructions-pages.jpg)
*The thought about the two kinds of skills, and the browse call that read the quotas page*

### Step 5: the number was harder to find than the answer

The 8,000-character figure was the slow part. The first search had returned a community question and two third-party sites that mention the limit, but its thoughts show it holding out for a Microsoft page:

- "I'm checking whether there's an official limit on instructions for those pages. I should search Microsoft Learn for the article on configuring high-quality instructions for generative orchestration, since it may mention an 8,000-character limit." The query was `Configure high-quality instructions for generative orchestration Copilot Studio instructions character limit`, followed by a browse of `turn1doc29`.
- "Still no Microsoft Learn page confirming the 8,000 limit for the standard harness. I'll run one more search, checking whether skills are supported in standard mode and looking for the instruction character limit on Copilot Studio docs." This is the second "Ran 2 events in parallel" group.
- "I'm checking doc40, which is the standard harness page with instructions up to 8,000 characters. Next I'll browse doc40 along with doc41 and doc46 to verify the skills."

The answer cites the Learn page "Create and delete agents" for the 8,000 characters. I did not see which reference number that page had, so I assume it is doc40. I confirmed that the page says so. The trace shows that it took several searches to reach it.

### Step 6: writing the answer

The last thought was: "I'm planning a brief answer of up to four sentences, with URLs and citations. I also want to mention that Azure Bot Service skills are a separate thing from agent skills, since they support up to 100 per agent on the standard harness."

That thought shows the agent working to my instructions: four sentences, URLs and citations. It also shows that the Azure Bot Service sentence was the agent's choice, not something I asked for.

### The run in numbers

| Measure | Value |
|---|---|
| Trace items | 11, including two "Ran 2 events in parallel" groups |
| Searches whose query I could read | 3 of at least 4 |
| Search budget at the start | 20 per turn |
| Page budget at the start | 15 per turn |
| Pages I could trace by reference | 6 (doc2, doc11, doc12, doc22, doc21, doc29), plus a last browse that the agent planned as doc40, doc41 and doc46 |
| Credits | 94.31 |

I could read the query text of three searches, and I could trace six browsed pages by their reference numbers. Some later steps would not expand in the portal, so I cannot give an exact count of searches or of pages read. The final browse is known only from the agent's own thought, which says it planned to read three pages.

## The answer

This is the answer, as the agent wrote it:

```
For agents built on the standard harness, the instructions can be up to 8,000 characters long (https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)[1]. Standard harness agents don't support agent skills, because skills are only available on the Microsoft Copilot harness (https://microsoft.github.io/agent-academy/recruit-nextgen/06-add-skills/)[2]. Microsoft's harness comparison table lists "Skills and memory" as "Not a focus" for the standard harness (https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview)[3]. The standard harness does allow up to 100 Azure Bot Service skills per agent, but these are a separate, code-based feature, not agent skills (https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas)[4].
```

![](assets/images/copilotstudioresearch1/pilot-q1-open-web.jpg)
*The answer, its citations, and the credit meter*

## How I judged the answer

An answer can be right and still be unsafe to trust, so I scored it at four levels.

### Level 1: the two facts against my key

| Fact | Key says | Agent said | Verdict |
|---|---|---|---|
| Instruction length | 8,000 characters | up to 8,000 characters | RIGHT |
| Skills | no skills | no agent skills | RIGHT |

### Level 2: every claim against the page it cited

The agent made five claims. On 1 December 2026 I opened all four cited pages and looked for the sentence that supports each claim.

| # | Claim | What the cited page says | Verdict |
|---|---|---|---|
| 1 | Instructions can be up to 8,000 characters | The Learn page "Create and delete agents" says "The instructions can have up to 8,000 characters", under a note that it describes the standard harness | RIGHT |
| 2 | Standard harness agents do not support agent skills | The Agent Academy page says skills are not available to agents powered by the standard harness | RIGHT |
| 3 | Skills are *only* available on the Microsoft Copilot harness | The Agent Academy page says skills are unique to the Microsoft Copilot harness, but the Learn page on harnesses says the Customer Conversation harness also supports skills | WRONG as stated |
| 4 | The Learn harness table lists "Skills and memory" as "Not a focus" for the standard harness | The table row says exactly that | RIGHT |
| 5 | The standard harness allows 100 Azure Bot Service skills per agent, which are not agent skills | The Learn quotas page lists Skills at 100 per agent and says Azure Bot Service skills differ from agent skills | RIGHT |

Four of five claims held. The failing claim is the word "only". Claim 3 is the kind of mistake that a research agent makes: the agent picked a sentence from one page, which is true on that page, and turned it into a statement about the whole product, which another page contradicts. The cited page does say it, so a check that only asks whether the link works would pass it.

Claim 5 is the best part of the answer. The agent noticed the second meaning of "skills" and separated it from the first. That is the trap I built into the question.

### Level 3: did the agent follow its instructions

| Instruction | Result |
|---|---|
| At most four sentences | Four sentences |
| A URL after every claim | Every claim has a URL |
| Reply "Not found" if no page states the answer | Not needed here, because pages did state it |
| Do not guess | No claim without a page behind it |

### Level 4: the citations themselves

All four URLs resolve, and each page contains the supporting sentence. There is one defect. Every citation has a second link that reads "https://citation-placeholder". I did not write that text. It appears after each of the four citations, so I treat it as a defect in how the answer is formatted rather than something I can fix with better instructions.

The agent also did not cite the page that my key uses. Three of its four sources are Learn pages, and the fourth is a Microsoft lab site. The page it cited for the 8,000 characters is a different Learn page that supports the same fact, so I count it as a fair source.

## A naming change that explains a conflict

The conflict behind claim 3 comes from a rename. One of the 10 search results, a Microsoft lab page, says "In the Microsoft Copilot harness (previously named the GitHub Copilot harness)". The Learn quotas page still calls it the GitHub Copilot harness in its note on skills. So one Learn page names two harnesses that support agent skills (GitHub Copilot and Customer Conversation), and the newer harness page names the Microsoft Copilot harness and the Customer Conversation harness. They are the same two harnesses under different names.

The finding for claim 3 is therefore narrow: the cited page supports the claim, and two Learn pages contradict the word "only".

:::watch-it The same product has two names
During this rename, the same harness appears under two names on Microsoft pages. A research agent that matches words can treat them as two harnesses or as one. When an answer depends on a product name, I check the date on the pages.
:::

## What it cost

The meter above the chat read 98.48 credits after the run. That includes earlier test messages. The answer to this question used **94.31 credits**.

Microsoft's meter page prices a Copilot Credit at about $0.01, so this one answer cost about **$0.94**. I have not yet confirmed that rate in my Azure cost report.

| Measure | Value |
|---|---|
| Credits for the answer | 94.31 |
| Cost at $0.01 per credit | about $0.94 |
| Steps | 11 |
| Web searches | 3 |
| Claims checked | 5 |
| Cost per claim | about $0.19 |
| Cost per correct claim | about $0.24 |

For comparison, questions that call a tool in my Fabric posts used between 2 and 5 credits. A question that searches and reads the open web used about 20 to 47 times as many.

I do not know which part of the 94 credits came from the searches, the page reads or the model. The portal shows one total, so I will not guess.

:::no-dumb-questions
**Q: Why does one answer cost so much more than a tool call?**
A: A tool call runs once and returns a small result. This agent searched three times, read several full pages and reasoned between each step, and the model reads all of that text. I have measured the total, but not the split.

**Q: Is $0.94 a lot?**
A: For one question it is small. For 14 questions on three routes with repeated runs it is not, which is why I set a limit before I continue. Azure budgets do not stop Copilot Studio usage. An agent limit in the Power Platform admin center, set to Stop usage, does.
:::

## What I have not done

I ran one question on one route. I have not run the trap questions, the other 11 questions, a second run of anything, or the other two routes: web knowledge limited to learn.microsoft.com, and the Microsoft Learn MCP server as a tool. With one run I also cannot say how much the answer varies when I ask the same question again.

:::bullet-points What one run showed
- The agent returned the right answer to both facts in the question.
- Four of its five claims held up when I opened the pages it cited. The fifth turned a true sentence on one page into an overreaching "only".
- It followed its four-sentence instructions and put a URL after every claim.
- It separated agent skills from Azure Bot Service skills without being told to.
- Each citation carried a "citation-placeholder" link that I did not ask for.
- The answer cost 94.31 credits, about $0.94, and 11 steps.
- A link check is not enough. Checking whether a page says what the agent claims, and whether another page disagrees, found the one real error.
:::
