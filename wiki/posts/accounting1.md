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
source_hash: "c415c7b64ae2"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks in QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I evaluated how each system handled Georgia sales tax and identified significant differences in how they manage use tax and local rates.

## What I did
- I performed identical daily accounting tasks across four different software packages.
- I configured and tested sales tax calculations for a fictional business in Georgia.
- I compared how each system handles use tax and reseller certificates.
- I generated and analyzed tax reports from each system to see how they handled local jurisdictions.

## Claims
- Only QuickBooks Online automatically determined local tax rates from an address.
  > "Only QuickBooks knew the local rates."
- Business Central, ERPNext, and Odoo require manual entry of tax rates.
  > "In the other three I typed each rate in."
- QuickBooks did not calculate use tax during my test.
  > "QuickBooks did not, in my test."
- Business Central automatically applied a payment discount to the total.
  > "Business Central took off a 2% payment discount by itself."
- ERPNext and Odoo require specific configurations to handle use tax correctly.
  > "**ERPNext:** a purchase tax template with two 8.9% rows."
- I used a script to test the Odoo tax configuration instead of the user interface.
  > "I set up and tested those two with a script, not on the screen."
- The QuickBooks report showed the correct split between Atlanta and Sandy Springs.
  > "It shows 24.98, which is 13.35 for Atlanta plus 11.63 for Sandy Springs."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."

## Outcome
I concluded that while all four systems can calculate the correct tax when configured correctly, they differ significantly in their automation of local rates and use tax handling.

## Caveats
The post does not include a test of the paid filing service for QuickBooks or the specific configuration for payment discounts in Business Central.
