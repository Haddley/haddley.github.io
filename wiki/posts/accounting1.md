---
type: post
slug: accounting1
title: "Accounting Software for a Small Business, Part 1"
date: "2026-12-25"
builds_on: []
topics: ["sales-tax-calculation", "use-tax-accounting", "software-comparison", "accounting-automation"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo", "Claude Code"]
status: current
checked: "2026-12-26"
source_hash: "7ed8173e66fc"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks in QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I evaluated how each system handled sales tax and use tax calculations for various transactions.

## What I did
- I performed identical daily tasks across four different accounting packages.
- I set up and tested sales tax calculations for a fictional Atlanta business.
- I compared how each system handled use tax for suppliers who do not charge tax.
- I counted the number of clicks and entries required for specific transactions in each system.

## Claims
- Only QuickBooks automatically looked up the tax rate based on the address.
  > "Only QuickBooks looked up the tax rate."
- Business Central is the only system that calculated use tax in a single step.
  > "Only Business Central worked out use tax."
- For Georgia, Odoo's code sets up only the state's 4% rate, so I would still have to type the Atlanta rate.
  > "That leaves out the city and county tax, so I would still have to type 8.9%."
- I used the ERPNext API because I could not add the account from the standard screens.
  > "I could not add the account from the screens in this trial, so I used ERPNext's API."
- Business Central automatically applied a 2% payment discount.
  > "Business Central took off a 2% payment discount by itself."
- I used a tool to drive the browser which resulted in higher entry counts.
  > "Claude Code drove the browser, so they are higher than a practised person would need."

## Outcome
I concluded that while all four systems produced the correct tax amounts, they differed significantly in their automation of tax lookups and use tax entries.

## Caveats
I did not check how Business Central handled the tax calculation after I updated the Georgia rate.
