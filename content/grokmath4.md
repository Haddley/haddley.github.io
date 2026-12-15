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

I did not use the Azure Functions MCP extension, as I did in [Azure Foundry Agent, Part 4](/posts/azurefoundryagent4/), because I wanted to run the file that I had already tested.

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

The Azure docs describe a stronger choice: built-in authentication (in preview) that follows the OAuth rules of the MCP authorization specification, so that a client signs in with Microsoft Entra ID, and key checking is switched off ([docs](https://learn.microsoft.com/azure/azure-functions/functions-mcp-tutorial#remote-mcp-server-authorization)). The specification's way for a web server is a short-lived access token in an `Authorization: Bearer` header on every request ([specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)). Cloudflare's MCP server for its own API is a real example: it follows OAuth 2.1 and gives the agent only the permissions that the user approves ([Cloudflare](https://blog.cloudflare.com/code-mode-mcp/)). The Add MCP Server form has only a name, an address and headers, so a fixed header was what I could send. I did not test OAuth.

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

## Clean up

The demo made seven resources, and some of them bill for what they use. I did not check what the demo cost. One command removes the resource group and everything in it, and with the function app goes the key:

```text
az group delete -n <resource-group>
```

I ran it after taking the screenshots, and the function's address no longer resolves. I also disconnected the connector in **Manage apps**, which now says "Nothing installed yet".

## What I did not test

I did not test OAuth sign-in or the built-in MCP authentication, a second bot using the Azure connector, which server the bot picks when I do not name one, the ladder or the long numbers through Azure, or another MCP client. I ran one decimals sheet, once.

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

