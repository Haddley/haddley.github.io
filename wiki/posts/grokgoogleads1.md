---
type: post
slug: grokgoogleads1
title: "Google Ads with Grok (Part 1)"
date: "2026-12-14"
series: Google Ads with Grok
part: 1
builds_on: []
topics: [function-calling, google-ads-api, oauth, local-agent, negative-keywords]
tools: [Grok, xAI API, Google Ads API, Python, google-ads]
status: current
checked: "2026-12-16"
source_hash: "195bd597fc14"
generated_by: manual
---

**Summary.** I built a local agent: a terminal program where I ask about my Google Ads campaign in plain English and Grok asks for Python tools that my program runs to read the account and, if I ask, change it. The post covers setup, the key file warning, the tools Grok can ask for and the one live change I made from this program, two exact-match negative keywords. The code is at the end of the post.

## What I did
- I set up a Python 3.12 environment, an xAI key and a Google Ads connection.
- I asked for the campaign list, seven-day performance and the keywords that cost the most.
- I looked at the seven tools that change the account, which have no CONFIRM code.
- I added two exact-match negative keywords with my admin login, after a validate-only check.
- I tested the keyword tools only with offline tests and validate-only requests.

## Claims
- Function calling lets Grok ask my program to run a named tool.
  > "my program sends Grok a list of tools, which are named Python functions such as list_campaigns"
- The local agent changes the account at once, with no confirmation code.
  > "There is no second step in the code. When Grok asks for one of them, my program runs it and the change happens in Google Ads at once, with no CONFIRM code."
- Two things changed on the live account.
  > "Two things changed on the live account: the budget in Part 2 and the two negative keywords in this post."
- The key file is a serious secret.
  > "Anyone who has this file can read my ad account, and with an admin login can change it and spend my money, until I revoke the access at"
- The read-only login was refused for a campaign change, and the admin key was accepted.
  > "Google refused it with ACTION_NOT_PERMITTED and accepted it from the admin key."
- Google counts days in the account's time zone, which differed from my Mac clock.
  > "Google counts days in the account's time zone (America/Chicago) and my Mac clock was several hours ahead"
- The two negative keywords came from search terms that cost $1.23 in seven days.
  > "Together they cost $1.23 in seven days and recorded no conversions."
- The real negative keyword call reported two created.
  > "both exact match. It reported two created."
- The keyword tools were not used to change a real keyword.
  > "I tested these tools with offline tests and validate-only requests. I did not change a real keyword."
- No developer token is needed.
  > "Google ended developer tokens on 9 September 2026, so there is no step for one."

## Outcome
A working local agent that answers questions about a real account and can change it. Its write tools have no second check, which is why Parts 2 to 5 follow.

## Caveats
The keyword tools were tested offline and with validate-only calls, and only the negative keyword function ran live, from Python and not from the chat. The control plane in Parts 2 to 4 is not connected to this agent. The read-only login was tested with one kind of change. The terminal screenshots were drawn by a script from real output with IDs, keys and email addresses masked. Python 3.15 was not supported by the google-ads package when I wrote the post.
