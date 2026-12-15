---
type: post
slug: grokmath5
title: "Math with Grok (Part 5)"
date: "2026-12-16"
series: Math with Grok
part: 5
builds_on: [grokmath2, grokmath3, grokmath4]
topics: [tool-discovery, tool-calling, context-cost, comparison, mcp]
tools: [Grok Bot, MCP, calc.py, calc_mcp.py]
status: current
checked: "2026-12-16"
source_hash: "9ea266e58964"
generated_by: manual
---

**Summary.** I compared the plain program with a skill (way 3) and the MCP server (way 4) by how each tool is found and how it is called. The sums were equal, MCP was more work to write, and neither got a new bot to use the tool without being told. I tested that with a second bot, with the skill removed and then restored. In a like-for-like timing of the decimals sheet the two paths took about 20 seconds each, so MCP was not slower. The long numbers took 17 minutes against about 2 because the bot typed the digits.

## What I did
- I ran new ladder, decimals and long numbers sheets through the MCP server, and counted the calls in the server log.
- I created a second bot with an empty chat, deleted the shared skill for the test, and asked it sums without naming any tool.
- I estimated the context that the MCP definitions and the skill take.
- I compared the two ways in a table and recommended one for each case.
- I timed the decimals sheet on both paths with a page timer, naming the path on each sheet, and read the log in the bot's terminal to check which path ran.

## Claims
- The sums were equal because both ways run calc.py.
  > "On the sums the two ways are equal, because both run calc.py."
- A new bot did not use the MCP tools on its own.
  > "So a new bot did not use the MCP tools on its own."
- Without the skill the new bot used its own Python.
  > "Math 2 gave the right answer, 853973422267317150596.92723, from its own Python."
- With the skill the new bot ran calc.py in the shell.
  > "Math 2 followed the skill and ran python3 calc.py in the shell."
- The long numbers reply was slow because of the typing, not the tools.
  > "The reply took about 17 minutes, because the bot typed about 11,600 digits into the chat as three messages."
- The bot wrote some long answers in words.
  > "17 of 20 as sent, and the other three are right in words"
- The context sizes are an estimate.
  > "Those sizes are my estimate at four characters per token, and I did not measure usage."
- Cloudflare reports that describing its 2,500 endpoints as tools would take about 1.17 million tokens, against roughly 1,000 for two tools.
  > "Its API has over 2,500 endpoints, and it reports that describing each one as a tool would take about 1.17 million tokens, against roughly 1,000 for two tools, search and execute, with which the model writes code that a sandbox runs"
- A server on the web reaches clients that cannot start a command, at the price of a key and Azure resources.
  > "If a client cannot start a command, a server on the web, as in Part 4, reaches it, with a key to look after and Azure resources to delete."
- MCP is more work to write.
  > "It is a second program of 153 lines with 145 more checks."
- MCP is better documented, but not by the Grok Bot docs.
  > "MCP is better, but not because of the Grok Bot docs."
- Both ways need an instruction.
  > "Both ways need an instruction."
- For a small program I would start with the plain program.
  > "For one small program like this one, I would start with the plain program, because it is less to write."
- MCP was not slower in a like-for-like timing.
  > "Is MCP slower? Not in my timing."
- The shell path took about 20 seconds on the decimals sheet.
  > "The shell path, calc.py run as a command, took 21.0 and 20.2 seconds on two sheets."
- The MCP path took about 20 seconds on the decimals sheet.
  > "The MCP path took 18.5 and 20.7 seconds on two others"
- The real gap was the long numbers, because of how the answers were delivered.
  > "The gap that is real is the long numbers, 17 minutes against about 2."
- Once the server is installed, the way 3 wording no longer keeps the bot on the shell.
  > "Once the server is installed, the way 3 wording no longer keeps the bot on the shell, so I named the path on every later sheet."
- As sent means marked as the bot wrote it.
  > "As sent means marked as the bot wrote it, and the sheet asked for digits only."

## Outcome
Equal results, more work for MCP, and an instruction needed either way. I would use MCP for a tool that I keep or share, and the plain program for a quick private one.

## Caveats
Every result is one run or a few, and the last two new-bot trials were in a chat that already mentioned the tools. I did not re-time the ladder or the long numbers. I did not measure usage, test a login, or download the file that the bot offered for the long answers. I ran one decimals sheet through the server on the web in Part 4.
