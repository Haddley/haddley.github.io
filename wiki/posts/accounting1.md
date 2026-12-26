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
source_hash: "727115854aba"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks across QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I evaluated how each system handled sales tax, use tax, and reporting for different scenarios.

## What I did
- I performed identical daily tasks in four different accounting packages.
- I configured and tested sales tax calculations for various locations.
- I recorded purchases from suppliers with and without tax.
- I generated and analyzed tax reports for each software package.
- I tracked the number of interactions required to complete tasks in each system.

## Claims
- Only QuickBooks automatically determined the tax rate from the address.
  > "Only QuickBooks knew the tax rates."
- Business Central, ERPNext, and Odoo can calculate use tax on a bill.
  > "Business Central, ERPNext and Odoo can work out use tax on the bill."
- I used the ERPNext API to add a tax account because I could not do it through the screen.
  > "I could not add the account from the screens in this trial, so I used ERPNext's API."
- Odoo assigned a 4% tax for Georgia once I entered the state.
  > "With the state entered, Odoo's code sets up 4% for Georgia."
- I used a script to test the two tax lines in Odoo.
  > "I set up and tested those two with a script, not on the screen."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- The QuickBooks report showed 24.98 for the two different locations.
  > "It shows 24.98, which is 13.35 for Atlanta plus 11.63 for Sandy Springs."

## Outcome
I concluded that while all four systems produced the correct tax amounts, they differed significantly in their automation of tax rates and the ease of recording use tax.

## Caveats
I did not test the paid filing service for QuickBooks or the specific settings for adjusting payment discounts in Business Central.
