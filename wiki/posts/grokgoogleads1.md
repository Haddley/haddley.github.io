---
type: post
slug: grokgoogleads1
title: "Google Ads with Grok (Part 1)"
date: "2026-12-14"
part: 1
builds_on: ["grokgoogleads5", "grokgoogleads2", "grokgoogleads4", "grokgoogleads3"]
topics: ["function-calling", "llm-agents", "google-ads-api", "python-automation"]
tools: ["Grok", "xAI", "Python", "Google Ads API", "bash", "zsh"]
status: current
checked: "2026-12-20"
source_hash: "57310fbfdda2"
generated_by: gemma4:12b
---

**Summary.** I built a terminal-based local agent that uses Grok to interact with a real Google Ads account. The system allows Grok to call Python functions to read and modify campaign data directly through a local harness.

## What I did
- I built a terminal program that acts as a local agent for Grok.
- I implemented function calling so Grok can request and run Python tools.
- I integrated the Google Ads API to allow the agent to modify live campaigns.
- I developed a multi-part system including a control plane and a read-only bot.

## Claims
- The local agent allows Grok to perform actions on a live account without a confirmation code.
  > "When Grok asks for one of them, my program runs it and the change happens in Google Ads at once, with no CONFIRM code."
- I used a specific Python version because the standard library did not support the Google Ads package on my hardware.
  > "I used 3.12, because the `google-ads` package did not support my Mac's default, 3.15, when I wrote this."
- The local agent includes a safety check to refuse any budget over 10,000 units.
  > "The local agent refuses any single budget over 10,000 account currency units, which is far too high for a $1 a day campaign."
- I used a specific configuration to ensure the refresh token does not expire after seven days.
  > "I also set the OAuth consent screen to **In production**, because the refresh token of an app left in Testing mode expires after seven days."
- The system prompt instructs Grok to prefer exact match types for keywords.
  > "My system prompt tells Grok to prefer exact."
- I verified the connection by ensuring the campaign list matched the Google Ads web page.
  > "I checked that my `XAI_API_KEY` worked on a live call and that the campaign list matched the Google Ads web page."

## Outcome
I built a terminal program that enables Grok to act as an agent capable of managing a real Google Ads account through Python tools.

## Caveats
I cannot yet say if the specific negative keywords improved performance because I need more weeks of data.
