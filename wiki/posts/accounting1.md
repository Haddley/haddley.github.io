---
type: post
slug: accounting1
title: "Accounting Software and US Sales Tax for a Small Business (Part 1)"
date: "2026-12-25"
part: 1
builds_on: []
topics: ["sales-tax-calculation", "use-tax-accounting", "software-comparison", "multi-state-tax-compliance"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "1cd9fac996e3"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks in QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I analyzed how each system handled Georgia sales tax and identified significant differences in how they manage use tax and local rates.

## What I did
- I performed identical daily accounting tasks across four different software packages.
- I configured and tested sales tax calculations for a fictional business in Georgia.
- I compared how each system handles use tax and reseller certificates.
- I generated and analyzed tax reports from each system to verify the results.

## Claims
- Only QuickBooks Online automatically determined local tax rates from the address.
  > "Only QuickBooks knew the local rates."
- Business Central, ERPNext, and Odoo can calculate use tax on a bill.
  > "Business Central, ERPNext and Odoo can work out use tax on the bill."
- I had to manually enter a journal entry to record use tax in QuickBooks.
  > "In QuickBooks I entered the bill and then made a journal entry for the use tax by hand."
- Odoo assigned a generic 15% tax because I omitted the state during setup.
  > "Odoo had given my company a generic 15% tax, because I had not entered its state when I created it."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- I used a script to test the two tax lines in Odoo instead of the screen.
  > "I set up and tested those two with a script, not on the screen."

## Outcome
I concluded that while all four systems produced the correct tax amounts after proper configuration, they differ significantly in their automation of local rates and use tax workflows.

## Caveats
The post does not include the results of the paid filing service for QuickBooks or the analysis of missing ship-to addresses.
