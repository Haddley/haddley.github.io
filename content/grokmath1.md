---
title: "Math with Grok"
part: 1
description: "Create a Grok Bot named Math, write a small Python program, put it on the bot's cloud computer, and tell the bot to use it"
date: "2026-12-16"
categories: ["AI", "Python"]
image: "/assets/images/grokmath1/posts-meta.svg"
tags: "grok-bot, xai, ai-agent, skills, shell-tools"
hidden: false
slug: "grokmath1"
---

# Part 1: giving a Grok Bot a tool

I wanted to show how to give a Grok Bot a tool of its own. Arithmetic is a good example because the answers are easy to check. I created a bot named Math and wrote a small Python program that adds, subtracts, multiplies and divides. Then I put the program on the bot's computer and told the bot to use it.

The program needs no key, token or login.

## What a tool is

Three words first. The rest of the series uses them in this way.

- **Model.** The language model. It reads and writes text, and it cannot run anything itself.
- **Harness.** The software around a model. It holds the conversation, runs the tools and decides which of the model's requests are allowed to run ([DeepSeek Harness, Part 4](/posts/deepseekharnessaccounting/) shows the loop in one picture). Grok Bot is a general-purpose harness.
- **Agent.** A harness with a model, instructions and tools added. My Math bot is one.

A tool is something that a harness runs when the model suggests it. The model sees a list of tools, and when it needs one it replies with a request to call it, with the arguments. The harness makes the call and sends the result back to the model. Exact arithmetic is a good tool to give a bot, because a model is not reliable at it alone.

Every tool raises two questions. **How is it found?** That is how the harness and the model learn that the tool exists and when to use it. **How is it called?** That is how the harness makes the call and gets the result back. This is the answer for four setups in which I gave a model a tool:

| | How it is found | How it is called |
|---|---|---|
| A LangChain agent ([LangChain Agents](/posts/langchainagents/)) | The Python function goes in the agent's list of tools | The model asks for it and LangChain runs the function |
| Function calling ([Google Ads with Grok, Part 1](/posts/grokgoogleads1/)) | My program sends the model a list of my Python functions with every request | The model asks for one by name and my program runs it |
| A plain program and a skill (this post and [Part 2](/posts/grokmath2/)) | I tell the bot in words, in a skill and a memory note | The harness runs a shell command |
| An MCP server ([Part 3](/posts/grokmath3/)) | The server lists its tools, each with a description and an input form | The harness sends the server a request to call one |

What does Grok Bot documentation say?

- Grok Bot supports custom tooling and can use any MCP or API ([docs](https://docs.grok.com/grok-bot/overview)).
- MCP is a standard way for a program to offer tools to an AI ([specification](https://modelcontextprotocol.io/specification/2025-06-18)). You add one under **Connect apps**, then **Add a custom connector**, with either a web address or a command that runs on the bot's cloud computer ([docs](https://docs.grok.com/grok-bot/computer-and-apps)). The form in the browser takes only a web address, as [Part 3](/posts/grokmath3/) and [Part 4](/posts/grokmath4/) show.
- The docs list what Grok Bot supports ([MCP support](https://docs.grok.com/grok-bot/mcp)), but they do not seem to explain how to write a server.
- They also say that a bot has a terminal and runs shell commands, and that Auto Review checks each command before it runs ([docs](https://docs.grok.com/grok-bot/how-grok-bot-works)). They do not say that you can put your own program on the computer and have the bot use it, and they do not say that a skill can run a program.

In this post I use the plain program. It needs only a file and a few sentences: no server to write, and nothing to add under **Connect apps**. The series has five posts:

- **Part 1 (this post):** a plain program and a skill.
- **[Part 2](/posts/grokmath2/):** the bot with and without the program, marked against an answer key.
- **[Part 3](/posts/grokmath3/):** the same calculator as an MCP server that the bot runs as a command.
- **[Part 4](/posts/grokmath4/):** the same server on Azure, added with the **Add MCP Server** form.
- **[Part 5](/posts/grokmath5/):** MCP or the plain program?

These are the steps:

![Animated: six steps in four places. On my own computer I write the program and test it. On the bot's cloud computer I copy the program and check that the copy is exact. In the bot's skill and memory I tell the bot about the program. In the chat I ask the bot to use it and to show what it ran.](assets/images/grokmath1/the-pattern.svg)
*The six steps. Two happen on my own computer, two on the bot's cloud computer, one in the bot's skill and memory, and one in the chat.*

## Create the bot

In the left panel of grok.com I clicked the **+** beside **Bots**, typed **Math** and clicked **Create Bot**. I gave the bot no instructions, no routines and no skills.

![](assets/images/grokmath1/01-new-bot-dialog.webp)
*The New Bot dialog*

I clicked the bot's name to open its details panel. The computer is asleep.

![](assets/images/grokmath1/03-details-panel-computer-asleep.webp)
*The details panel of the new bot*

The computer is not the bot's own. Every bot on my account uses the same cloud computer ([docs](https://docs.grok.com/grok-bot/computer-and-apps)), so a folder that I create for Math is visible to my other bots too.

## 1. Write the program

`calc.py` has four commands: `add`, `sub`, `mul` and `div`. I gave it a few rules so that a bot can use it easily.

- It reads numbers as text, never as floats. Python adds 0.1 and 0.2 and gets 0.30000000000000004.
- It prints one line of JSON every time, including when something goes wrong.
- It repeats the numbers that it received, so the bot and I can check them.
- It refuses anything it does not understand, such as `1e5` or `1,000`, and says how to write the number.
- Division needs the number of decimal places. There is no default.
- It uses only the Python standard library. The docs say that Grok Bot removes installed packages when it updates the computer, so I wanted nothing to install.

This is the program running on my own computer. The last command is refused, and its exit code is 2:

```bash
$ python3 calc.py add 0.1 0.2
{"ok": true, "op": "add", "operands": ["0.1", "0.2"], "result": "0.3"}

$ python3 calc.py div 1 7 --digits 30
{"ok": true, "op": "div", "operands": ["1", "7"], "digits": 30, "rounding": "half-up", "result": "0.142857142857142857142857142857", "exact": false}

$ python3 calc.py add 1e5 2
{"ok": false, "error": "operand 1 '1e5' is not a plain decimal number. Write it with digits only, an optional minus sign and an optional decimal point, for example 12, -0.5 or 3.14159. No commas, spaces, underscores or exponents."}
exit code 2
```

![](assets/images/grokmath1/annotated-calc-answers.svg)
*The part of calc.py that divides and prints the answer. The notes are mine.*

The whole program is at the end of this post.

## 2. Test it

The bot cannot tell me that the program is wrong, so I tested it first. `tests/test_calc.py` checks `calc.py` against Python's `fractions` module, which does the sums a different way, on thousands of random numbers:

```bash
$ python3 tests/test_calc.py
calc.py: 13089 checks passed (Python 3.15.2)
```

The same file passes on Python 3.12. I also broke `calc.py` on purpose, in 11 different ways, one at a time, to see whether the tests would notice. The first time, two of the mistakes got through. In one, a test of mine raised Python's 4,300-digit limit itself, which hid that `calc.py` did not raise it. The other was a guard for minus zero that could never run. I fixed both, and now all 11 are caught:

```bash
$ python3 scripts/mutation_check.py
11 of 11 deliberate mistakes were caught.
```

## 3. Copy it to the bot's computer

The docs say that files in the workspace and home folders are kept when the computer is updated ([docs](https://docs.grok.com/grok-bot/security/bot-computers)). I put the program in `/workspace/calc`.

I pasted both files into one message, with a SHA-256 hash for each file. The message asks the bot to write the files, compare the hashes with mine, and run the program's self-test. Attaching a zip also works, as in [Part 5 of Google Ads with Grok](/posts/grokgoogleads5/). This is the message, with the two files shortened:

```PROMPT
Please set up an exact-arithmetic tool for yourself.

1. Create the folder /workspace/calc. In it, write the two files below, character for character, including the final newline of each. The text of each file is between its BEGIN and END marker lines (the marker lines are not part of the file). Do not change, reformat or fix anything.

=== BEGIN calc.py ===
(the 10,418 characters of calc.py, pasted exactly)
=== END calc.py ===

=== BEGIN README.md ===
(the 2,074 characters of README.md, pasted exactly)
=== END README.md ===

2. In /workspace/calc run sha256sum calc.py README.md and compare with these expected values: calc.py 73973fa0bdc20185cd0d47a514661ffbfdfbf6a4aad2194356218690a8866750 and README.md 18daf456fa7a6ef57eaaaf2b168053d18a51968fd54c1d852fd7ab9368f483a6. If either differs, find the difference and fix the file until it matches, and tell me what was wrong. Then run python3 calc.py selftest and python3 calc.py version. Show me all of the output.

3. Save a skill called Exact arithmetic with these six parts. When to use it: every request to add, subtract, multiply or divide numbers, however short, instead of working the sum out yourself. Inputs: plain decimal numbers, copied digit for digit, and for a division the number of decimal places wanted. Sequence: one command for each step, run from /workspace/calc as python3 calc.py add, sub, mul or div (read /workspace/calc/README.md for the rules before the first use). Check: the operands in the reply must equal the numbers I gave you, and a division can be checked by multiplying the result back. Return: the result digit for digit, exactly as the command printed it. Approvals: none, it only calculates.

4. Also remember in your memory that the arithmetic commands live in /workspace/calc.

Do not use the tool for anything else yet.
```

## 4. Check the copy

The bot answered with its own output.

![](assets/images/grokmath1/05-hashes-match-selftest-passes.webp)
*Both hashes matched on the first try. The self-test passed.*

```text
73973fa0bdc20185cd0d47a514661ffbfdfbf6a4aad2194356218690a8866750  calc.py
18daf456fa7a6ef57eaaaf2b168053d18a51968fd54c1d852fd7ab9368f483a6  README.md
{"ok": true, "checked": 10, "failures": []}
{"ok": true, "program": "calc.py", "version": "1.0", "python": "3.13.5", "max_digits": 10000}
```

The hashes are the ones from my computer, so the copy is exact. The docs do not say which Python the bot's computer has. The version command showed 3.13.5.

## 5. Tell the bot about the program (how it is found)

Steps 3 and 4 of my message told the bot about the program in two ways. Step 3 saved a skill named **Exact arithmetic**. The docs say that a useful skill states when to use it, the inputs, the steps, how to check the result, what to return, and what needs approval ([docs](https://docs.grok.com/grok-bot/skills-routines-and-automations)). Step 4 saved a one-line note in the bot's memory that says where the program lives. The docs that I read do not say how a bot chooses one of its own skills, and they do not say that a skill can run a program. My skill only describes the program, and the bot runs it from its shell. I did both the skill and the note. In [Part 5](/posts/grokmath5/) I test a new bot with and without the skill.

I wrote the six parts in my message. The bot saved them as a markdown file, and it added the name and a description line at the top, which repeats my "when to use it" text. It also reworded the sequence a little. This is what it saved:

![](assets/images/grokmath1/annotated-skill.svg)
*The skill. The notes are mine.*

I asked the bot to list its skills.

![](assets/images/grokmath1/06-the-bot-lists-its-skills.webp)
*The bot has three skills. Library hold belongs to my book club bot, because all of my bots share one skill library.*

## 6. Ask the bot to use it (how it is called)

I asked two small questions, and I asked the bot to show each command that it ran.

![](assets/images/grokmath1/07-the-bot-shows-its-commands.webp)
*The bot used calc.py for every step, even 0.1 + 0.2*

```text
$ python3 calc.py add 0.1 0.2
{"ok": true, "op": "add", "operands": ["0.1", "0.2"], "result": "0.3"}
$ python3 calc.py mul 48.75 36.4
{"ok": true, "op": "mul", "operands": ["48.75", "36.4"], "result": "1774.5"}
$ python3 calc.py div 1774.5 7 --digits 8 --round half-up
{"ok": true, "op": "div", "operands": ["1774.5", "7"], "digits": 8, "rounding": "half-up", "result": "253.5", "exact": true}
```

I saw no commands in the chat while the bot worked, so I asked for them. The numbers that the program repeats back show what it received.

## Things to know

- Nothing forces the bot to use the program. The skill and the note only ask. The docs name no way to stop a bot from using its shell, so a bot can still write its own code. In my LangChain post the agent had a Calculator tool, but the trace at the end shows that it called only the search tool. It worked out "26 years" without the Calculator.
- All of my bots share one computer and one skill library. A program in `/workspace/calc` is visible to every bot, and so is any file that a bot leaves behind.
- When an answer is very long, the bot attaches a file and does not type it into the chat. It said that it risked a wrong digit. In the browser, clicking the attachment downloads the file.
- Grok Bot picks the model for each request. There is no model picker ([docs](https://docs.grok.com/grok-bot/faq)).

In [Part 2](/posts/grokmath2/) I ask the bot the same questions with and without the program, and mark the answers.

## Sources

- [Skills, routines and automations](https://docs.grok.com/grok-bot/skills-routines-and-automations)
- [Computer and apps](https://docs.grok.com/grok-bot/computer-and-apps)
- [Bot computers](https://docs.grok.com/grok-bot/security/bot-computers)
- [MCP support](https://docs.grok.com/grok-bot/mcp)
- [MCP specification](https://modelcontextprotocol.io/specification/2025-06-18)
- [FAQ](https://docs.grok.com/grok-bot/faq)

## The code

:::under-the-hood calc.py
```python
#!/usr/bin/env python3
"""calc.py - exact arithmetic on decimal numbers written as text.

Four commands, one program, no packages to install:

    python3 calc.py add A B [C ...]
    python3 calc.py sub A B
    python3 calc.py mul A B [C ...]
    python3 calc.py div A B --digits N [--round MODE]
    python3 calc.py selftest
    python3 calc.py version

Rules, so that no answer is quietly wrong:
  * A number is text: optional + or -, digits, and optionally a point and more
    digits ("12", "-0.5", "3.14159"). Anything else is refused: no exponents
    ("1e5"), no commas, no spaces, no underscores, no "nan" or "inf".
  * add, sub and mul are exact. The result has every digit, with no rounding.
  * div never guesses a precision. You say how many decimal places you want
    with --digits, and --round says how to round the last one.
  * Every answer is one line of JSON on standard output. The input numbers are
    echoed back as they were received, so a copying mistake shows up.
  * Exit code 0 means the answer is in "result". 1 means a maths error (such as
    dividing by zero). 2 means the input was refused. Either way the output is
    JSON with "ok": false and a plain "error" message.
"""

import argparse
import json
import re
import sys

VERSION = "1.0"

# Longest number accepted, counting every digit before and after the point,
# and the most decimal places that div will produce.
MAX_DIGITS = 10000

# Python refuses to turn an integer of more than 4300 digits into text unless
# this is raised (Python 3.11 and later, and some security releases of older
# versions). Raise it once, to a value that covers the largest legal result.
if hasattr(sys, "set_int_max_str_digits"):
    sys.set_int_max_str_digits(100000)

ROUNDING_MODES = ("half-up", "half-even", "down", "up", "floor", "ceiling")

_NUMBER = re.compile(r"([+-]?)([0-9]+)(?:\.([0-9]+))?")


class RefusedInput(Exception):
    """The input is not something this program will compute with (exit code 2)."""


class MathError(Exception):
    """The input is fine but the sum has no answer, such as dividing by zero (exit code 1)."""


def parse(text, what="number"):
    """Turn text into (sign, whole, places): value = sign * whole / 10**places."""
    if not isinstance(text, str) or _NUMBER.fullmatch(text) is None:
        raise RefusedInput(
            "%s %r is not a plain decimal number. Write it with digits only, an optional "
            "minus sign and an optional decimal point, for example 12, -0.5 or 3.14159. "
            "No commas, spaces, underscores or exponents." % (what, text)
        )
    match = _NUMBER.fullmatch(text)
    sign = -1 if match.group(1) == "-" else 1
    whole_digits = match.group(2)
    fraction_digits = match.group(3) or ""
    if len(whole_digits) + len(fraction_digits) > MAX_DIGITS:
        raise RefusedInput(
            "%s has more than %d digits, which is the limit for one number." % (what, MAX_DIGITS)
        )
    return sign, int(whole_digits + fraction_digits), len(fraction_digits)


def signed(parsed):
    sign, whole, places = parsed
    return sign * whole, places


def at_places(value, places, target):
    """Rewrite an integer that has `places` decimal places so that it has `target` places."""
    return value * 10 ** (target - places)


def show(value, places):
    """Write the integer `value`, which has `places` decimal places, as plain text."""
    negative = value < 0
    digits = str(abs(value))
    if places:
        digits = digits.rjust(places + 1, "0")
        whole, fraction = digits[:-places], digits[-places:].rstrip("0")
        digits = whole + ("." + fraction if fraction else "")
    return ("-" if negative else "") + digits


def add(texts):
    numbers = [signed(parse(t, "operand %d" % (i + 1))) for i, t in enumerate(texts)]
    places = max(p for _, p in numbers)
    total = sum(at_places(v, p, places) for v, p in numbers)
    return show(total, places)


def sub(a_text, b_text):
    a, a_places = signed(parse(a_text, "first number"))
    b, b_places = signed(parse(b_text, "second number"))
    places = max(a_places, b_places)
    return show(at_places(a, a_places, places) - at_places(b, b_places, places), places)


def mul(texts):
    product, places = 1, 0
    for i, t in enumerate(texts):
        value, p = signed(parse(t, "operand %d" % (i + 1)))
        product *= value
        places += p
    return show(product, places)


def div(a_text, b_text, digits, rounding):
    """Return (result, exact): a / b to `digits` decimal places, rounded as `rounding` says."""
    if rounding not in ROUNDING_MODES:
        raise RefusedInput("--round must be one of: %s." % ", ".join(ROUNDING_MODES))
    if not isinstance(digits, int) or digits < 0 or digits > MAX_DIGITS:
        raise RefusedInput("--digits must be a whole number from 0 to %d." % MAX_DIGITS)
    a_sign, a_whole, a_places = parse(a_text, "first number")
    b_sign, b_whole, b_places = parse(b_text, "second number")
    if b_whole == 0:
        raise MathError("division by zero")
    # |a| / |b| = (a_whole * 10**b_places) / (b_whole * 10**a_places)
    numerator = a_whole * 10 ** (b_places + digits)
    denominator = b_whole * 10 ** a_places
    quotient, remainder = divmod(numerator, denominator)
    negative = (a_sign * b_sign) < 0 and (quotient or remainder)
    bump = False
    if remainder:
        if rounding == "up":
            bump = True
        elif rounding == "floor":
            bump = bool(negative)
        elif rounding == "ceiling":
            bump = not negative
        elif rounding == "half-up":
            bump = 2 * remainder >= denominator
        elif rounding == "half-even":
            bump = 2 * remainder > denominator or (2 * remainder == denominator and quotient % 2 == 1)
    if bump:
        quotient += 1
    return show(-quotient if negative else quotient, digits), remainder == 0


# Known answers, worked out separately with Python's fractions module and
# checked again by tests/test_calc.py. They let the program prove on any
# computer that it is the program it should be.
SELFTEST = (
    (["add", "0.1", "0.2"], "0.3"),
    (["add", "999999999999999999999999999999", "1"], "1000000000000000000000000000000"),
    (["sub", "1000000000000000000000000000000", "1"], "999999999999999999999999999999"),
    (["sub", "0.3", "0.1"], "0.2"),
    (["mul", "12345678901234567890", "98765432109876543210"], "1219326311370217952237463801111263526900"),
    (["mul", "99999999999999999999", "99999999999999999999"], "9999999999999999999800000000000000000001"),
    (["mul", "-1.5", "2.5"], "-3.75"),
    (["div", "1", "7", "--digits", "30"], "0.142857142857142857142857142857"),
    (["div", "2.5", "1", "--digits", "0"], "3"),
    (["div", "2.5", "1", "--digits", "0", "--round", "half-even"], "2"),
)


def build_parser():
    class JsonArgumentParser(argparse.ArgumentParser):
        def error(self, message):
            emit({"ok": False, "error": message})
            sys.exit(2)

    parser = JsonArgumentParser(
        prog="calc.py",
        description="Exact decimal arithmetic. Every answer is one line of JSON.",
        epilog="Numbers are plain text such as 12, -0.5 or 3.14159. See the notes at the top of calc.py.",
    )
    commands = parser.add_subparsers(dest="command", metavar="command")
    commands.required = True

    p = commands.add_parser("add", help="add two or more numbers exactly")
    p.add_argument("numbers", nargs="+", metavar="NUMBER")
    p = commands.add_parser("sub", help="subtract the second number from the first, exactly")
    p.add_argument("a", metavar="A")
    p.add_argument("b", metavar="B")
    p = commands.add_parser("mul", help="multiply two or more numbers exactly")
    p.add_argument("numbers", nargs="+", metavar="NUMBER")
    p = commands.add_parser("div", help="divide A by B to a stated number of decimal places")
    p.add_argument("a", metavar="A")
    p.add_argument("b", metavar="B")
    p.add_argument("--digits", type=int, required=True, metavar="N",
                   help="decimal places in the answer, 0 to %d (required: there is no default)" % MAX_DIGITS)
    p.add_argument("--round", dest="rounding", default="half-up", choices=ROUNDING_MODES,
                   help="how to round the last digit (default half-up: 2.5 becomes 3)")
    commands.add_parser("selftest", help="check the program against known answers")
    commands.add_parser("version", help="print the version and the Python in use")
    return parser


def emit(record):
    sys.stdout.write(json.dumps(record) + "\n")


def run(argv):
    args = build_parser().parse_args(argv)
    command = args.command
    try:
        if command == "version":
            emit({"ok": True, "program": "calc.py", "version": VERSION,
                  "python": sys.version.split()[0], "max_digits": MAX_DIGITS})
        elif command == "selftest":
            failures = []
            for call, expected in SELFTEST:
                got = answer(call)
                if got.get("result") != expected:
                    failures.append({"call": call, "expected": expected, "got": got.get("result")})
            emit({"ok": not failures, "checked": len(SELFTEST), "failures": failures})
            return 0 if not failures else 1
        else:
            emit(answer(argv))
    except RefusedInput as problem:
        emit({"ok": False, "error": str(problem)})
        return 2
    except MathError as problem:
        emit({"ok": False, "error": str(problem)})
        return 1
    return 0


def answer(argv):
    """Compute one command and return the JSON record. Used by run() and by selftest."""
    args = build_parser().parse_args(argv)
    if args.command in ("add", "mul"):
        if len(args.numbers) < 2:
            raise RefusedInput("%s needs at least two numbers." % args.command)
        result = (add if args.command == "add" else mul)(args.numbers)
        return {"ok": True, "op": args.command, "operands": args.numbers, "result": result}
    if args.command == "sub":
        return {"ok": True, "op": "sub", "operands": [args.a, args.b], "result": sub(args.a, args.b)}
    result, exact = div(args.a, args.b, args.digits, args.rounding)
    return {"ok": True, "op": "div", "operands": [args.a, args.b], "digits": args.digits,
            "rounding": args.rounding, "result": result, "exact": exact}


if __name__ == "__main__":
    sys.exit(run(sys.argv[1:]))
```
:::

:::under-the-hood README.md
````markdown
# calc: exact arithmetic

`calc.py` adds, subtracts, multiplies and divides numbers of any length without
rounding, using only the Python standard library. There is nothing to install,
no key or login, and it never touches the network or any file.

Run it from this folder with `python3 calc.py`.

```
python3 calc.py selftest
python3 calc.py add A B [C ...]
python3 calc.py sub A B
python3 calc.py mul A B [C ...]
python3 calc.py div A B --digits N [--round half-up]
python3 calc.py version
```

Each command prints one line of JSON. The answer is in `result`.

## Rules

1. A number is digits with an optional minus sign and an optional decimal point:
   `12`, `-0.5`, `3.14159`. Commas, spaces, underscores and exponents such as
   `1e5` are refused. Copy every digit exactly as it was written.
2. One call for each step. For `(a + b) * c`, call `add`, then call `mul` with
   the result of `add`. Never work a step out yourself.
3. Read the `operands` in the reply. They are the numbers the program received.
   If they differ from the numbers you meant, you copied something wrongly: run it again.
4. `div` needs `--digits`, the number of decimal places wanted. If the person
   did not say, use 30 and say that you did. `--round` is `half-up` (2.5 becomes 3)
   unless the person asks for another of: `half-even`, `down`, `up`, `floor`, `ceiling`.
   `exact` is `true` when the division ended with nothing left over.
5. To check a division, multiply the result by the divisor with `mul`, then
   subtract that from the dividend with `sub`. The difference should be smaller
   than the divisor times the last decimal place.
6. If the reply has `"ok": false`, read `error`, fix the input, and try once more.
   Exit code 1 is a sum with no answer (such as division by zero) and 2 is input that was refused.
7. Quote the `result` digit for digit. Do not shorten it, round it or add commas.

## First time on a computer

```
python3 calc.py selftest
```

It prints `"ok": true` and how many known answers it checked. `python3 calc.py version`
says which Python is in use.
````
:::

:::under-the-hood tests/test_calc.py
```python
#!/usr/bin/env python3
"""Tests for calc/calc.py. Plain asserts: run with `python3 tests/test_calc.py`.

The checks use Python's fractions module as the answer key, which is a
different way of doing the sums from the one in calc.py.
"""

import json
import random
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "calc"))
import calc  # noqa: E402

CHECKS = 0


def check(condition, label):
    global CHECKS
    CHECKS += 1
    if not condition:
        raise AssertionError(label)


def fraction(text):
    return Fraction(text)


def plain(value, places):
    """Write a Fraction that has at most `places` decimal places as plain text, no trailing zeros."""
    scaled = value * 10 ** places
    assert scaled.denominator == 1
    return calc.show(int(scaled), places)


def random_number(rng, max_whole=40, max_places=12):
    whole = "".join(rng.choice("0123456789") for _ in range(rng.randint(1, max_whole)))
    whole = whole.lstrip("0") or "0"
    places = rng.randint(0, max_places)
    fraction_digits = "".join(rng.choice("0123456789") for _ in range(places))
    sign = rng.choice(["", "", "-"])
    return sign + whole + ("." + fraction_digits if places else "")


def run_cli(*argv):
    done = subprocess.run([sys.executable, str(ROOT / "calc" / "calc.py")] + list(argv),
                          capture_output=True, text=True)
    return done.returncode, json.loads(done.stdout.strip().splitlines()[-1]), done.stdout


def test_known_answers():
    check(calc.add(["0.1", "0.2"]) == "0.3", "0.1 + 0.2 is exactly 0.3")
    check(calc.add(["1.50", "2.50"]) == "4", "trailing zeros are dropped")
    check(calc.add(["-5", "5"]) == "0", "a zero sum has no minus sign")
    check(calc.sub("0", "0.0") == "0", "zero minus zero is 0")
    check(calc.mul(["-0", "5"]) == "0", "minus zero times five is 0, not -0")
    check(calc.mul(["12345678901234567890", "98765432109876543210"]) == "1219326311370217952237463801111263526900",
          "twenty digits by twenty digits")
    check(calc.sub("1" + "0" * 40, "1") == "9" * 40, "a long borrow chain")
    check(calc.add(["9" * 40, "1"]) == "1" + "0" * 40, "a long carry chain")


def test_against_fractions():
    rng = random.Random(20261215)
    for _ in range(3000):
        a, b, c = random_number(rng), random_number(rng), random_number(rng)
        fa, fb, fc = fraction(a), fraction(b), fraction(c)
        places = lambda t: len(t.split(".")[1]) if "." in t else 0  # noqa: E731
        check(calc.add([a, b, c]) == plain(fa + fb + fc, max(places(a), places(b), places(c))), "add %s %s %s" % (a, b, c))
        check(calc.sub(a, b) == plain(fa - fb, max(places(a), places(b))), "sub %s %s" % (a, b))
        check(calc.mul([a, b, c]) == plain(fa * fb * fc, places(a) + places(b) + places(c)), "mul %s %s %s" % (a, b, c))


def half_up(value):
    """Round a Fraction to a whole number, halves away from zero."""
    magnitude = abs(value)
    whole = int(magnitude + Fraction(1, 2))
    return whole if value >= 0 else -whole


def test_division_against_fractions():
    rng = random.Random(20261216)
    for _ in range(2000):
        a, b = random_number(rng, 30, 8), random_number(rng, 12, 8)
        if fraction(b) == 0:
            continue
        digits = rng.randint(0, 40)
        got, exact = calc.div(a, b, digits, "half-up")
        want = plain(Fraction(half_up(fraction(a) / fraction(b) * 10 ** digits), 10 ** digits), digits)
        check(got == want, "div %s / %s to %d places: got %s, want %s" % (a, b, digits, got, want))
        truncated, _ = calc.div(a, b, digits, "down")
        check(exact == (fraction(truncated) == fraction(a) / fraction(b)), "exact flag for %s / %s" % (a, b))


def test_rounding_modes_on_ties():
    table = {  # value divided by 1 to 0 places -> result for each mode
        "2.5": {"half-up": "3", "half-even": "2", "down": "2", "up": "3", "floor": "2", "ceiling": "3"},
        "-2.5": {"half-up": "-3", "half-even": "-2", "down": "-2", "up": "-3", "floor": "-3", "ceiling": "-2"},
        "3.5": {"half-up": "4", "half-even": "4", "down": "3", "up": "4", "floor": "3", "ceiling": "4"},
        "-0.4": {"half-up": "0", "half-even": "0", "down": "0", "up": "-1", "floor": "-1", "ceiling": "0"},
        "2": {"half-up": "2", "half-even": "2", "down": "2", "up": "2", "floor": "2", "ceiling": "2"},
    }
    for value, modes in table.items():
        for mode, want in modes.items():
            got, _ = calc.div(value, "1", 0, mode)
            check(got == want, "%s with %s: got %s, want %s" % (value, mode, got, want))


def test_division_can_be_checked_by_multiplying_back():
    a, b, digits = "1" + "0" * 29, "7", 50
    result, exact = calc.div(a, b, digits, "down")
    back = calc.mul([result, b])
    gap = calc.sub(a, back)
    check(not exact, "1e29 / 7 does not end")
    check(Fraction(0) <= Fraction(gap) < Fraction(7, 10 ** digits), "result x b is within one unit of the last digit of a")


def test_refused_input():
    for text in ["1e5", "1,000", " 1", "1 ", "1_000", "", "-", ".", ".5", "5.", "0x10", "nan", "inf", "--1",
                 "1.2.3", "٣", "1\n", "+-1"]:
        try:
            calc.parse(text)
        except calc.RefusedInput:
            check(True, "refused %r" % text)
        else:
            check(False, "should have refused %r" % text)
    check(calc.parse("+7") == (1, 7, 0), "a plus sign is allowed")
    check(calc.parse("007.50") == (1, 750, 2), "leading zeros are allowed")
    try:
        calc.parse("9" * (calc.MAX_DIGITS + 1))
    except calc.RefusedInput:
        check(True, "too many digits is refused")
    else:
        check(False, "too many digits should be refused")


def test_division_errors():
    for call, error in [(("1", "0", 5, "half-up"), calc.MathError), (("1", "0.000", 5, "half-up"), calc.MathError),
                        (("1", "3", -1, "half-up"), calc.RefusedInput), (("1", "3", calc.MAX_DIGITS + 1, "half-up"), calc.RefusedInput),
                        (("1", "3", 5, "banker"), calc.RefusedInput)]:
        try:
            calc.div(*call)
        except error:
            check(True, "div %r raises %s" % (call, error.__name__))
        else:
            check(False, "div %r should raise %s" % (call, error.__name__))


def test_python_integer_text_limit_is_handled():
    # Python 3.11+ refuses to turn an integer of more than 4300 digits into text unless the limit is raised.
    # calc.py raises it. The program is run as a separate process, so nothing in this file can hide a failure.
    a, b = "7" * 5000, "3" * 5000
    code, out, _ = run_cli("add", a, b)
    code2, out2, _ = run_cli("mul", a, b)
    code3, out3, _ = run_cli("div", a, b, "--digits", "5000", "--round", "down")
    if hasattr(sys, "set_int_max_str_digits"):
        sys.set_int_max_str_digits(100000)  # only for working out the answer key below
    check(code == 0 and out["result"] == str(int(a) + int(b)), "two 5000-digit numbers add")
    check(code2 == 0 and out2["result"] == str(int(a) * int(b)), "two 5000-digit numbers multiply")
    check(code3 == 0 and out3["result"].startswith("2.33333333") and len(out3["result"].split(".")[1]) == 5000,
          "5000 places of a 5000-digit division")


def test_float_traps_are_avoided():
    check(0.1 + 0.2 != 0.3, "Python floats really do get 0.1 + 0.2 wrong")
    check(calc.add(["0.1", "0.2"]) == "0.3", "this program gets it right")
    check(calc.div("1", "97", 60, "down")[0] == "0.010309278350515463917525773195876288659793814432989690721649",
          "1/97 to 60 places, past the 28 digits that decimal.Decimal gives by default")


def test_command_line():
    code, out, _ = run_cli("add", "0.1", "0.2")
    check((code, out["ok"], out["result"], out["operands"]) == (0, True, "0.3", ["0.1", "0.2"]), "cli add")
    code, out, _ = run_cli("sub", "-5", "-7")
    check((code, out["result"]) == (0, "2"), "cli sub with negative numbers")
    code, out, _ = run_cli("mul", "-1.5", "-2", "4")
    check((code, out["result"]) == (0, "12"), "cli mul of three numbers")
    code, out, _ = run_cli("div", "22", "7", "--digits", "10")
    check((code, out["result"], out["exact"], out["rounding"]) == (0, "3.1428571429", False, "half-up"), "cli div")
    code, out, _ = run_cli("div", "22", "7")
    check(code == 2 and out["ok"] is False and "--digits" in out["error"], "div without --digits is refused as JSON")
    code, out, _ = run_cli("div", "1", "0", "--digits", "3")
    check(code == 1 and out["error"] == "division by zero", "division by zero is exit code 1")
    code, out, _ = run_cli("add", "1e5", "2")
    check(code == 2 and out["ok"] is False, "an exponent is refused with exit code 2")
    code, out, _ = run_cli("add", "5")
    check(code == 2 and "at least two" in out["error"], "add with one number is refused")
    code, out, _ = run_cli("pow", "2", "3")
    check(code == 2 and out["ok"] is False, "an unknown command is refused as JSON")
    code, out, _ = run_cli("selftest")
    check(code == 0 and out["ok"] and out["checked"] == len(calc.SELFTEST) and out["failures"] == [], "selftest passes")
    code, out, _ = run_cli("version")
    check(code == 0 and out["version"] == calc.VERSION and out["python"], "version names the Python in use")


def test_selftest_answers_agree_with_fractions():
    for call, expected in calc.SELFTEST:
        op, rest = call[0], call[1:]
        if op in ("add", "mul"):
            numbers = [fraction(t) for t in rest]
            value = sum(numbers) if op == "add" else numbers[0] * numbers[1]
        elif op == "sub":
            value = fraction(rest[0]) - fraction(rest[1])
        else:
            digits = int(rest[rest.index("--digits") + 1])
            mode = rest[rest.index("--round") + 1] if "--round" in rest else "half-up"
            quotient = fraction(rest[0]) / fraction(rest[1]) * 10 ** digits
            if mode == "half-even":
                whole = int(quotient)
                diff = quotient - whole
                whole += 1 if (diff > Fraction(1, 2) or (diff == Fraction(1, 2) and whole % 2)) else 0
            else:
                whole = half_up(quotient)
            value = Fraction(whole, 10 ** digits)
        places = 60
        check(plain(value, places) == expected, "selftest entry %r" % (call,))


if __name__ == "__main__":
    for name, function in sorted(globals().items()):
        if name.startswith("test_") and callable(function):
            function()
    print("calc.py: %d checks passed (Python %s)" % (CHECKS, sys.version.split()[0]))
```
:::

:::under-the-hood scripts/mutation_check.py
```python
#!/usr/bin/env python3
"""Break calc.py on purpose, one way at a time, and check that the tests notice.

A test suite that passes proves little until it has been seen to fail. This
copies the project to a temporary folder, makes one small mistake in the copy,
runs tests/test_calc.py there, and expects it to fail. Run: python3 scripts/mutation_check.py
"""

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# (what is broken, the text in calc.py, the text that replaces it)
MUTATIONS = [
    ("half-up rounds ties down instead of up", "bump = 2 * remainder >= denominator", "bump = 2 * remainder > denominator"),
    ("half-even ignores the tie rule", "(2 * remainder == denominator and quotient % 2 == 1)", "False"),
    ("add lines up the decimal points on the shorter number", "places = max(p for _, p in numbers)", "places = min(p for _, p in numbers)"),
    ("trailing zeros are kept", 'fraction = digits[:-places], digits[-places:].rstrip("0")', 'fraction = digits[:-places], digits[-places:]'),
    ("the 4300-digit text limit is not raised", "sys.set_int_max_str_digits(100000)", "pass"),
    ("zeros just after the point are lost (0.05 shows as .05)", 'digits = digits.rjust(places + 1, "0")', 'digits = digits.rjust(places, "0")'),
    ("an exact division is reported as not exact", "return show(-quotient if negative else quotient, digits), remainder == 0", "return show(-quotient if negative else quotient, digits), False"),
    ("a number with an exponent is accepted", '_NUMBER = re.compile(r"([+-]?)([0-9]+)(?:\\.([0-9]+))?")',
     '_NUMBER = re.compile(r"([+-]?)([0-9]+)(?:\\.([0-9]+))?(?:[eE][0-9]+)?")'),
    ("floor rounds a negative number the wrong way", "bump = bool(negative)", "bump = not negative"),
    ("division by a zero with decimals is let through", "if b_whole == 0:", "if b_whole == 0 and b_places == 0:"),
    ("subtraction adds instead", "- at_places(b, b_places, places), places)", "+ at_places(b, b_places, places), places)"),
]


def main():
    original = (ROOT / "calc" / "calc.py").read_text()
    survived = []
    for label, old, new in MUTATIONS:
        if original.count(old) != 1:
            print("SKIPPED (text not found exactly once): %s" % label)
            survived.append(label)
            continue
        with tempfile.TemporaryDirectory() as folder:
            copy = Path(folder) / "project"
            shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns(".git", "__pycache__", "sets"))
            (copy / "calc" / "calc.py").write_text(original.replace(old, new))
            done = subprocess.run([sys.executable, str(copy / "tests" / "test_calc.py")], capture_output=True, text=True)
        caught = done.returncode != 0
        print("%-9s %s" % ("caught" if caught else "SURVIVED", label))
        if not caught:
            survived.append(label)
    print("\n%d of %d deliberate mistakes were caught." % (len(MUTATIONS) - len(survived), len(MUTATIONS)))
    return 1 if survived else 0


if __name__ == "__main__":
    sys.exit(main())
```
:::

