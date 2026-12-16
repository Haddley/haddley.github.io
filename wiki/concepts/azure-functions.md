---
type: concept
slug: azure-functions
title: "Azure Functions"
description: "I use Azure Functions as small web services that another system calls: a QR code service for Business Central, and MCP servers for a Foundry voice agent and a Grok Bot."
posts: [grokmath4, azurefoundryagent4, azurefunctionsbc2, azurefunctionsbc]
status: current
checked: "2026-12-16"
manual: true
---

**Summary.** I used Azure Functions in four posts, always as a small web service that something else calls: a QR code service for Business Central, an MCP server for a Foundry voice agent, and an MCP server for a Grok Bot. The same questions came up each time: who may call the function, how to write it, how it gets to Azure, and how to see and remove what it made.

## The idea
- An Azure Function runs my code when something calls its address, so another system can use a job that it cannot do itself, such as drawing a QR code or saving a record.
- A function can be an MCP server. For the Foundry voice agent I used the Azure Functions MCP extension, which turns a Python function into a tool. For the Grok Bot I wrote one plain HTTP function around a server file that I had already tested.
- Who may call it is a choice. The QR code function was anonymous. The two MCP servers need a function key in a header. Microsoft Entra sign-in is the stronger choice: the Foundry template shipped with it and I replaced it with a key, and I later tested it with Grok Bot on the extension version, not on the plain function.
- Both MCP servers ran on the Flex Consumption plan with Application Insights, and Application Insights is where I read what had been called.
- A demo is easiest to remove when it has a resource group of its own, because one command then removes everything, including the key. The OAuth tests also made Entra registrations, service principals, consent grants and Grok connectors, which I removed one by one.
- Locally, the extension needs Azure Functions Core Tools and the Azurite storage emulator.
- Built-in MCP authentication, which is Microsoft Entra ID sign-in in front of the server, worked with Grok Bot once I registered a client ID and its reply address and added Grok's client to the server's allowed clients, because the one-click feature allows only Visual Studio Code. Without pre-authorization, Microsoft also needed a service principal for the server and asked me to approve two screens.
- Grok Bot worked with the extension version: it read the event stream and sent back the session ID, but it seemed to keep the tool list from the day that I added the connector, and it lost the connector after a redeploy.

## Claims
- Business Central cannot draw a QR code, so a function draws it.
  > "Business Central cannot draw a QR code by itself." — azurefunctionsbc
- The QR code function was anonymous, so anyone with the address could call it.
  > "The code sets authLevel to anonymous, so anyone who has the address can call it." — azurefunctionsbc
- GitHub Actions built and deployed the QR code function after each push.
  > "The workflow built the Function App and deployed it, so a push to the repository updates the function." — azurefunctionsbc
- The Business Central extension had to be allowed to make HttpClient requests before it could call the function.
  > "I had to enable Allow HttpClient Requests for the extension before the call worked." — azurefunctionsbc2
- The extension's code keeps a placeholder for the function key and says to protect it in production.
  > "IMPORTANT: Use Isolated Storage or Azure Key Vault integration in production" — azurefunctionsbc2
- The Functions MCP extension turns a Python function into an MCP tool with one decorator.
  > "I chose an Azure Function, because the Functions MCP extension turns a Python function into an MCP tool with one decorator." — azurefoundryagent4
- The Foundry template shipped with Entra sign-in, and I chose a function key instead.
  > "As shipped, the template protects the MCP endpoint with Microsoft Entra sign-in, and `azd up` would register a new application in the tenant." — azurefoundryagent4
- With the extension, the key is a system key that goes in an x-functions-key header.
  > "The default is `System`, which asks for the extension's system key in an `x-functions-key` header." — azurefoundryagent4
- The extension's endpoint wants a session before any tool call.
  > "An MCP endpoint wants a session first, so the calls are `initialize`, then `notifications/initialized`, then `tools/call` with the session ID in a header." — azurefoundryagent4
- Running the extension locally needs Core Tools and a storage emulator.
  > "The function needs Azure Functions Core Tools and a storage emulator, Azurite." — azurefoundryagent4
- The Foundry deployment made a Function App with storage, an identity, Application Insights and a Log Analytics workspace.
  > "a Function App on the Flex Consumption plan, a storage account, a user-assigned managed identity, Application Insights and a Log Analytics workspace" — azurefoundryagent4
- The MCP route for the voice agent took one Python file and a function key.
  > "A function tool needs client code that the playground does not have, and the MCP route took one Python file and a function key." — azurefoundryagent4
- The plain function for the Grok Bot answers 401 without the right key and runs nothing.
  > "Without the key, or with a wrong one, the function answers 401 and nothing runs." — grokmath4
- The key that I used is the app's default function key and not the master key.
  > "and not the master key, which Azure uses for the runtime's admin endpoints." — grokmath4
- Application Insights holds the function's log.
  > "Application Insights holds the function's log, which is how I check later what arrived." — grokmath4
- The extension would have been less code than my plain function only if I had started from nothing.
  > "If I had started from nothing, the extension would have been less code, because none of it would be MCP." — grokmath4
- Grok Bot called the extension version on Azure, and all six calls were right.
  > "Six calls arrived, and all six were right." — grokmath4
- Grok sends back the session ID that the extension gives it.
  > "So Grok sends back the session ID that `initialize` gave it." — grokmath4
- The extension answers only as an event stream.
  > "It answers only as an event stream, and it replies 406 to a client that does not accept both JSON and event streams." — grokmath4
- The bot lost the connector after a redeploy, and I do not know why.
  > "I do not know whether the empty list or the redeploy made the connector vanish, and I did not test it." — grokmath4
- The one-click feature makes an Entra app registration for the server, with one scope.
  > "That registration stands for the server, and it has one scope, `user_impersonation`." — grokmath4
- The client ID that Grok asks for belongs to a second Entra app registration that stands for Grok.
  > "The client ID that Grok asks for is the ID of an app registration in Entra that stands for Grok." — grokmath4
- Built-in MCP authentication made the server answer 401 with a pointer to its protected resource metadata.
  > "A request with no sign-in now gets a 401 and a `WWW-Authenticate` header that points to the server's protected resource metadata." — grokmath4
- The one-click feature allows only Visual Studio Code, so Grok's client had to be added.
  > "The one-click feature allows only Visual Studio Code, both as a pre-authorized client and as an allowed client application." — grokmath4
- A pre-authorized client gets no approval screen.
  > "A pre-authorized client gets no approval screen from Microsoft, and I did not test whether the allowed list was needed." — grokmath4
- Without pre-authorization, Microsoft refused the sign-in until the server's registration had a service principal.
  > "the server's app registration had no service principal (an enterprise application) in my tenant." — grokmath4
- Microsoft showed two approval screens, and a ticked box made the approval cover everyone in the organization.
  > "The grants that it made are for everyone in the organization (`AllPrincipals`), for the scopes `user_impersonation` and `offline_access`." — grokmath4
- After the OAuth sign-in, both calls from Grok returned 200.
  > "Both returned 200, and the `add` call carried a session ID." — grokmath4
- The plain function keeps one definition of the tools.
  > "The plain function keeps one definition of the tools, and the same file runs as a command in Part 3 and on the web here." — grokmath4
- One command removes the demo's resource group, and the key goes with it.
  > "One command removes the resource group and everything in it, and with the function app goes the key:" — grokmath4
- For the OAuth tests I also deleted two Entra app registrations, their two service principals and an organization-wide consent grant.
  > "In Microsoft Entra I deleted the two app registrations, their two service principals and the consent grants that covered everyone in my organization." — grokmath4
- Entra keeps a deleted registration in its recycle bin for 30 days.
  > "Entra keeps a deleted registration in its recycle bin for 30 days, so I could still restore the two registrations until then." — grokmath4
- I did not check what the Grok demo cost.
  > "I did not check what the demo cost." — grokmath4

## Where the posts differ
- The QR code function accepts any caller, and the MCP servers need a key.
  > "The code sets authLevel to anonymous, so anyone who has the address can call it." — azurefunctionsbc
  > "Without the key, or with a wrong one, the function answers 401 and nothing runs." — grokmath4
- The voice agent's server uses the extension, and the Grok Bot's server is one plain function around my own file.
  > "I chose an Azure Function, because the Functions MCP extension turns a Python function into an MCP tool with one decorator." — azurefoundryagent4
  > "The plain function keeps one definition of the tools, and the same file runs as a command in Part 3 and on the web here." — grokmath4
- The QR code function deploys from GitHub Actions, the voice agent's server with azd, and the Grok Bot's with a publish command.
  > "The workflow built the Function App and deployed it, so a push to the repository updates the function." — azurefunctionsbc
  > "I set the environment (East US, no virtual network) and ran `azd up`." — azurefoundryagent4
  > "The publish takes one or two minutes and prints the address" — grokmath4

## What I concluded
An Azure Function is a good size for a service that one other system calls. Decide first who may call it: nobody needs to be checked for a harmless QR code, a server that runs for a bot needs at least a function key, and Entra sign-in is the stronger choice. I removed it from the Foundry template, and later tested it with Grok Bot on the extension version, where it worked once I had registered a client ID and its reply address, and, without pre-authorization, created a service principal and approved two Microsoft screens. Decide next how to write an MCP server: the extension saves protocol code only when starting from nothing, and my plain function kept one tested file. Grok Bot worked with both. Give a demo a resource group of its own, remove what an OAuth test adds to Entra and to the client, read what was called in Application Insights, and check the cost, which I did not do for the Grok demo.
