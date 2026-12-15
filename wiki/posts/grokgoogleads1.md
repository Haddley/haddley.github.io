---
type: post
slug: grokgoogleads1
title: "Google Ads with Grok (Part 1)"
date: "2026-12-14"
series: Google Ads with Grok
part: 1
builds_on: []
topics: [function-calling, google-ads-api, oauth, local-agent, glossary]
tools: [Grok, xAI API, Google Ads API, Python, google-ads]
status: current
checked: "2026-12-15"
source_hash: "2b93bd2e910f"
generated_by: manual
---

**Summary.** I built a local agent: a terminal program where Grok calls tools to read my Google Ads account and, if I ask, change it. The post also holds the glossary for the whole series, a warning about key files, and the code, with the longest listings collapsed.

## What I did
- I set up a Python environment, an xAI key and a Google Ads connection.
- I gave Grok tools for campaigns, performance and keywords, and ran them on my real account.
- I added write tools for pausing, budgets, keywords and negative keywords.
- I added a Words I use table so that the series uses each term one way.

## Claims
- The local agent is the Part 1 program that I run in my terminal.
  > "The Part 1 program that I run in my terminal."
- Function calling lets Grok ask my program to run a named tool.
  > "Function calling means that Grok can ask the program to run a named tool, such as list_campaigns, and the program sends the result back for Grok to explain."
- The local agent changes the account directly, with no confirmation code.
  > "A human decides what changes, with one exception: the local agent changes the account directly when I ask it to, with no CONFIRM code."
- When Grok calls a write tool, the change happens at once.
  > "There is no second step in the code. When Grok decides to call one of these tools, the change happens in Google Ads at once."
- I made two real changes to the live account.
  > "I changed the live campaign twice."
- A read-only login stops the local agent from changing anything, in principle.
  > "If you do not want the local agent to be able to change anything, set GOOGLE_ADS_YAML in .env to the read-only login file from Part 5."
- The key file is a serious secret.
  > "Anyone who has this file can read my ad account, and with an admin login can change it and spend my money, until I revoke the access at myaccount.google.com/permissions."

## Outcome
A working local agent that answers questions about a real account and can change it. Its write tools have no second check, which is why Parts 2 to 5 follow.

## Caveats
The keyword tools were tested offline and with validate-only calls, and only the negative keyword function ran live. The control plane in Parts 2 to 4 is not connected to this agent. Python 3.15 was not supported by the google-ads package when I wrote the post.
