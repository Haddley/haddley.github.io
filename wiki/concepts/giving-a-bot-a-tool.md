---
type: concept
slug: giving-a-bot-a-tool
title: "Giving a bot a tool"
description: "I gave models and bots tools in four setups, and asked of each how the tool is found and how it is called."
posts: [grokmath5, grokmath4, grokmath3, grokmath2, grokmath1, grokgoogleads5, grokgoogleads1]
status: current
checked: "2026-12-16"
manual: true
---

**Summary.** A model only suggests a tool call, and a harness runs it. Every tool raises two questions: how is it found, and how is it called. I answered them for function calling in my own program, for a plain program with a skill on a Grok Bot's computer, and for an MCP server, first as a command on the bot's computer and then behind a web address on Azure with a key. The sums were the same in each, and a new bot used none of them without being told.

## The idea
- The model suggests a call and the harness makes it, so a tool is a property of the harness and not of the model.
- How a tool is found differs: a list sent with every request, a skill and a memory note, or a server that lists its own tools.
- How a tool is called differs: a program that runs a function, a shell command, or a request to an MCP server.
- An MCP server can run as a command on the bot's computer or sit behind a web address, and the harness finds and calls it in the same three messages.
- A server on the web is called by the harness over HTTPS, and it should check who calls it: I used a function key in a header.
- On Azure there are two ways to write the server: one plain function that speaks MCP through my own tested file, or the Azure Functions MCP extension, which speaks it for me. The extension saves protocol code only when starting from nothing, and the model reads less about each tool. Grok Bot called both, and it sends back the session ID that the extension gives it.
- Neither a skill nor an MCP server was enough to make a new bot use a tool without being told.
- The descriptions of tools take up context, which matters with many tools and little with four. Cloudflare reports 1.17 million tokens for 2,500 endpoints as tools, against roughly 1,000 for two tools that let the model write code.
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
- The same MCP server code ran as a command and behind a web address.
  > "The server code did not change." — grokmath4
- The model does not talk to the server on the web. The harness makes the request.
  > "The model never talks to Azure." — grokmath4
- The Azure Functions MCP extension would have been less code than my plain function only if I had started from nothing.
  > "If I had started from nothing, the extension would have been less code, because none of it would be MCP." — grokmath4
- Written for the extension, the same four tools gave the same records, but the model reads less about each tool.
  > "The extension version is a second copy of the tools, and the model reads less about each one." — grokmath4
- Grok Bot sends back the session ID that the Azure Functions MCP extension gives it.
  > "So Grok sends back the session ID that `initialize` gave it." — grokmath4
- Grok Bot can sign in to an MCP server through OAuth with Microsoft Entra ID, once it has a client ID, which is an Entra app registration that I create for it, and its reply address is registered. Microsoft asks the user to approve, unless the client is pre-authorized, and one approval can cover everyone in the organization.
  > "Both returned 200, and the `add` call carried a session ID." — grokmath4
- The bot seems to keep a connector's tool list from the day it was added.
  > "So the bot seems to keep the tool list from the day that I added the connector." — grokmath4
- The plain function keeps one definition of the tools, and the same file serves the command and the web address.
  > "The plain function keeps one definition of the tools, and the same file runs as a command in Part 3 and on the web here." — grokmath4
- The sums were equal in the two ways.
  > "On the sums the two ways are equal, because both run calc.py." — grokmath5
- A new bot did not use the MCP tools on its own.
  > "So a new bot did not use the MCP tools on its own." — grokmath5
- Both ways need an instruction.
  > "Both ways need an instruction." — grokmath5
- The context sizes are an estimate, and usage was not measured.
  > "Those sizes are my estimate at four characters per token, and I did not measure usage." — grokmath5
- With thousands of endpoints, tool definitions alone would take about a million tokens, so Cloudflare lets the model write code instead.
  > "Its API has over 2,500 endpoints, and it reports that describing each one as a tool would take about 1.17 million tokens, against roughly 1,000 for two tools, search and execute, with which the model writes code that a sandbox runs" — grokmath5
- A server on the web reaches clients that cannot start a command, at the price of a key and Azure resources.
  > "If a client cannot start a command, a server on the web, as in Part 4, reaches it, with a key to look after and Azure resources to delete." — grokmath5
- The shell path and the MCP path took the same time on the decimals sheet.
  > "Is MCP slower? Not in my timing." — grokmath5
- Once the server is installed, the older wording no longer keeps the bot on the shell.
  > "Once the server is installed, the way 3 wording no longer keeps the bot on the shell, so I named the path on every later sheet." — grokmath5

## Where the posts differ
- Google Ads with Grok sends the model a list of functions with every request, and Math with Grok tells the bot in words or lets the server list its tools.
  > "With every request my program sends Grok a list of tools, which are named Python functions such as list_campaigns." — grokgoogleads1
  > "Nothing forces the bot to use the program. The skill and the note only ask." — grokmath1

## What I concluded
Choose how a tool is found and called by what you need to keep. A plain program with a skill is the least to write, and an MCP server is the standard that works with other clients. In both, say in an instruction when the bot should use the tool, because a new bot did not find it on its own. An MCP server on the web adds a key to look after and Azure resources to delete, and it is added with a form and not a pasted message. The key can be replaced by an OAuth sign-in, which Grok Bot handled once I registered a client ID and its reply address. Microsoft then asks the user to approve, unless the client is pre-authorized, and an approval can cover everyone in the organization. On Azure, a plain function around a file that is already tested keeps one definition of the tools. The Azure Functions MCP extension needs no protocol code, but it is a second copy of the tools with less for the model to read, and Grok Bot worked with it, reading the event stream and sending the session ID.
