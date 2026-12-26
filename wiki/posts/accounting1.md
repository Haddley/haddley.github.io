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
source_hash: "dd1221413183"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks across four different software packages to see how they handled sales tax for a small business in Georgia. I found that while all systems produced the correct tax amounts, they differed significantly in how they handled tax rates, use tax, and payment discounts.

## What I did
- I performed identical accounting tasks in QuickBooks Online, Business Central, ERPNext, and Odoo.
- I configured and tested sales tax calculations for a fictional business in Atlanta.
- I compared how each system handled use tax and reseller certificates.
- I checked trial balances in QuickBooks and ERPNext, and ran the tax reports that I found in Business Central and ERPNext.
- I counted the number of interactions required to complete specific tasks in each system.

## Claims
- Only QuickBooks automatically determined the tax rate from the address.
  > "Only QuickBooks knew the tax rates."
- Business Central was the only system that calculated use tax in a single step.
  > "Only Business Central worked out use tax."
- Odoo's code sets up 4% for Georgia, which leaves out the city and county tax.
  > "With the state entered, Odoo's code sets up 4% for Georgia."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- I used the ERPNext API to add a tax account because I could not do it from the screens.
  > "I could not add the account from the screens in this trial, so I used ERPNext's API."
- I manually calculated the tax totals for Odoo because of the limited reporting available.
  > "For Odoo I added up the journal lines for each tax myself."

## Outcome
All four gave the tax that I expected once I had set them up correctly. QuickBooks knew the rates, and Business Central worked out use tax with the bill.

## Caveats
This is an example and not tax advice. The step counts are a rough guide, because they include wrong turns.
