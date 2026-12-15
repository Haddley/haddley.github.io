---
type: post
slug: grokmath3
title: "Math with Grok (Part 3)"
date: "2026-12-16"
series: Math with Grok
part: 3
builds_on: [grokmath1]
topics: [mcp, mcp-server, stdio, json-rpc, connectors]
tools: [Grok Bot, Python, MCP, calc_mcp.py]
status: current
checked: "2026-12-16"
source_hash: "c3cdde6d8eba"
generated_by: manual
---

**Summary.** I turned the calculator into a stdio MCP server with four tools, tested it with 145 checks and the official MCP Python SDK, and added it to the Math bot by asking the bot to write the file and add the server by its command. The bot used the tools when I asked it to. The server is registered with the account, it does not appear on the Manage apps page, and it still worked after the computer had been asleep for two hours. I read the log in the bot's own terminal as well as through the bot.

## What I did
- I wrote calc_mcp.py, which calls the same functions as calc.py, takes and returns numbers as text and writes a log line for each call.
- I tested it as a bot would, and with the official SDK, which I did not write.
- I opened the browser's Add a custom connector form, which takes only a remote server, and cancelled it. I asked the bot to write the file, check its hash, send the server three messages by hand and add the server by its command.
- I asked the bot to use the tools and to read back the log.
- I asked a second bot where the server is stored.
- I read the log myself in the bot's terminal, and I woke the computer and called the tool again to see whether the server survived.

## Claims
- The MCP message tools/list is how the tool is found.
  > "In MCP the second message, tools/list, is how the tool is found."
- The Grok Bot docs do not seem to explain how to write a server.
  > "The Grok Bot docs do not seem to explain how to write a server."
- The server is short and needs no packages.
  > "calc_mcp.py is 153 lines of Python with no packages."
- The tests pass on two Pythons.
  > "Its 145 checks pass on Python 3.12 and 3.15."
- A log is not part of MCP.
  > "A log is not part of MCP, and I could add the same one to calc.py."
- The Add a custom connector form in the browser adds only a remote server, so the bot had to add my command server.
  > "It is titled "Add MCP Server" and takes a name, a server URL and headers, so it adds only a remote server."
- The hash matched and no approval card came up.
  > "The hash matched on the first try, and no approval card came up."
- The Grok Bot app keeps the entry with the account, not as a file on the computer.
  > "So the Grok Bot app keeps the entry with the account, and it is not a file on the computer."
- I could not force an update or a restart.
  > "I could not force an update or a restart, and I could not see where the app keeps the entry, so I cannot promise more."
- I read the log myself, and it matched what the bot had shown.
  > "I also read the file myself in the bot's terminal (Bot's computer, then Open, then the terminal icon), and it matched what the bot had shown."
- Only the MCP server writes the log, so it shows which calls went through MCP.
  > "Only the MCP server writes this log, so the three lines show that the calls went through it and not through a shell command."
- The server survived the computer sleeping.
  > "The bot's computer had been asleep for over two hours when I woke it."

## Outcome
A tested MCP server, added to the bot in one message, that the bot called when asked and that a log can account for call by call.

## Caveats
The server does not appear on the Manage apps page, and I did not test the Command type in the desktop app. Part 4 puts the same server on the web, and Part 5 runs the questions through this server and compares it with the plain program.
