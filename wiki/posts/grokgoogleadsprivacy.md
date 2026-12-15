---
type: post
slug: grokgoogleadsprivacy
title: "Grok Google Ads Bot: privacy policy"
date: "2026-12-14"
builds_on: [grokgoogleads1]
topics: [privacy-policy, oauth-scopes, data-retention]
tools: [Google Ads API, Grok Bot, xAI API]
status: current
checked: "2026-12-15"
source_hash: "c6cf0cef0111"
generated_by: manual
---

**Summary.** The privacy policy for my personal Google Ads project, under the name that Google's sign-in screen shows. It says what data the local agent, the control plane and the bot read, where it goes, how long it stays, and how I revoke access.

## What I did
- I listed the three parts of the project and the one Google scope they use.
- I traced where the data goes: Google, xAI's API, xAI's cloud computer, my Mac and this blog.
- I wrote how to revoke access and delete the data.

## Claims
- Only I use the project.
  > "Only I use it."
- There is no read-only Google scope, so the limit comes from the Ads access level.
  > "Google offers no read-only scope for the Google Ads API, so the bot uses the same adwords scope."
- The local agent's change tools have no second check.
  > "Its change tools have no second check, so I rely on what I type and on its instructions."
- xAI sets its own retention and training terms.
  > "How long xAI keeps them is set by xAI, not by me, and xAI's documentation gives no fixed retention period for memories, conversations, or files."
- I can revoke access at any time.
  > "I can remove access to my Google account at any time at myaccount.google.com/permissions."

## Outcome
A policy that names the operator, the data, the places it goes and the revoke steps.

## Caveats
The title keeps the old project name, because it is the app name on Google's sign-in screen. The company is now called SpaceXSI on Grok Bot pages. The page was last updated on 15 December 2026.
