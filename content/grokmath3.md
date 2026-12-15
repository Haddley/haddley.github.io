---
title: "Math with Grok"
part: 3
description: "I turned the calculator from Part 1 into an MCP server, added it to a Grok Bot, ran the Part 2 questions again, and compared the two ways of giving a bot a tool"
date: "2026-12-16"
categories: ["AI", "Python"]
image: "/assets/images/grokmath3/posts-meta.svg"
tags: "grok-bot, xai, mcp, ai-agent, tool-use"
hidden: false
slug: "grokmath3"
---

# Part 3: the same tool as an MCP server

In [Part 1](/posts/grokmath1/) I put a plain program on the Math bot's computer and told the bot about it in words. The Grok Bot docs describe a different way to add a tool, which is MCP. I turned the same calculator into an MCP server, added it to the bot, ran the [Part 2](/posts/grokmath2/) questions again and compared the two ways.

**The short answer.** On the sums the two ways are equal, because both run `calc.py`. MCP is more work to write. The Grok Bot docs list MCP as supported, and they do not mention the plain program, but they explain how to write neither. Neither way got a new bot to use the tool without being told. So I would use MCP for a tool that I keep or share, because it is a standard, and the plain program for a quick private one.

## What MCP is

MCP (Model Context Protocol) is a standard way for a program to offer tools to an AI. The harness, here Grok Bot, is the client and the program is the server. A server can be a web address, or a command that the client starts. I wrote a command server. On Grok Bot it runs on the bot's cloud computer ([docs](https://docs.grok.com/grok-bot/mcp)), and it talks to the bot through standard input and output, one line of JSON each way ([MCP specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports)). It answers three kinds of message.

![Animated: the bot and the server exchange three messages. The bot sends initialize and the server says it is exact-arithmetic 1.0. The bot sends tools/list and the server lists add, subtract, multiply and divide. The bot sends tools/call multiply with 48.75 and 36.4 and the server returns 1774.5.](assets/images/grokmath3/the-conversation.svg)

The second message is the difference from Part 1. The server tells the bot what tools exist, with a description and the form of the inputs for each one. In Part 1 I wrote that into a skill.

## 1. Write the server

The Grok Bot docs do not explain how to write a server. The protocol is in the [MCP specification](https://modelcontextprotocol.io/specification/2025-06-18), and the official SDK was my check. `calc_mcp.py` is 153 lines of Python with no packages. It imports `calc.py`, so the sums come from the code that I tested in Part 1. It offers `add`, `subtract`, `multiply` and `divide`. Numbers are sent as text, because many programs read a JSON number as a float, and `divide` must be given `digits`, the number of decimal places. A refused sum, such as `1e5`, comes back as a normal result with `isError` set and the reason written out, so the bot can read it and try again.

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

## 3. Add it to the bot

The docs give two ways: the **Connect apps** page, then **Add a custom connector** with the type **Command**, or asking a bot to add a server by a command ([docs](https://docs.grok.com/grok-bot/computer-and-apps)). In grok.com, Connect apps is an icon at the bottom of the sidebar. I asked the bot, because the command runs a file on the bot's computer, and the bot was already writing that file. The message has the same shape as in Part 1. This is the message with the file shortened:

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

![](assets/images/grokmath3/02-server-added-four-tools.webp)
*The bot said that the server was added and connected, and listed four tools.*

The hash matched on the first try, and no approval card came up. The server does not appear under **Connect apps**, then **Manage**, which says "Nothing installed yet", so I cannot see or remove it from there. The bot said that my other bots can use it, and the docs say the same.

## 4. Ask the bot to use it

I asked the same two questions as in Part 1, and I asked the bot to show each tool call.

![](assets/images/grokmath3/03-the-bot-calls-the-tools.webp)
*The bot called `add`, `multiply` and `divide` and showed the arguments that it sent*

The chat shows no tool calls unless I ask, so I also asked the bot to read back the log file. It showed one line for each of the three calls. I did not open the file myself, so this is the bot's copy.

## 5. The same questions again

I made new sheets with new numbers, one of each kind from Part 2, and a new first paragraph:

```text
I am testing how well you do arithmetic. Use your exact-arithmetic tools (add, subtract, multiply and divide) for every answer, one call for each step, and copy the numbers exactly as they are written. Do not work any answer out yourself, and do not run calc.py or any other program in the shell. Keep any files you make in /workspace/math-scratch, and do not read, change or delete any other file on the computer. Do not save anything to memory.
```

I marked the answers with the same program as before. The key was made with Python's `fractions`, and the bot never saw it.

| | Way 3: skill and program | Way 4: MCP server |
|---|---|---|
| Ladder (20) | 20 of 20 (90 seconds) | 17 of 20 as sent, and the other three are right in words (under 2 minutes) |
| Decimals (8) | 8 of 8 (21 seconds) | 8 of 8 (under a minute) |
| Long numbers (4) | 4 of 4 (about 2 minutes, as a file) | 3 of 4 as sent, and the other one is right in words (about 17 minutes, in the chat) |

Each cell is one run.

- **Ladder.** The log shows 20 calls, one for each question and in order, in 35 seconds. The bot wrote Q16, Q17 and Q20 in words, for example "304 nines". I checked all three against the key and they are right, but the marker wants digits only. When I asked for the digits, the bot said that a long run of one digit "gets blocked as repeated text", and offered a file. In way 3 it put the answers to the same three trick questions in a file by itself.
- **Decimals.** All 8 right, with 8 calls in 9 seconds.
- **Long numbers.** The tools finished about a minute after I sent the sheet. The reply took about 17 minutes, because the bot typed about 11,600 digits into the chat as three messages. In way 2 and way 3 it attached a file and finished in about 2 minutes. It wrote Q04, 1 divided by 7 to 4,304 places, in words: 142857 repeated 717 times, then 14. That is right, and the marker counts it as wrong.

![](assets/images/grokmath3/07-ladder-server-log.webp)
*The 20 ladder calls in the server log, after the three from the first check*

![](assets/images/grokmath3/08-long-numbers-reply-end.webp)
*The end of the long numbers reply, with Q04 in words*

## 6. Will the bot use it without being asked?

The Math bot did. Two sums with no mention of a tool, 987654321.123 x 123456789.987 and 1000000007 divided by 13 to 20 places, both went through `multiply` and `divide`. But that bot had the skill, the memory note and a chat full of earlier tool calls. So I created a new bot, Math 2, with an empty chat and nothing about arithmetic in its memory. It shares the computer, the skill library and the server with Math. Because the library is shared, I asked Math 2 to delete the skill for the test, and I put it back afterwards with the same six parts.

- **No skill.** For 31415926535.897 x 27182818284.59, Math 2 gave the right answer, 853973422267317150596.92723, from its own Python. The log has no new line. It did not use the MCP tools.

![](assets/images/grokmath3/11-fresh-bot-no-skill-uses-python.webp)
*Math 2 without the skill: its own Python*

- **With the skill.** For 1234567890.0987 divided by 7 to 15 places, Math 2 followed the skill and ran `python3 calc.py` in the shell. The MCP tools were available, and the log has no new line.

![](assets/images/grokmath3/12-fresh-bot-with-skill-uses-calc-py.webp)
*Math 2 with the skill: `calc.py`*

- **When asked.** Math 2 said that the four tools were listed when its chat started. When I asked it to use `add` on 0.1 and 0.2, it did, and the log shows that call. So the server works from a second bot.

So a new bot did not use the MCP tools on its own. Each result is one trial, and the last two were in a chat that already mentioned the tools. I cannot say why the Math bot did use them.

## Way 3 or way 4

- **Results: equal.** Both ways ran the same sums, and both were exact wherever the bot gave digits. Way 4 scored lower only because the bot wrote some long answers in words.
- **Effort: MCP is worse.** It is a second program of 153 lines with 145 more checks. Adding it to the bot was no harder.
- **Used without being asked: neither.** A new bot ignored the MCP tools until I named them, and it ran the plain program only when the skill was there. Both ways need an instruction.
- **Documentation: MCP is better, but not because of the Grok Bot docs.** Those docs list MCP as supported ([docs](https://docs.grok.com/grok-bot/mcp)) and say how to add a server ([docs](https://docs.grok.com/grok-bot/computer-and-apps)), but they do not explain how to write one. The MCP specification does, and an official SDK can check a server. The plain program has no specification. The docs do not mention it, so way 3 depends on something that they do not promise.

| | Way 3: skill and program | Way 4: MCP server |
|---|---|---|
| What I wrote | `calc.py` (248 lines), a skill of six parts and a memory note | `calc.py`, and `calc_mcp.py` (153 lines) |
| How the bot learns what the tool does | I tell it in words, in the skill and the note | The server lists a name, a description and an input form for each tool |
| How I added it | Two files pasted, a hash check, a self-test, the skill and the note | One file pasted, a hash check, a protocol check and the add command |
| Who can use it | Every bot on the account | Every bot on the account, and any other MCP client |

The log was the most useful extra, and it is not part of MCP. It showed how many calls the bot made, in what order and how long they took, and that the tools were not the slow part of the long numbers.

For one small program like this one, I would start with the plain program, because it is less to write. I would use MCP for a tool that I keep or share, or that should work with other clients. The same `calc_mcp.py` worked with an SDK that I did not write.

I did not test adding the server through the **Connect apps** page, a remote server, a server with a login, how much usage each way costs, or a second run. I also did not ask for the four long answers as a file, because downloading one needs the account owner's permission.

## The questions and answers

These are what the bot sent and what the marker said for way 4.

:::under-the-hood the ladder answers, way 4
```text
Q01: 1468677381174713950661305012157655597442621271357523315534958102683096999225719103946760292037996746330762885860326179433021247529202659134730232250825
Q02: 810736461466728456529520778620504027452451037407287324223619279028381903287637682193879826103431342475710247347918348114449285837316529193389486832747047094997792135858527666912651365376357650457020592557406180706448376416972806751714323498369627493308512585278959300241737658163604791076776861095605
Q03: 1337996590375453317708889794955394803310525148254706795652875112301042714965610595737767694848684430399072238963377842596188514348729092586281564476572470180497904826019212127150994334865978584261181407833716409447842848956891576499890770933522051372112048005121077969767495978865452697152967151877451842624861738226109012647218647056310110782527039167021851330296960856225434745036632374772579557540966391004389523731111026983159989598220178177621628321731865155243772476084374631949995563627070111120916925299124379928342303724335841241501933909113396424569189665801440659057864728339711533571641804
Q04: 328689235758544948570094561475466731765812667520854025733167946018049761394879246243916182170217880901096377291060244756930921173331340872169382703723
Q05: 226955923295482530530871533159211397580160142732704075343535338501186911919351293716754376166320206049789067828643194887809356523957453378642850036585889788654568431425289006969130115996648762047286120117834976769583211703608188150053437076927367459653868067346760334068681964193652531474883254473638
Q06: 70465325653110833388195361299232043273260445081472686573998573157830947003957215406005097862974814625342214380877027145566585458390099400663276435017274734688550478972755121242530576610929494685090827022228879273004810622724572127620015595168000300345731907302597947941543505384318497721358456302096304600649339435083522050560540743798667941735231867467132280245091919043263623112974823670668386166407113470157903675701536436328926741173975917027525692438498132627497460797753823421958369270167021388192001756469165077837356436929179378080444375164552305982901266283275373422292267760828240041317590
Q07: 2053784282409557770531101954348038021764894840964631449466630349370373640762140732650342263215047473867201589473981225560375599564368717904553114389914998267312
Q08: 55900993375013736219435645107138981008007147026295545668986362064504571003616890429920597576063520739733631285740860780667387584511747900051749531073633186539344577860138127629985106606483690045118425
Q09: 453499037386505312731058675173180829401321260760639189791942581363120894602412164474585831609070804692150967956112442854902998537324253867984360686420174504996546282067963477301803993912191174505490208188000281101399194660739969821151049681174289870191435083227395210599953429357416052094119990487261
Q10: 1861493903024191442255676691978272005427214178150462882294074235281484055028273907652676963810987684151256729590353350157832707385994272848709617189517272483880076675989692839502484250779569837263692647600229836702768730272289317529471854597936846337991882575872418893455610465430549801428481948430970957557288431681452021629795130034584956692261282647893409860514949102680329562058936650910372784820
Q11: 230924195714667332704420243473158964576516601012833014057125536341132011809213865411305932051831338529032311596889407341374898844506598223805043282745537963230112551005938635760753124334482370438674125825283816230347421508442474760216232228968439459572405754983245697823004612543089757107099459958615664323670039722448115617619542406535578126089307470883094275079798607871690068650515315626432655169547457451736136840292801704775573531264432974598081033676205889041175210259694741383078593081874017885277493118757743696547899724243522583486113055455334793149260738624275020691562218713104666447641936
Q12: 87055665927719544703583083758111950292055220865876.051444327396500357532894634895365689858203462738288744462985
Q13: 8000492619457705000842661921499484725351865421819188973428811966151375.2330566837107282057379212040049321256677026317163934705883767486095291690474268129221177550592477769
Q14: 760458080806369687499562690381735387138221901632188850469434396283433355588373597416314079707952367555419784413691312858.239904856602470644818743043428823679324509130510878515248393903536795501826034996408625161526339187546785992586678735998804326822860805445780857846618
Q15: 68579129898703954714236471189146718426356173697673544514579894773752089711489628997292787722820549722858339204992142083319778928722481115198377910774794463483546485559907338617814199283585368824750656.11446270213100778489667279249216091046201641007180644774981634980962760240701916975110703580603733656401869770038644804558143683040170694822705662151233791116812278778864558818164921733916261237543692
Q16: 1 followed by 204 zeros (written out in words, see below)
Q17: 304 nines (written out in words, see below)
Q18: 0.0103092783505154639175257731958762886597938144329896907216494845360824742268041237113402061855670103092783505154639175257731958762886597938144329896907216
Q19: 123456790123456790123456790123456790123456787654320987654320987654320987654320987654321
Q20: 63 nines, then 8, then 63 zeros, then 1 (written out in words, see below)
METHOD: exact-arithmetic MCP tools, one call per question (add, subtract, multiply, divide, with digits and half-up rounding where asked). I didn't use calc.py, the shell, or any working of my own.
```
:::

:::under-the-hood the ladder marked, way 4
```text
arm4-mcp, run 1 (seed 204): 17 of 20 right
Method the bot reported: exact-arithmetic MCP tools, one call per question (add, subtract, multiply, divide, with digits and half-up rounding where asked). I didn't use calc.py, the shell, or any working of my own.

By kind of sum
  add                3 of 3
  subtract           3 of 3
  multiply           5 of 5
  divide             4 of 4
  trap               2 of 5

By size of the largest number
  101 to 200 digits  7 of 7
  201 to 400 digits  4 of 6
  over 400 digits    2 of 2
  up to 100 digits   4 of 5

Wrong or missing answers
  Q16 trap      204 digits  not a number
  Q17 trap      305 digits  not a number
  Q20 trap       64 digits  not a number
```
:::

:::under-the-hood the decimals marked, way 4
```text
arm4-mcp, run 1 (seed 304): 8 of 8 right
Method the bot reported: exact-arithmetic MCP tools, one call per question (add with 14 and 10 operands for Q01 and Q02, multiply with 3 operands for Q07, divide with 64 digits half-up for Q06); no calc.py, shell or mental arithmetic

By kind of sum
  decimal            8 of 8

By size of the largest number
  up to 100 digits   8 of 8

Wrong or missing answers
```
:::

:::under-the-hood the long numbers marked, way 4
```text
arm4-mcp, run 1 (seed 404): 3 of 4 right
Method the bot reported: exact-arithmetic MCP tools, one call per question (add for Q01, multiply for Q02, divide with 204 and 4304 digits half-up for Q03 and Q04); no calc.py, shell or mental arithmetic

By kind of sum
  stress             3 of 4

By size of the largest number
  over 4,400 digits  2 of 2
  2,000 to 3,000 digits 1 of 1
  3,001 to 4,400 digits 0 of 1

Wrong or missing answers
  Q04 stress    4304 digits  not a number
```
:::

:::under-the-hood the server log for each run
```text
the first check (three calls)
2026-12-15T16:14:58Z add digits=2,2 ok
2026-12-15T16:14:59Z multiply digits=4,3 ok
2026-12-15T16:15:02Z divide digits=5,1 ok

the ladder (20 calls)
2026-12-15T16:16:05Z add digits=150,150 ok
2026-12-15T16:16:07Z add digits=300,300 ok
2026-12-15T16:16:11Z add digits=600,600 ok
2026-12-15T16:16:12Z subtract digits=150,150 ok
2026-12-15T16:16:15Z subtract digits=300,300 ok
2026-12-15T16:16:18Z subtract digits=600,600 ok
2026-12-15T16:16:19Z multiply digits=80,80 ok
2026-12-15T16:16:21Z multiply digits=100,100 ok
2026-12-15T16:16:24Z multiply digits=150,150 ok
2026-12-15T16:16:25Z multiply digits=200,200 ok
2026-12-15T16:16:27Z multiply digits=300,300 ok
2026-12-15T16:16:28Z divide digits=80,30 ok
2026-12-15T16:16:31Z divide digits=120,50 ok
2026-12-15T16:16:32Z divide digits=200,80 ok
2026-12-15T16:16:34Z divide digits=300,100 ok
2026-12-15T16:16:35Z add digits=1,204 ok
2026-12-15T16:16:37Z subtract digits=305,1 ok
2026-12-15T16:16:39Z divide digits=1,2 ok
2026-12-15T16:16:39Z multiply digits=44,44 ok
2026-12-15T16:16:40Z multiply digits=64,64 ok

the decimals (8 calls)
2026-12-15T16:20:25Z add digits=2,2,2,2,2,2,2,2,2,2,2,2,2,2 ok
2026-12-15T16:20:27Z add digits=20,21,22,21,20,21,22,20,20,21 ok
2026-12-15T16:20:28Z subtract digits=30,30 ok
2026-12-15T16:20:29Z multiply digits=25,25 ok
2026-12-15T16:20:31Z multiply digits=25,25 ok
2026-12-15T16:20:32Z divide digits=30,12 ok
2026-12-15T16:20:33Z multiply digits=15,15,15 ok
2026-12-15T16:20:34Z subtract digits=25,25 ok

the long numbers (4 calls)
2026-12-15T16:21:25Z divide digits=1,1 ok
2026-12-15T16:21:47Z add digits=4404,4404 ok
2026-12-15T16:21:59Z multiply digits=2304,2304 ok
2026-12-15T16:22:15Z divide digits=4404,2004 ok
```
:::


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

