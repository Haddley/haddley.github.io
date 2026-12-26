---
type: post
slug: accounting1
title: "Accounting Software and US Sales Tax for a Small Business (Part 1)"
date: "2026-12-25"
part: 1
builds_on: []
topics: ["sales-tax-calculation", "use-tax-accounting", "multi-platform-comparison", "accounting-automation"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "26d949d8e2ca"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks in QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I evaluated how each system handled Georgia sales tax and identified significant differences in how they manage use tax and tax rates.

## What I did
- I performed identical daily tasks across four different accounting packages.
- I configured and tested sales tax calculations for a fictional Atlanta business.
- I compared how each system handles use tax and reseller certificates.
- I generated and analyzed tax reports from each software to see how they handled local jurisdictions.

## Claims
- Only QuickBooks automatically determined the tax rate from the address.
  > "Only QuickBooks knew the tax rates."
- Business Central, ERPNext, and Odoo can calculate use tax on a bill.
  > "Business Central, ERPNext and Odoo can work out use tax on the bill."
- I had to enter a journal entry by hand to record use tax in QuickBooks.
  > "In QuickBooks I entered the bill and then made a journal entry for the use tax by hand."
- Odoo assigned a 4% tax for Georgia once I entered the state.
  > "With the state entered, Odoo's code sets up 4% for Georgia."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- I used a script to test the two tax lines in Odoo.
  > "I set up and tested those two with a script, not on the screen."

## Outcome
I concluded that while all four systems produced the correct tax amounts after proper setup, they differ significantly in their automation of use tax and internal configuration requirements.

## Caveats
The post does not include the results of the paid filing service for QuickBooks or the analysis of missing ship-to addresses.
