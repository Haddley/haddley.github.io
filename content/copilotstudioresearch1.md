---
title: "Copilot Studio: What One Question Costs"
description: "One question cost $0.02 on a standard-harness Copilot Studio agent, about $0.03 in DeepSeek Harness with DeepSeek V4.1 Flash, and $0.85 to $0.94 on a Copilot-harness agent. All three answers were right on both facts. A second question cost the Copilot-harness agent a fifth as much, so the gap there was about 8 times."
date: "2026-12-22"
categories: ["AI", "Power Platform"]
tags: "copilot-studio, copilot-credits, deepseek, pay-as-you-go, web-search"
slug: "copilotstudioresearch1"
image: "/assets/images/copilotstudioresearch1/poster.svg"
hidden: false
---

I asked three setups the same question about Copilot Studio. All three gave answers that were right on the two facts that I checked, so the only real difference was the cost of one question:

| Setup | Cost of one question | Where the figure comes from |
|---|---|---|
| **Standard-harness agent** (the older Copilot Studio kind) | **$0.02** (2 credits) | The admin center billed my three published runs at 6.00 credits. Azure shows $0.06. |
| **DeepSeek V4.1 Flash** in DeepSeek Harness | **about $0.03** | Measured on three runs. At peak hours the price doubles, so about $0.06. |
| **Copilot-harness agent** (the newer Copilot Studio kind) | **$0.85 to $0.94** (84.59 and 94.31 credits) | Two Preview runs. The admin center billed my two reruns at 107.06 credits, about 4% more than the meters showed. |

So the standard-harness agent is the cheapest, DeepSeek is a cent or so dearer, and the Copilot-harness agent costs about 27 to 30 times as much as DeepSeek and about 42 to 47 times as much as the standard-harness agent. Two cautions. The standard-harness figure comes from three runs of one question, so a different question may cost more. And the "$0.02" is Microsoft's flat rate of 2 credits for a generated answer, which is what the report billed even though it labels the usage "Classic answer", for a reason that I do not know.

That flat rate is not the whole price for every standard-harness agent. When a reasoning model runs the agent, Microsoft adds 10 credits for every 1,000 billed tokens. Its own illustrative example comes to 141 credits for one follow-up message, or 461 for the same question in a new conversation, before the flat rates are added ([reasoning model billing rates](https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management#reasoning-model-billing-rates), read on 27 December 2026). My agent used "GPT Chat Latest" with deep reasoning off, and I did not test a reasoning model.

A second question cost the Copilot-harness agent 18.3 credits ($0.18) and DeepSeek about $0.024, so the gap there was about 8 times.

:::watch-it Two meanings of "standard harness" in this post
I use the words "standard harness" in two ways, and mixing them up is the easiest way to get lost.

- **What the question was about.** I asked "How many characters can the standard harness's instructions have, and does it support skills?" That is a question *about* the standard harness.
- **What ran the agent.** The first agent that I built, which answered the question, runs *on* the Copilot harness. Later I built a second agent that runs on the standard harness, and I asked it the same question.

So when the post says "the Copilot-harness agent" or "the standard-harness agent", it means the kind of agent that answered, not the topic of the question.
:::

A harness is the program around the model. It sends the model the instructions and the question, runs the tools that the model asks for (here, web searches and page reads), and repeats until there is an answer. Copilot Studio has two:

- **The standard harness** is the older one. Its agents follow a path that the maker defines: topics, knowledge searches and generated answers. Microsoft starts billing after an agent is published.
- **The Microsoft Copilot harness** is the newer one. The model chooses its own steps in a loop of thinking, acting and checking the result. Microsoft bills credits from the moment you start building, so Preview and testing cost money too.

The agent that I built searches the open web for answers about Copilot Studio. I was surprised that my first short answer cost 94.31 credits, nearly a dollar, so I checked what I could. I read what Microsoft documents about how this kind of agent works and how it is billed. I went through every step of the agent's trace. I checked every claim in each answer against the pages that it cited. Then I compared the steps, the answers and the costs across the three setups.

## Which harness the agent runs on

:::watch-it
The agent runs on the Microsoft Copilot harness, not the standard harness. Microsoft's documentation shows this in three ways:

1. Microsoft says agents powered by the Microsoft Copilot harness "use a tab-based surface for building and managing": **Build**, **Preview**, **Evaluate** and **Monitor**. Standard-harness agents are reached through **Open classic experience**. ([About agents powered by the Microsoft Copilot harness](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/overview), [Access standard harness agents](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/switch-experiences))
2. The agent's Build panel offers Skills and Memory. Microsoft's comparison table lists "Skills and memory" as "Not a focus" for the standard harness, and its feature table lists both as "Not supported" there. ([Harnesses in Copilot Studio](https://learn.microsoft.com/microsoft-copilot-studio/harnesses-overview))
3. The agent was an unpublished draft, and Preview still showed credits. Microsoft says standard-harness billing "starts after publishing, unlike the Microsoft Copilot harness, which charges credits from the moment you start building". ([Overview of usage-based billing](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview))

In the Power Platform admin center, these agents show "GitHub Copilot" in the **Harness** column, which is the harness's name before the rename.

I also checked in Copilot Studio. On the home page, the **Agent harness** column for this agent reads "Microsoft Copilot", with the note "This agent runs on the Microsoft Copilot harness. Copilot Credits are used as you create and edit it."

This matters because Microsoft bills the two harnesses differently. The question I asked was about the standard harness, which is a separate thing from the harness that the agent itself runs on.
:::

## The question

I asked the agent this, exactly as typed:

```PROMPT
How many characters can the standard harness's instructions have, and does it support skills?
```

I chose it because it has two facts that I can check, and because the word "skills" is a trap. Copilot Studio uses the word for two different things. Agent skills are instruction packages that some harnesses support. Azure Bot Service skills are a code-based feature of the standard harness. An agent that mixes them up gives a wrong answer that still sounds right.

Before I built anything, I wrote an answer key. For this question it says: up to 8,000 characters, and no agent skills on the standard harness. I wrote it first so that I could not bend it to fit the answer.

## The agent

I created the agent in the Copilot Studio Default environment and named it "Learn research agent (open web". The closing bracket is missing because I mistyped the name, and I left it. The word "research" is only in its name. All that the agent does is search the web and answer a question.

![](assets/images/copilotstudioresearch1/agent-build-tab.jpg)
*The Build tab: four sentences of instructions, one knowledge source and nothing else*

| Setting | Value |
|---|---|
| Harness | Microsoft Copilot |
| Model | Auto |
| Knowledge | Search all websites, which is open web search |
| Tools, skills, connected agents | none |
| Memory | off |

The instructions are four sentences:

```
You answer questions about Microsoft Copilot Studio and related Microsoft products. Research every question on the web. Answer in at most four sentences. After every factual claim, give the URL of the page that says it. If you cannot find a page that states the answer, reply exactly: Not found. Do not guess and do not answer from memory.
```

## What Microsoft says the harness does

Microsoft describes the harness like this:

> "The Copilot harness works toward a goal by reasoning across components such as instructions, knowledge, tools, skills, MCP servers, and connected agents. Nothing is committed in advance—the harness chooses each step at runtime based on available context and previous results rather than following a fixed sequence."
>
> [Microsoft Copilot harness overview](https://learn.microsoft.com/microsoft-copilot-studio/guidance/microsoft-copilot-harness-overview)

That explains the first surprise. I did not write a flow, so the number of steps is not fixed. The harness decides each step after it sees the result of the last one. A few more facts from Microsoft's pages:

- Each user message is a *turn*, and "a turn can include many model calls and tool calls". The agent's instructions and the descriptions of its tools and knowledge go to the model on every call.
- A turn can run for up to 90 minutes, and the agent is steered to wrap up at about 60 minutes. It can make up to 200 tool calls in a turn, and one tool call times out after 120 seconds. These are ceilings, not typical values. ([Agent runtime limits](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/runtime-limits))
- The harness runs code in a sandbox that "has no outbound internet access", so anything that touches the web goes through tools and knowledge.
- Microsoft warns about this very situation: "without optimization, a more capable harness can overwork a simple problem, increasing Copilot Credit consumption and latency without improving the outcome." ([Compare Copilot Studio agent harnesses](https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness))

I did not find a Microsoft page that says what the agent's `web_search` and `browse` tools are, which search service is behind them, how many model calls a turn usually makes, or how long a research turn usually takes.

## Is this the same as Microsoft's Researcher agent?

No. Microsoft 365 Copilot has a prebuilt agent called Researcher, and it is a different product from the agent that I built. I want to keep the two apart, because their costs are not comparable.

- **What Researcher is.** Microsoft describes it as an agent for "complex, multi-step research tasks" that "deliberately spends more time retrieving and analyzing". It "combines a deep-research reasoning model with your work data and the web", and it "may ask clarifying questions". It is "a first-party Microsoft experience" that users cannot remove. ([Get started with Researcher](https://learn.microsoft.com/copilot/manage/researcher-agent), [Researcher FAQ](https://learn.microsoft.com/copilot/manage/faq-researcher), [Employee AI enablement pattern](https://learn.microsoft.com/agents/adoption-patterns/pattern-employee-ai-enablement))
- **What mine is.** A custom agent that I configured with four sentences of instructions and a web knowledge source, running on the Microsoft Copilot harness. It did not ask me any clarifying questions.
- **How they run.** Microsoft documents that agents on the Copilot harness use a reasoning loop of thought, action, observe and decide, and that "the process path isn't defined in advance". Standard-harness agents follow a defined cascade or an explicit plan. ([Understand orchestration patterns](https://learn.microsoft.com/microsoft-copilot-studio/guidance/understand-harnesses)) I did not find any Microsoft page that says Researcher is built on the Copilot harness, so I treat them as two separate things.
- **How they are billed.** Microsoft says that Copilot-harness agents are "Billed for all usage" whatever licence the user has. ([Manage costs for agents powered by the Microsoft Copilot harness](https://learn.microsoft.com/power-platform/admin/manage-usage-microsoft-copilot-harness)) A Microsoft Q&A answer, which is a community answer and not official documentation, says that Researcher "is included with the Microsoft 365 Copilot license". ([Copilot Researcher, Microsoft Q&A](https://learn.microsoft.com/answers/a/12274716)) So my $0.94 is not what a licensed user pays to run Researcher.

## The run, step by step

I typed the question into Preview with Debug mode on. The agent showed "11 items complete" above its answer, and I expanded every step that I could. I did not time it with a clock, but it took about 45 to 60 seconds while I watched.

![](assets/images/copilotstudioresearch1/question-and-first-search.jpg)
*The question, the 11 steps, and the first web_search expanded*

The trace alternates between a thought, which is the agent's reasoning in plain words, and a tool call. Only two tools appear. **web_search** returns ranked results with short snippets. **browse** reads whole pages, but only pages that a search has already returned, and it counts every page against a budget. I confirmed that from the tool's own description.

![](assets/images/copilotstudioresearch1/browse-tool-description.jpg)
*The browse tool description: it reads only pages that web_search returned*

| Step | What the agent did |
|---|---|
| 1 | Searched for "Copilot Studio standard harness instructions character limit skills support". Ten results came back in 671 ms: Microsoft Learn, Microsoft lab pages, a blog, a community post and two third-party sites. |
| 2 | Ran two events in parallel. It browsed the "Standard harness overview" page (275 ms) and ran a second search comparing the harnesses. |
| 3 | Browsed two Learn pages, "Compare Copilot Studio agent harnesses" and "Harnesses in Copilot Studio". It had the skills answer but not yet the 8,000-character figure. |
| 4 | Noticed that the quotas page lists "Skills 100 per agent", decided that these are Azure Bot Service skills and not agent skills, and browsed the quotas and instructions pages. |
| 5 | Looked for an official Microsoft page for the 8,000 characters. It ran several more searches and browsed more pages until it found one. |
| 6 | Wrote a four-sentence answer with a URL after each claim. |

![](assets/images/copilotstudioresearch1/thought-process-and-parallel-steps.jpg)
*The thoughts between tool calls, and the parallel step expanded into a browse and a web_search*

Three details in the trace are worth knowing:

- The first result shows a budget of 20 searches and 15 browsed pages for the turn.
- Every result arrives with a notice that it is "untrusted external web content" to report on and never to follow as instructions. A block of grounding guidance tells the model to prefer official sources, to corroborate important claims, and to disclose disagreements between sources.
- The 8,000-character figure was the slow part. The agent held out for a Microsoft page, although a community post and two third-party sites had mentioned the limit in the first search.

![](assets/images/copilotstudioresearch1/browse-input-quotas-and-instructions-pages.jpg)
*The thought about the two kinds of skills, and the browse call that read the quotas page*

Some later steps would not expand in the portal, so I cannot give an exact count of searches or pages read. I could read the text of three searches and trace six browsed pages.

## How long it takes

The run took about 45 to 60 seconds while I watched. The tools themselves were quick: the first search returned in 671 ms and the first page read in 275 ms. Those are single samples, but they suggest that most of the time went on the model thinking between calls. The portal does not show model time, so that is my guess.

Microsoft documents the limits above, but I did not find a typical duration for a research turn.

## What it cost

:::brain-power Before the numbers
How many credits would you expect one short web research answer to cost? Microsoft's example for a classic answer is 1 credit, and for a generative answer 2 credits. Write down a guess.
:::

The answer to my question cost **94.31 credits**, which is about $0.94 at $0.01 a credit. That is the figure that I recorded for the answer alone. The meter above the chat read 98.48 credits after the run, which is about $0.98, and it includes earlier test messages. The screenshots show only the 98.48 figure, so the Monitor page is the place to confirm the final number.

![](assets/images/copilotstudioresearch1/pilot-q1-open-web.jpg)
*The answer, its citations and the credit meter*

Here is what I learned about that number:

- **It is an estimate.** Microsoft calls the Preview figures "near-real-time approximations" and says "the final, accurate number is reflected in Monitor within a few hours." I have not yet checked Monitor for this run. ([Understand estimated credit usage](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-understand-display))
- **Testing is billed.** For this harness, creating, previewing and testing an agent all consume credits. Microsoft says the charges "cover large language model (LLM) tokens, tools such as knowledge and Model Context Protocol (MCP) tools, and the harness itself". ([Overview of usage-based billing](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview))
- **A credit is worth $0.01.** Microsoft states "Copilot Credits cost $0.01 per credit" on [a Fabric page](https://learn.microsoft.com/fabric/enterprise/copilot-credits-workspaces), so 94.31 credits is about **$0.94**.
- **Microsoft's own estimate is higher.** Microsoft publishes estimated ranges for this harness: 100 to 300 credits for a light task, 300 to 500 for a medium one and more than 500 for a heavy one. A light task "leverages a handful of knowledge sources for a light reasoning scenario like a summary, usually resulting in one short deliverable". My 94.31 credits is just under the light range. ([Overview of usage-based billing](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview))

So the cost is about what Microsoft says a light task costs on this harness. What surprised me was my expectation, not the meter. The standard harness bills a generative answer at 2 credits and an agent action at 5 credits ([Billing rates and management](https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management)). Those rates do not apply to this harness, but they are the numbers that I had in my head. The answer cost about 47 times a standard-harness generative answer.

I cannot say how the 94 credits split between the model, the searches, the page reads and the harness. Microsoft says an administrator can download a report by agent, feature, model and tool. I downloaded the agent-level report (30 days). For this agent it has one row: feature "Process Agent", channel `pva-studio` (the Preview pane in Copilot Studio), 98.48 billed credits and 0 non-billed. The model and tool columns were empty, so the report does not split the credits by model or by search.

### I reran both agents with the same question

I doubted my own numbers, so on 22 December I asked both agents the original question again, word for word.

**Copilot harness, second run.** I opened a new Preview chat. The meter above it read 0 credits before I typed. After the answer it read **84.59 credits, about $0.85**. That is the answer alone, with no earlier test messages mixed in, so it is a cleaner figure than the first run. The run took under a minute: two searches, a page read, then the answer. The answer was right on both facts. It said it could not find a Learn page that states the 8,000-character limit, and cited a GitHub issue and a community thread for it. It said that the standard harness lists skills as "Not a focus", and that the standard harness's 100 "skills" are Azure Bot Service skills and not the instruction-based agent skills. It did **not** make the "only" mistake that the first run made. It still put a "citation-placeholder" link after every citation.

So two runs of the same agent cost 94.31 and 84.59 credits, which is a spread of about 11%. That is a small sample, but the cost is not a fluke.

**Standard harness, one more run.** I asked the standard agent the same question in its test chat. It answered in about 10 seconds: 8,000 characters, no instruction-based agent skills on the standard harness, and the standard harness supports the older Azure Bot Service skills. That is right on both facts. The test chat showed no credit meter. It showed "Completed in 0.75s. Consuming 7 tokens", which is about the knowledge search only, so I cannot read a cost from it.

**What I could see of the bill.** I do not have a Microsoft 365 Copilot licence, and my Default environment is linked to a pay-as-you-go billing plan. I downloaded the Power Platform admin center's agent-level credit report. It lists the Copilot-harness agent with **98.48 billed credits** and 0 non-billed, which is exactly what the Preview meter read for my first session. So for that session the Preview estimate and the billed figure agree. I checked again later on 22 December. The admin center's Agents page, set to month to date, now lists the agent at **107.06 billed credits**, 100% billed, all under the feature "Process Agent" on the channel `pva-studio`. My two reruns read 84.59 and 18.3 credits in the Preview meter, which adds up to 102.89, so the billed figure is 4.17 credits (about 4%) higher than the meters. I cannot say where that difference comes from. It may be extra test messages that I sent and did not record. The summary page's top-agents card shows **205.54 credits** for the same agent, which is exactly 98.48 plus 107.06, so I read it as the first session plus the reruns. That is about $2.06 at $0.01 a credit. On 26 December the Agents page has a second row, for the standard-harness agent ("Total Agents 2"): **6.00 billed credits**, 100% billed. The agent-level report for the last 30 days lists the same 6 credits, with the feature "Classic answer" on the DirectLine channel, which is how the demo website talks to the agent. I ran three published runs, so that is 2 credits a question. The page still says that it was refreshed on 22 December, so I cannot tell when the row appeared, and I do not know why the report says "Classic answer" when Microsoft's rate of 2 credits is for a generative answer. The summary card for pay-as-you-go credits still shows 0, which I cannot explain. Azure Cost Management, which shows what is billed, has Microsoft Copilot Studio at $16.11 for 23 November to 22 December on my billing account. That total includes earlier agents. On 30 November, the day of my first run, Azure shows exactly **$0.98** on the Copilot Studio resource group, and 98.48 credits at $0.01 is $0.98. So the dollar charge matches the billed credits to the cent. I checked again on 23 December. The agent-level report was identical to the one from the day before, and Azure had no Copilot Studio charge in December. On 26 December Azure shows Microsoft Copilot Studio at **$1.17** for December on the Copilot Studio resource group: **$1.11 on 22 December** and **$0.06 on 23 December**. The $0.06 matches the standard agent's 6.00 credits to the cent. The $1.11 is four cents more than 107.06 credits at $0.01, and I cannot explain the four cents.

:::no-dumb-questions
**Q: Is it really 30 times more than DeepSeek?**
A: On this question, the Copilot-harness run cost about 27 to 30 times the DeepSeek run per question, and I measured both. I do not think that the number is impossible, but I cannot split the credits into model, search and harness, and I did not find the token rate for this harness. DeepSeek V4.1 Flash is one of the cheapest models on offer, and my three runs cost about $0.031 each in tokens. A Copilot Credit is a price for the whole service, not a cost of tokens, so the two figures are not the same kind of number.
:::


:::no-dumb-questions
**Q: Does testing in Preview cost real money?**
A: For this harness, yes. Microsoft says building, testing and evaluating all consume credits, and it is not covered by a Microsoft 365 Copilot licence.

**Q: Can I limit the spend?**
A: An administrator can set a monthly limit for an agent in the Power Platform admin center, with **Stop usage** turned on. Azure budgets send alerts but do not stop Copilot Studio usage.
:::

## The same question with DeepSeek V4.1 Flash in DeepSeek Harness

I wanted to see what the same job looks like in a different harness with a cheap model. I used [DeepSeek Harness](/posts/deepseekharness/), a developer-preview tool that I have used in earlier posts.

- **Model:** `deepseek-flash`. DeepSeek's pricing page says "It is now served by DeepSeek-V4.1-Flash-1214". I used High reasoning effort.
- **Task:** The same four sentences of instructions and the same question, sent as one task. The harness takes only a task, so the instructions went in as text.
- **Tools:** `web_search` and `bash`. There was no skill, no MCP server and no files in the folder. DeepSeek Harness has no `browse` tool in this setup, so the model read pages with `curl` and short Python scripts.
- **Runs:** Three runs at the same time on my Mac, on Monday 21 December at 18:53 UTC, which is an off-peak hour for DeepSeek.
- **Search:** The harness's `web_search` tool sends each query to DeepSeek as a separate model call that uses DeepSeek's server-side search. The plugin's own README says "one search costs a complete model turn in latency and tokens".

The steps in a typical run were these:

1. The model sends a `web_search` call with three or four queries at once.
2. DeepSeek runs each query as its own model call and returns the sources.
3. The model searches again with narrower queries.
4. The model runs `curl` to download the Learn pages that it wants, and then runs a Python script to strip the HTML and print the sentences that mention "8,000" or "skills".
5. It repeats steps 3 and 4 until it has the facts, and then writes the answer.

| Run | Seconds | Model steps | web_search calls (search requests) | bash calls | Sentences | Cost of the model steps |
|---|---|---|---|---|---|---|
| A | 54.9 | 10 | 7 (16) | 8 | 4 | $0.0053 |
| B | 66.1 | 20 | 4 (10) | 19 | 4 | $0.0128 |
| C | 49.8 | 13 | 3 (8) | 11 | 3 | $0.0063 |

The harness does not log what the search calls cost, so I measured them. I sent only the harness's search requests through a small program on my own computer, which forwarded each one unchanged to DeepSeek and recorded the usage figures in each response. It did not record headers or keys. Across the three runs, the 34 search requests used 307,856 input tokens, 71,936 cached input tokens and 37,470 output tokens. At DeepSeek's off-peak Flash prices that is **$0.069**. Each search request took between 3 and 11 seconds, and the median was 4.6 seconds.

DeepSeek's pricing page lists Flash at $0.15 per million input tokens (cache miss), $0.003 (cache hit) and $0.60 per million output tokens off-peak. Peak prices are double. The page also says that since 18 November the search tool calls are not billed separately, and that their results are billed as model tokens.

Added together, the three runs cost **$0.093**, which is about **$0.031 per run**. About three quarters of that went on the search calls and about a quarter on the model's own steps.

### The same question in the DeepSeek Harness web app

The numbers above come from headless runs, which print only text. For readers who want to see what the harness looks like, I also asked both questions twice in the DeepSeek Harness web app (`dsh web`) on 22 December, in an empty workspace. The screenshots below are from the first pair of runs. I used DeepSeek-V4-Flash with High reasoning effort and sent the same instructions and question as one message.

![](assets/images/copilotstudioresearch1/deepseek-web-q1-prompt.jpg)
*The instructions and question 1 typed into a new session, with DeepSeek-V4-Flash and High effort selected*

![](assets/images/copilotstudioresearch1/deepseek-web-q1-answer.jpg)
*Question 1: the steps, the four-sentence answer with Microsoft Learn links, and the footer with steps, time and tokens*

The answer was right on both facts: 8,000 characters and no skills on the standard harness. The app reported **47 seconds**, 6 steps, 191K input tokens at an 86% cache hit and 1.5K output tokens.

![](assets/images/copilotstudioresearch1/deepseek-web-q1-trajectory.jpg)
*The Trajectory tab: each model step, tool call and search in order, with a timeline across the top*

![](assets/images/copilotstudioresearch1/deepseek-web-q2-answer.jpg)
*Question 2: the answer and the footer*

![](assets/images/copilotstudioresearch1/deepseek-web-q2-trajectory.jpg)
*Question 2: the Trajectory tab*

Question 2 took **23 seconds**, 4 steps, 123K input tokens at an 82% cache hit and 1.7K output tokens. It got the main point right: no for the standard harness and yes for the Microsoft Copilot harness. But it ended with a mistake. It quoted "runs from the agent's test chat and test runs in the flow designer aren't billed" from Microsoft's cost page as if that applied to Copilot-harness agents. That sentence is about agent flows, in a table row of its own. A reader who stopped at the last sentence would think that Copilot-harness test chats are free.

I ran a second pair a few minutes later, and a third pair at 17:12 New Zealand time, which is 04:12 UTC and outside DeepSeek's peak windows. All six runs were in new sessions:

| Web app run | Seconds | Steps | Input tokens (cache hit) | Output tokens | Answer |
|---|---|---|---|---|---|
| Question 1, first | 47 | 6 | 191K (86%) | 1.5K | Right |
| Question 1, second | 25 | 5 | 138K (86%) | 1.4K | Right |
| Question 2, first | 23 | 4 | 123K (82%) | 1.7K | Right, with a misattributed quotation at the end |
| Question 2, second | 16 | 4 | 92K (92%) | 1.3K | Right in the body, wrong in the first line |
| Question 1, off-peak | 55 | 8 | 321K (89%) | 2.0K | Right, with the Azure Bot Service skills point |
| Question 2, off-peak | 10 | 3 | 70.8K (91%) | 0.7K | Right and clear |

![](assets/images/copilotstudioresearch1/deepseek-web-q2-second-run-answer.jpg)
*Question 2, second run: the first line says "no" for both harnesses, and the rest of the answer says that the Microsoft Copilot harness does consume credits*

The second run of question 2 opens with "No for the standard harness; no for the Microsoft Copilot harness, the answers differ". The two "no" answers contradict the word "differ", and the rest of the answer, including the last sentence, says correctly that the Copilot harness does consume credits. A reader who stopped at the first line would get it wrong. The same question gave a differently flawed answer the first time, so the model is not steady on this one. The time moved from 47 to 25 seconds on question 1 for the same prompt, so I would not quote any single web-app run as typical.

![](assets/images/copilotstudioresearch1/deepseek-web-offpeak-q1-answer.jpg)
*Question 1, off-peak run: the answer says the standard harness allows 8,000 characters and separates agent skills from Azure Bot Service skills*

![](assets/images/copilotstudioresearch1/deepseek-web-offpeak-q2-answer.jpg)
*Question 2, off-peak run: a short, correct answer in 10 seconds*

The off-peak runs were right. The question 1 answer did not say "no" to skills in one word. It said that agent skills belong to the Microsoft Copilot and Customer Conversation harnesses, that the standard harness lists skills as "Not a focus", and that the standard harness supports only the older Azure Bot Service skills. That is the distinction the question was built to test, and it got it. The question 2 answer was the cleanest of the three: it said no for the standard harness and yes for the Copilot harness, with no contradictions and no misattributed quotation.

These web-app runs are not directly comparable with my measured runs, for three reasons:

- **Different setup.** The web app loads my own profile, so the model also loaded a Microsoft Foundry skill and used the Microsoft Learn search tool. My headless runs had skills and MCP servers switched off.
- **Peak prices for four of the six.** I ran the first four between 14:13 and 14:20 New Zealand time, which is 01:13 to 01:20 UTC, inside DeepSeek's peak window, where prices are double. The last two ran at 17:12 and 17:13, outside it.
- **Searches are not in the footer.** The footer counts the model's own steps, not the search calls, which the harness does not log. From the footer's token counts at peak prices, the model steps cost between about 0.4 and 1.1 cents a run. At off-peak prices, the two latest runs cost about **0.7 cents** for question 1 (321K input tokens at an 89% cache hit, and 2.0K output) and about **0.2 cents** for question 2. The searches would add to all of these.

So I report these web-app runs as illustrations. I did not add them to the measured costs.

## The same question on the standard harness

The question was about the standard harness, so I also built an agent on it. I did this in my Copilot Studio Default environment. I chose **Agent (Standard)** under "Explore what else is possible with agents".

- **Name:** "Standard research agent (open web)". My first choice was too long for the 42-character limit that Microsoft documents.
- **Instructions:** The same four sentences, 339 characters. The editor shows a counter of "339/8000", which is the limit that the question asks about.
- **Knowledge and tools:** None added. **Web Search**, "search all public websites", was already enabled. There were no topics, tools or skills.
- **Model and orchestration:** The picker showed "GPT Chat Latest (Nov 2026)". Settings, Generative AI, shows generative orchestration set to "Yes" and deep reasoning off.
- **First run:** One question in the test chat, on 22 December at 9:19 AM.

![](assets/images/copilotstudioresearch1/standard-harness-answer.jpg)
*The standard-harness agent: the activity map on the left and its answer on the right*

In the test chat it finished within about 5 to 10 seconds. My checks were 5 seconds apart, and it was still working at the first. The activity map shows what it did:

1. It ran a knowledge search for "Microsoft Copilot Studio standard harness instructions character limit".
2. It ran a second search for "Does Microsoft Copilot Studio standard harness support skills?". The question had been split in two, with one search for each half.
3. Between them it read three sources and wrote the answer. They were a Microsoft Copilot Agents Labs page, a Learn page and the Learn quotas page. A Power Platform community thread was also in the sources.

![](assets/images/copilotstudioresearch1/standard-harness-execution.jpg)
*The execution summary at the end of the activity map*

The execution summary says "The knowledge retrieval completed with status Completed in 0.95s. Consuming 7 tokens." I do not know what the 7 tokens refer to, and the test chat showed no credit figure. Microsoft says that on the standard harness "Billing starts after publishing", so a test-chat run gives no billed figure.

### Publishing it and asking again

To get a billed figure, I published the agent for myself and asked the question through a channel. That took more steps than I expected:

1. **Publishing worked.** It published at 9:32 AM, with no licence or capacity error.
2. **Both Microsoft channels were blocked for my account.** The agent used Microsoft sign-in, which allows only the Microsoft 365 and Teams channels. In Microsoft Copilot I was signed in as "Copilot Chat (Basic)", and the page said "Copilot Chat isn't available". Teams in the browser stayed on its loading screen.
3. **I switched the agent to no authentication for four minutes.** The other authentication options were disabled while the Microsoft 365 channel was connected, so I removed that channel, which I had added. I then set "No authentication" and republished at 10:36 AM. Copilot Studio warned that "anyone with access to the agent will be able to use it without having to sign in". I used the demo website to ask the question three times, in three new conversations. At 10:40 AM I switched back to Microsoft sign-in and republished, and the demo website option disappeared.
4. **The agent answered within about 10 to 15 seconds each time.** Run 1 was done at 10 seconds, run 2 between 8 and 13 seconds, and run 3 between 10 and 15 seconds. My checks were 5 seconds apart.
5. **Monitor showed 0 credits straight afterwards.** Its default range ended on 21 December, and Microsoft says Monitor "is updated a few times a day", so the figure is not there yet.

## The answers

I asked one question, the same every time. I ran it in three harnesses:

| Harness | Runs | Answers |
|---|---|---|
| Microsoft Copilot harness (my Copilot Studio agent) | 1 | 1 |
| Standard harness (a second Copilot Studio agent) | 4 (1 in the test chat, 3 published) | 4 |
| DeepSeek Harness with V4.1 Flash | 3 | 3 |

I ran DeepSeek Harness three times because it costs cents a run and the answer can change from run to run. I ran the Copilot-harness agent once, and the standard-harness agent four times. I call the DeepSeek runs A, B and C, and the standard-harness runs S1 to S4. Here is each answer, word for word. I have changed nothing except the layout.

### Copilot Studio agent (Microsoft Copilot harness)

```
For agents built on the standard harness, the instructions can be up to 8,000 characters long (https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)[1](https://citation-placeholder). Standard harness agents don't support agent skills, because skills are only available on the Microsoft Copilot harness (https://microsoft.github.io/agent-academy/recruit-nextgen/06-add-skills/)[2](https://citation-placeholder). Microsoft's harness comparison table lists "Skills and memory" as "Not a focus" for the standard harness (https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview)[3](https://citation-placeholder). The standard harness does allow up to 100 Azure Bot Service skills per agent, but these are a separate, code-based feature, not agent skills (https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas)[4](https://citation-placeholder).
```

Both facts are right. The second sentence says skills are "only available on the Microsoft Copilot harness", which is the overreach. The last sentence separates the two kinds of skills. Every citation carries an extra "citation-placeholder" link.

### Copilot Studio agent (standard harness), run S1, in the test chat

```
Microsoft Copilot Studio — Standard Harness

Instruction limit: 8,000 characters. https://community.powerplatform.com/forums/thread/details/?threadid=3209f71b-b9b0-f011-bbd3-000d3a112eaa
Skills support: Yes, but only Azure Bot Service skills, not the newer instruction-based Agent Skills (SKILL.md). https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas
Maximum skills: 100 per agent. https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas

For instruction-based Agent Skills, you need the Microsoft Copilot harness instead. https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/microsoft-copilot-harness-overview
```

Both facts are right, and it is the clearest answer on the trap in the question. It says that the standard harness supports Azure Bot Service skills and not the newer agent skills. It cites a community forum thread for the 8,000 characters and not a Learn page. It answers in four short lines in a list, not in sentences. It does not say that skills exist "only" on the Microsoft Copilot harness, but it also leaves out the Customer Conversation harness.

### Copilot Studio agent (standard harness), run S2, published

```
Instruction limit: The standard harness supports up to 8,000 characters in its instructions field. Source: https://github.com/microsoft/vscode-copilotstudio/issues/51
Skills support: The standard harness does not support instruction-based agent skills, but it does support Azure Bot Service skills, with a limit of 100 per agent. Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas
```

### Copilot Studio agent (standard harness), run S3, published

```
Instruction limit: Up to 8,000 characters, based on a reported Copilot Studio limit. https://learn.microsoft.com/en-us/answers/questions/4419038/copilot-studio-instructions-issues
Skills: The standard harness supports Azure Bot Service skills, with a maximum of 100 skills per agent. These differ from the instruction-based agent skills available in other harnesses. https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas
```

### Copilot Studio agent (standard harness), run S4, published

```
Instruction limit: 8,000 characters. Source: https://community.powerplatform.com/forums/thread/details/?threadid=3209f71b-b9b0-f011-bbd3-000d3a112eaa
Skills support: Yes, the standard harness supports Azure Bot Service skills, with a limit of 100 skills per agent. Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas
Important distinction: Azure Bot Service skills differ from the instruction-based agent skills available in the Microsoft Copilot harness. Source: https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas
```

All three published answers are right on both facts, and each separates Azure Bot Service skills from the newer agent skills. None says that skills exist "only" on the Microsoft Copilot harness. The 8,000 characters came from a different source each time: a community forum thread, a GitHub issue about the Visual Studio Code extension, and a question on Microsoft Q&A. All of them open and mention 8,000, but none is a Microsoft Learn page that states the limit.

### DeepSeek Harness, run A

> Agents on the standard harness can have instructions of up to 8,000 characters (the name allows up to 42 and the description up to 1,024) ([Create and delete agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)). The harness comparison lists skills and memory for the standard harness as "Not a focus" ([Harnesses in Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview)). Instruction-based agent skills are documented for agents powered by the Microsoft Copilot harness and the Customer Conversation harness, not the standard harness ([Skills overview for agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/skills-overview)). Standard harness agents can instead be extended with Azure Bot Service skills, described as a code-based way to extend the capabilities of an agent in the standard harness ([Quotas and limits](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas)).

Both facts are right. It never says plainly "no" to skills, but it says that agent skills are documented for other harnesses, and it separates Azure Bot Service skills. It does not make the "only" mistake.

### DeepSeek Harness, run B

> In Copilot Studio's standard harness, an agent's instructions can have up to **8,000 characters** (with name up to 42 and description up to 1,024) ([Create and delete agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)). **Skills are not supported on the standard harness** — the feature comparison table marks Skills as "Not supported" for the standard harness and "Supported" only for Microsoft Copilot harness agents ("GH agents only") ([About agents powered by the Microsoft Copilot harness](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/overview)). The harness comparison table agrees: "Skills and memory" is "Yes" for the Microsoft Copilot and Customer Conversation harnesses but "Not a focus" for the standard harness ([Harnesses in Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview)). Consistently, the skills documentation addresses only agents powered by the Microsoft Copilot harness and the Customer Conversation harness ([Skills overview for agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/skills-overview)).

Both facts are right. It says skills are "Supported" only for Microsoft Copilot harness agents, and then says the Customer Conversation harness supports them too. It does not mention Azure Bot Service skills.

### DeepSeek Harness, run C

> The standard harness's instructions can have up to 8,000 characters ([Create and delete agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)). It does not support skills: the harness comparison table lists Skills as "Not supported" for the standard harness and supported only in the Microsoft Copilot harness ([About agents powered by the Microsoft Copilot harness](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/overview)). The legacy "Azure Bot Service skills" mentioned for the standard harness are a separate, code-based extension, not the instruction-based agent skills ([Quotas and limits](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas)).

Both facts are right, and it is the shortest answer, with three sentences. It says skills are supported "only in the Microsoft Copilot harness", which is the same overreach. It also calls Azure Bot Service skills "legacy", which the page does not say.

## Comparing the results

I opened every page that each answer cited and checked each claim against it.

| Check | Copilot harness agent | Standard harness agent | DeepSeek run A | Run B | Run C |
|---|---|---|---|---|---|
| Up to 8,000 characters | Right | Right | Right | Right | Right |
| No agent skills on the standard harness | Right | Right, and states it exactly | Right, by implication | Right | Right |
| Separates Azure Bot Service skills | Yes | Yes | Yes | Not mentioned | Yes |
| Says agent skills exist "only" on the Microsoft Copilot harness | Yes | No | No | Yes | Yes |
| Every cited URL opens | Yes | Yes | Yes | Yes | Yes |
| Four sentences or fewer | Yes | Four short lines | Yes | Yes | Yes |
| Source for the 8,000 characters | Learn | A community forum thread | Learn | Learn | Learn |
| Extra links I did not ask for | "citation-placeholder" after every citation | None | None | None | None |

All eight answers (one from the Copilot harness, four from the standard harness and three from DeepSeek) found both facts. Four of them cited the same Learn page for the 8,000 characters. The four standard-harness runs cited a community thread twice, a GitHub issue and a Microsoft Q&A question instead. On the asked facts I could not tell any of them apart.

The standard-harness agent was the most consistent on the trap. In all four runs it said that the standard harness supports Azure Bot Service skills and not the newer agent skills. Its weak point is its sources: in four runs it never cited the Learn page that states the limit, although the page that it did cite for skills is Learn's quotas page.

The Copilot-harness agent and two of the three DeepSeek runs made the same mistake. The Copilot Studio agent wrote that skills are "only available on the Microsoft Copilot harness". Runs B and C said the same thing. That is true of one page's comparison table, but another Learn page shows that the Customer Conversation harness supports skills too. Run A and all four standard-harness runs did not make it. A check that asks only whether the link works would pass all of these answers.

The DeepSeek runs varied. The model steps cost between $0.005 and $0.013, and each run read different pages. In an earlier set of three runs with the same settings, one answer cited a Learn address, `/microsoft-copilot-studio/quotas`, that returns "404 Content not found". The real page is `requirements-quotas`. A fast, cheap model still needs its citations checked.

:::watch-it The same mistake appears in both
The Copilot-harness agent and two of three DeepSeek runs turned a true sentence on one page into a claim about the whole product. The word "only" is the part that fails. If I automate this kind of research, I would check for words such as "only", "always" and "never" first.
:::

## Comparing the costs

| | Copilot harness agent | Standard harness agent | DeepSeek Harness with V4.1 Flash |
|---|---|---|---|
| Runs counted | 2 | 1 test chat and 3 published runs | 3 |
| Time | about 45 to 60 seconds (watched) | about 5 to 15 seconds in four runs (checked every 5 seconds) | 50 to 66 seconds (timed) |
| Steps | 11 trace items | 2 knowledge searches, then the answer | 10 to 20 model steps |
| Cost | 94.31 credits, about $0.94, then 84.59 credits, about $0.85 on a fresh chat (Preview meter; the first session meter read 98.48, which the admin center report also lists as billed; the two reruns read 102.89 on the meters and were billed 107.06) | 6.00 billed credits for three published runs, so 2.00 credits, about $0.02, a question. Azure shows $0.06 on 23 December. Test chat is not billed, and Monitor showed 0. I cannot see its tokens. | $0.093 for three runs, about $0.031 each |
| What the price covers | Microsoft says tokens, tools and the harness | Microsoft's rate for a generative answer is 2 credits | Model tokens, including the search calls |

The standard-harness cost is 2 credits, which is $0.02, a question. That comes from the admin center, which billed my three published runs of one question at 6.00 credits. It is the same as Microsoft's rate for a generative answer, so the two knowledge searches did not add anything that I could see. The report calls the feature "Classic answer", and I do not know why. It is one question, so I cannot say what other questions would cost.

The Copilot-harness runs cost about 27 to 30 times as much as DeepSeek **per question** ($0.85 and $0.94 against $0.031), and about 42 to 47 times as much as the standard-harness agent ($0.02). That is the cost of one more question on a system that is already set up. It is not the whole story, because Microsoft's side has costs that come before the first question. DeepSeek's prices also double at peak hours, which are 01:00 to 04:00 and 06:00 to 10:00 UTC on weekdays. At those hours a run would cost about 6 cents, and a Copilot Studio run would still cost about 14 to 15 times as much per question.

### What you pay for before the first question

Microsoft's pages say the following about licences and billing:

- **Credits need a way to pay.** Microsoft says credits come "through pay-as-you-go meters, prepurchase plans, and Copilot Credit prepaid pack subscriptions". Pay-as-you-go bills each credit at $0.01 through an Azure subscription that is linked to the environment, so it needs an Azure subscription. A prepaid pack is a tenant licence that gives 25,000 credits a month. ([Licensing for agents powered by the standard harness](https://learn.microsoft.com/microsoft-copilot-studio/billing-licensing), [Use Copilot Studio capacity packs](https://learn.microsoft.com/copilot/implement/copilot-capacity-packs))
- **A pack is a fixed cost.** A search of Microsoft's pricing pages gave $200 a month, billed annually, for one pack. I have not opened the pricing page myself, so check it before you budget. A pack costs the same whether or not you use the credits. At 94.31 credits a question, 25,000 credits cover about 265 questions, so a pack that is used in full works out at about 75 cents a question, which is still about 24 times what DeepSeek cost. At low volume, pay-as-you-go is cheaper than a pack, and the $0.94 stands.
- **Makers.** For the Microsoft Copilot harness, Microsoft says "You don't need an individually assigned Copilot Studio user license to access the Microsoft Copilot harness experience. Creating agents depends on the applicable Copilot Studio and environment permissions." ([About agents powered by the Microsoft Copilot harness](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/overview#access-permissions-and-billing)) The longer list of licences that I first wrote here, such as a free user licence that needs a pack, a pay-as-you-go users group and a trial licence, comes from the standard-harness licensing page. It does not describe this harness.
- **End users: internal people who are signed in.** For this case, three Microsoft pages combine to give an answer:
  - *Who pays.* Microsoft says that Copilot-harness usage is "Billed for all usage" whatever licence the user holds, and that the "No charge" inclusion for Microsoft 365 Copilot users "doesn't apply to agents powered by the Microsoft Copilot harness". The environment's credits pay for every question, so nobody needs a licence in order to pay. A Microsoft 365 Copilot licence does not make the agent cheaper. For standard-harness agents the inclusion exists, but it has conditions: the user must be licensed, the agent must run with the signed-in user's identity, some usage such as computer-using agents is excluded, and Microsoft says that "Usage is limited to fair usage limits". Microsoft does not define that phrase on the billing page. For Copilot Chat, Microsoft says that fair use limits "can vary throughout the day", that "Admins can't view or adjust them" and that it does not publish specific limits. ([Partner Center announcement](https://learn.microsoft.com/partner-center/announcements/2026-november#copilot-chat-limits-for-users-without-a-microsoft-365-copilot-license)) I found nothing that says what happens when a licensed user reaches the limit on an included agent. ([Manage costs](https://learn.microsoft.com/power-platform/admin/manage-usage-microsoft-copilot-harness), [Billing rates and management](https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management))
  - *Who can get in.* Microsoft's table of agent access by user type says that a user with the Microsoft 365 Copilot add-on licence has "full access". A user in a tenant with pay-as-you-go billing "can access Copilot Chat and agents without a full Copilot license". A Microsoft 365 user with neither "might see Copilot Chat entry points in some apps, but access is limited or disabled depending on tenant configuration". Web search as a knowledge source is available to all three. ([Agent capabilities and licensing models](https://learn.microsoft.com/plugins/prerequisites#agent-capabilities-and-licensing-models))
  - *How they sign in.* For sharing through Microsoft 365, the agent must use "Authenticate with Microsoft" and be published to Teams and Microsoft 365 with "Make agent available in Microsoft Copilot" turned on. ([Share agents with other users and makers](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/authoring-share-agent)) The channels are Microsoft Copilot and Teams personal chats. SharePoint is not supported. ([Available channels](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/publication-channels-overview))

  So for internal users who are signed in, and an agent that uses only public web search, **no per-user licence is needed, as long as the tenant has billing for Copilot Credits turned on**. Without that billing, users with no Copilot licence may find access limited or disabled. A Microsoft 365 Copilot licence changes which knowledge the agent can use, such as email and Teams messages, and does not change the credit charge. I have not tested it with a user who has no Copilot licence, and Microsoft has no single sentence for this exact case, so a test would confirm it.
- **What I saw in my own tenant.** I published the standard-harness agent to the Microsoft 365 and Teams channel, for myself only. Publishing worked, and I saw no licence or capacity error. When I opened the agent in Microsoft Copilot, I was signed in as "Copilot Chat (Basic)", and the page said "Copilot Chat isn't available. You can still use Search and Apps." So in this tenant, a signed-in internal user with no Copilot licence could not reach the agent through Microsoft Copilot. I do not know the exact cause. It matches Microsoft's statement that such users have access "limited or disabled depending on tenant configuration", and it suggests that billing for Copilot Chat is not turned on here. Teams in the browser did not finish loading, so I could not test that route.

![](assets/images/copilotstudioresearch1/copilot-chat-not-available.jpg)
*Microsoft Copilot for a user with Copilot Chat (Basic): "Copilot Chat isn't available"*
- **What Researcher needs instead.** Researcher is part of the Microsoft 365 Copilot experience, so each user needs that licence. Microsoft's licensing guidance, as read by a web fetch tool because I could not open the page myself, lists Microsoft 365 Copilot at $30 per user per month. ([Microsoft Copilot Studio licensing guidance](https://www.microsoft.com/licensing/guidance/Microsoft-Copilot-Studio))

On the DeepSeek side I paid no licence. I paid DeepSeek by the token, and I used a Mac and my own time to set up the harness. That is a real cost, but it is not a fee to a vendor.

Both sides also leave something out:

- **What the Copilot Studio credits buy.** The credits pay for a managed service: an environment, publishing channels, sign-in, an administrator who can set limits, a monitor page and evaluations. I measured only the consumption.
- **What the DeepSeek price leaves out.** I ran the harness on my own Mac, and it is a developer preview. I set it up myself. It has none of the administrator controls, such as agent limits or tenant-wide usage reports, and its `bash` tool can fetch any address on the web. The Copilot harness sandbox has no outbound internet access, and its `browse` tool opens only pages that a search returned.
- **The models differ.** The agent's model was set to Auto, and I do not know which model it picked. DeepSeek V4.1 Flash is a cheap model and the agent may have used a more expensive one.
- **Sample sizes differ.** I have one Copilot Studio run and three DeepSeek runs.
- **Researcher is a different product.** The prebuilt Researcher agent is not what I measured, and it may be priced differently for a licensed user (see above).

:::no-dumb-questions
**Q: Does this mean that DeepSeek is better?**
A: No. On one question, with similar answers, it was cheaper. I did not test quality on the 12 other questions in my answer key, or the trap questions, and I did not test whether DeepSeek Harness can run for other people with the controls that Copilot Studio provides.

**Q: Why did searching cost more than thinking in the DeepSeek runs?**
A: Each search query is a full DeepSeek model call that reads the search results. The 34 search calls cost about $0.069, and the model's own steps cost about $0.024.
:::

## A second question: does testing cost credits?

My first question was easy to check but dull, and one question is a thin base for a cost claim. So I asked a second one, about the thing that had just surprised me.

```PROMPT
Does testing an agent in the Copilot Studio test chat use Copilot Credits, and is the answer the same for the standard harness and the Microsoft Copilot harness?
```

I wrote the answer key first, from Microsoft Learn. For the standard harness the answer is no: Microsoft's billing FAQ says that in the test chat "the agent's own activity, such as classic answers, generative answers, agent actions, and tenant graph grounding, doesn't consume Copilot Credits". For the Microsoft Copilot harness the answer is yes: Microsoft says that "previewing and testing an agent" consumes credits. The trap is the word "harness". An answer that gives one rule for both is wrong. ([FAQ for Copilot Studio billing and licensing](https://learn.microsoft.com/microsoft-copilot-studio/faq-billing-licensing), [Overview of usage-based billing](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview))

I used the same agents, the same instructions and the same DeepSeek settings as before. I opened a new Preview chat for the Copilot-harness agent, and the meter read 0 credits before I asked.

| | Copilot harness agent | Standard harness agent | DeepSeek V4.1 Flash, 3 runs |
|---|---|---|---|
| Standard-harness test chat is free | Right | Right | Right in all three |
| Copilot-harness testing uses credits | Right, worded "might use" as Microsoft does | Right | Right in all three |
| Gives one rule for both harnesses | No | No | No |
| Cites a page that says it | The billing FAQ and two other Learn pages | The usage-based billing overview | Learn pages in all three, with a quotation in one |
| Time | under 40 seconds | about 10 seconds | 47, 63 and 77 seconds |
| Cost | **18.3 credits**, about $0.18 | Test chat is not billed, per Microsoft; no meter shown | **$0.024 each**, $0.072 for the three |

All five kinds of answer were right. Nobody mixed the two harnesses up, so this question did not separate them on accuracy. It separated them on cost and on method. The Copilot-harness agent answered in two collapsed steps, and the standard agent did one knowledge search, with "Consuming 7 tokens" in its execution summary. The DeepSeek runs each made 3 to 5 searches and read pages with `curl`.

The cost is the interesting part. On the first question the Copilot-harness agent cost 84.59 to 94.31 credits. On this one it cost 18.3 credits, about a fifth. So the cost per question depends on the question, which agrees with Microsoft saying that the harness chooses its steps at runtime. DeepSeek was steadier: about $0.031 on the first question and $0.024 on the second.

That changes how I read the ratio. On the first question the Copilot-harness agent cost 27 to 30 times as much as DeepSeek. On the second it cost about 8 times as much ($0.18 against $0.024). Both are single questions and a handful of runs, so I would not quote either number as a general ratio.

There is a plain irony here. The agent told me that testing on this harness costs credits, and my test of that cost 18.3 credits.

I have not seen a bill for any of these runs. The standard-harness test chat is documented as free, so a zero there is expected.

:::pencil Is the gap really 30 times?
On question 1 the Copilot-harness agent cost about $0.85 to $0.94 and DeepSeek about $0.031. On question 2 they cost $0.18 and $0.024. Work out the ratio for each question, then say what you would have to know before you quoted a single number for how much dearer one is than the other.

:::answer
About 27 to 30 times on question 1 and about 8 times on question 2. I would need many more questions of different kinds, and the billed figures instead of the Preview estimates, before quoting one number. The Copilot-harness cost moved by a factor of five between my two questions.
:::
:::

## Should a company move to the new harness?

Microsoft's guidance is to use the new harness when the task needs it. It says: "Choose the standard harness when the work is relatively short and bounded, and when established channels and explicit control matter most. Choose the Microsoft Copilot harness when the task is long-running, coordination-heavy, reasoning-intensive, or requires the agent to iteratively evaluate and refine its work to reach an outcome." ([Compare Copilot Studio agent harnesses](https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness)) Microsoft also warns that simple scenarios "can incur unnecessary reasoning, latency, and Copilot Credit consumption without materially improving the result", and that a working standard-harness agent "doesn't need to move simply because another harness is available".

My question was a short, bounded lookup. On it, the standard-harness agent answered in about 5 to 15 seconds in four runs, each time with a precise answer, and it did less work than the Copilot-harness agent. That is one question, and I did not measure the standard-harness cost. It supports Microsoft's advice: for a simple lookup, the new harness added time and, by Microsoft's own cost estimate, credits, without a better answer.

The new harness adds things that my question did not use. These are longer-running tasks, larger files, skills, memory, a sandbox for code, and creating Word, Excel, PowerPoint and PDF files. It also does not support some channels and features, such as SharePoint, WhatsApp, manual authentication and custom entities, and an agent built on it cannot be moved back to the standard harness. ([Feature comparison](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/overview))

## What it would cost a company, and what I would advise

All of these figures are arithmetic from my own measurements and from Microsoft's published rates. They are estimates, not quotes. The Copilot-harness figure comes from one run. The standard-harness figure is 2 credits a question, from 6.00 billed credits over three runs of one question, without a reasoning model. Pay-as-you-go is $0.01 a credit. A prepaid pack is 25,000 credits for $200 a month, and I read that price second-hand.

| Questions a month | Copilot harness (94.31 credits each) | Standard harness (2 credits each, billed) | DeepSeek Harness (about $0.031 each) |
|---|---|---|---|
| 100 | $94 | $2 | $3 |
| 1,000 | $943 pay-as-you-go, or $800 with 4 packs | $20 | $31 |
| 10,000 | $9,431 pay-as-you-go, or $7,600 with 38 packs | $200 | $311 |

DeepSeek's prices double at peak hours. The DeepSeek figure also needs someone to run and secure the harness, which I have not priced. A pack costs less than pay-as-you-go only above 20,000 credits a month, because $200 is what 20,000 credits cost at the pay-as-you-go rate. Users who hold a Microsoft 365 Copilot licence are not charged on the standard harness, within the conditions and the undefined fair usage limits, so the real cost there depends on how many questions come from unlicensed users.

What I would advise:

1. **Match the harness to the job.** For a short, bounded lookup, I would build on the standard harness. In my test it was the fastest and gave the clearest answer, and Microsoft's own guidance says the same. I would use the Copilot harness only for work that needs its extras, such as long tasks, files, skills or memory.
2. **Measure before committing.** I have one question from each agent. I would publish a pilot to a small group, run the 14 questions in my answer key, and read the credits per question in Monitor. Then I would budget on the average.
3. **Start with pay-as-you-go.** It needs an Azure subscription and no commitment. I would buy a pack only when use is steady above about 20,000 credits a month.
4. **Set limits first.** An agent-level monthly limit with **Stop usage** turned on is the control that stops spending. Azure budgets only send alerts.
5. **Do not buy licences for this.** A company does not need licences for people to use a published agent. I would buy Microsoft 365 Copilot licences for what they give, such as Researcher and Copilot in the apps, and not to save credits on a Copilot-harness agent, where they save nothing.

## What I do not know

- The cost of the standard harness on other questions. I ran one question three times through the demo website. The admin center billed 6.00 credits, 2 each, and Azure shows $0.06. I do not know why the report labels the feature "Classic answer", and I do not know how a longer or harder question would be counted.
- Which model Auto chose, and how the credits split. The admin center report has empty model and tool columns for this agent.
- Why the reruns were billed 4.17 credits more than their meters (107.06 against 102.89). The first session's Preview meter of 98.48 credits matched the 98.48 billed credits in the admin center report, and Azure shows $0.98 on the day of that run. For December, Azure shows $1.11 on 22 December and $0.06 on 23 December. The $0.06 matches the standard agent. The $1.11 is four cents above the 107.06 credits that the report bills for the reruns, and I cannot explain that either. The admin center summary card shows 0 pay-as-you-go credits billed, and I cannot explain that.
- How much the Copilot Studio runs vary. I ran the first question twice on the Copilot-harness agent and the second question once. The cost moved from about 85 to 94 credits on one question and 18.3 on the other, so two questions are not enough to say what a typical run costs.
- Whether the combined reading of Microsoft's three pages holds for an internal user with no Copilot licence in practice. I have not run that test.
- The prepaid pack price of $200 a month and the Microsoft 365 Copilot price of $30 per user per month. I read them second-hand, in a search summary and through a web fetch tool, and I could not open Microsoft's licensing guidance page myself.
- Prices change. I read DeepSeek's pricing page and Microsoft's billing pages on 22 December 2026.
- The DeepSeek runs also make one small call to title each session. I did not count it, and it is tiny.

I also started two earlier test runs of DeepSeek Harness that loaded an unrelated skill from my machine. They did not finish and I stopped them. I turned off filesystem skills for the three runs that I report.

:::bullet-points What I learned
- The agent runs on a harness that chooses each step at runtime, so the step count and the cost vary from question to question.
- Microsoft's own range for a light task on this harness is 100 to 300 credits, so 94.31 credits is about what Microsoft says to expect.
- Preview shows an estimate. For my first session it matched the 98.48 billed credits in the admin center's agent-level report. For the two reruns it was about 4% under (102.89 on the meters, 107.06 billed). The report lists billed and non-billed credits by agent, feature and channel, but not by model or tool.
- On this question, DeepSeek V4.1 Flash in DeepSeek Harness gave similar answers at about $0.031 a run, against $0.94. That is the cost per question only, and Microsoft's side also needs a way to pay for credits, and an administrator to confirm what users of a published agent need.
- The Copilot-harness agent and two of three DeepSeek runs made the same mistake: they turned a true sentence into an overreaching "only". The standard-harness agent did not.
- The standard-harness agent answered the same question in about 5 to 15 seconds in four runs, each time correctly. Its billed cost was 2 credits, $0.02, a question.
- Searching was the most expensive part of the DeepSeek runs, because each search is a model call.
- A second question, about whether testing costs credits, cost the Copilot-harness agent 18.3 credits against 84.59 to 94.31 for the first, so the gap to DeepSeek was about 8 times and not 30. All answers to it were right.
:::

## References

- [Microsoft Copilot harness overview](https://learn.microsoft.com/microsoft-copilot-studio/guidance/microsoft-copilot-harness-overview)
- [Compare Copilot Studio agent harnesses](https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness)
- [Agent runtime limits (Microsoft Copilot)](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/runtime-limits)
- [Get started with Researcher agent in Microsoft Copilot](https://learn.microsoft.com/copilot/manage/researcher-agent) and its [FAQ](https://learn.microsoft.com/copilot/manage/faq-researcher)
- [Understand orchestration patterns](https://learn.microsoft.com/microsoft-copilot-studio/guidance/understand-harnesses)
- [Assign licenses and manage access to Copilot Studio](https://learn.microsoft.com/microsoft-copilot-studio/requirements-licensing)
- [Licensing for agents powered by the standard harness](https://learn.microsoft.com/microsoft-copilot-studio/billing-licensing), which explains how credits are bought
- [Set up your development environment: agent capabilities and licensing models](https://learn.microsoft.com/plugins/prerequisites#agent-capabilities-and-licensing-models)
- [Share agents with other users and makers (Microsoft Copilot)](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/authoring-share-agent)
- [Available channels for agents (Microsoft Copilot)](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/publication-channels-overview)
- [Purchase and manage agents in Copilot Chat](https://learn.microsoft.com/copilot/manage/manage-agents-copilot-chat)
- [Use Copilot Studio capacity packs](https://learn.microsoft.com/copilot/implement/copilot-capacity-packs)
- [Overview of usage-based billing](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview)
- [Understand estimated credit usage](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-understand-display)
- [Billing rates and management](https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management)
- [Manage costs for agents powered by the Microsoft Copilot harness](https://learn.microsoft.com/power-platform/admin/manage-usage-microsoft-copilot-harness)
- [Create and delete agents](https://learn.microsoft.com/microsoft-copilot-studio/authoring-first-bot), the page that states the 8,000-character limit
- [Harnesses in Copilot Studio](https://learn.microsoft.com/microsoft-copilot-studio/harnesses-overview)
- [DeepSeek API models and pricing](https://api-docs.deepseek.com/quick_start/pricing)
- [DeepSeek Harness](/posts/deepseekharness/), my earlier post about the harness
