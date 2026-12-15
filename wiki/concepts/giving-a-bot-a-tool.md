---
type: concept
slug: giving-a-bot-a-tool
title: "Giving a bot a tool"
description: "I gave models and bots tools four ways, and asked of each how the tool is found and how it is called."
posts: [grokmath4, grokmath3, grokmath2, grokmath1, grokgoogleads5, grokgoogleads1]
status: current
checked: "2026-12-16"
manual: true
---

**Summary.** A model only suggests a tool call, and a harness runs it. Every tool raises two questions: how is it found, and how is it called. I answered them for function calling in my own program, for a plain program with a skill on a Grok Bot's computer, and for an MCP server. The sums were the same in each, and a new bot used none of them without being told.

## The idea
- The model suggests a call and the harness makes it, so a tool is a property of the harness and not of the model.
- How a tool is found differs: a list sent with every request, a skill and a memory note, or a server that lists its own tools.
- How a tool is called differs: a program that runs a function, a shell command, or a request to an MCP server.
- Neither a skill nor an MCP server was enough to make a new bot use a tool without being told.
- The descriptions of tools take up context, which matters with many tools and little with four.
- The code is not what makes a tool slow: the shell path and the MCP path took the same time on the same sheet.

## Claims
- A tool is something that a harness runs when the model suggests it.
  > "A tool is something that a harness runs when the model suggests it." — grokmath1
- The model cannot run anything itself.
  > "It reads and writes text, and it cannot run anything itself." — grokmath1
- With function calling, my program runs the function that Grok asks for.
  > "When a question needs one, Grok asks my program to run it, and my program runs it and sends the result back for Grok to explain." — grokgoogleads1
- A bot in Grok Bot runs shell commands that it learned from instructions and memories.
  > "Here the bot runs commands in its shell, and it learned them from my instructions and memories." — grokgoogleads5
- With a computer the bot was exact, with its own code or with calc.py.
  > "With a computer, either its own code or calc.py, it was exact on every question." — grokmath2
- With MCP, the tools/list message is how the tool is found.
  > "In MCP the second message, tools/list, is how the tool is found." — grokmath3
- The sums were equal in the two ways.
  > "On the sums the two ways are equal, because both run calc.py." — grokmath4
- A new bot did not use the MCP tools on its own.
  > "So a new bot did not use the MCP tools on its own." — grokmath4
- Both ways need an instruction.
  > "Both ways need an instruction." — grokmath4
- The context sizes are an estimate, and usage was not measured.
  > "Those sizes are my estimate at four characters per token, and I did not measure usage." — grokmath4
- The shell path and the MCP path took the same time on the decimals sheet.
  > "Is MCP slower? Not in my timing." — grokmath4
- Once the server is installed, the older wording no longer keeps the bot on the shell.
  > "Once the server is installed, the way 3 wording no longer keeps the bot on the shell, so I named the path on every later sheet." — grokmath4

## Where the posts differ
- Google Ads with Grok sends the model a list of functions with every request, and Math with Grok tells the bot in words or lets the server list its tools.
  > "With every request my program sends Grok a list of tools, which are named Python functions such as list_campaigns." — grokgoogleads1
  > "Nothing forces the bot to use the program. The skill and the note only ask." — grokmath1

## What I concluded
Choose how a tool is found and called by what you need to keep. A plain program with a skill is the least to write, and an MCP server is the standard that works with other clients. In both, say in an instruction when the bot should use the tool, because a new bot did not find it on its own.
