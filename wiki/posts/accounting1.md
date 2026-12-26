---
type: post
slug: accounting1
title: "Accounting Software for a Small Business, Part 1"
date: "2026-12-25"
builds_on: []
topics: ["sales-tax-calculation", "accounting-software-comparison", "use-tax-reporting", "software-workflow-efficiency"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo", "Claude Code"]
status: current
checked: "2026-12-26"
source_hash: "65f0b76b3e22"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks in QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I evaluated how each system handled sales tax and calculated the specific tax amounts for various scenarios.

## What I did
- I performed identical daily tasks across four different accounting packages.
- I configured and tested sales tax rules for each system.
- I recorded sales and purchases for a fictional business.
- I ran the tax reports in QuickBooks, Business Central and ERPNext. I found none in my Odoo install.
- I counted the number of interactions required to complete tasks.

## Claims
- Only QuickBooks automatically determined the tax rate from the address.
  > "Only QuickBooks knew the tax rates."
- Business Central was the only system that calculated use tax in one step.
  > "Only Business Central worked out use tax."
- Odoo's code sets up 4% for Georgia, which leaves out the city and county tax.
  > "With the state entered, Odoo's code sets up 4% for Georgia."
- I had to manually enter journal entries for use tax in QuickBooks, ERPNext, and Odoo.
  > "In QuickBooks, ERPNext and Odoo I entered the bill and then made a journal entry for the use tax by hand."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- The counts of clicks and entries are only a rough guide, because they include wrong turns.
  > "Claude Code drove the browser, once in each package, and the counts include its wrong turns."

## Outcome
I concluded that while all four systems produced the correct tax amounts, they differed significantly in their automation of tax rules and the number of steps required to process transactions.

## Caveats
This is an example and not tax advice. The step counts include wrong turns, so someone who knows the package would need fewer.
