---
title: "SharePoint Knowledge Base"
description: "The idea behind the SharePoint Knowledge Base preview, how Copilot builds and updates the pages, who can see what, the limits of the preview, and how committed Microsoft looks"
date: "2026-12-20"
categories: ["Microsoft 365", "AI"]
image: "/assets/images/sharepointknowledgebase/poster.svg"
tags: "sharepoint, copilot, knowledge-base, markdown, frontier-program"
hidden: false
slug: "sharepointknowledgebase"
---

![Animated: Copilot reads sources (files, email and meetings) and writes linked pages. The pages are written when someone asks for them. People and agents read them later, as often as needed.](assets/images/sharepointknowledgebase/idea.svg)

Microsoft is previewing [SharePoint Knowledge Base](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base). It is a set of linked pages that Copilot writes from what a team already has. In Microsoft's words:

> "Copilot in SharePoint creates KB pages from the team’s sources, such as files, emails, and meetings, and updates them when people add sources or ask for changes."
>
> [Plan and set up](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base)

Which emails and meetings it can reach is not spelled out, and I come back to that below.

I checked Microsoft's pages on 20 and 21 December 2026. I read them in two ways. The **documentation** says what the preview does. The **announcement** shows the direction of travel, so I do not take it as a description of what is there today. Where the wording matters, I quote it exactly. It is a preview, so details may change.

## The idea

What a team knows is spread over files, email and meetings, and some of it is out of date. Microsoft's [announcement](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203) calls this "fragmented and outdated information".

The idea is to turn those sources into **a small set of linked pages** about the team's guidance, decisions and procedures. People read the pages, and Copilot and agents use them as context. The hope is that answering from those pages works better than searching through everything. Microsoft tells the owner to review them, but I found nothing that says a page must be checked before it is used.

**The pages are written when someone asks for them.** That person can say which questions the pages should answer. Later, people and agents can read the same pages. By default, they change only when someone asks for an update, edits them or imports content.

| | When | How often |
|---|---|---|
| Pages are written | When someone asks Copilot or Autopilot, or writes them by hand | At the start, and when sources are added |
| Pages are updated | When someone asks, or edits them | Only then by default, in the preview |
| Pages are read | Later, when a person or an agent needs an answer | As often as needed |

Writing and updating with Copilot uses Copilot Credits. Microsoft says that people can still read the pages when no credits are available. That sentence is about people. An agent that reads a page and answers from it uses tokens every time, and someone pays for them. Microsoft includes some Copilot use in the licence price and [bills other use in credits](https://learn.microsoft.com/microsoft-365/commerce/usage-based-billing-faq-microsoft-365-copilot-business). [Autopilot is billed in credits](https://learn.microsoft.com/copilot/autopilot/requirements). Asking Copilot about the pages needs a Microsoft 365 Copilot licence, and I did not find a statement of whether those questions also use credits.

A knowledge base is a special library on a SharePoint site:

- The pages are **Markdown files** that link to each other.
- You can read and edit them in SharePoint.
- By default, the library uses the permissions of the site.

## How it works

**1. You describe the knowledge base.** In Copilot in SharePoint you give it a name, a purpose, links to the sources, the questions it should answer and how to organise it. This is one of Microsoft's examples:

```PROMPT
Create an onboarding knowledge base for new hires from the files in [folder URL], with sections for tools, processes, and FAQs.
```

:::watch-it Which emails and meetings?
The documentation says:

> "Ensure that you can access your sources, such as files or lists in OneDrive and SharePoint, emails, and meetings, and have approval to reuse them for your audience."
>
> [Create and update with Copilot](https://support.microsoft.com/sharepoint/knowledge-base/create-update-knowledge-base-with-copilot)

I read that as including my own mailbox and calendar, although it does not use those words.

The announcement, as direction of travel, says:

> "Team members can explicitly contribute content— whether email, messages, meetings or content that is already on the SharePoint sites they work with."
>
> [Announcement](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)

"Can" tells me that people may add these. It does not tell me that nothing else is read. The announcement also lists this as coming:

> "Deeper integration with M365 groups – to allow for easier bootstrapping knowledge bases from existing sources (channels, email)."
>
> [Announcement, "What’s coming soon"](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)

It says that Copilot creates the pages with Work IQ, which Microsoft [describes elsewhere](https://learn.microsoft.com/copilot/plan/copilot-overview) as a layer that lets agents work with data including emails, meetings and calendars.

I did not find answers to these:

- Does Copilot or Autopilot search my mailbox or calendar **beyond the links I give**?
- How do I link to an email or a meeting?
- What is read from a meeting: the invitation, the notes or the transcript?
- Can I keep my own mailbox out?

Whatever gets in, **everyone who can open the knowledge base can see it**.
:::

**2. You answer its questions.** Copilot can ask who will use the knowledge base, and it proposes a goal and scope for you to review.

**3. Copilot writes the pages, and you check them.** Microsoft says that the content can be incomplete or wrong, so you should review the facts, the source links and any conflicts before you share it.

**4. People read it and ask questions.**

**5. You keep it current.** You can add sources, or ask Copilot to check for updates from the sources. You can ask it to summarise the proposed changes before it changes a page. Asking and updating need different permissions. To "Ask Copilot to answer questions by reading KB pages" you need "Permission to view the KB pages". To "Add sources, update KB pages, or check health with Copilot" you need "Permission to edit the knowledge base, and access to your sources", according to Microsoft's [permissions table](https://support.microsoft.com/sharepoint/knowledge-base/get-started-with-sharepoint-knowledge-base). So a person who can only view the pages can ask a question, but cannot bring the pages up to date first. [Checking for source updates uses Copilot Credits](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base), and so does making them. I found nothing that says a reader is told when a page is behind its sources.

![Animated: Copilot builds knowledge base pages from files, email and meetings. By default, when a file changes, the pages stay as they were until someone asks Copilot to update them.](assets/images/sharepointknowledgebase/updates.svg)

This is a place where the two read very differently. The documentation says:

> "After a knowledge base is created, it changes only when people ask Copilot in SharePoint or Autopilot to update it, edit it directly, or import content into it. KB pages don’t update automatically when their sources change, and each import is a one-time copy."
>
> [Plan and set up](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base)

The announcement says:

> "Copilot will organize all this information into an up-to-date knowledge base for the team, readable to people and grounding any agents that are working with the team."
>
> [Announcement](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)

For the default behaviour, I go by the first one. A later Microsoft source adds to it. A [recap of a community call](https://techcommunity.microsoft.com/blog/drivingadoptionblog/sharepoint-flexible-sections--knowledge-base-november-2026-champions-community-c/4578829), published on 2 December, answers the question of whether pages update when source documents change:

> "Not automatically by default. However, users with access to Autopilot can configure automations that trigger updates when source documents or folders change. More seamless automatic ingestion capabilities are being developed."
>
> [Community call recap](https://techcommunity.microsoft.com/blog/drivingadoptionblog/sharepoint-flexible-sections--knowledge-base-november-2026-champions-community-c/4578829)

So automatic updates may be possible with Autopilot, which only a limited number of organisations have. The documentation says that there are no automated or scheduled updates, and I would test this before relying on either.

**6. You can run a health check.** It finds broken links, pages that are missing from the navigation and incomplete source references. Microsoft says that it [does not verify accuracy](https://support.microsoft.com/sharepoint/knowledge-base/create-update-knowledge-base-with-copilot).

You do not have to start with Copilot. Autopilot in the Microsoft 365 Copilot app can create and update a knowledge base, where your organisation has it. You can also start with a blank one, or import Markdown files, a Confluence space or classic wiki pages.

To see the screens, Microsoft has screenshots of [creating and updating with Copilot](https://support.microsoft.com/sharepoint/knowledge-base/create-update-knowledge-base-with-copilot) and of [creating one by hand](https://support.microsoft.com/sharepoint/knowledge-base/create-edit-knowledge-base-manually).

## Does it work?

**Why it might help.** An agent that has only the raw files has to search them again for every question. Linked pages do some of that work once. Microsoft calls the pages "agent-friendly markdown files", but the announcement does not say why it chose Markdown. My own view: it is plain text with headings and links, so a person and a model can both read it.

**Is it the LLM Wiki idea?** The shape is the same: source documents in, linked Markdown pages out. The method may not be. The announcement does not mention Andrej Karpathy or LLM Wiki. It talks about a "knowledge compilation engine" and a "knowledge base corpus map", and lists more work "building on our corpus map approach" as coming. A corpus is a collection of documents, and the term corpus map comes from the research below. The paper defines it as "a navigation layer that organizes the corpus around its recurring entities". In practice, there is a page for each person, project or other thing that appears in several documents, and that page links to those documents. I cannot tell how much of this is in the preview.

**Microsoft's figure.** The announcement says:

> "In our early internal testing, we see that an agent’s responses were up to 4x faster and 30% more token-efficient with the knowledge base when retrieving content to answer questions and performing team tasks."
>
> [Announcement](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)

It does not say what "faster" is compared with, how many tasks were run or what data was used. I do not take it as a promise about the preview.

**The research.** The announcement links to a paper, [Follow the Entities: A Corpus Map for Agentic Search](https://arxiv.org/abs/2609.37226), by researchers from KAIST and Microsoft. It tests several ways of helping an agent search documents, on questions that need more than one document. One of them is the paper's own version of an LLM Wiki, where the model freely writes linked pages. The announcement shows a chart of results, with this note:

> "Results are from a synthetic test environment and published in a public research paper."
>
> [Announcement](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)

These are the overall scores across three test sets with GPT-5.5:

![Animated chart. Answer quality: raw files 66.1, LLM Wiki 64.5, corpus map 72.6. Input tokens per question relative to raw files: 1.00, 0.63 and 0.43.](assets/images/sharepointknowledgebase/results.svg)

| What the agent had | Quality (higher is better) | Input tokens compared with raw files |
|---|---|---|
| The raw files | 66.1 | 1.00 (the baseline) |
| An LLM Wiki | 64.5 | 0.63 |
| A corpus map | **72.6** | **0.43** |

How to read the table. Tokens are the pieces of text a model reads. The paper counts the input tokens the agent used across all its steps to answer one question, then divides by the count for the raw files, so the raw files are 1.00 by definition. A value of 0.43 means a little under half as many tokens as the raw files, not 0.43 of one token. The paper combines the three test sets with a geometric mean. Quality is an average of several scores for each test set, such as whether the agent found the right documents and how a model judged the correctness and completeness of the answer. It is not a percentage of answers that were right.

With GPT-5.5, the paper's LLM Wiki **used fewer tokens but did not give better answers** than the raw files. The corpus map did better on both. Its pages add to the documents instead of replacing them, and each one **links to every document that mentions its subject**.

This is one paper, and its authors are testing their own method. I take it as a reason to keep links from every page back to its sources, not as proof that the product works. The paper does not test SharePoint Knowledge Base, and I have not found an independent test of the product.

**Building the pages costs money too.** For one test set of 2,819 documents, the paper reports US$4,732 to build its corpus map with GPT-5.5 and US$75 with a smaller model. When GPT-5.5 answered the questions, quality was 76.6 with the expensive map, 73.6 with the cheap one and 65.6 with the raw files. These are the paper's model costs, not Copilot prices.

:::fireside-chat The paper's LLM Wiki meets the corpus map

**LLM Wiki:** In the paper, the model writes linked pages from the documents, and the agent reads my pages.

**Corpus map:** I keep the documents. My pages are about the things that appear in them, such as a person or a project, and each page links to every document that mentions its subject.

**LLM Wiki:** Across the three test sets with GPT-5.5, I used 0.63 of the raw files' input tokens.

**Corpus map:** I used 0.43, and my quality score was 72.6 against your 64.5.

**LLM Wiki:** The raw files scored 66.1, so I did slightly worse than having no help at all.

**Corpus map:** That is what the table says. The paper does not tell us that this is the only reason I did better, so I would not claim it.

**LLM Wiki:** Building you was not cheap. On one test set it cost US$4,732 with GPT-5.5.

**Corpus map:** Or US$75 with a smaller model, and the answers scored 73.6 instead of 76.6. Both are still above the raw files at 65.6.

**LLM Wiki:** Microsoft's announcement mentions you. Are you inside SharePoint Knowledge Base?

**Corpus map:** The announcement labels its results chart "the knowledge base corpus map" and lists "building on our corpus map approach" as coming work. It says the pages are made by a "knowledge compilation engine", but it does not describe how that engine works.

**LLM Wiki:** So the announcement connects you to the product, and the detail is missing.

**Corpus map:** Yes. Microsoft has not said enough about the inside of the product for me to say how much of me is in the preview. The paper tests me, not the product.
:::

## Who can see what

:::watch-it The pages do not inherit the permissions of their sources
> "Everyone who can access the knowledge base can see content added from a source, including people who can't open the source. KB pages don't inherit permissions from their sources."
>
> [Plan and set up](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base)

> "Removing a source doesn’t remove guidance taken from it, so review the KB pages that used it."
>
> [Create and update with Copilot](https://support.microsoft.com/sharepoint/knowledge-base/create-update-knowledge-base-with-copilot)
:::

A knowledge base belongs to a **site**, not to a person. By default site members can edit it and site visitors can read it. Access to a page does not follow from access to the files behind it:

| Situation | What I expect from the documentation |
|---|---|
| I can open the Word document, but I have no access to the site | I cannot read the knowledge base. I can still read a single page if someone shares it with me |
| I have access to the site, but I cannot open the Word document | I can read what Copilot took from it. The link to the document does not open |
| My access to the Word document is removed later | The page does not change, and I can still read it if I can read the knowledge base |
| The Word document is changed or deleted | The page does not change by itself. I can ask for an update, but removing a source does not remove what was taken from it, so I would check the pages myself |

![Animated: Sam cannot open a Word document. Kim asks Copilot to add it to the knowledge base, and Sam can then read the budget figure on the page.](assets/images/sharepointknowledgebase/permissions.svg)

So adding a source can show its content to people who cannot open it. Sharing a page can widen that audience again: it gives access to the page and its subpages, not to the sources.

Microsoft's advice is to create each knowledge base on a site where **the whole audience should see everything in it**. If a topic needs a smaller audience than its site, Microsoft says to consider a separate site.

Two more things make this matter:

- **The pages can turn up elsewhere.** Microsoft says that people can find them in SharePoint and Microsoft 365 search, and that Microsoft 365 Copilot Chat might use them in its answers, for anyone who has access to them.
- **Bringing facts together is its own risk.** The research paper linked above warns that a page which collects everything about one person or project "may aggregate private or sensitive information that is otherwise dispersed across the corpus, or expose documents to users who are not permitted to access them". The paper is about its own method. I think the same applies to any page that gathers facts from many files.

Before I added a source, I would ask two questions. Is everyone who can read this site allowed to know what is in it? And who will take it out of the pages if that changes?

## What you need to try it

| Requirement | Why |
|---|---|
| The [Frontier program](https://learn.microsoft.com/en-us/microsoft-365/admin/manage/get-started-frontier) | Microsoft is rolling the preview out to these organisations |
| Usage-based billing | Creating, updating and checking a knowledge base uses Copilot Credits |
| A Microsoft 365 Copilot licence | To use Copilot in SharePoint |
| Permission on the site | To create and edit the pages |

Copilot in SharePoint asks you to approve the credit use before a task, and afterwards you can type `/cost` to see how many it used. Autopilot does not use that approval step. Microsoft's Fabric documentation gives the price of a Copilot Credit as [US$0.01](https://learn.microsoft.com/fabric/enterprise/copilot-credits-workspaces#pricing-and-usage). That is not a Knowledge Base page, and Microsoft also sells credits in advance at a discount. The Knowledge Base pages that I read do not say how many credits a task takes, so I would try one small task and check.

## Limits of the preview, and what Microsoft says is coming

The announcement, dated 14 October 2026, has a list headed "What’s coming soon". It gives no date for general availability. This is the whole list:

> "Knowledge bases in more places you work, including tools in Cowork and Copilot in Teams, and custom agents created in Microsoft Copilot Studio."
>
> "Deeper integration with M365 groups – to allow for easier bootstrapping knowledge bases from existing sources (channels, email)."
>
> "Automated, ongoing curation with the help of Microsoft Copilot Studio’s agent flows to help keep your knowledge bases up to date as your organization’s content changes."
>
> "Greater content scaling, building on our corpus map approach to support larger volumes of content with higher quality at a lower cost."
>
> "Integration with CLIs and coding agents via Work IQ to allow a broader range of agents to contribute to and work with a knowledge base."
>
> [Announcement](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)

I read it as direction of travel. Here is how it lines up with the limits of the preview:

| Limit in the preview | In the announcement's list? |
|---|---|
| **No automatic or scheduled updates** by default. A call recap says that Autopilot can be set up to trigger them | **Listed as coming, with no date.** "Automated, ongoing curation" with Copilot Studio agent flows |
| More than 10 files in one request can be slow or might not finish | "Greater content scaling" is listed. It does not say that this limit changes |
| An update by Copilot or Autopilot can reverse your own edits, or bring back a deleted page | Not mentioned |
| Removing a source does not remove what was taken from it | Not mentioned |
| No file sensitivity labels, and labels on sources do not carry over | Not mentioned |
| You can share a page, but not the whole knowledge base | Not mentioned |
| Copilot stops if you leave the session before it finishes | Not mentioned |

"Not mentioned" does not mean that it will not change. Before general availability, these are the things that I would hope to see:

- My own edits survive an update.
- Sensitivity labels are respected.
- A warning when I add a source that has a smaller audience than the site.
- A check that each statement still matches its source.

## How committed is Microsoft?

I have had a lot of success with the LLM Wiki pattern, so it is encouraging to see Microsoft explore the idea. Exploring is not the same as committing. I found no promise that this feature will become generally available.

**What I could not find**

- A date for general availability. The documentation says:

> "Features, availability, and billing terms might change before general availability."
>
> [Plan and set up](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base)

- An entry on the [public Microsoft 365 roadmap](https://www.microsoft.com/microsoft-365/roadmap), in a feed updated on 18 December 2026. I do not know whether Frontier features are normally listed there. The roadmap does list comments and co-authoring for Markdown files in SharePoint and OneDrive as in development, which is not the same thing.
- A mention in the [Ignite 2026 Book of News](https://news.microsoft.com/events/ignite/2026/book-of-news/), from the month after the announcement.

**Signs of real work**

A call recap published on 2 December answers a question about lifecycle management like this:

> "Not today as part of the MVP but lifecycle management is something that we have in our backlog to go resolve."
>
> [Community call recap](https://techcommunity.microsoft.com/blog/drivingadoptionblog/sharepoint-flexible-sections--knowledge-base-november-2026-champions-community-c/4578829)

The same recap says that better automatic ingestion is being developed. There is documentation for administrators and users, and a way to import from Confluence and from classic SharePoint wikis. Classic pages [become read-only](https://learn.microsoft.com/sharepoint/classic-user-created-page-deprecation) for existing organisations from 1 October 2028, although that page does not name the knowledge base as the replacement. Creating and updating a knowledge base with Copilot costs Copilot Credits, so I assume that Microsoft would like people to use it.

**Microsoft has tried something like this before**

Viva Topics used AI to build pages about topics in an organisation. In February 2021 Microsoft [wrote](https://www.microsoft.com/en-us/microsoft-365/blog/2021/02/04/microsoft-viva-empowering-every-employee-for-the-new-digital-age/) "As of today, Viva Topics is generally available." Four years later:

> "Viva Topics has been retired as of February 22, 2025."
>
> [Changes coming to Topics](https://learn.microsoft.com/microsoft-365/topics/changes-coming-to-topics)

> "With the generational shift in AI technology underway, we're now focusing our strategy and efforts on building new AI-powered knowledge management experiences in Microsoft Copilot and other parts of Microsoft 365."
>
> [Changes coming to Topics](https://learn.microsoft.com/microsoft-365/topics/changes-coming-to-topics)

What happened to the pages matters most to me. Pages that people had published became standard SharePoint pages. About the others, Microsoft said:

> "Topic pages that were generated entirely by AI and machine learning algorithms will no longer be available."
>
> [Changes coming to Topics](https://learn.microsoft.com/microsoft-365/topics/changes-coming-to-topics)

**What I make of it**

This is a guess. I expect the idea to survive in some form. I would not bet on this product keeping its current shape, name or price.

So I would not make my knowledge depend on it. I would keep the sources and the pages as Markdown that I control, and treat SharePoint as one place to put them. A knowledge base can import a folder of Markdown files. Before relying on it, I would check how to get the pages out again.

## What I would test first

With access, I would use a small invented project and try these:

1. Two documents give **different dates** for the same event. Does the page show both?
2. A **deadline** is mentioned once, in one email. Is it on the page?
3. I change a source and ask for an update. Is the summary of changes complete?
4. I delete a source. What is left?
5. I correct a page by hand and then ask for an update. Is my correction still there?
6. A reader who cannot open a source reads the page. What do they learn from it?
7. I ask for a knowledge base on a topic and give no links. Does anything come from my mailbox or calendar?
8. I add one email from a long thread. Do the other messages and the attachments come with it?
9. I add a meeting. What is read?

## Compared with my LLM Wiki

In [LLM Wiki](/posts/LLM-Wiki/) I used Claude Code to build a knowledge base about a dog attack case, inspired by Andrej Karpathy's LLM Wiki. I ingested correspondence, legal precedents, council records and court filing templates, and then asked questions across all of them.

The idea is close to SharePoint Knowledge Base: source documents go in, and linked Markdown pages come out.

| | My LLM Wiki | SharePoint Knowledge Base |
|---|---|---|
| Where it lives | A folder on my computer | A library on a SharePoint site |
| Who builds the pages | Claude Code, when I say "ingest" | Copilot or Autopilot when someone asks, or a person by hand |
| Sources | Kept in `raw/` and never changed | Such as files, lists, emails and meetings |
| Checking the pages | "Lint" looks for contradictions and stale claims | A health check of links, navigation and source references |
| Sharing | Just me | The permissions of the site |

By default, neither changes by itself. With one person that is easy to remember. With a team, I would decide who asks, and when.

### An AI Agent for a client

I have not used SharePoint Knowledge Base, although I have read what I could find from Microsoft about it. I have not analysed how Copilot processes email. I have, however, built an AI Agent for a client that implements this type of pattern.

It is built on a customised version of Microsoft Dynamics 365 Sales and on Microsoft SharePoint, and it stores its wiki pages in Microsoft Dataverse.

- The agent is told to check facts against the live records and documents, which win over a wiki page.
- The agent can draft a page. A person reviews it and saves it as a draft or as verified.
- A page keeps links to the records and documents that it was built from.
- A warning shows when newer material has arrived since a page was written.

Like a knowledge base, a shared page does not take on the permissions of its sources. Dataverse [security roles](https://learn.microsoft.com/power-platform/admin/security-roles-privileges) control who can read it, so the design relies on those readers already being able to see the underlying data.

### The wiki behind my blog assistant

This site also has a wiki of Markdown pages that are written from my posts. It is an important reason why my [blog assistant](/posts/localagent2/) works as well as it does.

You can see it for yourself: read the [topic pages](/topics/), or explore the whole [wiki as a graph](/wiki/). Reading it needs no model, local or hosted. The pages are built ahead of time, and the links to the posts are ordinary links.

The assistant used to search titles and tags. That finds a post called "Docker", but it cannot answer "what did you conclude about running models locally", because the conclusion is a sentence somewhere inside several posts. The wiki has a page for each post with enough text to summarise, and a page for each topic that several posts share. The assistant has its own tools to search and read these pages, so a small model can find a conclusion without reading post after post.

![Animated: the question goes from the reader’s browser to the model, the model asks for a wiki search and then a topic page, the browser finds them in the wiki file, and the model replies with links to posts.](assets/images/sharepointknowledgebase/assistant-wiki.svg)

The quotes are what make me trust it:

- Every claim on a post page comes with a quote from the post.
- For most pages, the model picks sentence numbers and a program copies the words, so the model never types a quote.
- A script checks that every quote is in the post, and the check runs before each deploy. On 20 December 2026 it passed 2,300 quotes, from 332 post pages and 25 topic pages.

**The wiki is updated after a post changes.** Each page records a fingerprint of its post. When I run `npm run wiki`, it writes pages for new posts, rewrites the pages whose post changed, and updates most of the topic pages that use them. Eight topic pages are kept by hand, and the command leaves them alone.

![Animated: a post changes, npm run wiki rewrites its page and most topic pages that use it, an audit checks every quote, and the site is deployed. A missing quote stops the build.](assets/images/sharepointknowledgebase/wiki-current.svg)

Like a knowledge base, my wiki needs someone to run the update. What it adds is a list of the post pages that are behind their posts, and a build that stops when a quote has gone. I did not find either one described for the preview.

That does not prove that a summary is right, but I can follow each claim back to a sentence in my post. Microsoft's health check for a knowledge base looks for incomplete source references, and Microsoft says that it "doesn’t verify accuracy". I would like to know whether a knowledge base can quote its sources and check the quotes in the same way.

### The wiki in my DWI advisor experiment

I also used a wiki in an experiment that gives information about Minnesota DWI law. I described how it is built in [Azure Foundry Agent (Part 6)](/posts/azurefoundryagent7/), and I tested the advisor in [Part 7](/posts/azurefoundryagent8/).

An AI drafted the wiki claims, each with a word-for-word quote from a statute or court decision, and a script checks that each quote is in its source. The advisor works from rules written in Python, which were derived from the wiki. A script can check that each citation appears in the wiki, but nothing compares the figures in the code with the quotes.

![Animated: an AI drafts wiki claims from statutes and court decisions, a script checks each quote, rules in Python are derived from the wiki, and the advisor applies them to a question. The answer cites statutes and cases, never the wiki.](assets/images/sharepointknowledgebase/dwi-wiki.svg)

The first half is similar to SharePoint Knowledge Base: an AI turns source documents into pages. The second half is different. A knowledge base is meant to be read and used by people and agents, while my wiki is a step on the way to rules in code. My wiki also has a quote check and ranks statutes above other sources, and I did not find either one described for the preview.

It is an experiment, and no lawyer has reviewed the rules.

## An aside: is it a second brain?

People often call this pattern a "second brain". I met the phrase in a YouTube Short with the title ["The CEOs of Y Combinator and Obsidian just put their second brain tools on GitHub completely free."](https://www.youtube.com/shorts/eQ7DDLUAuNs) Many tutorials on the LLM Wiki use it too.

:::brain-power
Before you read on: who writes the pages of a second brain, and who reads them?
:::

The phrase comes from Tiago Forte's 2022 book *Building a Second Brain*, which is about notes that you write and organise yourself. I checked the sources I have been quoting. Karpathy's [LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) does not use it. It calls the idea "a pattern for building personal knowledge bases using LLMs". Microsoft's announcement and documentation do not use it, and neither does the paper. So the label comes from other people, not from the sources.

:::no-dumb-questions
**Q: If people use the name, does it matter?**

A: A little. A second brain sounds like something you build for yourself, and the gist describes that case: "You never (or rarely) write the wiki yourself — the LLM writes and maintains all of it." A SharePoint knowledge base is meant for a team, with permissions and credits. The wiki on this site is meant to be read by anyone.

**Q: So what would you call it?**

A: I would rather say who writes the pages, who reads them and how someone checks them. "Brain" says none of that.

**Q: Is a second brain a better way to think?**

A: I do not know, and I have not seen a test of it. The paper in this post tests how well an agent answers questions, not how well a person thinks.
:::

:::bullet-points
- "Second brain" comes from a 2022 book about notes you write yourself.
- Karpathy, Microsoft and the paper do not use the phrase.
- Ask who writes the pages, who reads them and how they are checked.
:::

## References

- [Plan and set up SharePoint Knowledge Base (preview)](https://learn.microsoft.com/sharepoint/sharepoint-knowledge-base)
- [Get started with SharePoint Knowledge Base (preview)](https://support.microsoft.com/sharepoint/knowledge-base/get-started-with-sharepoint-knowledge-base)
- [Create and update a knowledge base with Copilot in SharePoint (preview)](https://support.microsoft.com/sharepoint/knowledge-base/create-update-knowledge-base-with-copilot)
- [Create and update a SharePoint Knowledge Base with Autopilot (preview)](https://support.microsoft.com/sharepoint/knowledge-base/create-update-knowledge-base-with-autopilot)
- [Create and edit a SharePoint Knowledge Base manually (preview)](https://support.microsoft.com/sharepoint/knowledge-base/create-edit-knowledge-base-manually)
- [Introducing a team knowledge base, curated by Copilot and agents](https://techcommunity.microsoft.com/blog/spblog/introducing-a-team-knowledge-base-curated-by-copilot-and-agents/4564203)
- [Get started with Copilot in SharePoint](https://learn.microsoft.com/sharepoint/copilot-in-sharepoint-get-started)
- [Community call recap: Flexible Sections and Knowledge Base](https://techcommunity.microsoft.com/blog/drivingadoptionblog/sharepoint-flexible-sections--knowledge-base-november-2026-champions-community-c/4578829), 2 December 2026
- [Changes coming to Viva Topics](https://learn.microsoft.com/microsoft-365/topics/changes-coming-to-topics)
- [Changes to classic pages in SharePoint](https://learn.microsoft.com/sharepoint/classic-user-created-page-deprecation)
- [Follow the Entities: A Corpus Map for Agentic Search](https://arxiv.org/abs/2609.37226), arXiv, 29 September 2026
