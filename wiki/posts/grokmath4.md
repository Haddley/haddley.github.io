---
type: post
slug: grokmath4
title: "Math with Grok (Part 4)"
date: "2026-12-16"
series: Math with Grok
part: 4
builds_on: [grokmath3]
topics: [azure-functions, remote-mcp, streamable-http, api-key, connectors, oauth, microsoft-entra-id]
tools: [Grok Bot, MCP, Azure Functions, Azure Functions MCP extension, Microsoft Entra ID, Application Insights, calc_mcp.py]
status: current
checked: "2026-12-16"
source_hash: "6adbe8ee98c5"
generated_by: manual
---

**Summary.** I put the MCP server from Part 3 behind a web address on Azure, as an Azure Function that hands each POST to the same calc_mcp.py. The function needs a function key in an x-functions-key header. I added it to Grok Bot with the Add MCP Server form, pasted the key myself, and asked the Math bot to use it. The bot called the Azure server, a decimals sheet came back 8 of 8, and the function's own log showed the calls. I then wrote the same tools for the Azure Functions MCP extension, ran them on my Mac and on Azure, and signed Grok Bot in to them with a key and through OAuth with Microsoft Entra ID, with and without Microsoft's approval screens.

## What I did
- I wrote function_app.py, tested it with 15 checks before deploying it, and deployed it to a resource group of its own on Azure.
- I checked the key with plain requests (401 without it, 200 with it) and with the official MCP Python SDK over HTTP.
- I filled in the Add MCP Server form with a name, the address and an x-functions-key header, pasted the key, and clicked Add MCP.
- I asked the bot to list its tools and to call add and multiply on the Azure server only.
- I sent it a decimals sheet that names the Azure server, and read the calls in the function's Application Insights log.
- I read the log of the command server from Part 3 to check that it was not called.
- I wrote the same four tools for the Azure Functions MCP extension, ran them on my Mac with the Functions host and Azurite, compared 12 calls with calc_mcp.py, deployed them to a second resource group, and connected them to the bot.
- I changed add to log whether each call carried a session ID, and read the log in Application Insights.
- I turned on the portal's built-in MCP authentication for the extension version, which made an Entra app registration for the server with one scope.
- I added the address to Grok with no header, and Grok then changed its form to ask for OAuth credentials.
- I created a second app registration for Grok with one Azure CLI command, pasted its client ID into Grok's form, left the secret empty, and kept PKCE only.
- I read Grok's reply address from the sign-in request, registered it on the Grok client with one command, and checked it on Entra's Redirect URI configuration page.
- I added Grok's client to the server's allowed clients and pre-authorized it, signed in, and called add and multiply.
- I then removed the pre-authorization, found Microsoft's real answer by replaying Grok's request in a browser tab, created the server's service principal, approved Microsoft's two screens, and signed in again.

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
- Cloudflare's MCP server for its own API is an example of OAuth.
  > "Cloudflare's MCP server for its own API is a real example: it follows OAuth 2.1 and gives the agent only the permissions that the user approves"
- The form takes only a name, an address and headers, so a fixed header was what I could send to the plain function.
  > "so a fixed header was what I could send to the plain function."
- With built-in MCP authentication on, a request with no sign-in gets a 401 that points to the server's protected resource metadata.
  > "A request with no sign-in now gets a 401 and a `WWW-Authenticate` header that points to the server's protected resource metadata."
- Grok's browser form asks for the address first, and the OAuth form appears only after Add MCP.
  > "Grok asks for the address first."
- The browser form had no OAuth Client ID field, which the docs describe for the desktop app, and asked for the client ID only after it had the address.
  > "The browser form had no such field, and asked for the client ID only after it had the address."
- Grok read the metadata and filled in Microsoft's addresses and scopes by itself, and asked for a client ID.
  > "It had read the metadata and filled in Microsoft's authorize address, token address and scopes by itself."
- The client ID is the ID of an Entra app registration that stands for Grok, and one Azure CLI command makes it.
  > "The client ID that Grok asks for is the ID of an app registration in Entra that stands for Grok."
- In Grok's form the endpoints and scopes were already filled in, so I gave it the client ID and left the secret empty.
  > "The endpoints and scopes were already filled in."
- Entra cannot register a client on request, so Grok needs a client ID from me.
  > "so Grok needs a client ID from me."
- The reply address is the OAuth redirect URI, and Entra keeps it on the client's registration.
  > "OAuth calls it the redirect URI, and Entra keeps it on the client's registration."
- One Azure CLI command registers the reply address, and Entra lists it as a redirect URI on the Mobile and desktop applications platform.
  > "The Azure CLI command that registers it is one line."
- Grok's reply address after the sign-in is a fixed address that I read from its popup request.
  > "its reply address is `https://grok.com/connectors-oauth-exchange-code/`."
- I registered exactly that address, with the slash at the end, as a public client reply address, and both of my Grok connectors signed in through it.
  > "I registered exactly that address, with the slash at the end, on the Grok client as a public client reply address. Both of my Grok connectors signed in through it."
- The one-click feature allows only Visual Studio Code, so Grok's client had to be added.
  > "The one-click feature allows only Visual Studio Code, both as a pre-authorized client and as an allowed client application."
- A pre-authorized client gets no approval screen from Microsoft, and I did not test whether the allowed list was needed.
  > "A pre-authorized client gets no approval screen from Microsoft, and I did not test whether the allowed list was needed."
- With pre-authorization, nothing asked me to approve anything.
  > "Nothing asked me to approve anything, because I had pre-authorized the client."
- Without pre-authorization, Grok's popup ended on its own page, which says nothing about the cause.
  > "This time Grok's popup ended on its own page, **Unable to authorize app**, which says nothing about the cause."
- Microsoft's answer was that the server's app registration had no service principal in my tenant.
  > "the server's app registration had no service principal (an enterprise application) in my tenant."
- I did not check whether the server had a service principal during my first sign-in.
  > "I did not check whether it had one during my first sign-in."
- Microsoft showed two approval screens, and the second has a Consent on behalf of your organization box that was ticked when the page opened.
  > "that was ticked when the page opened."
- I accepted with the box ticked, so the grants are for everyone in the organization.
  > "The grants that it made are for everyone in the organization (`AllPrincipals`), for the scopes `user_impersonation` and `offline_access`."
- After the approval, Grok connected and the bot's calls reached the server with a 200 and a session ID.
  > "The server saw both calls, each with a 200, from an address in the United States, and the `add` call carried a session ID."
- After the sign-in, both calls from the bot returned 200, and the add call carried a session ID.
  > "Both returned 200, and the `add` call carried a session ID."
- The bot's description of its own tool list was wrong, and I trust the server log.
  > "So I trust the log and not the bot's description of its tool list."
- I did not wait for the access token to expire, so I did not test the refresh.
  > "I did not wait for the access token to expire, so I did not test the refresh that Grok's `offline_access` scope asks for."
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
- I removed everything from the extension and OAuth tests: a second resource group, two Entra registrations with their service principals and consent grants, and three connectors.
  > "In Microsoft Entra I deleted the two app registrations, their two service principals and the consent grants that covered everyone in my organization."
- Entra keeps a deleted registration in its recycle bin for 30 days.
  > "Entra keeps a deleted registration in its recycle bin for 30 days, so I could still restore the two registrations until then."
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
The same MCP server works behind a web address. The bot called it and the answers were right. The price is a key to look after, a public address, and Azure resources to delete afterwards. The Azure Functions MCP extension is another way to write the server: it needs no protocol code, but it is a second copy of the tools with less for the model to read, and Grok Bot called it correctly and sent the session ID. With the portal's built-in MCP authentication on, Grok Bot signed in through OAuth and called it, once I had registered a client ID and its reply address. Without pre-authorization, Microsoft also needed a service principal for the server and showed two approval screens.

## Caveats
I ran one decimals sheet, once. I did not test a token that has expired, a second bot using the connector, the plain function with built-in authentication, which server the bot picks when it is not told, the ladder or the long numbers through Azure, the extension version on a decimals sheet, whether the bot keeps one session for several calls, what made the connector vanish for the bot, whether the allowed list was needed, or another MCP client. I do not know how Grok stores the key.
