---
type: post
slug: accounting1
title: "Accounting Software for a Small Business, Part 1"
date: "2026-12-25"
builds_on: []
topics: ["sales-tax-calculation", "use-tax-accounting", "software-comparison", "accounting-automation"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "a2d4e55ae32a"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks across QuickBooks Online, Business Central, ERPNext, and Odoo to compare how they handle sales tax. I found that while all systems produced the correct tax amounts, they differed significantly in how they automated calculations and handled use tax.

## What I did
- I performed identical daily accounting tasks in four different software packages.
- I configured and tested sales tax rules for a fictional business in Atlanta.
- I compared how each system handled purchase tax and use tax.
- I tracked the number of clicks and entries required for common tasks in each system.

## Claims
- Only QuickBooks automatically looked up the tax rate based on the address.
  > "Only QuickBooks looked up the tax rate."
- Business Central was the only system that calculated use tax in a single step.
  > "Business Central did it in one step."
- Odoo assigned a 15% tax rate because I omitted the state during setup.
  > "Odoo had given my company a generic 15% tax, because I had not entered its state when I created it."
- Business Central automatically applied a 2% payment discount.
  > "Business Central took off a 2% payment discount by itself."
- I had to manually enter journal entries for use tax in QuickBooks, ERPNext, and Odoo.
  > "In QuickBooks, ERPNext and Odoo I entered the bill and then made a journal entry for the use tax by hand."
- I used the ERPNext API to create a tax account because I could not do it from the screen.
  > "I could not add the account from the screens in this trial, so I used ERPNext's API."

## Outcome
I concluded that while all four systems can accurately book Georgia sales tax, Business Central provided the most automated workflow for use tax.

## Caveats
The data provided is an example and does not constitute professional tax advice.
