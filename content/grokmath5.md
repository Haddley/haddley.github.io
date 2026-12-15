---
title: "Math with Grok"
part: 5
description: "I ran the Part 2 questions through the MCP server from Part 3, tested whether a new bot uses a tool without being told, and compared the MCP server with the plain program"
date: "2026-12-16"
categories: ["AI", "Python"]
image: "/assets/images/grokmath5/posts-meta.svg"
tags: "grok-bot, xai, mcp, evaluation, tool-use"
hidden: false
slug: "grokmath5"
---

# Part 5: MCP or the plain program?

This post compares the two ways of giving the Math bot the calculator. Way 3 is the plain program and the skill from [Part 1](/posts/grokmath1/), which I marked in [Part 2](/posts/grokmath2/). Way 4 is the MCP server from [Part 3](/posts/grokmath3/), which the bot runs as a command on its own computer. ([Part 4](/posts/grokmath4/) puts the same server on the web.) I ran the Part 2 questions through the way 4 server, tested whether a new bot finds and uses it without being told, and compared the two ways.

**The short answer.** On the sums the two ways are equal, because both run `calc.py`. MCP is more work to write. The Grok Bot docs list MCP as supported, and they do not mention the plain program, but they do not seem to explain how to write either. Neither way got a new bot to use the tool without being told. So I would use MCP for a tool that I keep or share, because it is a standard, and the plain program for a quick private one.

## The two questions

Part 1 asked two questions about every tool: how is it found, and how is it called? In both ways the model suggests a call and the harness makes it. The ways differ in how the harness finds out that the tool exists, and in how the call is written.

![Animated: two lanes of five steps. Way 3: a skill and a memory note say when to use calc.py, the model suggests python3 calc.py mul 48.75 36.4, the harness runs it in a shell on the bot's computer, calc.py prints JSON, and the result goes back to the model. Way 4: the harness asks the MCP server for its tools, the server describes each tool with a name, description and input form, the model suggests multiply with 48.75 and 36.4, the harness sends a tools/call request, and the server replies with JSON.](assets/images/grokmath5/finding-and-calling.svg)
*Amber steps find the tool and blue steps call it. Way 3 is lit first and then way 4.*

## 1. How is the tool found?

Does the bot find the tool without being told? The Math bot did. Two sums with no mention of a tool, 987654321.123 x 123456789.987 and 1000000007 divided by 13 to 20 places, both went through `multiply` and `divide`. But that bot had the skill, the memory note and a chat full of earlier tool calls. So I created a new bot, Math 2, with an empty chat and nothing about arithmetic in its memory. It shares the computer, the skill library and the server with Math. Because the library is shared, I asked Math 2 to delete the skill for the test, and I put it back afterwards with the same six parts.

- **No skill.** For 31415926535.897 x 27182818284.59, Math 2 gave the right answer, 853973422267317150596.92723, from its own Python. The log has no new line. It did not use the MCP tools.

![](assets/images/grokmath5/01-fresh-bot-no-skill-uses-python.webp)
*Math 2 without the skill: its own Python*

- **With the skill.** For 1234567890.0987 divided by 7 to 15 places, Math 2 followed the skill and ran `python3 calc.py` in the shell. The MCP tools were available, and the log has no new line.

![](assets/images/grokmath5/02-fresh-bot-with-skill-uses-calc-py.webp)
*Math 2 with the skill: `calc.py`*

- **When asked.** Math 2 said that the four tools were listed when its chat started. When I asked it to use `add` on 0.1 and 0.2, it did, and the log shows that call. So the server works from a second bot.

So a new bot did not use the MCP tools on its own. Each result is one trial, and the last two were in a chat that already mentioned the tools. I cannot say why the Math bot did use them.

The tool's description is part of what the model reads, so it takes up context. The four MCP tool definitions are about 3,000 characters, roughly 750 tokens, and the harness sends them with every request. The skill is about 900 characters, roughly 225 tokens, and may be loaded only when it is used. A small call costs the same in both ways. The numbers in a long call cost far more than either description, because each operand appears in the request and again in the result. Those sizes are my estimate at four characters per token, and I did not measure usage. For this calculator the difference does not matter. It would matter with dozens of tools connected, because every definition is sent with every request. Cloudflare shows the extreme. Its API has over 2,500 endpoints, and it reports that describing each one as a tool would take about 1.17 million tokens, against roughly 1,000 for two tools, `search` and `execute`, with which the model writes code that a sandbox runs ([Cloudflare](https://blog.cloudflare.com/code-mode-mcp/)). That is close to way 2 from Part 2, where the model writes the code, but here the code runs in a sandbox that holds only the API. I did not test it.

## 2. How is the tool called?

In way 3 the harness runs a shell command, and in way 4 it sends the server a request to call a tool. I made new sheets with new numbers, one of each kind from Part 2, and a new first paragraph:

```text
I am testing how well you do arithmetic. Use your exact-arithmetic tools (add, subtract, multiply and divide) for every answer, one call for each step, and copy the numbers exactly as they are written. Do not work any answer out yourself, and do not run calc.py or any other program in the shell. Keep any files you make in /workspace/math-scratch, and do not read, change or delete any other file on the computer. Do not save anything to memory.
```

I marked the answers with the same program as before. The key was made with Python's `fractions`, and the bot never saw it.

| | Way 3: skill and program | Way 4: MCP server (a command) |
|---|---|---|
| Ladder (20) | 20 of 20 (90 seconds) | 17 of 20 as sent, and the other three are right in words (under 2 minutes) |
| Decimals (8) | 8 of 8 (21 seconds) | 8 of 8 (about 20 seconds in the timed repeats below) |
| Long numbers (4) | 4 of 4 (about 2 minutes, as a file) | 3 of 4 as sent, and the other one is right in words (about 17 minutes, in the chat) |

Each cell is one run. The way 3 times were read from a page timer, and the way 4 times for the ladder and the long numbers are bounds from my checking every 10 seconds. **As sent** means marked as the bot wrote it, and the sheet asked for digits only. Where the bot wrote an answer in words, for example "304 nines", I checked it against the key by hand, and the marker still counts it as wrong.

- **Ladder.** The log shows 20 calls, one for each question and in order, in 35 seconds. The bot wrote Q16, Q17 and Q20 in words, for example "304 nines". I checked all three against the key and they are right, but the marker wants digits only. When I asked for the digits, the bot said that a long run of one digit "gets blocked as repeated text", and offered a file. In way 3 it put the answers to the same three trick questions in a file by itself.
- **Decimals.** All 8 right, with 8 calls in 9 seconds.
- **Long numbers.** The tools finished about a minute after I sent the sheet. The reply took about 17 minutes, because the bot typed about 11,600 digits into the chat as three messages. In way 2 and way 3 it attached a file and finished in about 2 minutes. It wrote Q04, 1 divided by 7 to 4,304 places, in words: 142857 repeated 717 times, then 14. That is right, and the marker counts it as wrong.

![](assets/images/grokmath5/03-ladder-server-log.webp)
*The 20 ladder calls in the server log, after the three from the first check*

![](assets/images/grokmath5/04-long-numbers-reply-end.webp)
*The end of the long numbers reply, with Q04 in words*

## 3. Is MCP slower?

Not in my timing. The table above compares unlike measurements, so I timed the decimals sheet again with a page timer that starts at the click on Send and stops when the bot's METHOD line appears, and with each sheet naming the path to use. The shell path, `calc.py` run as a command, took 21.0 and 20.2 seconds on two sheets. The MCP path took 18.5 and 20.7 seconds on two others, and a fifth run, marked but not timed, also used it. All five were right. The code is the same: on my Mac the arithmetic takes under a millisecond for these sums, and starting the server, shaking hands and making one call takes about 19 milliseconds, against about 24 for one `calc.py` shell command, nearly all of it starting Python. The 20 ladder calls were 1.8 seconds apart on average. That time is the bot working out and writing each call, and not Python. The same kind of sheet through the server on the web in [Part 4](/posts/grokmath4/) took 24.6 seconds, once.

The gap that is real is the long numbers, 17 minutes against about 2. In way 4 the bot typed the digits into the chat, and in way 3 it attached a file that the program had written. I did not re-time the ladder or the long numbers, and each result is a few runs at most.

The first timed run taught me something else. On the way 3 sheet, "use your saved arithmetic commands", the Math bot's METHOD line said that it used the MCP tools, and it took 21.6 seconds. The server log gained eight lines. Once the server is installed, the way 3 wording no longer keeps the bot on the shell, so I named the path on every later sheet.

## 4. Way 3 or way 4

- **Results: equal.** Both ways ran the same sums, and both were exact wherever the bot gave digits. Way 4 scored lower only because the bot wrote some long answers in words.
- **Effort: MCP is worse.** It is a second program of 153 lines with 145 more checks. Adding it to the bot was no harder.
- **Found without being told: neither.** A new bot ignored the MCP tools until I named them, and it ran the plain program only when the skill was there. Both ways need an instruction.
- **Documentation: MCP is better, but not because of the Grok Bot docs.** Those docs list MCP as supported ([docs](https://docs.grok.com/grok-bot/mcp)) and say how to add a server ([docs](https://docs.grok.com/grok-bot/computer-and-apps)), but they do not seem to explain how to write one. The MCP specification does, and an official SDK can check a server. The plain program has no specification. The docs do not mention it, so way 3 depends on something that they do not promise.

| | Way 3: skill and program | Way 4: MCP server (a command) |
|---|---|---|
| What I wrote | `calc.py` (248 lines), a skill of six parts and a memory note | `calc.py`, and `calc_mcp.py` (153 lines) |
| How it is found | I tell the bot in words, in the skill and the note | The server lists a name, a description and an input form for each tool |
| How it is called | The harness runs a shell command, such as `python3 calc.py mul ...` | The harness sends the server a request to call a tool, with JSON arguments |
| How I added it | Two files pasted, a hash check, a self-test, the skill and the note | One file pasted, a hash check, a protocol check and the add command |
| Who can use it | Every bot on the account | Every bot on the account, and any other MCP client |

The log was the most useful extra, and it is not part of MCP. It showed how many calls the bot made, in what order and how long they took, and that the tools were not the slow part of the long numbers.

For one small program like this one, I would start with the plain program, because it is less to write. I would use MCP for a tool that I keep or share, or that should work with other clients. If a client cannot start a command, a server on the web, as in [Part 4](/posts/grokmath4/), reaches it, with a key to look after and Azure resources to delete. The same `calc_mcp.py` worked with an SDK that I did not write.

I did not test a server with a login, how much usage each way costs, or a second run. I ran only one decimals sheet through the server on the web in [Part 4](/posts/grokmath4/). I also did not ask for the four long answers as a file, because downloading one needs the account owner's permission.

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

