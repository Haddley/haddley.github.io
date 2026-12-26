---
type: post
slug: accounting6
title: "Accounting Software for a Mid-Size Business (Part 2)"
date: "2026-12-27"
part: 2
builds_on: ["accounting5", "accounting7"]
topics: ["accounting-controls", "multi-user-permissions", "audit-trails", "period-locking"]
tools: ["ERPNext", "Odoo", "Business Central"]
status: current
checked: "2026-12-26"
source_hash: "3f88d0901189"
generated_by: gemma4:12b
---

**Summary.** I evaluated the internal controls of ERPNext, Odoo, and Business Central for a mid-size business. I found that while all three systems can handle basic requirements, the default settings are often insufficient for strict organizational controls.

## What I did
- I tested profit by department across three platforms.
- I tested the approval workflow for supplier bills.
- I tested the ability to lock a month and prevent postings.
- I tested the history tracking of changed records.

## Claims
- All three systems can perform the required tasks but require configuration changes.
  > "**The short answer:** all three can do most of it, but the defaults are not enough."
- ERPNext automatically marked a bill as approved because I did not remove the user's permission to submit.
  > "The person who entered the bill submitted it directly, and ERPNext marked it Approved."
- Odoo allowed a user to change the amount of a posted bill back to a draft.
  > "**Odoo:** the Purchase-only user could not post or pay a bill, but could reset a posted bill to draft and change 500.00 to 5,000.00."
- Business Central approved my request immediately because I only used one user.
  > "**Business Central:** with one user, my own request was approved at once."
- Odoo did not notify my script when a date was posted after a lock.
  > "Odoo did protect November, but it did not tell my script."
- ERPNext and Odoo keep a history of changes without extra setup.
  > "**ERPNext** and **Odoo** kept a history without any setup, in Odoo for the fields that it tracks."

## Outcome
I concluded that default settings are not enough to ensure strict control in a multi-user environment. I identified specific gaps in ERPNext and Odoo that require manual configuration to secure the books.

## Caveats
I did not test Odoo's other lock settings or attempt to delete history records in ERPNext.
