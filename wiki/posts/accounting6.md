---
type: post
slug: accounting6
title: "Accounting Software for a Mid-Size Business (Part 2)"
date: "2026-12-27"
part: 2
builds_on: ["accounting5", "accounting7"]
topics: ["accounting-controls", "multi-user-permissions", "audit-logs", "period-locking"]
tools: ["ERPNext", "Odoo", "Business Central"]
status: current
checked: "2026-12-26"
source_hash: "a0f8a09c3c20"
generated_by: gemma4:12b
---

**Summary.** I evaluated the internal controls of ERPNext, Odoo, and Business Central. I found that while all three systems can handle basic requirements, the default settings are often insufficient for strict business controls.

## What I did
- I tested profit by department across three platforms.
- I tested the approval workflow for supplier bills.
- I tested the ability to lock a month and prevent postings.
- I tested the history tracking of changed data.

## Claims
- All three systems can perform the required tasks but require configuration changes.
  > "**The short answer:** all three can do most of it, but the defaults are not enough."
- ERPNext did not work correctly for the approval workflow on its own.
  > "**ERPNext:** the workflow on its own did not work."
- Odoo allowed a bill to be posted without a department when I used a script.
  > "When my script posted without asking for the check, Odoo accepted the expense with no department."
- Odoo protected the month but did not notify my script of the lock.
  > "Odoo did protect November, but it did not tell my script."
- Business Central requires a second licensed user for a real second approver.
  > "A real second approver needs a second licensed user."
- Odoo and ERPNext kept a history of changes without extra setup.
  > "**ERPNext** and **Odoo** kept a history without any setup, in Odoo for the fields that it tracks."

## Outcome
I concluded that default settings are not enough and I must switch on or tighten specific features to ensure proper control.

## Caveats
I did not try all of the other lock settings in Odoo.
