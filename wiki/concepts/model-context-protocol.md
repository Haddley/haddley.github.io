---
type: concept
slug: model-context-protocol
title: "Model Context Protocol"
description: "I use the Model Context Protocol (MCP) to connect AI models to external data sources, tools, and documentation."
posts: [grokmath3, grokmath4, grokmath5, fabriclakehouse5, fabriclakehouse6, fabriclakehouse7, bcmcp1, bcmcp2, bcmcp3, bcmcp6, bcmcp7, azurefoundryagent6, azurefoundryagent4]
status: current
checked: "2026-12-16"
source_hash: "c262356234c7"
generated_by: gemma4:12b
manual: true
---

**Summary.** I use the Model Context Protocol (MCP) to connect AI models to external data sources, tools, and documentation. These implementations allow me to create specialized agents that can perform specific actions, such as managing inventory or processing legal intake, while maintaining strict control over the tools available to the model.

## The idea
- MCP servers provide a standardized way to expose tools and data to AI models.
- Specific tool configurations limit the scope of the AI to improve accuracy and reduce token consumption.
- Integrating multiple MCP servers allows an AI to consult different sources, such as official documentation, before processing data.
- Custom tools can act as a bridge between AI-generated drafts and final actions by requiring human approval.
- The Azure Functions MCP extension simplifies the process of turning Python functions into usable tools.
- Built-in MCP authentication on the extension version worked with Grok Bot through OAuth, once I registered a client ID and its reply address. Microsoft asked me to approve two screens unless the client was pre-authorized.
- I wrote the same four calculator tools for the extension and ran them on my Mac and on Azure: the records matched my plain server and Grok Bot called them, sending the session ID, but the tool list carries only a name, a description and argument types.
- A command-type MCP server on Grok Bot runs on the bot's computer and is registered with the account, and the Grok Bot docs do not seem to explain how to write one.

## Claims
- The Azure Functions MCP extension simplifies the process of turning a Python function into a tool.
  > "I chose an Azure Function, because the Functions MCP extension turns a Python function into an MCP tool with one decorator." — azurefoundryagent4
- The configuration limits the tools available to the AI.
  > "A configuration limits the tools." — bcmcp1
- A small list of understood tools is better than a large list of unknown tools.
  > "Ten tools you understand are better than four hundred you do not." — bcmcp1
- The AI can now access official documentation to understand specific actions.
  > "Microsoft runs a second MCP server for exactly this: **Microsoft Learn**." — bcmcp3
- The AI uses both servers sequentially to provide a complete answer.
  > "It used both, one after the other: Learn for what the action does, Business Central for what is in *this* order." — bcmcp3
- The AI is limited to three requests per order within a thirty minute window.
  > "**Three asks per order.** The AI may ask for the same order at most three times in half an hour." — bcmcp7
- The tool's body is one function that does three things in order, and nothing can skip a step.
  > "The tool's body is one function that does three things in order, and nothing can skip a step, because there is no other way in." — bcmcp6
- The agent successfully saves data to a blob container when using the MCP tool.
  > "The function wrote a file to the `intakes` container." — azurefoundryagent4
- In MCP, tools/list is how the harness finds a tool.
  > "In MCP the second message, tools/list, is how the tool is found." — grokmath3
- The Grok Bot docs list MCP support but do not seem to explain how to write a server.
  > "The Grok Bot docs do not seem to explain how to write a server." — grokmath3
- A server that a bot adds is kept with the account, not as a file on the computer.
  > "So the Grok Bot app keeps the entry with the account, and it is not a file on the computer." — grokmath3
- MCP is the better documented way, but the help comes from the specification and not from the Grok Bot docs.
  > "MCP is better, but not because of the Grok Bot docs." — grokmath5
- The browser's Add a custom connector form adds only a remote MCP server, so a command server has to be added by asking the bot.
  > "It is titled "Add MCP Server" and takes a name, a server URL and headers, so it adds only a remote server." — grokmath3
- The same MCP server ran as a command in Part 3 and behind a web address in Part 4.
  > "The server code did not change." — grokmath4
- Cloudflare's MCP server for its own API follows OAuth 2.1 and gives the agent only the permissions that the user approves.
  > "Cloudflare's MCP server for its own API is a real example: it follows OAuth 2.1 and gives the agent only the permissions that the user approves" — grokmath4
- Cloudflare reports that one tool per endpoint would take about 1.17 million tokens, against roughly 1,000 for two tools.
  > "Its API has over 2,500 endpoints, and it reports that describing each one as a tool would take about 1.17 million tokens, against roughly 1,000 for two tools, search and execute, with which the model writes code that a sandbox runs" — grokmath5
- A server on the web reaches clients that cannot start a command, at the price of a key and Azure resources.
  > "If a client cannot start a command, a server on the web, as in Part 4, reaches it, with a key to look after and Azure resources to delete." — grokmath5
- A remote MCP server on Azure Functions can require a function key in a header.
  > "Without the key, or with a wrong one, the function answers 401 and nothing runs." — grokmath4
- The Add MCP Server form sends a fixed header, so it suits a key, and a server that asks for a sign-in gets a different OAuth form.
  > "so a fixed header was what I could send to the plain function." — grokmath4
- Grok Bot read an MCP server's protected resource metadata and filled in Microsoft's addresses and scopes by itself.
  > "It had read the metadata and filled in Microsoft's authorize address, token address and scopes by itself." — grokmath4
- The client ID for a client such as Grok Bot is the ID of an Entra app registration that I create for it.
  > "The client ID that Grok asks for is the ID of an app registration in Entra that stands for Grok." — grokmath4
- Entra cannot register a client on request, so a client such as Grok Bot needs a client ID that I register.
  > "so Grok needs a client ID from me." — grokmath4
- Without pre-authorization, an MCP server behind Entra needs a service principal, and Microsoft asks the user to approve two screens.
  > "the server's app registration had no service principal (an enterprise application) in my tenant." — grokmath4
- The Azure Functions MCP extension would have been less code than my plain function only if I had started from nothing.
  > "If I had started from nothing, the extension would have been less code, because none of it would be MCP." — grokmath4
- Written for the extension, the same four tools gave the same records, but the model reads less about each tool.
  > "The extension version is a second copy of the tools, and the model reads less about each one." — grokmath4
- Grok Bot sends back the session ID that an MCP server gives it at initialize.
  > "So Grok sends back the session ID that `initialize` gave it." — grokmath4
- A server that a bot added survived the computer sleeping for two hours.
  > "The bot's computer had been asleep for over two hours when I woke it." — grokmath3
- MCP was not slower than the shell path in a like-for-like timing.
  > "Is MCP slower? Not in my timing." — grokmath5

## Where the posts differ
- The Fabric agent and the DeepSeek Harness differ in how they handle instruction constraints and missing data.
  > "**The tutorial's instructions did not stop the harness.** It treated them as advice and looked at the data." — fabriclakehouse6
  > "Question 3, California in 2023, found that the sales tables end in January 2014 and reported no sales, without inventing a figure." — fabriclakehouse6

## What I concluded
The Model Context Protocol provides a robust framework for building reliable AI agents by defining clear boundaries and specific tool sets. By combining MCP with careful configuration, I can ensure that AI models remain within their intended capabilities while interacting with complex systems. In Math with Grok I ran the same MCP server as a command on a bot's computer and behind an Azure Function, where it needs a key or a sign-in. I also wrote the tools for the Azure Functions MCP extension, which answers the MCP messages itself, and compared the two on my Mac and on Azure, with Grok Bot connected to the extension version, first with a key and then through OAuth sign-in, with and without Microsoft's approval screens.
