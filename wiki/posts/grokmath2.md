---
type: post
slug: grokmath2
title: "Math with Grok (Part 2)"
date: "2026-12-16"
series: Math with Grok
part: 2
builds_on: [grokmath1]
topics: [evaluation, answer-key, marking, exact-arithmetic]
tools: [Grok Bot, Python, calc.py]
status: current
checked: "2026-12-16"
source_hash: "4befc09ce8ae"
generated_by: manual
---

**Summary.** I asked the Math bot the same kind of questions three ways, from its head, with its own code and with calc.py, and marked every digit against an answer key that the bot never saw. From its head the bot declined the hardest sheet. With a computer it was exact in both ways.

## What I did
- I made three question sets with keys: a ladder of 20, 8 decimals questions and 4 questions with numbers of thousands of digits.
- I made the keys with Python's fractions module, and not with calc.py, so the two could be checked against each other.
- I used new numbers for every run, because the bot keeps one chat.
- I marked each reply with grade.py and compared the times.

## Claims
- The bot never saw the answer key.
  > "The bot never sees the answer key."
- From its head the bot declined the ladder.
  > "The bot declined the ladder."
- With a computer the bot was exact on every question.
  > "With a computer, either its own code or calc.py, it was exact on every question."
- The program did not make the answers more accurate.
  > "The program did not make the answers more accurate."
- The bot attached a file for the long numbers, though I asked for the chat.
  > "In both ways the bot attached a file and did not type the answers into the chat, even though I asked for the chat."
- I did not measure usage.
  > "I did not measure usage."
- Each result is one run.
  > "Each result is one run."

## Outcome
Writing its own code was not much slower, and the program did not change the accuracy. What the program gives me is that I know what it does.

## Caveats
Grok Bot picks the model for each request, so I cannot say which model answered. Way 1 was not run on the decimals or long numbers sets, because the bot declined the ladder.
