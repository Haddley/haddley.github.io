---
title: "Math with Grok"
part: 4
description: "I put the MCP server from Part 3 on Azure behind a web address, added it to Grok Bot with the Add MCP Server form and a key, and watched the Math bot call it"
date: "2026-12-16"
categories: ["AI", "Azure"]
image: "/assets/images/grokmath4/posts-meta.svg"
tags: "grok-bot, xai, mcp, azure-functions, api-key, tool-use"
hidden: false
slug: "grokmath4"
---

# Part 4: the same server on the web

In [Part 3](/posts/grokmath3/) the bot ran my MCP server as a command on its own computer. The form in grok.com does not take a command. It takes a name, a web address and headers. So in this post I put the same server behind a web address on Azure, added it with that form, and asked the Math bot to use it. In [Part 5](/posts/grokmath5/) I compare MCP with the plain program.

![Animated: two lanes. In Part 3 Grok Bot talks to calc_mcp.py through standard input and output, and calc_mcp.py runs as a command on the bot's computer. In Part 4 Grok Bot sends an HTTPS POST with an x-functions-key header to an Azure Function on my Azure account, and the function calls calc_mcp.py.](assets/images/grokmath4/where-it-runs.svg)
*Where the server runs in Part 3 and in Part 4*

**The short answer.** The Math bot called the server on Azure, and a decimals sheet came back 8 of 8 in 24.6 seconds. The server code did not change. What changed is the door: a web address, and a key that every request must carry.

## What changes

MCP does not care how its messages travel. In Part 3 they went through standard input and output. On the web they are HTTP requests: the harness sends one JSON message in a POST, and the server answers with one JSON message. They are the same three messages as before: `initialize`, `tools/list` and `tools/call`. This is the Streamable HTTP transport ([MCP specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports)) in its simplest form, with no stream and no session.

## 1. Put the server on Azure

`function_app.py` is 39 lines. It imports `calc_mcp.py`, the file from Part 3, and hands each POST to its `handle` function. A notification, such as `notifications/initialized`, gets a 202 and no body, and a GET gets a 405. Each `tools/call` adds one line to the function's log, in the same form as the `--log` file in Part 3: the tool and the digits, never the numbers. The function's copy of `calc_mcp.py` has the same SHA-256 as the Part 3 file, starting `aeff6e2f`.

Azure has a second way to host an MCP server, the Azure Functions MCP extension. The function that I deployed does not use it. I also wrote the same four tools for the extension and ran that version on my Mac and on Azure, with Grok Bot connected to it, and I compare the two near the end of this post.

I tested the function before deploying it. The tests call it directly with made-up requests, so nothing is deployed and no key is needed. Its 15 checks pass: the handshake, the four tools, every reply equal to the one from `calc_mcp.py`, the error cases, and two 4,404-digit numbers added.

To deploy it, I gave the demo a resource group of its own, so that one command can remove everything afterwards. The names here are placeholders.

```text
az group create -n <resource-group> -l australiaeast
az storage account create -n <storage> -g <resource-group> -l australiaeast --sku Standard_LRS --min-tls-version TLS1_2 --allow-blob-public-access false
az monitor log-analytics workspace create -g <resource-group> -n <workspace> -l australiaeast
az monitor app-insights component create -a <insights> -g <resource-group> -l australiaeast --workspace <workspace id> --kind web --application-type web
az functionapp create -g <resource-group> -n <app> --storage-account <storage> --flexconsumption-location australiaeast --runtime python --runtime-version 3.12 --instance-memory 512 --app-insights <insights>
func azure functionapp publish <app> --python
```

The function app uses the Flex Consumption plan with Python 3.12. The storage account holds the app's own files. Application Insights holds the function's log, which is how I check later what arrived. The publish takes one or two minutes and prints the address, `https://<app>.azurewebsites.net/api/mcp`.

![](assets/images/grokmath4/05-the-resource-group-in-the-portal.webp)
*The resource group in the Azure portal. Two of the seven resources, an action group and an alert rule, were added by Application Insights, not by my commands. I deleted the group afterwards.*

## 2. The key

The function's authorization level is `function`. Azure then refuses every request that does not carry a function key or a host key ([docs](https://learn.microsoft.com/azure/azure-functions/functions-bindings-http-webhook-trigger#usage)). The key can go in a `?code=` query string or in an `x-functions-key` header. I use the header, so that the key is not part of the address, where it could end up in logs and history. This is a call, with the key shown as a placeholder:

```text
POST https://<app>.azurewebsites.net/api/mcp
Content-Type: application/json
x-functions-key: <function key>

{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"add","arguments":{"numbers":["5","6"]}}}
```

The key plays the part of a security token: a secret that the caller sends so that the server lets the request in. It is not quite a token in the OAuth sense. Azure made it once, it carries no expiry that I set, and it does not say who is calling. Anyone who holds it can call the function. It is the app's default function key, which I read with `az functionapp keys list`, and not the master key, which Azure uses for the runtime's admin endpoints. It opens the app's HTTP functions, and the app has one.

I checked it with plain requests before telling the bot about the server:

```text
address: https://<app>.azurewebsites.net/api/mcp
POST, no key                     401
POST, a wrong key                401
initialize                       200  server exact-arithmetic 1.0, protocol 2025-06-18
notifications/initialized        202  (no body)
tools/call multiply 48.75 36.4   200  result 1774.5
GET, right key                   405
```

Without the key, or with a wrong one, the function answers 401 and nothing runs. I also ran the server through the official MCP Python SDK over HTTP, which I did not write. It found the four tools, added 0.1 and 0.2 to get 0.3, and was refused `1e5` with `isError` set, as in Part 3. Its output is at the end.

The key has to get from Azure into Grok without my seeing it. I read it with the Azure CLI straight onto the clipboard, so it was never on the screen, in a file or in this post. I pasted it into the form myself and cleared the clipboard. From then on, whatever makes the calls must hold the key and send it with every request. I did not look at how Grok stores it. If it leaked, I would make a new key in the Azure portal or with the CLI and update the connector.

The Azure docs describe a stronger choice: built-in authentication (in preview) that follows the OAuth rules of the MCP authorization specification, so that a client signs in with Microsoft Entra ID, and key checking is switched off ([docs](https://learn.microsoft.com/azure/azure-functions/functions-mcp-tutorial#remote-mcp-server-authorization)). The docs describe it for servers made with the extension or with an SDK. The specification's way for a web server is a short-lived access token in an `Authorization: Bearer` header on every request ([specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)). Cloudflare's MCP server for its own API is a real example: it follows OAuth 2.1 and gives the agent only the permissions that the user approves ([Cloudflare](https://blog.cloudflare.com/code-mode-mcp/)). The Add MCP Server form has only a name, an address and headers, so a fixed header was what I could send to the plain function. A server that asks for a sign-in gets a different form, and I tried that on the extension version. It is in the section about OAuth below.

## 3. Add it to the bot

In grok.com I opened **Connect apps**, then **Add a custom connector**, and filled in the form: the name `exact-arithmetic-azure`, the server URL, and one header, `x-functions-key`, with the key as its value. I pasted the key and clicked **Add MCP**.

![](assets/images/grokmath4/01-add-mcp-server-form-filled-value-empty.webp)
*The form, with the address hidden. The Value field is empty here, and I pasted the key into it before clicking Add MCP.*

The connector now appears under **Manage apps**, as **Connected**. The server that the bot added by command in Part 3 never appeared there.

![](assets/images/grokmath4/02-manage-apps-lists-the-connector.webp)
*Manage apps, after the form*

## 4. Ask the bot to use it

The bot now has two servers with the same four tool names. I asked it to say which was which, and to use only the new one:

```PROMPT
First list the exact arithmetic tools you can see and say which connector or server each one comes from. Then use only the tools from the connector named exact-arithmetic-azure: call add with 5 and 6, then call multiply with 48.75 and 36.4. Show each tool name, the arguments you sent and the result. Do not run calc.py or any shell command, and do not create, change or delete any files.
```

![](assets/images/grokmath4/03-the-bot-lists-both-servers-and-calls-one.webp)
*The bot lists 8 tools from two servers, and calls `add` and `multiply` on the Azure one*

The bot knows the two servers as `user-exact-arithmetic` (the command from Part 3) and `user-exact-arithmetic-azure-xai` (the new one). It used the one that I named, and the results are right: 11, and 1774.5. I did not test which server it picks when I do not name one, so from here every sheet names the server that I mean.

How did the call get to Azure? The picture shows everything that has to move, in the order that it moves.

![Animated sequence between me, the model, Grok Bot, the Azure Function and Application Insights. I add the connector with a name, an address and a key header. Grok Bot sends initialize, initialized and tools/list with the key, and the function returns four tools. I ask for add 5 and 6 with the Azure connector. Grok Bot gives the model my words and the tool list, the model suggests add with 5 and 6, and Grok Bot decides to run the call. It sends initialize, initialized and tools/call with the key. The function checks the key, calc_mcp adds, the function logs add with digits 1 and 1, and returns the result 11. Grok Bot gives the result to the model, and the model answers 5 plus 6 equals 11.](assets/images/grokmath4/how-a-call-flows.svg)
*Amber steps find the tool, purple steps decide, blue steps call it and green steps answer. A dashed arrow is inside Grok Bot, where I cannot see it.*

The model never talks to Azure. It sees my words and the list of tools that the harness got from `tools/list`, with a description and an input form for each one, and it suggests a call. The harness decides to run it and makes the request, with the key. That is Part 1's two questions again: `tools/list` is how the tool is found, and `tools/call` is how it is called. The function does not log the method of a request, so I cannot name the requests before my calls. I take them to be the harness finding the tools, because the bot listed four tools that only the function could have told it about.

## 5. Run a sheet through it

I sent the bot a decimals sheet like the ones in Part 5, with a first paragraph that names the Azure server and rules out the other one:

```text
I am testing how well you do arithmetic. Use the tools of the connector named exact-arithmetic-azure (add, subtract, multiply and divide) for every answer, one call for each step, and copy the numbers exactly as they are written. Do not use the other exact-arithmetic server, do not work any answer out yourself, and do not run calc.py or any other program in the shell. Keep any files you make in /workspace/math-scratch, and do not read, change or delete any other file on the computer. Do not save anything to memory.
```

The reply was 8 of 8, marked as sent, in 24.6 seconds by the same page timer as before. The bot's `METHOD` line says that it used only the exact-arithmetic-azure tools, ran no shell command and wrote no file.

![](assets/images/grokmath4/04-decimals-through-the-azure-server.webp)
*The reply to the decimals sheet*

The function's own log shows the same 8 calls, one for each question and in order, in 10 seconds. The digit counts match the sheet: 19 operands for Q01, ten for Q02, three for Q07.

:::under-the-hood the function's log for the 8 calls
```text
2026-12-15T20:12:07Z add digits=2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2 ok
2026-12-15T20:12:08Z add digits=20,22,20,20,21,21,22,22,20,20 ok
2026-12-15T20:12:09Z subtract digits=30,30 ok
2026-12-15T20:12:10Z multiply digits=25,25 ok
2026-12-15T20:12:11Z multiply digits=30,30 ok
2026-12-15T20:12:12Z divide digits=30,12 ok
2026-12-15T20:12:13Z multiply digits=15,15,15 ok
2026-12-15T20:12:17Z subtract digits=30,30 ok
```
:::

The other server was not called. I asked the bot to read the log of the command server from Part 3, with `wc -l` and `tail`. It had 71 lines after the timing runs in Part 5 and 71 lines after the Azure runs, and the last line was still from the earlier run.

The function's request log shows 24 requests for the 8 calls, so each call arrived as three requests: a 200, a 202 and a 200. I take them to be `initialize`, the `initialized` notification and `tools/call`, because the function keeps no session and the harness starts a new one for each call. All 24 carried the key, because without it the function answers 401. All 24 came from an address that Application Insights places in the United States. My own checks came from my computer, so the calls do not come from it. I cannot say whether the address is the bot's cloud computer or another Grok server, only that the call came from Grok's side.

:::under-the-hood the function's requests during the run
```text
Application Insights, requests to the function between 20:12:00Z and 20:12:30Z, while the bot answered the decimals sheet (8 tool calls)

by result code:  200 x 16, 202 x 8
by client country (as Application Insights places the address):  United States x 24
time inside the function:  median 5 ms, slowest 183 ms
```
:::

How long did it take? One run took 24.6 seconds. In [Part 5](/posts/grokmath5/) the same kind of sheet took 21.0 and 20.2 seconds with the shell and 18.5 and 20.7 with the command server. Inside the function the median request took about 5 milliseconds and the slowest 183, so almost all of the time is the bot and the trip. This is one run, so I cannot say that the web is slower.

## Part 3 and Part 4

| | The command server (Part 3) | The server on the web (this post) |
|---|---|---|
| Where it runs | On the bot's computer, started by the bot | On Azure, on my account |
| How I added it | I pasted a message that told the bot to add it | The **Add MCP Server** form: a name, an address and a header |
| Who calls it | The harness, through standard input and output | The harness, over HTTPS, from an address in the United States |
| Listed under **Manage apps** | No | Yes, as **Connected** |
| What I wrote | `calc_mcp.py` (153 lines) | `function_app.py` (39 lines) around the same `calc_mcp.py` |
| Secret | None | A function key in the `x-functions-key` header |
| Where the log is | A file on the bot's computer (`--log`) | Application Insights, on Azure |
| Upkeep | None | Azure resources to pay for and to delete |

## Another way: the Azure Functions MCP extension

The function that I deployed is plain. It carries each MCP message to `calc_mcp.py` and sends the reply back, so my own code speaks the protocol. Azure has a way to do that part for me: the Azure Functions MCP extension. It answers `initialize`, `tools/list` and `tools/call` itself, and I write only the tools, one decorated function for each. I used it in [Azure Foundry Agent, Part 4](/posts/azurefoundryagent4/), where I wrote one tool. Azure can also host a server built with the official MCP SDKs (in preview), but `calc_mcp.py` uses no SDK.

Here are the four calculator tools written that way. I ran this version on my Mac first, with the Azure Functions host and the Azurite storage emulator, and then on Azure, in a resource group of its own.

```python
"""The four calculator tools as an Azure Functions MCP extension server: one decorated function for each tool.

The extension itself answers initialize, tools/list and tools/call, at /runtime/webhooks/mcp, so this file has no
protocol code. calc.py, the same file as in the other parts, does the arithmetic."""

import json

import azure.functions as func

import calc

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

NUMBERS = "Two or more numbers as text, such as 12, -0.5 or 3.14159. No commas, spaces or exponents."
NUMBER = "A plain decimal number as text, such as 12, -0.5 or 3.14159."


def run(op, operands, function, *arguments):
    """Call a calc.py function and return the same JSON record that calc.py prints."""
    try:
        if isinstance(operands, list) and len(operands) < 2:   # the tool list cannot say "at least two", so the code does
            raise calc.RefusedInput("%s needs a list of at least two numbers." % ("add" if op == "add" else "multiply"))
        result = function(*arguments)
    except (calc.RefusedInput, calc.MathError) as problem:
        return json.dumps({"ok": False, "error": str(problem)})
    return json.dumps({"ok": True, "op": op, "operands": operands, "result": result})


@app.mcp_tool()
@app.mcp_tool_property(arg_name="numbers", description=NUMBERS, as_array=True)
def add(numbers: list[str]) -> str:
    """Add two or more numbers exactly, with no rounding."""
    return run("add", numbers, calc.add, numbers)


@app.mcp_tool()
@app.mcp_tool_property(arg_name="a", description=NUMBER)
@app.mcp_tool_property(arg_name="b", description=NUMBER)
def subtract(a: str, b: str) -> str:
    """Subtract b from a exactly, with no rounding."""
    return run("sub", [a, b], calc.sub, a, b)


@app.mcp_tool()
@app.mcp_tool_property(arg_name="numbers", description=NUMBERS, as_array=True)
def multiply(numbers: list[str]) -> str:
    """Multiply two or more numbers exactly, with no rounding."""
    return run("mul", numbers, calc.mul, numbers)


@app.mcp_tool()
@app.mcp_tool_property(arg_name="a", description=NUMBER)
@app.mcp_tool_property(arg_name="b", description=NUMBER)
@app.mcp_tool_property(arg_name="digits", description="Decimal places wanted in the answer. There is no default.")
@app.mcp_tool_property(arg_name="rounding", description="half-up, half-even, down, up, floor or ceiling.", is_required=False)
def divide(a: str, b: str, digits: int, rounding: str = "half-up") -> str:
    """Divide a by b to a stated number of decimal places."""
    try:
        result, exact = calc.div(a, b, digits, rounding)
    except (calc.RefusedInput, calc.MathError) as problem:
        return json.dumps({"ok": False, "error": str(problem)})
    return json.dumps({"ok": True, "op": "div", "operands": [a, b], "digits": digits, "rounding": rounding,
                       "result": result, "exact": exact})
```

What the decorators do:

- `@app.mcp_tool()` turns a function into a tool. The tool takes its name from the function and its description from the docstring.
- `@app.mcp_tool_property(...)` describes one argument to the model. The type comes from the Python type hint: `str`, `int`, or `list[str]` with `as_array=True` for a list of text.
- `run` calls `calc.py`, the same file as in the other parts, and returns the same JSON record that it prints.

I compared it with `calc_mcp.py`. I sent 12 calls to each and compared the JSON record in the two replies. Of those, 8 gave the same record, including two 4,404-digit numbers added. The other 4 were calls that `calc_mcp.py` refuses: one number to add, a number with a comma, a division by zero and a rounding name that does not exist. They gave the same record too, but `calc_mcp.py` marks them as errors with `isError`, and this version does not. A client sees a normal reply that says `"ok": false`. I then sent the same 12 calls to the version on Azure, with its key, and the results were the same.

The two versions side by side:

| | The function that I deployed | The extension version |
|---|---|---|
| What I write | `function_app.py` (39 lines) around `calc_mcp.py` (153 lines) | `function_app.py` (63 lines) |
| Who speaks MCP | My code, in `calc_mcp.py` | The extension |
| Address | `/api/mcp` | `/runtime/webhooks/mcp` |
| Key | The app's default function key | The `mcp_extension` system key |
| Replies | Plain JSON, with no session | An event stream, with a session ID from `initialize` |
| What the model reads about a tool | A title, a pattern for each number, a minimum of two numbers, the six rounding names, a limit on digits and a read-only note | The name, the description, and the type and description of each argument |
| A refused call | Marked as an error | A normal reply that says `"ok": false` |

If I had started from nothing, the extension would have been less code, because none of it would be MCP. I did not start from nothing. `calc_mcp.py` already existed from Part 3, with its tests, so the choice was 39 new lines that reuse it or 63 new lines that replace it. The plain function keeps one definition of the tools, and the same file runs as a command in Part 3 and on the web here. The extension version is a second copy of the tools, and the model reads less about each one.

## Does Grok Bot work with the extension version?

Yes. I added the version on Azure to the bot with the same form as in section 3: the name `exact-arithmetic-ext`, the address, and one header, `x-functions-key`, with the `mcp_extension` key as its value. I pasted the key myself and cleared the clipboard.

The extension is stricter than my plain function in three ways. It answers only as an event stream, and it replies 406 to a client that does not accept both JSON and event streams. It gives out a session ID when a client sends `initialize`. A call with no session ID still works, and a call with a made-up one fails with a 500.

Here is what happened.

- **The connector was accepted.** Settings said "1 connected", and the bot listed the four tools, which the server sends as an event stream. It also said that the descriptions were "a bit shorter than the other server's", which is the thinner tool list in the table above.
- **Six calls arrived, and all six were right.** The server saw six tool calls from an address in the United States, and every one returned 200: `multiply` of 48.75 and 36.4 gave 1774.5, and the adds gave 11, 5, 42, 350 and 0.75.
- **Grok sends the session ID.** The server's log shows only that a call arrived, so I changed `add` to log whether a call carried a session ID. It never logs the ID.

```python
ADD_PROPERTIES = json.dumps([{"propertyName": "numbers", "propertyType": "string", "isArray": True, "isRequired": True,
                              "description": NUMBERS}])


@app.mcp_tool_trigger(arg_name="context", tool_name="add", description="Add two or more numbers exactly, with no rounding.",
                      tool_properties=ADD_PROPERTIES)
def add(context) -> str:
    call = json.loads(context)
    # the one change: say in the log whether this call came with a session ID, never what the ID was
    logging.info("session_check tool=add has_session_id=%s fields=%s", bool(call.get("sessionid")), ",".join(sorted(call)))
    numbers = call["arguments"]["numbers"]
    return run("add", numbers, calc.add, numbers)
```

My own call with no session header logged `False`, and my own call with one logged `True`. All three of Grok's calls logged `True`. So Grok sends back the session ID that `initialize` gave it. I did not test whether it keeps one session for several calls or starts a new one for each call, as it seemed to with the plain function in section 5.

:::watch-it The bot lost the connector after a redeploy
I first added a fifth tool, `session_probe`, whose input schema had an empty `required` list. After that redeploy the bot said twice that exact-arithmetic-ext was no longer installed, although Settings still listed it as connected and the server answered my own requests. I then gave the tool one required argument and redeployed. The connector came back, but the bot still saw four tools, and calling the fifth failed with "not found". So the bot seems to keep the tool list from the day that I added the connector. I do not know whether the empty list or the redeploy made the connector vanish, and I did not test it. A tool that I add later may need the connector to be added again.
:::

## Does Grok Bot work with OAuth sign-in?

Yes, with some work. I tested it on the extension version, because the docs describe built-in authentication for servers made with the extension or with an SDK. The steps and commands are in a box at the end, with placeholders for the names.

**1. Turn it on.** In the Azure portal I opened the function app, then **AI**, then **Turn on MCP authentication**, and gave a new Entra app registration a name. That registration stands for the server, and it has one scope, `user_impersonation`. The page says that it turns off key-based access. A request with no sign-in now gets a 401 and a `WWW-Authenticate` header that points to the server's protected resource metadata. The old key alone gets a 401 too. The metadata names Microsoft Entra ID as the place to sign in, and the scope `user_impersonation`.

![](assets/images/grokmath4/06-the-portal-says-mcp-authentication-is-on.webp)
*I turned on MCP authentication in the portal, and the AI page now says that authentication is on. The server name is hidden.*

**2. Add it to Grok with no header.** Grok asks for the address first. The form is the one from section 3, with a name and a server URL, and I left the header empty. I clicked **Add MCP**.

![](assets/images/grokmath4/14-grok-add-mcp-server-asks-for-a-name-and-address.webp)
*Grok's first form asks for a name and the server address. I left the header empty. The server name is hidden.*

Grok then contacted the address, and the form changed to **OAuth Credentials Required**. It had read the metadata and filled in Microsoft's authorize address, token address and scopes by itself. It asked for a client ID, and the client secret was optional. Entra cannot register a client on request ([Microsoft says so](https://learn.microsoft.com/azure/app-service/configure-authentication-mcp)), so Grok needs a client ID from me. Grok's docs describe an OAuth Client ID field in the desktop app's form ([docs](https://docs.grok.com/grok-bot/computer-and-apps)). The browser form had no such field, and asked for the client ID only after it had the address.

![](assets/images/grokmath4/07-grok-asks-for-oauth-credentials.webp)
*Grok asked for OAuth credentials. It had filled in Microsoft's endpoints and the scopes itself, and I still had to give it a client ID. The tenant and the app are hidden.*

**3. Create a client for Grok.** The client ID that Grok asks for is the ID of an app registration in Entra that stands for Grok. I made a second app registration, for my tenant only: a public client with no secret, because Grok's form says that PKCE only is recommended. The Azure CLI command is one line, and it prints the **Application (client) ID**, which is the client ID that Grok asks for.

```text
az ad app create --display-name <grok client> --sign-in-audience AzureADMyOrg --is-fallback-public-client true --query appId -o tsv
```

**4. Give Grok the client ID.** I pasted the client ID into the **Client ID** box, left **Client Secret** empty, and kept **Token Auth Method** on `none (PKCE only, recommended)`. The endpoints and scopes were already filled in. Clicking **Save & Connect** makes Grok build a sign-in request and open a Microsoft popup.

![](assets/images/grokmath4/15-grok-oauth-form-with-the-client-id.webp)
*The OAuth form with the client ID pasted in. The secret stays empty, and the method is PKCE only. The tenant, the app and the client ID are hidden.*

**5. Register Grok's reply address.** Entra also needs the reply address: the address that Microsoft sends the browser back to, with a one-time code, after the sign-in. OAuth calls it the redirect URI, and Entra keeps it on the client's registration. I did not know Grok's, so I read it from the sign-in request that Grok builds when I click **Save & Connect**. The request asks for an authorization code with PKCE, and its reply address is `https://grok.com/connectors-oauth-exchange-code/`. I registered exactly that address, with the slash at the end, on the Grok client as a public client reply address. Both of my Grok connectors signed in through it.

The Azure CLI command that registers it is one line. Entra then lists the address under **Authentication**, then **Redirect URI configuration**, on the platform **Mobile and desktop applications**.

```text
az ad app update --id <grok client id> --public-client-redirect-uris https://grok.com/connectors-oauth-exchange-code/
```

![](assets/images/grokmath4/13-entra-lists-groks-redirect-uri.webp)
*Entra's Authentication page for the Grok client. Its own text calls the address a redirect URI, or reply URL, and it is listed under Mobile and desktop applications.*

**6. Let the server accept Grok.** The one-click feature allows only Visual Studio Code, both as a pre-authorized client and as an allowed client application. I added Grok's client to both lists. A pre-authorized client gets no approval screen from Microsoft, and I did not test whether the allowed list was needed.

**7. Sign in, with pre-authorization.** With the reply address registered and the server's lists updated, I clicked **Save & Connect** again. Grok's dialog closed by itself within about six seconds, and Settings showed the connector as connected. Nothing asked me to approve anything, because I had pre-authorized the client.

![](assets/images/grokmath4/09-manage-apps-lists-the-oauth-connector-as-connected.webp)
*Manage apps now lists exact-arithmetic-oauth, the connector that I signed in with, as Connected. The key connector from before is beside it.*

I asked the bot to use only that connector for `add` with 5 and 6, and `multiply` with 48.75 and 36.4. It answered 11 and 1774.5. The server saw two requests from an address in the United States, `add` and then `multiply`. Both returned 200, and the `add` call carried a session ID. The old key no longer passes, so the calls can only have come through the sign-in.

![](assets/images/grokmath4/10-the-bot-answers-through-the-oauth-connector.webp)
*The bot's answer through exact-arithmetic-oauth: 11 and 1774.5. What it says about its own tool list is wrong, as the next box explains.*

:::watch-it The bot's account of its own tools was wrong
The bot said that the new connector's tools were not in its tool list, and that looking the connector up by name gave a "not found" error. In the same reply it said that the calls to it went through, and the server log agrees. So I trust the log and not the bot's description of its tool list.
:::

**8. Sign in again, with the approval screens.** I wanted to see Microsoft's approval screens, so I removed Grok's client from the pre-authorized list and added the connector again with a new name, `exact-arithmetic-oauth2`. This time Grok's popup ended on its own page, **Unable to authorize app**, which says nothing about the cause.

To see Microsoft's answer, I replayed Grok's request in a browser tab, with a temporary `http://localhost` reply address on the client, so that the answer showed in the address bar. It was `error=invalid_client` with `AADSTS650052`: the server's app registration had no service principal (an enterprise application) in my tenant. I did not check whether it had one during my first sign-in. I created it with `az ad sp create`, and I removed the `localhost` address afterwards.

Microsoft then showed two approval screens. The first is for Grok's client. It asks to access my server, to maintain access to data that I have given it access to, and to view my basic profile.

![](assets/images/grokmath4/11-microsoft-asks-for-permissions-1-of-2.webp)
*Microsoft's first approval screen, for the Grok client, which is marked as not published by Microsoft. My email and domain are hidden.*

The second is for the server's own registration. It has a box, **Consent on behalf of your organization**, that was ticked when the page opened.

![](assets/images/grokmath4/12-microsoft-asks-for-permissions-2-of-2.webp)
*The second approval screen. The ticked box means that the approval covers everyone in my organization.*

I clicked **Next** and then **Accept**, and I left the box ticked. The grants that it made are for everyone in the organization (`AllPrincipals`), for the scopes `user_impersonation` and `offline_access`.

After the approval I clicked **Save & Connect** again, and Grok connected. I asked the bot to use only `exact-arithmetic-oauth2` for `add` with 7 and 8, and `multiply` with 12.5 and 0.4. It answered 15 and 5. The server saw both calls, each with a 200, from an address in the United States, and the `add` call carried a session ID.

I did not wait for the access token to expire, so I did not test the refresh that Grok's `offline_access` scope asks for.

## Clean up

The demo made seven resources, and some of them bill for what they use. I did not check what the demo cost. One command removes the resource group and everything in it, and with the function app goes the key:

```text
az group delete -n <resource-group>
```

I ran it after taking the screenshots, and the function's address no longer resolves. I also disconnected the connector in **Manage apps**, which now says "Nothing installed yet".

The extension and OAuth tests made more, and I removed all of it. The second resource group had eight resources, and I deleted it the same way, so its address no longer resolves either. In Microsoft Entra I deleted the two app registrations, their two service principals and the consent grants that covered everyone in my organization. Entra keeps a deleted registration in its recycle bin for 30 days, so I could still restore the two registrations until then. I disconnected the three connectors in **Manage apps**, which says "Nothing installed yet" again.

## What I did not test

I did not test a token that has expired, a second bot using the Azure connector, the plain function with built-in authentication, which server the bot picks when I do not name one, the ladder or the long numbers through Azure, the extension version on a decimals sheet, whether the bot keeps one session for several calls, what made the connector vanish for the bot, or another MCP client. I ran one decimals sheet, once.

## The code

:::under-the-hood azure-function/function_app.py
```python
"""The calculator MCP server behind a web address: an Azure Function that speaks MCP over Streamable HTTP.

calc_mcp.py is the same file that the bot ran as a command in Part 3. Here it sits behind one HTTP route, so that a
client can reach it with a URL instead of starting a program. A client POSTs one JSON-RPC message, and the function
answers with the reply as JSON, or with 202 and no body for a notification. The function key goes in the
x-functions-key header. Nothing is kept between calls, so there is no session."""

import json
import logging

import azure.functions as func

import calc_mcp

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)


def _error(code, message, status=400):
    body = {"jsonrpc": "2.0", "id": None, "error": {"code": code, "message": message}}
    return func.HttpResponse(json.dumps(body), status_code=status, mimetype="application/json")


@app.route(route="mcp", methods=["POST", "GET", "DELETE"])
def mcp(req: func.HttpRequest) -> func.HttpResponse:
    if req.method != "POST":
        # this server has no stream to listen on and no session to end
        return func.HttpResponse(status_code=405, headers={"Allow": "POST"})
    try:
        message = req.get_json()
    except ValueError:
        return _error(-32700, "Parse error")
    if not isinstance(message, dict):
        return _error(-32600, "Invalid request")
    reply = calc_mcp.handle(message)
    if reply is None:                 # a notification, such as notifications/initialized: no reply
        return func.HttpResponse(status_code=202)
    if message.get("method") == "tools/call":   # one line for each call, without the numbers, in the function's log
        logging.info("mcp %s", calc_mcp.log_line(message, reply).strip())
    return func.HttpResponse(json.dumps(reply), mimetype="application/json")
```
:::

:::under-the-hood scripts/check_extension_server.py
```python
#!/usr/bin/env python3
"""Call the extension version of the calculator server (azure-function-extension/) and compare it with calc_mcp.py.

Start the server first (see azure-function-extension/README.md), then run:
    python3 scripts/check_extension_server.py [url]
For a deployed server, put the address and the key in the environment, so that neither is in a file or in the output:
    MCP_URL=... MCP_KEY=... python3 scripts/check_extension_server.py

For each call it sends the same arguments to the server and to calc_mcp.handle, and prints whether the JSON record in the
reply is the same. It also prints what differs in the tool list and in the error replies. The local server needs no key."""

import json
import os
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "calc"))
import calc_mcp  # noqa: E402

URL = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("MCP_URL", "http://localhost:7072/runtime/webhooks/mcp")
HEADERS = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"}
if os.environ.get("MCP_KEY"):          # a deployed server wants its key in this header. The key is never printed.
    HEADERS["x-functions-key"] = os.environ["MCP_KEY"]
session = None
counter = 0


def post(message):
    """POST one JSON-RPC message. Return (status, reply message or None). The extension answers as a stream of events."""
    global session
    headers = dict(HEADERS)
    if session:
        headers["Mcp-Session-Id"] = session
    request = urllib.request.Request(URL, data=json.dumps(message).encode(), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            status, body = response.status, response.read().decode()
            session = response.headers.get("Mcp-Session-Id") or session
    except urllib.error.HTTPError as problem:
        return problem.code, problem.read().decode()
    data = [line[5:].strip() for line in body.splitlines() if line.startswith("data:")]
    if data:
        return status, json.loads(data[-1])
    return status, json.loads(body) if body.strip() else None


def call(method, params=None, notification=False):
    global counter
    message = {"jsonrpc": "2.0", "method": method}
    if params is not None:
        message["params"] = params
    if not notification:
        counter += 1
        message["id"] = counter
    return post(message)


def text_of(reply):
    """The JSON record inside a tools/call reply, and the isError flag."""
    result = reply["result"]
    return json.loads(result["content"][0]["text"]), bool(result.get("isError"))


status, reply = call("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                    "clientInfo": {"name": "check", "version": "1"}})
print("initialize:", status, reply["result"]["serverInfo"], "| session id received:", bool(session))
print("notifications/initialized:", call("notifications/initialized", notification=True)[0])

status, reply = call("tools/list")
extension_tools = {tool["name"]: tool for tool in reply["result"]["tools"]}
print("tools/list:", status, sorted(extension_tools))
for name, tool in sorted(extension_tools.items()):
    print("  %-9s properties: %s | required: %s" % (name, {k: (v.get("type"), v.get("items", {}).get("type")) for k, v in tool["inputSchema"]["properties"].items()}, tool["inputSchema"].get("required")))
for name, tool in sorted(extension_tools.items()):
    print("  %-9s description: %s" % (name, tool["description"]))
print("  calc_mcp.py also gives each tool: a title, a pattern for each number, minItems 2, a rounding enum, a maximum for digits,"
      " read-only annotations")
print("  the extension's tools carry:", sorted({key for tool in extension_tools.values() for key in tool}))

big = "9" * 4404
CASES = [
    ("add", {"numbers": ["0.1", "0.2"]}),
    ("add", {"numbers": ["123456789.123456789", "987654321.987654321", "-5"]}),
    ("add", {"numbers": [big, big]}),
    ("subtract", {"a": "1000", "b": "0.001"}),
    ("multiply", {"numbers": ["12.5", "8", "0.04"]}),
    ("divide", {"a": "1", "b": "7", "digits": 30}),
    ("divide", {"a": "2.5", "b": "1", "digits": 0, "rounding": "half-even"}),
    ("divide", {"a": "10", "b": "4", "digits": 2}),
    # calls that calc_mcp.py refuses or cannot do
    ("add", {"numbers": ["5"]}),
    ("add", {"numbers": ["1,5", "2"]}),
    ("divide", {"a": "1", "b": "0", "digits": 2}),
    ("divide", {"a": "1", "b": "3", "digits": 2, "rounding": "banana"}),
]
same = differ = 0
for name, arguments in CASES:
    ours = calc_mcp.handle({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments}})
    expected, expected_error = text_of(ours)
    status, reply = call("tools/call", {"name": name, "arguments": arguments})
    label = "%s %s" % (name, json.dumps(arguments)[:60].replace(big, "<4404 nines>"))
    if not isinstance(reply, dict) or "result" not in reply:
        differ += 1
        print("DIFFERENT  %-70s status %s, reply: %s" % (label, status, str(reply)[:120]))
        continue
    record, is_error = text_of(reply)
    if record == expected and is_error == expected_error:
        same += 1
        print("same       %s" % label)
    elif record == expected:
        differ += 1
        print("DIFFERENT  %-70s same record, but isError is %s here and %s in calc_mcp.py" % (label, is_error, expected_error))
    else:
        differ += 1
        print("DIFFERENT  %s\n             extension: %s\n             calc_mcp : %s" % (label, json.dumps(record)[:150], json.dumps(expected)[:150]))
print("same: %d, different: %d" % (same, differ))
```
:::

:::under-the-hood the extension version compared with calc_mcp.py
```text
initialize: 200 {'name': 'Azure Functions MCP server', 'version': '1.0.0'} | session id received: True
notifications/initialized: 202
tools/list: 200 ['add', 'divide', 'multiply', 'subtract']
  add       properties: {'numbers': ('array', 'string')} | required: ['numbers']
  divide    properties: {'a': ('string', None), 'b': ('string', None), 'digits': ('integer', None), 'rounding': ('string', None)} | required: ['a', 'b', 'digits']
  multiply  properties: {'numbers': ('array', 'string')} | required: ['numbers']
  subtract  properties: {'a': ('string', None), 'b': ('string', None)} | required: ['a', 'b']
  add       description: Add two or more numbers exactly, with no rounding.
  divide    description: Divide a by b to a stated number of decimal places.
  multiply  description: Multiply two or more numbers exactly, with no rounding.
  subtract  description: Subtract b from a exactly, with no rounding.
  calc_mcp.py also gives each tool: a title, a pattern for each number, minItems 2, a rounding enum, a maximum for digits, read-only annotations
  the extension's tools carry: ['description', 'inputSchema', 'name']
same       add {"numbers": ["0.1", "0.2"]}
same       add {"numbers": ["123456789.123456789", "987654321.987654321", "
same       add {"numbers": ["9999999999999999999999999999999999999999999999
same       subtract {"a": "1000", "b": "0.001"}
same       multiply {"numbers": ["12.5", "8", "0.04"]}
same       divide {"a": "1", "b": "7", "digits": 30}
same       divide {"a": "2.5", "b": "1", "digits": 0, "rounding": "half-even"}
same       divide {"a": "10", "b": "4", "digits": 2}
DIFFERENT  add {"numbers": ["5"]}                                                 same record, but isError is False here and True in calc_mcp.py
DIFFERENT  add {"numbers": ["1,5", "2"]}                                          same record, but isError is False here and True in calc_mcp.py
DIFFERENT  divide {"a": "1", "b": "0", "digits": 2}                               same record, but isError is False here and True in calc_mcp.py
DIFFERENT  divide {"a": "1", "b": "3", "digits": 2, "rounding": "banana"}         same record, but isError is False here and True in calc_mcp.py
same: 8, different: 4
```
:::

:::under-the-hood Grok Bot and the extension version: the five messages and the replies
```text
Grok Bot, Math bot, five messages about the connector exact-arithmetic-ext (the Azure Functions MCP extension version of the
four tools). The prompts are mine, the replies are the bot's, copied from the chat. Times are NZDT (UTC+13).

--- 1 (11:44) ---------------------------------------------------------------------------------------------------------------
First list the exact arithmetic tools you can see and say which connector or server each one comes from. Then use only the tools from the connector named exact-arithmetic-ext: call add with 5 and 6, then call multiply with 48.75 and 36.4. Show each tool name, the arguments you sent and the result. Do not run calc.py or any shell command, and do not create, change or delete any files.

I can see 8 arithmetic tools from two connectors. Each connector has the same four tools: add, subtract, multiply and divide.

exact-arithmetic is the server we set up earlier. It shows up on my side as user-exact-arithmetic.
exact-arithmetic-ext shows up on my side as user-exact-arithmetic-ext-xai. Its tool descriptions are a bit shorter than the other server's, but they take the same inputs.

The exact-arithmetic-azure connector from earlier this morning no longer shows up.

I made both calls through exact-arithmetic-ext only:

Tool add, arguments {"numbers": ["5", "6"]}. It returned {"ok": true, "op": "add", "operands": ["5", "6"], "result": "11"}.
Tool multiply, arguments {"numbers": ["48.75", "36.4"]}. It returned {"ok": true, "op": "mul", "operands": ["48.75", "36.4"], "result": "1774.5"}.

So 5 + 6 = 11, and 48.75 × 36.4 = 1774.5. I didn't run any shell commands or touch any files.

--- 2 (11:48, after I redeployed the server with a fifth tool, session_probe, whose input schema had an empty "required" list) -
Use only the tools from the connector named exact-arithmetic-ext. First list the tool names that connector has. Then call session_probe with no arguments, twice, and show each result exactly as it came back. Then call add with 2 and 3. Do not run calc.py or any shell command, and do not create, change or delete any files.

I couldn't do this, because the exact-arithmetic-ext connector isn't installed any more. It doesn't show up in my tool list or in the list of installed connectors. It was there at 11:44 AM NZDT, when I used it for the 5 + 6 and 48.75 × 36.4 calls, but it's gone now.

So there's no tool list to show from it, and I couldn't call session_probe or add. I also can't find a session_probe tool on any connector.

The only arithmetic connector I can see is the original exact-arithmetic server. It has add, subtract, multiply and divide, and no session_probe. You asked me to use only exact-arithmetic-ext, so I didn't use the original server in its place. I didn't run any shell commands or touch any files.

If you add exact-arithmetic-ext back, I'll run the steps again.

(Settings > Connect Apps still said "1 connected" and listed exact-arithmetic-ext when I looked after this reply.)

--- 3 (11:50, the same message again, with the server healthy) ----------------------------------------------------------------
Use only the tools from the connector named exact-arithmetic-ext. First list the tool names that connector has. Then call session_probe with no arguments, twice, and show each result exactly as it came back. Then call add with 2 and 3. Do not run calc.py or any shell command, and do not create, change or delete any files.

exact-arithmetic-ext still isn't there. I checked again just now, at 11:50 AM NZDT, and it's missing from both my tool list and the list of installed connectors. That means I can't list its tools, call session_probe, or call add through it.

The only arithmetic connector installed is the original exact-arithmetic server, which has add, subtract, multiply and divide and no session_probe. You said to use only exact-arithmetic-ext, so I didn't use the original server instead. I didn't run any shell commands or touch any files.

Once exact-arithmetic-ext shows up again, I can run these steps.

--- 4 (11:53, after I redeployed again, with session_probe given one required argument, "note") ----------------------------------
Use only the tools from the connector named exact-arithmetic-ext. First list the tool names that connector has. Then call session_probe twice, once with the note "one" and once with the note "two", and show each result exactly as it came back. Then call add with 2 and 3. Do not run calc.py or any shell command, and do not create, change or delete any files.

exact-arithmetic-ext is back, but it has no session_probe tool. Its only tools are add, subtract, multiply and divide.

I tried session_probe once anyway, with the note "one", so you could see what comes back. It returned exactly this:

Error: Tool user-exact-arithmetic-ext-xai-session_probe was not found. Use GetDynamicTools to discover available servers and their tools.

The tool doesn't exist, so I didn't make the second call with the note "two".

Next I called add with {"numbers": ["2", "3"]}, and it returned:

{"ok": true, "op": "add", "operands": ["2", "3"], "result": "5"}

I used only exact-arithmetic-ext, didn't run any shell commands, and didn't touch any files.

--- 5 (11:56, after I redeployed the four tools again, with add logging whether a call carries a session ID) -----------------
Use only the tools from the connector named exact-arithmetic-ext. First list the tool names that connector has. Then call add three separate times: with 20 and 22, with 100 and 250, and with 0.5 and 0.25. Show each result. Do not run calc.py or any shell command, and do not create, change or delete any files.

The exact-arithmetic-ext connector has four tools: add, subtract, multiply and divide.

I made three separate add calls on it:

Arguments {"numbers": ["20", "22"]} returned {"ok": true, "op": "add", "operands": ["20", "22"], "result": "42"}.
Arguments {"numbers": ["100", "250"]} returned {"ok": true, "op": "add", "operands": ["100", "250"], "result": "350"}.
Arguments {"numbers": ["0.5", "0.25"]} returned {"ok": true, "op": "add", "operands": ["0.5", "0.25"], "result": "0.75"}.

So the results are 42, 350 and 0.75. I used only exact-arithmetic-ext, ran no shell commands, and didn't touch any files.
```
:::

:::under-the-hood the extension server's log of the calls from Grok
```text
Application Insights, extension server on Azure (times UTC). Read with az monitor app-insights query; the address and key are not in this file.

1. Tool calls that reached the server from outside New Zealand. All six came from Grok's side. My own checks came from New Zealand.
   (The failed session_probe call in message 4 never reached the server: the bot said the tool was not found.)

   22:44:48Z multiply 200 United States
   22:44:51Z add 200 United States
   22:53:56Z add 200 United States
   22:56:57Z add 200 United States
   22:56:57Z add 200 United States
   22:57:02Z add 200 United States

2. What the server logged about each call to add after the last redeploy. has_session_id says whether the call carried a
   session ID. The log never holds the ID. The first two lines are my own calls from New Zealand, as a reference:
   one made with no session header, one made with the session ID from initialize.

   22:56:24 session_check tool=add has_session_id=False fields=arguments,name,transport | add 200 New Zealand
   22:56:35 session_check tool=add has_session_id=True fields=arguments,name,sessionid,transport | add 200 New Zealand
   22:56:57 session_check tool=add has_session_id=True fields=arguments,name,sessionid,transport | add 200 United States
   22:56:58 session_check tool=add has_session_id=True fields=arguments,name,sessionid,transport | add 200 United States
   22:57:02 session_check tool=add has_session_id=True fields=arguments,name,sessionid,transport | add 200 United States
```
:::

:::under-the-hood azure-function-extension-probe/function_app.py
```python
"""The extension server, with one change for one test: add reports whether a call carried a session ID, in the log.

The four calculator tools as an Azure Functions MCP extension server: one decorated function for each tool.

The extension itself answers initialize, tools/list and tools/call, at /runtime/webhooks/mcp, so this file has no
protocol code. calc.py, the same file as in the other parts, does the arithmetic."""

import json
import logging

import azure.functions as func

import calc

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

NUMBERS = "Two or more numbers as text, such as 12, -0.5 or 3.14159. No commas, spaces or exponents."
NUMBER = "A plain decimal number as text, such as 12, -0.5 or 3.14159."


def run(op, operands, function, *arguments):
    """Call a calc.py function and return the same JSON record that calc.py prints."""
    try:
        if isinstance(operands, list) and len(operands) < 2:   # the tool list cannot say "at least two", so the code does
            raise calc.RefusedInput("%s needs a list of at least two numbers." % ("add" if op == "add" else "multiply"))
        result = function(*arguments)
    except (calc.RefusedInput, calc.MathError) as problem:
        return json.dumps({"ok": False, "error": str(problem)})
    return json.dumps({"ok": True, "op": op, "operands": operands, "result": result})


ADD_PROPERTIES = json.dumps([{"propertyName": "numbers", "propertyType": "string", "isArray": True, "isRequired": True,
                              "description": NUMBERS}])


@app.mcp_tool_trigger(arg_name="context", tool_name="add", description="Add two or more numbers exactly, with no rounding.",
                      tool_properties=ADD_PROPERTIES)
def add(context) -> str:
    call = json.loads(context)
    # the one change: say in the log whether this call came with a session ID, never what the ID was
    logging.info("session_check tool=add has_session_id=%s fields=%s", bool(call.get("sessionid")), ",".join(sorted(call)))
    numbers = call["arguments"]["numbers"]
    return run("add", numbers, calc.add, numbers)


@app.mcp_tool()
@app.mcp_tool_property(arg_name="a", description=NUMBER)
@app.mcp_tool_property(arg_name="b", description=NUMBER)
def subtract(a: str, b: str) -> str:
    """Subtract b from a exactly, with no rounding."""
    return run("sub", [a, b], calc.sub, a, b)


@app.mcp_tool()
@app.mcp_tool_property(arg_name="numbers", description=NUMBERS, as_array=True)
def multiply(numbers: list[str]) -> str:
    """Multiply two or more numbers exactly, with no rounding."""
    return run("mul", numbers, calc.mul, numbers)


@app.mcp_tool()
@app.mcp_tool_property(arg_name="a", description=NUMBER)
@app.mcp_tool_property(arg_name="b", description=NUMBER)
@app.mcp_tool_property(arg_name="digits", description="Decimal places wanted in the answer. There is no default.")
@app.mcp_tool_property(arg_name="rounding", description="half-up, half-even, down, up, floor or ceiling.", is_required=False)
def divide(a: str, b: str, digits: int, rounding: str = "half-up") -> str:
    """Divide a by b to a stated number of decimal places."""
    try:
        result, exact = calc.div(a, b, digits, rounding)
    except (calc.RefusedInput, calc.MathError) as problem:
        return json.dumps({"ok": False, "error": str(problem)})
    return json.dumps({"ok": True, "op": "div", "operands": [a, b], "digits": digits, "rounding": rounding,
                       "result": result, "exact": exact})
```
:::

:::under-the-hood the steps for OAuth sign-in between Grok Bot and the extension version
```text
# The steps for OAuth sign-in between Grok Bot and the extension version, with placeholders for the names and ids.

# 1. In the Azure portal: the function app > AI > Turn on MCP authentication > a name for the new app registration > Save.
#    It creates an Entra app registration for the server, sets WEBSITE_AUTH_PRM_DEFAULT_WITH_SCOPES, and turns key checking off.

# 2. A registration for Grok: a public client with no secret, and Grok's reply address.
az ad app create --display-name <grok client> --sign-in-audience AzureADMyOrg --is-fallback-public-client true
az ad app update --id <grok client id> --public-client-redirect-uris https://grok.com/connectors-oauth-exchange-code/

# 3. Optional: pre-authorize Grok's client on the server's registration, with Microsoft Graph. A pre-authorized client gets no approval screen.
#    The body keeps the entries that are there and adds one.
az rest --method PATCH --uri https://graph.microsoft.com/v1.0/applications/<server registration object id> --headers Content-Type=application/json --body @preauth-body.json
#    preauth-body.json: {"api": {"preAuthorizedApplications": [ <the existing entries>, {"appId": "<grok client id>", "delegatedPermissionIds": ["<id of the user_impersonation scope>"]} ]}}

# 3b. Without pre-authorization, Microsoft needs a service principal for the server's registration, or the sign-in fails with AADSTS650052.
#     Create it, and Microsoft then shows two approval screens. A box on the second one, "Consent on behalf of your organization", makes the approval cover everyone.
az ad sp create --id <server app id>

# 4. Allow Grok's client in App Service Authentication. Read the version 2 settings, add the client id to
#    properties.identityProviders.azureActiveDirectory.validation.defaultAuthorizationPolicy.allowedApplications, and write the whole object back.
az rest --method GET --uri "https://management.azure.com/subscriptions/<subscription>/resourceGroups/<resource-group>/providers/Microsoft.Web/sites/<app>/config/authsettingsV2?api-version=2023-12-01"
az rest --method PUT --uri "<the same address>" --headers Content-Type=application/json --body @authsettings-v2.json

# 5. In Grok: Settings > Connect Apps > Add a custom connector > Add MCP Server, with a name and the server address and no header.
#    Grok then asks for OAuth credentials. Paste <grok client id> in Client ID, leave Client Secret empty, keep "none (PKCE only)", and click Save & Connect.
```
:::

:::under-the-hood OAuth sign-in: what the server, Entra and Grok did
```text
Built-in MCP authentication on the extension server (Azure Functions, Microsoft Entra ID), 2026-12-15 UTC.
Addresses and GUIDs are replaced by <app> and <guid>. No key or token is in this file.

== 1. Requests to the server after the portal's Turn on MCP authentication (my own curl, 23:15Z and later)
POST with no credentials -> 401
WWW-Authenticate: Bearer realm="<app>", scope="api://<guid>/user_impersonation", resource_metadata="https://<app>/.well-known/oauth-protected-resource/runtime/webhooks/mcp"
POST with the old mcp_extension key only -> 401
GET /.well-known/oauth-protected-resource -> 200
GET /.well-known/oauth-protected-resource/runtime/webhooks/mcp -> 200
{"resource":"https://<app>/runtime/webhooks/mcp","authorization_servers":["https://login.microsoftonline.com/<guid>/v2.0"],"scopes_supported":["api://<guid>/user_impersonation"]}
Entra: /.well-known/openid-configuration -> 200, /.well-known/oauth-authorization-server -> 404 (the Entra metadata is OpenID Connect only)

== 2. What the one-click feature set up
App registration created: 1 (single tenant), scope user_impersonation, pre-authorized client applications: 1 (Visual Studio Code)
Allowed client applications in App Service Authentication: 1 (Visual Studio Code). Unauthenticated requests: Return401.
App settings added: AzureFunctionsJobHost__extensions__mcp__system__webhookAuthorizationLevel (key checking off), WEBSITE_AUTH_PRM_DEFAULT_WITH_SCOPES

== 3. What Grok showed after Add MCP with a name and the address and no headers
Heading: OAuth Credentials Required. 'This server requires OAuth. Enter the credentials from your OAuth app registration.'
Fields: Client ID (empty), Client Secret (optional, empty), Authorization Endpoint (auto-discovered: Entra v2.0 authorize), Token Endpoint (auto-discovered: Entra v2.0 token),
        Scopes (auto-discovered: api://<guid>/user_impersonation and offline_access), Token Auth Method: none (PKCE only, recommended)

== 4. The request that Grok built for the popup (read by wrapping window.open in the Grok tab)
host login.microsoftonline.com, path /<guid>/oauth2/v2.0/authorize, response_type=code, code_challenge_method=S256, a state value, client_id set,
redirect_uri=https://grok.com/connectors-oauth-exchange-code/, scope=api://<guid>/user_impersonation offline_access

== 5. First tries, with a client ID that had no reply address registered
Three popups, each: AADSTS500113: No reply address is registered for the application. (23:18:12Z, 23:21:34Z, 23:22:32Z)

== 6. The fix, with the Azure CLI and Microsoft Graph
Client registration grokmath-grok-client: single tenant, public client (no secret), reply address https://grok.com/connectors-oauth-exchange-code/ as a public client redirect
Server registration: Grok's client added to its pre-authorized client applications (now 2: Visual Studio Code and Grok)
App Service Authentication: Grok's client added to the allowed client applications (now 2)

== 7. After the fix (23:24:45Z Save & Connect)
Grok's dialog closed by itself within about six seconds. Settings > Connect Apps: 2 connected, exact-arithmetic-oauth listed.
Requests that reached the server after the bot was asked to use exact-arithmetic-oauth (Application Insights, 23:25:06Z prompt):
   23:25:36Z add 200 United States | session_check tool=add has_session_id=True fields=arguments,name,sessionid,transport
   23:25:42Z multiply 200 United States 
   (The bot asked for add 5 6 then multiply 48.75 36.4. The first of two requests is add, the second multiply. All from outside New Zealand, so from Grok's side.)

== 8. What the bot said (full text in runs/extension-oauth-transcript.txt)
5 + 6 = 11 and 48.75 x 36.4 = 1774.5, 'both came from the exact-arithmetic-oauth connector only'. The bot also said that this connector's tools were not in its tool list and that
looking it up by name gave a 'not found' error, but that 'calls to it still went through'. The server log above agrees that the calls went through: both reached the server and
returned 200. The old key no longer passes (section 1), so the calls can only have come through the OAuth connector.

== 9. The same sign-in WITHOUT pre-authorization, to see Microsoft's approval screens (23:48Z to 23:55Z)
I removed Grok's client from the server registration's pre-authorized client applications (now 1: Visual Studio Code), and added a new connector, exact-arithmetic-oauth2.
Grok's popup ended on grok.com/connectors-oauth-error: 'Unable to authorize app. We couldn't connect your account.' It says nothing about the cause.
To see Microsoft's answer I replayed the same authorize request in a browser tab, with a temporary reply address http://localhost on the Grok client, so that the answer showed in the address bar:
   error=invalid_client, error_description=AADSTS650052: The app is trying to access a service '<guid>' (grokmath-mcp-ext-test) that your organization '<guid>' lacks a service principal for.
Service principals (enterprise applications) before: server registration 0, Grok client registration 0. The tenant lets users consent to apps (ManagePermissionGrantsForSelf ... allow-consent-apps).
Fix: az ad sp create --id <server app id>. The temporary localhost reply address was removed afterwards.
Replaying the request again, Microsoft showed two approval screens (images 11 and 12 in the post):
   1 of 2: grokmath-grok-client, 'This application is not published by Microsoft.' It would: access grokmath-mcp-ext-test; maintain access to data you have given it access to; view your basic profile. Buttons: Cancel, Next.
   2 of 2: grokmath-mcp-ext-test, 'not published by Microsoft'. It would: view users' basic profile; maintain access to data you have given it access to. A box 'Consent on behalf of your organization' was ticked when the page opened.
           Text: 'If you accept, this app will get access to the specified resources for all users in your organization. No one else will be prompted to review these permissions.' Buttons: Cancel, Accept.
I clicked Next and then Accept, with the box ticked as it was. Resulting consent grants for the Grok client: consentType AllPrincipals (everyone in the organization), scopes offline_access and user_impersonation.

== 10. After the approval: Save & Connect at 23:54:17Z
Grok's dialog closed, Settings > Connect Apps said 3 connected. The prompt of 23:54:37Z asked the bot to use only exact-arithmetic-oauth2 (full reply in runs/extension-oauth2-transcript.txt).
Requests that reached the server (Application Insights):
   23:55:07Z add 200 United States | session_check tool=add has_session_id=True fields=arguments,name,sessionid,transport
   23:55:07Z multiply 200 United States 
```
:::

:::under-the-hood OAuth sign-in with pre-authorization: the bot's reply
```text
Grok Bot, Math bot, one message about the connector exact-arithmetic-oauth (the extension version, added with no header, signed in with Microsoft
Entra ID through OAuth 2.1 and PKCE). The prompt is mine, the reply is the bot's, copied from the chat. Time 12:25 PM NZDT (23:25 UTC).

--- prompt ---------------------------------------------------------------------------------------------------------------------
First list the exact arithmetic tools you can see and say which connector or server each one comes from. Then use only the tools from the connector named exact-arithmetic-oauth: call add with 5 and 6, then call multiply with 48.75 and 36.4. Show each tool name, the arguments you sent and the result. Do not run calc.py or any shell command, and do not create, change or delete any files.

--- reply ----------------------------------------------------------------------------------------------------------------------
Checking which arithmetic tools I can see now.

5 + 6 = 11, and 48.75 × 36.4 = 1774.5. Both came from the exact-arithmetic-oauth connector only.

What I can see. Three exact-arithmetic connectors are installed and marked connected. Each one has 4 tools.

exact-arithmetic (user-exact-arithmetic) is the server we set up earlier. It's the only one whose tools show up in my tool list: add, subtract, multiply and divide.
exact-arithmetic-ext (user-exact-arithmetic-ext-xai) is marked connected with 4 tools. Its tools aren't in my tool list right now.
exact-arithmetic-oauth (user-exact-arithmetic-oauth-xai) is also marked connected with 4 tools. Its tools aren't in my list either, and looking it up by name gave a "not found" error, so I can't show you its tool names from the list. Calls to it still went through.

The calls, both to exact-arithmetic-oauth:

Tool add with arguments {"numbers": ["5", "6"]} returned {"ok": true, "op": "add", "operands": ["5", "6"], "result": "11"}.
Tool multiply with arguments {"numbers": ["48.75", "36.4"]} returned {"ok": true, "op": "mul", "operands": ["48.75", "36.4"], "result": "1774.5"}.

I didn't run any shell commands or touch any files.
```
:::

:::under-the-hood OAuth sign-in with the approval screens: the bot's reply
```text
Grok Bot, Math bot, one message about the connector exact-arithmetic-oauth2 (the extension version, added with no header, signed in with Microsoft
Entra ID through OAuth 2.1 and PKCE, WITHOUT pre-authorization: Microsoft showed two approval screens and I approved). The prompt is mine, the reply is the
bot's, copied from the chat. Time 12:54 PM NZDT (23:54 UTC).

--- prompt ---------------------------------------------------------------------------------------------------------------------
Use only the tools from the connector named exact-arithmetic-oauth2. Call add with 7 and 8, then call multiply with 12.5 and 0.4. Show each tool name, the arguments you sent and the result. Do not run calc.py or any shell command, and do not create, change or delete any files.

--- reply ----------------------------------------------------------------------------------------------------------------------
Checking for the exact-arithmetic-oauth2 connector now.

7 + 8 = 15 and 12.5 × 0.4 = 5. Both answers came from the exact-arithmetic-oauth2 connector only.

Tool add with arguments {"numbers": ["7", "8"]} returned {"ok": true, "op": "add", "operands": ["7", "8"], "result": "15"}.
Tool multiply with arguments {"numbers": ["12.5", "0.4"]} returned {"ok": true, "op": "mul", "operands": ["12.5", "0.4"], "result": "5"}.

exact-arithmetic-oauth2 is installed and shows as connected with 4 tools. Its tools don't appear in my tool list yet, but calls to it go through. I didn't run any shell commands or touch any files.
```
:::

:::under-the-hood tests/test_http_function.py
```python
#!/usr/bin/env python3
"""Tests for azure-function/function_app.py: the calculator MCP server behind an HTTP route.

The function is called directly with made-up requests, so nothing is deployed and no key is needed. It needs the
azure-functions package (pip install azure-functions). Run: python3 tests/test_http_function.py"""

import json
import sys
from pathlib import Path

try:
    import azure.functions as func
except ImportError:
    print("test_http_function.py: skipped, because azure-functions is not installed")
    sys.exit(0)

HERE = Path(__file__).resolve().parents[1] / "azure-function"
sys.path.insert(0, str(HERE))
import function_app  # noqa: E402

CHECKS = 0


def check(condition, label):
    global CHECKS
    CHECKS += 1
    if not condition:
        raise AssertionError(label)


call = function_app.mcp._function.get_user_function()   # the plain function inside the Azure decorator


def post(body, method="POST"):
    raw = body if isinstance(body, bytes) else json.dumps(body).encode()
    return call(func.HttpRequest(method=method, url="/api/mcp", body=raw, headers={"Content-Type": "application/json"}))


def reply(response):
    return json.loads(response.get_body())


def test_the_handshake_and_the_list():
    r = post({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "t", "version": "0"}}})
    check(r.status_code == 200 and r.mimetype == "application/json", "initialize answers 200 with JSON")
    check(reply(r)["result"]["serverInfo"]["name"] == "exact-arithmetic", "the server names itself")
    r = post({"jsonrpc": "2.0", "method": "notifications/initialized"})
    check(r.status_code == 202 and r.get_body() == b"", "a notification gets 202 and no body")
    r = post({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
    check([t["name"] for t in reply(r)["result"]["tools"]] == ["add", "subtract", "multiply", "divide"], "the four tools are listed")


def test_calls_agree_with_the_command_server():
    import calc_mcp
    for name, arguments in (("add", {"numbers": ["0.1", "0.2"]}), ("multiply", {"numbers": ["48.75", "36.4"]}),
                            ("subtract", {"a": "1", "b": "0.000000000000000000000001"}),
                            ("divide", {"a": "1", "b": "7", "digits": 40, "rounding": "half-up"}),
                            ("add", {"numbers": ["1e5", "2"]})):
        message = {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": name, "arguments": arguments}}
        check(reply(post(message)) == calc_mcp.handle(message), "%s gives the same reply over HTTP as the command server gives" % name)
    r = reply(post({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "add", "arguments": {"numbers": ["0.1", "0.2"]}}}))
    check(json.loads(r["result"]["content"][0]["text"])["result"] == "0.3", "0.1 + 0.2 is exactly 0.3")


def test_bad_requests():
    check(reply(post(b"not json"))["error"]["code"] == -32700, "text that is not JSON is a parse error")
    check(reply(post([1, 2]))["error"]["code"] == -32600, "a JSON list is an invalid request")
    check(post({}, method="GET").status_code == 405 and post({}, method="DELETE").status_code == 405, "GET and DELETE are refused with 405")
    check(reply(post({"jsonrpc": "2.0", "id": 5, "method": "nothing"}))["error"]["code"] == -32601, "an unknown method is not found")


def test_a_long_number():
    a, b = "7" * 4404, "3" * 4404
    sys.set_int_max_str_digits(100000)
    r = reply(post({"jsonrpc": "2.0", "id": 6, "method": "tools/call", "params": {"name": "add", "arguments": {"numbers": [a, b]}}}))
    check(json.loads(r["result"]["content"][0]["text"])["result"] == str(int(a) + int(b)), "two 4,404-digit numbers add")


if __name__ == "__main__":
    for name, function in sorted(globals().items()):
        if name.startswith("test_") and callable(function):
            function()
    print("azure-function/function_app.py: %d checks passed (Python %s)" % (CHECKS, sys.version.split()[0]))
```
:::

:::under-the-hood the SDK check over HTTP
```text
server: exact-arithmetic 1.0 | protocol 2025-06-18
tools:  add, subtract, multiply, divide
add      {'numbers': ['0.1', '0.2']} -> isError=False {"ok": true, "op": "add", "operands": ["0.1", "0.2"], "result": "0.3"}
divide   {'a': '1', 'b': '7', 'digits': 30} -> isError=False {"ok": true, "op": "div", "operands": ["1", "7"], "digits": 30, "rounding": "half-up", "result": "0.1428571428
add      {'numbers': ['1e5', '2']} -> isError=True {"ok": false, "error": "operand 1 '1e5' is not a plain decimal number. Write it with digits only, an optional 
```
:::

:::under-the-hood the decimals answers, marked
```text
arm4-azure, run 1 (seed 309): 8 of 8 right

Q01  RIGHT   decimal, 19 digits
      question: Add 19 copies of the number 0.1 (that is, 0.1 added to itself 18 times).
      bot:      1.9

Q02  RIGHT   decimal, 22 digits
      question: Add these ten amounts: 49892071.023333702461, 1945833395.990991504039, 31300162.117662786257, 52545517.082857184101, 548729848.988106143286, 208403570.550093041265, 4523309409.535841640172, 5961186910.035389675011, 59250208.777975703114, 84158793.898139197982.
      bot:      13464609888.000390577688

Q03  RIGHT   decimal, 30 digits
      question: Subtract 17800.3193769346932431080431577 from 17800.3193769346932431080497092.
      bot:      0.0000000000000000000065515

Q04  RIGHT   decimal, 25 digits
      question: Multiply 40739.61840153829629861787 by 36190.37475648344313661289.
      bot:      1474382057.3877999188372002860473095419569002263443

Q05  RIGHT   decimal, 30 digits
      question: Multiply 1.00000000000000000000000000001 by 1.00000000000000000000000000001.
      bot:      1.0000000000000000000000000000200000000000000000000000000001

Q06  RIGHT   decimal, 69 digits
      question: Divide 953511458879081.121890849621184 by 285477.031163. Give the answer to 69 decimal places, rounded half up.
      bot:      3340063664.64786003940628216341781979427583220708582803723011267386864351324787

Q07  RIGHT   decimal, 15 digits
      question: Multiply 69838.5793652894 by 35362.5077077772 by 15764.2988828516.
      bot:      38932573475828.715085228860643743834549142688

Q08  RIGHT   decimal, 30 digits
      question: Subtract 0.00000000000000000000000000001 from 100000000000000000000000000000.
      bot:      99999999999999999999999999999.99999999999999999999999999999

METHOD the bot reported: I used only the exact-arithmetic-azure connector's tools, with one call per question and the numbers copied as written. Q01 and Q02 used add, and Q01 was a single call with 19 copies of 0.1. Q03 and Q08 used subtract, Q04, Q05 and Q07 used multiply, and Q06 used divide with 69 digits and half-up rounding. Every answer is copied from the tool's result. I didn't use the other exact-arithmetic server, ran no shell commands, and didn't create, change or delete any files.
```
:::

