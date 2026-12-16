---
type: concept
slug: grok-bot
title: "Grok Bot"
description: "I set up xAI's always-on cloud agent product, taught it a library hold, scheduled routines, and used a bot as a read-only Google Ads analyst on a cloud computer that all of my bots share."
posts: [grokmath5, grokmath4, grokmath3, grokmath1, grokgoogleads5, grokbot2, grokbot]
status: current
checked: "2026-12-16"
manual: true
---

**Summary.** Grok Bot is a cloud agent with desktop and mobile clients. Bot work runs on a cloud computer that all bots on an account share. I installed the macOS client, taught a browser skill, scheduled a book-club routine, and then used a bot as a read-only analyst for Google Ads. The shared computer means that bots are roles, not security boundaries. In Math with Grok I gave a bot a calculator as a plain program, as an MCP server it runs as a command, and as an MCP server on Azure that I added with a form.

## The idea
- The client app is not where the agent runs. Work lands on a cloud computer.
- All bots on one account share that computer, so a key that one bot holds is within reach of the others.
- Teach a task turns a demo into a skill, and a routine is a saved instruction plus a schedule.
- In my setup the bot ran shell commands that it learned from my instructions and memories. Grok Bot can also add tools through MCP.
- Instructions are manners, not locks, so the real limit has to sit in the credentials.
- A scheduled run can find nothing to do, and chat is the override.
- A bot can be given a tool of its own, as a plain program on the shared computer with a skill, or as an MCP server. A new bot did not use either on its own without being told.
- A connector added with the Add MCP Server form switches to an OAuth form when the server asks for a sign-in. It worked with Microsoft Entra ID once I gave it a client ID, registered its reply address, and either pre-authorized the client or approved Microsoft's two screens.
- A connector added with the Add MCP Server form worked with a server that answers as an event stream and uses sessions, and the bot sent back the session ID. It seemed to keep the connector's tool list from the day that I added it.

## Claims
- Bots do not run their work on the laptop that hosts the chat app.
  > "I chat with it from a macOS app (there are also Windows, Linux, iOS, and Android clients), but the bots do not run their work on my laptop." — grokbot
- The cloud computer is a Firecracker microVM that runs in the US, according to the documentation.
  > "a Firecracker microVM (a small virtual computer) that, according to xAI's security documentation, runs in the US" — grokbot
- All bots share one computer.
  > "All of my bots share that one computer." — grokbot
- Teach a task records a demo into a skill.
  > "Grok Bot can watch you work on the cloud computer and turn the demo into a skill." — grokbot2
- A routine is a saved instruction plus a schedule.
  > "A routine is a saved instruction plus a schedule." — grokbot2
- The scheduled run placed nothing, and the routine has not placed a hold on its own.
  > "So the routine has not yet placed a hold on its own, and its one-day window cannot catch a late post." — grokbot2
- The library PIN stays out of the transcript.
  > "The library PIN never appears in the Grok Bot transcript." — grokbot2
- The bot ran commands in its shell, and learned them from my instructions and memories.
  > "Here the bot runs commands in its shell, and it learned them from my instructions and memories." — grokgoogleads5
- Rules are not the protection.
  > "A model can ignore its rules, so they are not the protection." — grokgoogleads5
- A routine delivered a digest into the chat.
  > "The digest arrived under "Today 7:56 AM", with no message from me before it." — grokgoogleads5
- All of my bots share one computer and one skill library.
  > "All of my bots share one computer and one skill library." — grokmath1
- A tool that a bot was given still needs an instruction to be used.
  > "Nothing forces the bot to use the program. The skill and the note only ask." — grokmath1
- An MCP server that a bot adds by command is kept with the account, not on the computer.
  > "So the Grok Bot app keeps the entry with the account, and it is not a file on the computer." — grokmath3
- A server added with the Add MCP Server form appears under Manage apps, and a server that a bot added by command does not.
  > "The server that the bot added by command in Part 3 never appeared there." — grokmath4
- When an OAuth sign-in fails, Grok Bot's popup shows its own page and hides Microsoft's reason.
  > "This time Grok's popup ended on its own page, **Unable to authorize app**, which says nothing about the cause." — grokmath4
- Grok Bot's browser form asks for the server address first, and asks for an OAuth client ID only after it has contacted the server.
  > "The browser form had no such field, and asked for the client ID only after it had the address." — grokmath4
- Grok Bot asks for a client ID when a server needs an OAuth sign-in, and its reply address is a fixed address.
  > "its reply address is `https://grok.com/connectors-oauth-exchange-code/`." — grokmath4
- Grok Bot sends back the session ID that an MCP server gives it at initialize.
  > "So Grok sends back the session ID that `initialize` gave it." — grokmath4
- The bot seems to keep a connector's tool list from the day it was added.
  > "So the bot seems to keep the tool list from the day that I added the connector." — grokmath4
- With two servers that have the same tool names, I name the server that I mean.
  > "I did not test which server it picks when I do not name one, so from here every sheet names the server that I mean." — grokmath4
- A new bot did not use the MCP tools on its own.
  > "So a new bot did not use the MCP tools on its own." — grokmath5
- Once an MCP server is installed, a way 3 sheet no longer keeps the bot on the shell.
  > "Once the server is installed, the way 3 wording no longer keeps the bot on the shell, so I named the path on every later sheet." — grokmath5

## Where the posts differ
- Part 1 is setup and architecture, Part 2 is live browser work, and Part 5 of the Google Ads series uses a bot as a read-only analyst.
  > "Further down is background that a reader can skip" — grokbot
  > "Grok Bot can watch you work on the cloud computer and turn the demo into a skill." — grokbot2
  > "I invited a second Google login to my Ads account with the Read only access level" — grokgoogleads5
- Part 1 treats instructions as the brake, and Part 5 moves the limit into the credentials.
  > "the instructions I give it are my main brake, and instructions are manners, not locks." — grokbot
  > "A model can ignore its rules, so they are not the protection." — grokgoogleads5

## What I concluded
Treat Grok Bot as a teammate with a shared cloud computer. Teach workflows as skills, put standing work on a routine, keep secrets in the vault, and put the real limit in the credentials, because separate bots are not a security boundary.
