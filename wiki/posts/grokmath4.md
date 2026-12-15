---
type: post
slug: grokmath4
title: "Math with Grok (Part 4)"
date: "2026-12-16"
series: Math with Grok
part: 4
builds_on: [grokmath3]
topics: [azure-functions, remote-mcp, streamable-http, api-key, connectors]
tools: [Grok Bot, MCP, Azure Functions, Azure Functions MCP extension, Application Insights, calc_mcp.py]
status: current
checked: "2026-12-16"
source_hash: "87f69b8e837a"
generated_by: manual
---

**Summary.** I put the MCP server from Part 3 behind a web address on Azure, as an Azure Function that hands each POST to the same calc_mcp.py. The function needs a function key in an x-functions-key header. I added it to Grok Bot with the Add MCP Server form, pasted the key myself, and asked the Math bot to use it. The bot called the Azure server, a decimals sheet came back 8 of 8, and the function's own log showed the calls.

## What I did
- I wrote function_app.py, tested it with 15 checks before deploying it, and deployed it to a resource group of its own on Azure.
- I checked the key with plain requests (401 without it, 200 with it) and with the official MCP Python SDK over HTTP.
- I filled in the Add MCP Server form with a name, the address and an x-functions-key header, pasted the key, and clicked Add MCP.
- I asked the bot to list its tools and to call add and multiply on the Azure server only.
- I sent it a decimals sheet that names the Azure server, and read the calls in the function's Application Insights log.
- I read the log of the command server from Part 3 to check that it was not called.
- I wrote the same four tools for the Azure Functions MCP extension, ran them on my Mac with the Functions host and Azurite, compared 12 calls with calc_mcp.py, deployed them to a second resource group, and connected them to the bot.
- I changed add to log whether each call carried a session ID, and read the log in Application Insights.

## Claims
- The server code did not change between Part 3 and Part 4.
  > "The server code did not change."
- The key goes in a header so that it is not part of the address.
  > "I use the header, so that the key is not part of the address, where it could end up in logs and history."
- The function key is a shared secret that does not say who is calling.
  > "Anyone who holds it can call the function."
- The key is the app's default function key, not the master key.
  > "It opens the app's HTTP functions, and the app has one."
- The function refuses a request with no key or a wrong key.
  > "Without the key, or with a wrong one, the function answers 401 and nothing runs."
- Cloudflare's MCP server for its own API is an example of OAuth, which I did not test.
  > "Cloudflare's MCP server for its own API is a real example: it follows OAuth 2.1 and gives the agent only the permissions that the user approves"
- The form takes only a name, an address and headers, so a fixed header was what I could send.
  > "The Add MCP Server form has only a name, an address and headers, so a fixed header was what I could send."
- I did not test OAuth sign-in.
  > "I did not test OAuth."
- The connector appears under Manage apps, and the command server from Part 3 never did.
  > "The server that the bot added by command in Part 3 never appeared there."
- The bot had two servers with the same four tool names.
  > "The bot now has two servers with the same four tool names."
- I did not test which server the bot picks when it is not told.
  > "I did not test which server it picks when I do not name one, so from here every sheet names the server that I mean."
- The model does not talk to Azure; the harness does.
  > "The model never talks to Azure."
- Each call arrived at the function as three requests.
  > "so each call arrived as three requests: a 200, a 202 and a 200."
- The decimals sheet was right and took 24.6 seconds, once.
  > "The reply was 8 of 8, marked as sent, in 24.6 seconds by the same page timer as before."
- One run is not enough to say that the web is slower.
  > "This is one run, so I cannot say that the web is slower."
- I did not check what the demo cost.
  > "I did not check what the demo cost."
- I deleted the resource group and disconnected the connector after the screenshots.
  > "I ran it after taking the screenshots, and the function's address no longer resolves."
- Deleting the resource group removes everything and the key.
  > "One command removes the resource group and everything in it, and with the function app goes the key:"
- The Azure Functions MCP extension answers the MCP messages itself, so I write only the tools.
  > "and I write only the tools, one decorated function for each."
- I ran the extension version on my Mac first and then on Azure, in a resource group of its own.
  > "I ran this version on my Mac first, with the Azure Functions host and the Azurite storage emulator, and then on Azure, in a resource group of its own."
- Of 12 calls to the extension version and to calc_mcp.py, 8 gave the same record, and the other 4 were refusals.
  > "Of those, 8 gave the same record, including two 4,404-digit numbers added."
- The extension version does not mark a refused call as an error.
  > "A client sees a normal reply that says"
- The extension would have been less code only if I had started from nothing.
  > "If I had started from nothing, the extension would have been less code, because none of it would be MCP."
- The extension version is a second copy of the tools, and the model reads less about each one.
  > "The extension version is a second copy of the tools, and the model reads less about each one."
- The extension answers only as an event stream, and it replies 406 to a client that does not accept both JSON and event streams.
  > "It answers only as an event stream, and it replies 406 to a client that does not accept both JSON and event streams."
- Grok Bot worked with the extension version: the bot listed the four tools and six calls came back right.
  > "Six calls arrived, and all six were right."
- The bot said that the extension version's tool descriptions were shorter than the plain server's.
  > "a bit shorter than the other server's"
- Grok sends back the session ID that initialize gave it.
  > "So Grok sends back the session ID that `initialize` gave it."
- I did not test whether Grok keeps one session for several calls.
  > "I did not test whether it keeps one session for several calls or starts a new one for each call"
- The bot seems to keep a connector's tool list from the day it was added.
  > "So the bot seems to keep the tool list from the day that I added the connector."
- The bot lost the connector after a redeploy, and I do not know why.
  > "I do not know whether the empty list or the redeploy made the connector vanish, and I did not test it."

## Outcome
The same MCP server works behind a web address. The bot called it and the answers were right. The price is a key to look after, a public address, and Azure resources to delete afterwards. The Azure Functions MCP extension is another way to write the server: it needs no protocol code, but it is a second copy of the tools with less for the model to read, and Grok Bot called it correctly and sent the session ID.

## Caveats
I ran one decimals sheet, once. I did not test OAuth or the built-in MCP authentication, a second bot using the connector, which server the bot picks when it is not told, the ladder or the long numbers through Azure, the extension version on a decimals sheet, whether the bot keeps one session for several calls, what made the connector vanish for the bot, or another MCP client. I do not know how Grok stores the key.
