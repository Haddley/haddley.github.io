---
title: "Math with Grok"
part: 3
description: "I turned the calculator from Part 1 into an MCP server, tested it, added it to a Grok Bot, and asked the bot to use it"
date: "2026-12-16"
categories: ["AI", "Python"]
image: "/assets/images/grokmath3/posts-meta.svg"
tags: "grok-bot, xai, mcp, ai-agent, tool-use"
hidden: false
slug: "grokmath3"
---

# Part 3: the same tool as an MCP server

In [Part 1](/posts/grokmath1/) I put a plain program on the Math bot's computer and told the bot about it in words. The Grok Bot docs list a different way to add a tool, which is MCP. In this post I turned the same calculator into an MCP server, tested it, added it to the bot and asked the bot to use it. In [Part 4](/posts/grokmath4/) I put the same server on the web, and in [Part 5](/posts/grokmath5/) I compare the two ways.

## What MCP is

MCP (Model Context Protocol) is a standard way for a program to offer tools to an AI. The harness, here Grok Bot, is the client and the program is the server. A server can be a web address, or a command that the client starts. I wrote a command server. On Grok Bot it runs on the bot's cloud computer ([docs](https://docs.grok.com/grok-bot/mcp)), and it talks to the bot through standard input and output, one line of JSON each way ([MCP specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports)). It answers three kinds of message.

![Animated: the bot and the server exchange three messages. The bot sends initialize and the server says it is exact-arithmetic 1.0. The bot sends tools/list and the server lists add, subtract, multiply and divide. The bot sends tools/call multiply with 48.75 and 36.4 and the server returns 1774.5.](assets/images/grokmath3/the-conversation.svg)

[Part 1](/posts/grokmath1/) asked two questions about every tool. In MCP the second message, `tools/list`, is how the tool is found. The server tells the harness what tools exist, with a description and the form of the inputs for each one, where in Part 1 I wrote that into a skill. The third message, `tools/call`, is how the tool is called.

## 1. Write the server

The Grok Bot docs do not seem to explain how to write a server. The protocol is in the [MCP specification](https://modelcontextprotocol.io/specification/2025-06-18), and the official SDK was my check. `calc_mcp.py` is 153 lines of Python with no packages. It imports `calc.py`, so the sums come from the code that I tested in Part 1. It offers `add`, `subtract`, `multiply` and `divide`. Numbers are sent as text, because many programs read a JSON number as a float, and `divide` must be given `digits`, the number of decimal places. A refused sum, such as `1e5`, comes back as a normal result with `isError` set and the reason written out, so the bot can read it and try again.

![](assets/images/grokmath3/annotated-server.svg)
*How the server answers a message. The notes are mine.*

I added one option that the plain program does not have. With `--log FILE` the server adds a line to FILE for each tool call: the time, the tool, the digits in each number, and ok or error. It never writes the numbers. The chat does not show what the bot ran, so I wanted a record on the computer's side. A log is not part of MCP, and I could add the same one to `calc.py`.

## 2. Test it on my computer

`tests/test_calc_mcp.py` starts the server as a separate process and sends it the messages that a bot sends. Its 145 checks pass on Python 3.12 and 3.15. They share my reading of the protocol, so I also ran the server through the official MCP Python SDK, which I did not write:

```text
server: exact-arithmetic 1.0 | protocol 2025-06-18
tools:  add, subtract, multiply, divide
add      {"numbers": ["0.1", "0.2"]} -> isError=False {"ok": true, "op": "add", "operands": ["0.1", "0.2"], "result": "0.3"}
divide   {"a": "1", "b": "7", "digits": 30} -> isError=False {"ok": true, "op": "div", "operands": ["1", "7"], "digits": 30, "rounding": "half-up", "result": "0.142857142857142857142857142857", "exact": false}
add      {"numbers": ["1e5", "2"]} -> isError=True {"ok": false, "error": "operand 1 '1e5' is not a plain decimal number. Write it with digits only, an optional minus sign and an optional decimal point, for example 12, -0.5 or 3.14159. No commas, spaces, underscores or exponents."}
divide without digits -> isError=True {"ok": false, "error": "--digits must be a whole number from 0 to 10000."}
```

The SDK found the four tools and got the same results as `calc.py`. The refusals come back as results and not as crashes. The one for a missing `digits` says `--digits`, the command-line spelling. I left it.

## 3. Add it to the bot (how it is found)

The docs give two ways: the **Connect apps** page, then **Add a custom connector** with the type **Command**, or asking a bot to add a server by a command ([docs](https://docs.grok.com/grok-bot/computer-and-apps)). In grok.com, Connect apps is an icon at the bottom of the sidebar, and I opened its form. It is titled "Add MCP Server" and takes a name, a server URL and headers, so it adds only a remote server. The **Command** type that the docs describe is not in the browser form, and I did not test the desktop app. That leaves asking the bot, which is what I did. The command runs a file on the bot's computer, so the file had to be written there first, and the bot does that in the same message.

![](assets/images/grokmath3/01-add-mcp-server-form.webp)
*The Add a custom connector form in the browser. I cancelled it without adding anything. In [Part 4](/posts/grokmath4/) I fill it in.*

The message has the same shape as in Part 1. This is the message with the file shortened:

```PROMPT
Please add an MCP server for yourself.

1. calc.py is already in /workspace/calc. In that folder, write the file below as calc_mcp.py, character for character, including the final newline. The text is between the BEGIN and END marker lines (the marker lines are not part of the file). Do not change, reformat or fix anything.

=== BEGIN calc_mcp.py ===
(the 8,842 characters of calc_mcp.py, pasted exactly)
=== END calc_mcp.py ===

2. In /workspace/calc run sha256sum calc_mcp.py and compare with this expected value: aeff6e2f324bba15fd98b0f13bb8513b13efd26428d23036b5e5e296bcc6b7ee. If it differs, find the difference and fix the file until it matches, and tell me what was wrong. Then run this command, which sends the server three messages, and show me everything that it prints:

printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"check","version":"0"}}}' '{"jsonrpc":"2.0","method":"notifications/initialized"}' '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' | python3 calc_mcp.py

3. Add an MCP server named exact-arithmetic that runs this command on your computer: python3 /workspace/calc/calc_mcp.py --log /workspace/calc/mcp-calls.log
Then tell me the names of the tools that it gives you.

Do not use the tools for anything else yet.
```

![](assets/images/grokmath3/02-install-hash-matches.webp)
*The hash matched on the first try, and the bot ran the protocol check on the server.*

![](assets/images/grokmath3/03-server-added-four-tools.webp)
*The bot said that the server was added and connected, and listed four tools.*

The hash matched on the first try, and no approval card came up. The server does not appear under **Connect apps**, then **Manage**, which says "Nothing installed yet", so I cannot see or remove it from there. The bot said that my other bots can use it, and the docs say the same.

![](assets/images/grokmath3/04-connect-apps-nothing-installed.webp)
*The Manage apps page, after the bot added the server*

Where is it stored? I asked Math 2 to search its computer for the server's configuration and to list file paths only. It found none. Its status check lists the server as `user-exact-arithmetic`, connected, over stdio, with four tools, under the account "default". So the Grok Bot app keeps the entry with the account, and it is not a file on the computer. A computer update should not remove it, and the docs say that the program's folder, `/workspace/calc`, is kept. The bot's computer had been asleep for over two hours when I woke it. I then asked the bot to use `add`, and the call worked and the log shows it, so the server survives the computer sleeping. I could not force an update or a restart, and I could not see where the app keeps the entry, so I cannot promise more. The bot's status check lists the server, and the Manage apps page does not.

![](assets/images/grokmath3/05-where-the-server-is-stored.webp)
*The bot's status check for the server*

## 4. Ask the bot to use it (how it is called)

I asked the same two questions as in Part 1, and I asked the bot to show each tool call.

![](assets/images/grokmath3/06-the-bot-calls-the-tools.webp)
*The bot called `add`, `multiply` and `divide` and showed the arguments that it sent*

The chat shows no tool calls unless I ask, so I also asked the bot to read back the log file. It showed one line for each of the three calls. I also read the file myself in the bot's terminal (**Bot's computer**, then **Open**, then the terminal icon), and it matched what the bot had shown. Only the MCP server writes this log, so the three lines show that the calls went through it and not through a shell command.

![](assets/images/grokmath3/07-the-server-log.webp)
*The log has one line for each of the three calls*

## What is next

The server works, and the bot used the tools when I asked it to. [Part 4](/posts/grokmath4/) puts the same server on the web. [Part 5](/posts/grokmath5/) runs the [Part 2](/posts/grokmath2/) questions through this server, tests whether a new bot uses it without being told, and compares it with the plain program.

I did not test the **Command** type in the desktop app, or forcing an update or a restart of the bot's computer.

## The code

:::under-the-hood calc/calc_mcp.py
```python
#!/usr/bin/env python3
"""calc_mcp.py - calc.py as an MCP server, so that a bot sees four tools instead of a program to run.

MCP (Model Context Protocol) is a standard way for a program to offer tools to an AI. This server speaks the
"stdio" kind: the bot starts the program, sends it one JSON message per line on standard input, and reads one
JSON message per line from standard output. It uses only the Python standard library, and it needs calc.py in
the same folder, because it calls the same functions.

The four tools are add, subtract, multiply and divide. Each takes numbers as text, never as numbers, because a
JSON number is a float in many programs, and each returns the same JSON that calc.py prints.

Nothing but valid MCP messages may be written to standard output. Anything else goes to standard error.

Start it with `--log FILE` and it adds one line to FILE for each tool call: the time, the tool, how many digits
each number had, and whether the call worked. The log never holds the numbers themselves. It lets you see from
the computer's side whether the bot really called a tool, which the chat does not show.
"""

import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc  # noqa: E402

SERVER_NAME = "exact-arithmetic"
SERVER_VERSION = "1.0"
LATEST_PROTOCOL = "2025-06-18"
KNOWN_PROTOCOLS = ("2024-11-05", "2025-03-26", "2025-06-18")

NUMBER = {"type": "string", "pattern": r"^[+-]?[0-9]+(\.[0-9]+)?$",
          "description": "A plain decimal number as text, such as 12, -0.5 or 3.14159. No commas, spaces or exponents."}
NUMBERS = {"type": "array", "items": NUMBER, "minItems": 2, "description": "Two or more numbers."}
READ_ONLY = {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False}

TOOLS = [
    {"name": "add", "title": "Add",
     "description": "Add two or more numbers exactly, with no rounding. Returns JSON with the operands as received and the result.",
     "inputSchema": {"type": "object", "properties": {"numbers": NUMBERS}, "required": ["numbers"], "additionalProperties": False},
     "annotations": READ_ONLY},
    {"name": "subtract", "title": "Subtract",
     "description": "Subtract b from a exactly, with no rounding. Returns JSON with the operands as received and the result.",
     "inputSchema": {"type": "object", "properties": {"a": NUMBER, "b": NUMBER}, "required": ["a", "b"], "additionalProperties": False},
     "annotations": READ_ONLY},
    {"name": "multiply", "title": "Multiply",
     "description": "Multiply two or more numbers exactly, with no rounding. Returns JSON with the operands as received and the result.",
     "inputSchema": {"type": "object", "properties": {"numbers": NUMBERS}, "required": ["numbers"], "additionalProperties": False},
     "annotations": READ_ONLY},
    {"name": "divide", "title": "Divide",
     "description": ("Divide a by b to a stated number of decimal places. There is no default number of places. "
                     "Returns JSON with the operands as received, the result, and whether the division was exact."),
     "inputSchema": {"type": "object",
                     "properties": {"a": NUMBER, "b": NUMBER,
                                    "digits": {"type": "integer", "minimum": 0, "maximum": calc.MAX_DIGITS,
                                               "description": "Decimal places wanted in the answer."},
                                    "rounding": {"type": "string", "enum": list(calc.ROUNDING_MODES), "default": "half-up",
                                                 "description": "How to round the last digit. half-up makes 2.5 into 3."}},
                     "required": ["a", "b", "digits"], "additionalProperties": False},
     "annotations": READ_ONLY},
]


def run_tool(name, arguments):
    """Return the same JSON record that calc.py prints. Raises calc.RefusedInput or calc.MathError."""
    if name in ("add", "multiply"):
        numbers = arguments.get("numbers")
        if not isinstance(numbers, list) or len(numbers) < 2:
            raise calc.RefusedInput("%s needs a list of at least two numbers." % name)
        function, op = (calc.add, "add") if name == "add" else (calc.mul, "mul")
        return {"ok": True, "op": op, "operands": numbers, "result": function(numbers)}
    if name == "subtract":
        a, b = arguments.get("a"), arguments.get("b")
        return {"ok": True, "op": "sub", "operands": [a, b], "result": calc.sub(a, b)}
    if name == "divide":
        a, b, digits = arguments.get("a"), arguments.get("b"), arguments.get("digits")
        rounding = arguments.get("rounding", "half-up")
        result, exact = calc.div(a, b, digits, rounding)
        return {"ok": True, "op": "div", "operands": [a, b], "digits": digits, "rounding": rounding, "result": result, "exact": exact}
    raise KeyError(name)


def handle(message):
    """Return the reply to one JSON-RPC message, or None for a notification."""
    method, params, ident = message.get("method"), message.get("params") or {}, message.get("id")
    if ident is None:  # a notification, such as notifications/initialized: no reply
        return None
    if method == "initialize":
        asked = params.get("protocolVersion")
        version = asked if asked in KNOWN_PROTOCOLS else LATEST_PROTOCOL
        result = {"protocolVersion": version, "capabilities": {"tools": {"listChanged": False}},
                  "serverInfo": {"name": SERVER_NAME, "title": "Exact arithmetic", "version": SERVER_VERSION}}
    elif method == "ping":
        result = {}
    elif method == "tools/list":
        result = {"tools": TOOLS}
    elif method == "tools/call":
        name = params.get("name")
        if name not in [t["name"] for t in TOOLS]:
            return {"jsonrpc": "2.0", "id": ident, "error": {"code": -32602, "message": "Unknown tool: %s" % name}}
        try:
            record = run_tool(name, params.get("arguments") or {})
            result = {"content": [{"type": "text", "text": json.dumps(record)}], "isError": False}
        except (calc.RefusedInput, calc.MathError) as problem:
            # A tool that ran but could not do the sum is a tool result with isError, so the model can read the reason.
            result = {"content": [{"type": "text", "text": json.dumps({"ok": False, "error": str(problem)})}], "isError": True}
    else:
        return {"jsonrpc": "2.0", "id": ident, "error": {"code": -32601, "message": "Method not found: %s" % method}}
    return {"jsonrpc": "2.0", "id": ident, "result": result}


def log_line(message, reply):
    """One line about a tool call: the time, the tool, the digits in each number, and ok or error."""
    arguments = (message.get("params") or {}).get("arguments") or {}
    sizes = []
    for key in ("numbers", "a", "b"):
        value = arguments.get(key)
        for item in (value if isinstance(value, list) else [value]):
            if isinstance(item, str):
                sizes.append(str(sum(c.isdigit() for c in item)))
    worked = "result" in reply and not reply["result"].get("isError")
    return "%s %s digits=%s %s\n" % (time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), message["params"].get("name"),
                                     ",".join(sizes) or "none", "ok" if worked else "error")


def serve(stdin=sys.stdin, stdout=sys.stdout, log=None):
    for line in stdin:
        line = line.strip()
        if not line:
            continue
        try:
            message = json.loads(line)
            reply = handle(message) if isinstance(message, dict) else {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Invalid request"}}
        except json.JSONDecodeError:
            reply = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
        except Exception as problem:  # a bug in this server must not stop it from answering
            sys.stderr.write("calc_mcp: %r\n" % (problem,))
            reply = {"jsonrpc": "2.0", "id": message.get("id") if isinstance(message, dict) else None,
                     "error": {"code": -32603, "message": "Internal error"}}
        if reply is not None:
            stdout.write(json.dumps(reply) + "\n")
            stdout.flush()
            if log and isinstance(message, dict) and message.get("method") == "tools/call":
                try:
                    with open(log, "a") as handle_log:
                        handle_log.write(log_line(message, reply))
                except OSError as problem:  # a log that cannot be written must not stop the tool
                    sys.stderr.write("calc_mcp: cannot write the log: %r\n" % (problem,))


if __name__ == "__main__":
    log_file = sys.argv[sys.argv.index("--log") + 1] if "--log" in sys.argv[1:-1] else None
    serve(log=log_file)
```
:::

:::under-the-hood tests/test_calc_mcp.py
```python
#!/usr/bin/env python3
"""Tests for calc/calc_mcp.py. Plain asserts: run with `python3 tests/test_calc_mcp.py`.

The server is started as a separate process and spoken to the way a bot would speak to it: one JSON message per
line on standard input, one JSON message per line on standard output.
"""

import json
import re
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "calc"))
import calc  # noqa: E402

SERVER = str(ROOT / "calc" / "calc_mcp.py")
CHECKS = 0


def check(condition, label):
    global CHECKS
    CHECKS += 1
    if not condition:
        raise AssertionError(label)


def talk(*messages):
    """Send each message (a dict, or raw text) to a fresh server and return the list of replies it printed."""
    lines = [m if isinstance(m, str) else json.dumps(m) for m in messages]
    done = subprocess.run([sys.executable, SERVER], input="\n".join(lines) + "\n", capture_output=True, text=True, timeout=60)
    replies = []
    for line in done.stdout.splitlines():
        reply = json.loads(line)  # every line the server prints must be a JSON message
        check(reply.get("jsonrpc") == "2.0", "every reply is JSON-RPC 2.0")
        replies.append(reply)
    return replies, done.stderr


def call(name, arguments, ident=1):
    replies, _ = talk({"jsonrpc": "2.0", "id": ident, "method": "tools/call", "params": {"name": name, "arguments": arguments}})
    check(len(replies) == 1 and replies[0]["id"] == ident, "one reply for one call")
    return replies[0]


def record(reply):
    result = reply["result"]
    return result["isError"], json.loads(result["content"][0]["text"])


def test_handshake():
    for asked, want in (("2024-11-05", "2024-11-05"), ("2025-03-26", "2025-03-26"), ("2025-06-18", "2025-06-18"), ("2031-01-01", "2025-06-18")):
        replies, _ = talk({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": asked, "capabilities": {}, "clientInfo": {"name": "t", "version": "0"}}})
        result = replies[0]["result"]
        check(result["protocolVersion"] == want, "protocol %s answers %s" % (asked, want))
        check("tools" in result["capabilities"] and result["serverInfo"]["name"] == "exact-arithmetic", "capabilities and server info")
    replies, _ = talk({"jsonrpc": "2.0", "method": "notifications/initialized"})
    check(replies == [], "a notification gets no reply")
    replies, _ = talk({"jsonrpc": "2.0", "id": 7, "method": "ping"})
    check(replies[0]["result"] == {} and replies[0]["id"] == 7, "ping")


def test_tool_list():
    replies, _ = talk({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
    tools = replies[0]["result"]["tools"]
    check([t["name"] for t in tools] == ["add", "subtract", "multiply", "divide"], "four tools, in order")
    for t in tools:
        check(t["description"] and t["inputSchema"]["type"] == "object" and t["inputSchema"]["additionalProperties"] is False, "%s has a description and a closed schema" % t["name"])
        check(set(t["inputSchema"]["required"]) <= set(t["inputSchema"]["properties"]), "%s requires only properties that exist" % t["name"])
        check(t["annotations"]["readOnlyHint"] is True and t["annotations"]["destructiveHint"] is False, "%s says that it only reads" % t["name"])
    divide = next(t for t in tools if t["name"] == "divide")
    check("digits" in divide["inputSchema"]["required"], "divide requires digits: no hidden default")
    check(divide["inputSchema"]["properties"]["rounding"]["enum"] == list(calc.ROUNDING_MODES), "the rounding modes match calc.py")


def test_the_schema_pattern_matches_calc():
    pattern = re.compile(next(t for t in __import__("calc_mcp").TOOLS if t["name"] == "subtract")["inputSchema"]["properties"]["a"]["pattern"])
    for text in ["12", "-0.5", "+7", "007.50", "0", "123456789012345678901234567890.5"]:
        check(bool(pattern.fullmatch(text)) and calc.parse(text), "accepted: %r" % text)
    for text in ["1e5", "1,000", " 1", "1 ", "", ".5", "5.", "0x10", "nan", "--1", "1\n"]:
        refused = False
        try:
            calc.parse(text)
        except calc.RefusedInput:
            refused = True
        # the schema pattern is a hint to the model; the server's own parse is what decides
        check(refused, "refused by calc: %r" % text)
        if text != "1\n":  # in Python, $ also matches before a final newline; fullmatch on the stripped pattern does not
            check(not pattern.fullmatch(text), "schema pattern also rejects %r" % text)


def test_calls_agree_with_calc():
    sample = [("add", {"numbers": ["0.1", "0.2"]}, ["add", "0.1", "0.2"]),
              ("add", {"numbers": ["1.50", "2.50", "-4"]}, ["add", "1.50", "2.50", "-4"]),
              ("subtract", {"a": "1000000000000000000000000000000", "b": "1"}, ["sub", "1000000000000000000000000000000", "1"]),
              ("multiply", {"numbers": ["12345678901234567890", "98765432109876543210"]}, ["mul", "12345678901234567890", "98765432109876543210"]),
              ("multiply", {"numbers": ["-1.5", "2", "4"]}, ["mul", "-1.5", "2", "4"]),
              ("divide", {"a": "1", "b": "7", "digits": 30}, ["div", "1", "7", "--digits", "30"]),
              ("divide", {"a": "2.5", "b": "1", "digits": 0, "rounding": "half-even"}, ["div", "2.5", "1", "--digits", "0", "--round", "half-even"]),
              ("divide", {"a": "1774.5", "b": "7", "digits": 8}, ["div", "1774.5", "7", "--digits", "8"])]
    for tool, arguments, argv in sample:
        is_error, got = record(call(tool, arguments))
        check(not is_error, "%s %s is not an error" % (tool, arguments))
        check(got == calc.answer(argv), "%s gives exactly what calc.py gives: %s" % (tool, got))


def test_refusals_are_results_the_model_can_read():
    cases = [("add", {"numbers": ["1e5", "2"]}, "not a plain decimal number"), ("add", {"numbers": ["5"]}, "at least two"),
             ("divide", {"a": "1", "b": "0", "digits": 3}, "division by zero"), ("divide", {"a": "1", "b": "3"}, "--digits must be"),
             ("divide", {"a": "1", "b": "3", "digits": 3, "rounding": "banker"}, "--round must be"),
             ("subtract", {"a": 5, "b": "1"}, "not a plain decimal number"), ("multiply", {}, "at least two"),
             ("add", {"numbers": ["9" * (calc.MAX_DIGITS + 1), "1"]}, "more than")]
    for tool, arguments, words in cases:
        is_error, got = record(call(tool, arguments))
        check(is_error is True and got["ok"] is False and words in got["error"], "%s %s is refused with a reason" % (tool, arguments))


def test_protocol_errors():
    replies, _ = talk({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "power", "arguments": {}}})
    check(replies[0]["error"]["code"] == -32602, "an unknown tool is an invalid-params error")
    replies, _ = talk({"jsonrpc": "2.0", "id": 2, "method": "resources/list"})
    check(replies[0]["error"]["code"] == -32601, "an unknown method is method-not-found")
    replies, stderr = talk("this is not json")
    check(replies[0]["error"]["code"] == -32700 and replies[0]["id"] is None, "text that is not JSON is a parse error")
    replies, _ = talk("[1, 2]")
    check(replies[0]["error"]["code"] == -32600, "a JSON list is an invalid request")
    replies, _ = talk({"jsonrpc": "2.0", "id": 3, "method": "ping"}, "not json", {"jsonrpc": "2.0", "id": 4, "method": "ping"})
    check([r["id"] for r in replies] == [3, None, 4], "the server keeps answering after a bad line")


def test_very_long_numbers():
    a, b = "7" * 5000, "3" * 5000
    sys.set_int_max_str_digits(100000)
    _, got = record(call("add", {"numbers": [a, b]}))
    check(got["result"] == str(int(a) + int(b)), "two 5,000-digit numbers add")
    _, got = record(call("multiply", {"numbers": [a, b]}))
    check(got["result"] == str(int(a) * int(b)), "two 5,000-digit numbers multiply")
    _, got = record(call("divide", {"a": "1", "b": "7", "digits": 4400, "rounding": "down"}))
    check(got["result"].startswith("0.142857142857") and len(got["result"].split(".")[1]) == 4400, "1/7 to 4,400 places")
    check(Fraction(got["result"]) * 7 < 1 and 1 - Fraction(got["result"]) * 7 < Fraction(7, 10 ** 4400), "and it is within one unit of the last place")


def test_the_log():
    import os
    import tempfile
    with tempfile.TemporaryDirectory() as folder:
        log = os.path.join(folder, "calls.log")
        messages = [{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
                    {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "multiply", "arguments": {"numbers": ["-12.5", "3" * 40]}}},
                    {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "divide", "arguments": {"a": "1", "b": "0", "digits": 5}}},
                    {"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "nothing", "arguments": {}}}]
        done = subprocess.run([sys.executable, SERVER, "--log", log], input="\n".join(json.dumps(m) for m in messages) + "\n",
                              capture_output=True, text=True, timeout=60)
        check(len(done.stdout.splitlines()) == 4, "the log option changes nothing that the server prints")
        lines = Path(log).read_text().splitlines()
        check(len(lines) == 3, "one line for each tool call, none for the handshake")
        check(re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ multiply digits=3,40 ok", lines[0]), "the first line: time, tool, digits, ok")
        check(lines[1].endswith("divide digits=1,1 error"), "a refused division is logged as an error")
        check(lines[2].endswith("nothing digits=none error"), "an unknown tool is logged as an error")
        check("12.5" not in "".join(lines) and "333" not in "".join(lines), "the log holds no numbers")
        replies, _ = talk({"jsonrpc": "2.0", "id": 1, "method": "ping"})
        check(replies[0]["result"] == {}, "no log option, no log")
        bad = subprocess.run([sys.executable, SERVER, "--log", folder + "/missing/folder/calls.log"], input=json.dumps(messages[1]) + "\n",
                             capture_output=True, text=True, timeout=60)
        check(json.loads(bad.stdout)["id"] == 2 and "cannot write the log" in bad.stderr, "a log that cannot be written does not stop the tool")


if __name__ == "__main__":
    for name, function in sorted(globals().items()):
        if name.startswith("test_") and callable(function):
            function()
    print("calc_mcp.py: %d checks passed (Python %s)" % (CHECKS, sys.version.split()[0]))
```
:::

:::under-the-hood scripts/check_mcp_with_sdk.py
```python
#!/usr/bin/env python3
"""Check calc_mcp.py with the official MCP Python SDK, which is a client that I did not write.

My own tests speak the protocol by hand, so they could share my misreading of it. This script starts the server the way a
bot would and talks to it through the SDK. It needs `pip install mcp` and is the only thing in this project that does.
Run: python scripts/check_mcp_with_sdk.py
"""

import asyncio
import json
import sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVER = str(Path(__file__).resolve().parents[1] / "calc" / "calc_mcp.py")


async def main():
    params = StdioServerParameters(command=sys.executable, args=[SERVER])
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            started = await session.initialize()
            print("server:", started.server_info.name, started.server_info.version, "| protocol", started.protocol_version)
            listed = await session.list_tools()
            print("tools: ", ", ".join(t.name for t in listed.tools))
            for name, arguments in (("add", {"numbers": ["0.1", "0.2"]}),
                                    ("divide", {"a": "1", "b": "7", "digits": 30}),
                                    ("add", {"numbers": ["1e5", "2"]})):
                result = await session.call_tool(name, arguments)
                print("%-8s %s -> isError=%s %s" % (name, json.dumps(arguments), result.is_error, result.content[0].text))
            bad = await session.call_tool("divide", {"a": "1", "b": "7"})  # digits is missing
            print("divide without digits -> isError=%s %s" % (bad.is_error, bad.content[0].text[:90]))


asyncio.run(main())
```
:::

