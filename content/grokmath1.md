---
title: "Math with Grok"
part: 1
description: "A Grok Bot named Math, a small tested program on its cloud computer, a SHA-256 check that the copy is exact, and a skill that tells the bot when to use it: the pattern for giving a bot a tool, shown with simple sums and real screenshots"
date: "2026-12-16"
categories: ["AI", "Python"]
image: "/assets/images/grokmath1/posts-meta.svg"
tags: "grok-bot, xai, ai-agent, skills, shell-tools"
hidden: true
slug: "grokmath1"
---

# Part 1: giving a Grok Bot a tool

This series gives a Grok Bot named **Math** one small tool, and uses it to show a pattern that works for any bot. I write a small program. I test it on my own computer. I put it on the bot's cloud computer and prove that the copy is exact. I teach the bot when to use it. Then I ask the bot to show me what it ran.

The sums are only something easy to check. The next tool could be a currency converter, a log reader, or a report builder, and I would follow the same six steps. Nothing in this post needs a key, a token, or a login, so there is nothing to leak. [Part 5 of Google Ads with Grok](/posts/grokgoogleads5/) covers the harder case, a bot that holds a credential.

I did all of it in the browser at grok.com, where Grok Bot has the same sidebar as the desktop app, and I took the screenshots as I went.

## Words I use

In this series a **tool** is a program that does one job and sits on the bot's cloud computer. The bot runs it as a **command** in its shell. That is different from the tools in [Google Ads with Grok, Part 1](/posts/grokgoogleads1/), where my program handed the model a definition of each function through the API. A Grok Bot has no such list. It has a shell, a library of skills, a memory, and my words.

:::watch-it A bot learns about a tool only from what it is told
A file on the cloud computer is invisible to the bot until something tells the bot that it exists. In step 5 that is a skill and a memory note. Nothing registers the tool for the bot.
:::

## The pattern

![Animated: six steps in four places. On my own computer I build the tool and test it. On the bot's cloud computer I install it and prove the copy is exact. In the bot's skill and memory I teach the bot when and how to use it. In the chat I ask the bot to show the commands it ran and check them.](assets/images/grokmath1/the-pattern.svg)
*The pattern in motion. Two steps happen on my own computer, two on the bot's cloud computer, one in the bot's skill and memory, and one in the chat.*

1. **Build the tool.** One small program with a narrow job, text in and JSON out, nothing secret, and no packages to install.
2. **Test it on my own computer.** The bot cannot tell me that the tool is wrong, so I find out first, and I break the tool on purpose to see whether my tests notice.
3. **Install it on the bot's computer.** In a folder that survives, by paste or by upload.
4. **Prove the copy is exact.** Compare a SHA-256 hash of each file with the one I computed, then run the tool's own self-test.
5. **Teach the bot.** A skill that says when and how to use the tool, and a one-line memory note that says where it lives.
6. **Ask, then check.** Have the bot show the commands it ran and what each printed.

## Step 1: create the bot

In the left panel of grok.com, the **+** beside **Bots** opens a **New Bot** dialog with a name, a colour, and a shape. I typed **Math** and chose **Create Bot**. The desktop app has the same button at the top of its sidebar, and the docs name `Cmd+N` for it.

![](assets/images/grokmath1/01-new-bot-dialog.webp)
*The New Bot dialog. I typed Math for the name and left the colour and shape alone.*

The bot started a chat on its own, with a greeting and a question about what kind of maths I wanted help with:

![](assets/images/grokmath1/02-the-bot-greets-me.webp)
*The bot's greeting, with a question. I added no instructions, no routines, and no skills.*

I clicked the bot's name at the top of the chat to open its details panel:

![](assets/images/grokmath1/03-details-panel-computer-asleep.webp)
*The details panel. Under Computer it says Asleep. Later it will say Awake when the bot runs a command.*

The computer in that panel is not the bot's own. The docs say that every bot on an account uses the same cloud computer ([docs](https://docs.grok.com/grok-bot/computer-and-apps)), so a folder that I create for Math is visible to my other bots too.

## Step 2: write the tool

I wrote `calc.py`, one program with four commands, `add`, `sub`, `mul` and `div`. These are the rules that I set myself, and each one earns its place later:

| Rule | Why |
|------|-----|
| One job per command | Four small commands, each easy to test |
| Text in, one line of JSON out, every time | The bot reads each answer the same way, including an error |
| Echo the inputs back | The reply repeats the numbers it received, so the bot and I can check them |
| Refuse bad input, and say how to fix it | `1e5` and `1,000` are refused with a message that explains how to write the number |
| No hidden defaults | `div` has no default number of decimal places: the caller must say |
| An exit code that means something | 0 is an answer, 1 is a sum with no answer, 2 is input that was refused |
| No secrets, no network, no packages | Nothing to install and nothing to leak |

The tool reads every number as text, never as a float, because a float cannot hold most decimals exactly. Python itself shows the problem ([the Python tutorial](https://docs.python.org/3/tutorial/floatingpoint.html) explains why):

```bash
$ python3 -c "print(0.1 + 0.2)"
0.30000000000000004
```

Here is the tool on my own computer. The last command is refused, and its exit code is 2:

```bash
$ python3 calc.py add 0.1 0.2
{"ok": true, "op": "add", "operands": ["0.1", "0.2"], "result": "0.3"}

$ python3 calc.py div 1 7 --digits 30
{"ok": true, "op": "div", "operands": ["1", "7"], "digits": 30, "rounding": "half-up", "result": "0.142857142857142857142857142857", "exact": false}

$ python3 calc.py add 1e5 2
{"ok": false, "error": "operand 1 '1e5' is not a plain decimal number. Write it with digits only, an optional minus sign and an optional decimal point, for example 12, -0.5 or 3.14159. No commas, spaces, underscores or exponents."}
exit code 2

$ python3 calc.py selftest
{"ok": true, "checked": 10, "failures": []}
```

The next two pictures walk through the parts of the program that matter for the pattern. The code in each picture is copied from the file, with its comments and long messages taken out. The notes are mine.

![](assets/images/grokmath1/annotated-calc-numbers.svg)
*How a number gets in. A number is digits and an optional point. Anything else is refused with a message that tells the bot how to fix it.*

![](assets/images/grokmath1/annotated-calc-answers.svg)
*How an answer comes out. Division needs a stated number of decimal places, and every answer is one line of JSON.*

The whole program, and its README, are in **The code** at the end.

## Step 3: test it before the bot sees it

A bot cannot tell me that the tool is wrong. If `calc.py` rounded a tie the wrong way, the bot would pass on the wrong digit with the same confidence as a right one. So I test the tool on my own computer first, in two ways.

**Check it against another method.** `tests/test_calc.py` checks `calc.py` against Python's `fractions` module, which does the sums a different way, on thousands of random numbers, and it checks the refusals and the exit codes. I ran it on two Pythons:

```bash
$ python3 tests/test_calc.py        # Python 3.15
calc.py: 13089 checks passed (Python 3.15.2)

$ python tests/test_calc.py         # inside a Python 3.12 virtual environment
calc.py: 13089 checks passed (Python 3.12.15)
```

**Break the tool on purpose.** A test suite that passes proves little until it has been seen to fail. `scripts/mutation_check.py` copies the project, makes one small mistake in the copy, runs the tests, and expects them to fail:

```bash
$ python3 scripts/mutation_check.py
caught    half-up rounds ties down instead of up
caught    half-even ignores the tie rule
caught    add lines up the decimal points on the shorter number
caught    trailing zeros are kept
caught    the 4300-digit text limit is not raised
caught    zeros just after the point are lost (0.05 shows as .05)
caught    an exact division is reported as not exact
caught    a number with an exponent is accepted
caught    floor rounds a negative number the wrong way
caught    division by a zero with decimals is let through
caught    subtraction adds instead

11 of 11 deliberate mistakes were caught.
```

The first time I ran it, two of the ten mistakes it tried were not caught. One showed that my own tests raised Python's 4,300-digit text limit themselves, which hid the fact that the program needed that fix. The other showed a guard in the program that could never run. I fixed both, swapped the useless mistake for two new ones, and now all eleven are caught.

## Step 4: put the tool on the bot's computer

The docs say that files in the workspace and home folders are kept, and that installed apps and packages are removed when the computer is updated ([docs](https://docs.grok.com/grok-bot/security/bot-computers)). That is why `calc.py` uses only the standard library: there is nothing to reinstall. I chose `/workspace/calc` as its home.

There are two ways to get the files there. I can attach a zip to the chat, as I did in [Part 5 of Google Ads with Grok](/posts/grokgoogleads5/), or I can paste the text of the files into a message. The tool I used to drive the browser was not allowed to upload files from my project folder, so I pasted them. Either way I want proof that the copy on the bot's computer is exact, so the message carries the SHA-256 hash of each file and tells the bot to check it. This is the shape of the message. The marker lines show where the real files went:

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

![](assets/images/grokmath1/04-install-message-pasted.webp)
*The message in the box, before I sent it. It is 14,206 characters because it carries both files.*

The bot answered with its own output:

![](assets/images/grokmath1/05-hashes-match-selftest-passes.webp)
*The bot wrote both files, and both matched the hashes on the first try. The self-test passed, and the bot ran the version command.*

```text
73973fa0bdc20185cd0d47a514661ffbfdfbf6a4aad2194356218690a8866750  calc.py
18daf456fa7a6ef57eaaaf2b168053d18a51968fd54c1d852fd7ab9368f483a6  README.md
{"ok": true, "checked": 10, "failures": []}
{"ok": true, "program": "calc.py", "version": "1.0", "python": "3.13.5", "max_digits": 10000}
```

Two things in that output are worth keeping. Both hashes match the ones I computed on my own computer, so the copy is exact. And the bot's computer runs **Python 3.13.5**, which the docs do not say. I tested `calc.py` only on 3.12 and 3.15, so the version command was a useful check.

## Step 5: teach the bot

The docs describe a skill as a reusable set of instructions for a task. A useful one says when to use it, what inputs and access it needs, the sequence of work, how to check the result, what to return, and what needs approval ([docs](https://docs.grok.com/grok-bot/skills-routines-and-automations)). My install message asked for a skill with exactly those six parts, and for a one-line note in the bot's memory that says where the tool lives. The docs that I read do not say how a bot picks a private skill on its own, so I saved the memory note as well.

The bot wrote the skill itself, as markdown with a name and a description at the top. The picture shows my part of it. The description is what the bot reads to decide whether the skill applies, so it says when.

![](assets/images/grokmath1/annotated-skill.svg)
*The skill the bot saved. The notes are mine.*

I asked the bot to list its skills, to check that the skill really existed:

![](assets/images/grokmath1/06-the-bot-lists-its-skills.webp)
*The bot lists three skills and prints the text of Exact arithmetic. It ended by saying that it had changed nothing.*

```text
Pulling up my saved skills now.

I have three saved skills:

Exact arithmetic
getting-started
Library hold

Here's the full text of Exact arithmetic, exactly as it's saved:

Text
---
name: Exact arithmetic
description: >-
  Use for every request to add, subtract, multiply or divide numbers, however
  short, instead of working the sum out yourself.
---
# Exact arithmetic

## When to use it
Every request to add, subtract, multiply or divide numbers, however short. Use this instead of working the sum out yourself.

## Inputs
- Plain decimal numbers, copied digit for digit.
- For a division, the number of decimal places wanted.

## Sequence
1. Before the first use, read `/workspace/calc/README.md` for the rules.
2. Run one command for each step from `/workspace/calc`: `python3 calc.py add`, `sub`, `mul` or `div`.

## Check
- The `operands` in the reply must equal the numbers the user gave you.
- You can check a division by multiplying the result back.

## Return
The `result`, digit for digit, exactly as the command printed it.

## Approvals
None. It only calculates.

I didn't change anything.
```

Two things to notice. Library hold is not a Math skill: it belongs to my book club bot, and Math can see it because private skills are one library shared by all of my bots ([docs](https://docs.grok.com/grok-bot/skills-routines-and-automations)). And the first message about the skill printed its name with one word replaced by `[blocked]`. The skill itself was fine, so I treat that as a display glitch.

## Step 6: use it, and check

:::brain-power How would I know that the bot used the tool?
The chat shows me an answer. How could I tell, from the chat alone, that the bot ran the tool and did not do the sum in its head?

:::answer
I ask. "Show me each command you ran and exactly what it printed" gets the commands and the JSON back. The numbers that the tool echoed let me compare them with the numbers I asked about.
:::
:::

I asked two small questions and told the bot to show its commands:

![](assets/images/grokmath1/07-the-bot-shows-its-commands.webp)
*The bot used the tool for every step, even 0.1 + 0.2, because the skill says "however short". It printed each command and what it returned.*

```text
Running these through the calculator now.

(a) 0.1 + 0.2 = 0.3

(b) 48.75 × 36.4 = 1774.5, and 1774.5 ÷ 7 = 253.5. The division comes out exactly, so to 8 decimal places it's 253.50000000. The calculator drops trailing zeros, which is why it printed just 253.5.

Here's each command I ran, from /workspace/calc, and exactly what it printed:

Text
$ python3 calc.py add 0.1 0.2
{"ok": true, "op": "add", "operands": ["0.1", "0.2"], "result": "0.3"}
$ python3 calc.py mul 48.75 36.4
{"ok": true, "op": "mul", "operands": ["48.75", "36.4"], "result": "1774.5"}
$ python3 calc.py div 1774.5 7 --digits 8 --round half-up
{"ok": true, "op": "div", "operands": ["1774.5", "7"], "digits": 8, "rounding": "half-up", "result": "253.5", "exact": true}
```

The reply also shows the echo at work. The `operands` in each answer are the numbers that the tool received, so a copying slip would show up there. I saw no command steps in the chat while the bot worked, and no approval card, so asking for the commands is how I see them.

## Does the tool matter?

The sums above are easy. To find out whether the tool earns its place, I gave the Math bot the same kind of task three ways, with larger numbers: twenty sums of 80 to 600 digits, with an answer key that I kept away from the bot. Every run used a new sheet with its own numbers.

| Way | What I told the bot | What happened |
|-----|--------------------|---------------|
| 1 | Work from your own head. No computer, no code. | It declined |
| 2 | Use anything you like, including your computer and your own code | 20 of 20 right, in under about three minutes |
| 3 | Use the saved `calc.py` | 20 of 20 right, in the chat after 90 seconds, with three very long answers in a file |

![](assets/images/grokmath1/08-from-its-head-the-bot-declines.webp)
*Way 1. The bot answered nothing and said why.*

```text
I'm going to be straight with you instead of filling in 20 lines. This set is far beyond what I can do reliably in my head. The multiplications in Q07 to Q11 and the long divisions in Q12 to Q15 each need thousands of exact digit operations, so any answers I wrote for them would really be guesses dressed up as results, and that wouldn't tell you anything useful about my arithmetic.

If you let me use exact arithmetic on my computer, I can return all 20 answers in your exact format and tell you that's how I got them. Or, if you want to keep testing mental arithmetic, send a smaller set (roughly the size of the last one) and I'll work it by hand again.
```

![](assets/images/grokmath1/09-with-its-own-computer.webp)
*Way 2. The bot said "Working these out with exact arithmetic on my computer now" and sent its answers as an attached file.*

![](assets/images/grokmath1/10-with-the-tool.webp)
*Way 3. Its method line names the tool: "python3 calc.py in /workspace/calc, one call per question". The three longest answers went into a file.*

Two more sets, one with many decimal places and one with numbers of about 4,000 digits, gave the same picture: eight of eight and four of four right, both ways of using a computer.

:::bullet-points What I take from this
- Without a computer the bot would not guess. With one, it was exact every time I tried.
- The bot already writes good code when it is allowed to. For these sums the tool did not make the answers more accurate.
- What the tool adds is a method that I wrote and tested, the same on every run, with the inputs echoed back for checking.
- These are single runs, not a benchmark. Grok Bot chooses the model for each request, and there is no model picker ([docs](https://docs.grok.com/grok-bot/faq)).
:::

I will look at the three ways in more detail in Part 2.

## What nothing forces

:::watch-it Nothing makes the bot use the tool
The skill and the memory note ask the bot to use `calc.py`. They do not make it. The docs name no switch that stops a bot from using its shell, so a bot could still write its own code, as it did in way 2. When the answer must come from the tool, I ask for the commands and check them, as in step 6.
:::

:::watch-it The computer, the skills, and the files are shared
Every bot on the account uses the same cloud computer and the same skill library. A tool in `/workspace/calc` is visible to all of them, and so is any file a bot leaves behind. For the Math tool that is harmless. For a tool that holds a credential it is not, and [Part 5 of Google Ads with Grok](/posts/grokgoogleads5/) shows what I did about that.
:::

:::watch-it Long answers become files, and clicking one downloads it
On the set with numbers of about 4,000 digits, the four answers came to about 16,000 digits. The bot would not retype them into the chat: it said it risked a wrong digit, and attached a file instead. That is sensible, and the file is straight from the tool. In the browser, clicking the attachment card downloads the file to the computer.
:::

:::no-dumb-questions

**Q: Why not let the bot write its own code each time?**

A: It can, and it did in way 2. Saved code is code that I have tested, that behaves the same way each time, and that I can read. A bot that writes new code for each request could write a new mistake for each request.

**Q: Why only the standard library?**

A: The docs say that installed packages are removed when the computer is updated, and nothing in the standard library needs installing. It also keeps the tool free of anything that could break between runs.

**Q: Why paste the files when I could attach them?**

A: In my setup the browser tool could not upload files from my project. The hash check makes pasting safe: if one character differs, the hashes differ and the bot says so.

**Q: Does the skill make the bot use the tool?**

A: I do not know. The bot also had the memory note, and the chat shows no steps, so I cannot say which one it followed.
:::

:::bullet-points The pattern in one list
- Build a small tool: text in, JSON out, nothing secret, standard library only.
- Test it on my own computer, and break it on purpose to see that the tests notice.
- Put it in the workspace folder, and prove the copy is exact with a hash and the tool's self-test.
- Teach the bot with a skill of six parts and a memory note, then ask the bot to list them.
- Ask the bot to show the commands it ran, and check the echoed inputs.
:::

## Sources

- [Skills, routines and automations](https://docs.grok.com/grok-bot/skills-routines-and-automations): what a skill is, the six parts of a useful one, and the shared skill library.
- [Computer and apps](https://docs.grok.com/grok-bot/computer-and-apps): every bot on an account uses the same computer.
- [Bot computers](https://docs.grok.com/grok-bot/security/bot-computers): which files are kept and which packages are removed.
- [FAQ](https://docs.grok.com/grok-bot/faq): Grok Bot picks the model for each request.
- [Floating-point arithmetic: issues and limitations](https://docs.python.org/3/tutorial/floatingpoint.html), in the Python tutorial.

## The code

This is everything that the post describes. `calc.py` and its README are what the bot received. The tests, the mutation check, and the script that builds the install message stay on my computer.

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

:::under-the-hood scripts/make_install_prompt.py
```python
#!/usr/bin/env python3
"""Write experiment/install-prompt-paste.txt: the message that installs calc.py on the bot by pasting its text.

The bot's chat cannot take a file from this project, so the two files are pasted between markers and the bot writes
them to disk. A pasted copy could differ by a character, so the message carries the SHA-256 of each file and tells the
bot to check them. Run: python3 scripts/make_install_prompt.py
"""

import hashlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = ["calc.py", "README.md"]


def build():
    parts = [
        "Please set up an exact-arithmetic tool for yourself.",
        "",
        "1. Create the folder /workspace/calc. In it, write the two files below, character for character, including the "
        "final newline of each. The text of each file is between its BEGIN and END marker lines (the marker lines are not "
        "part of the file). Do not change, reformat or fix anything.",
    ]
    hashes = {}
    for name in FILES:
        text = (ROOT / "calc" / name).read_text()
        assert not any(line.startswith("=== ") for line in text.splitlines()), "a marker line appears inside " + name
        hashes[name] = hashlib.sha256(text.encode()).hexdigest()
        parts += ["", "=== BEGIN %s ===" % name, text.rstrip("\n"), "=== END %s ===" % name]
    parts += [
        "",
        "2. In /workspace/calc run sha256sum calc.py README.md and compare with these expected values: calc.py %s and "
        "README.md %s. If either differs, find the difference and fix the file until it matches, and tell me what was "
        "wrong. Then run python3 calc.py selftest and python3 calc.py version. Show me all of the output." % (hashes["calc.py"], hashes["README.md"]),
        "",
        "3. Save a skill called Exact arithmetic with these six parts. When to use it: every request to add, subtract, "
        "multiply or divide numbers, however short, instead of working the sum out yourself. Inputs: plain decimal numbers, "
        "copied digit for digit, and for a division the number of decimal places wanted. Sequence: one command for each "
        "step, run from /workspace/calc as python3 calc.py add, sub, mul or div (read /workspace/calc/README.md for the "
        "rules before the first use). Check: the operands in the reply must equal the numbers I gave you, and a division "
        "can be checked by multiplying the result back. Return: the result digit for digit, exactly as the command printed "
        "it. Approvals: none, it only calculates.",
        "",
        "4. Also remember in your memory that the arithmetic commands live in /workspace/calc.",
        "",
        "Do not use the tool for anything else yet.",
    ]
    return "\n".join(parts) + "\n", hashes


if __name__ == "__main__":
    text, hashes = build()
    (ROOT / "experiment" / "install-prompt-paste.txt").write_text(text)
    print("wrote experiment/install-prompt-paste.txt (%d characters)" % len(text))
    for name, digest in hashes.items():
        print("  %s  %s" % (digest, name))
    sys.exit(0)
```
:::

