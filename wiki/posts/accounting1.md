---
type: post
slug: accounting1
title: "Accounting Software and US Sales Tax for a Small Business (Part 1)"
date: "2026-12-25"
part: 1
builds_on: []
topics: ["sales-tax-calculation", "use-tax-accounting", "software-comparison", "multi-state-tax-rules"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-28"
source_hash: "5cd1ccf377c7"
generated_by: gemma4:12b
---

**Summary.** I compared how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax for a small business in Georgia. I found that while all systems calculated the correct tax after setup, they differed significantly in how they handled local rates and use tax.

## What I did
- I performed the same daily accounting tasks across four different software packages.
- I configured and tested sales tax rules for a fictional business in Atlanta.
- I evaluated how each system handled use tax and reseller certificates.
- I compared the resulting tax reports and the number of steps required for setup.

## Claims
- Only QuickBooks automatically determined local tax rates from an address.
  > "Only QuickBooks knew the local rates."
- Business Central, ERPNext, and Odoo can calculate use tax on a bill.
  > "Business Central, ERPNext and Odoo can work out use tax on the bill."
- QuickBooks did not calculate use tax during my test.
  > "QuickBooks did not, in my test."
- I used a script to set up and test the two tax lines in Odoo.
  > "I set up and tested those two with a script, not on the screen."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- The counts of clicks and entries are only rough guides for the setup process.
  > "Treat the numbers as a rough guide."

## Outcome
I concluded that while all four systems can accurately book Georgia sales tax, they vary in automation and the manual steps required to handle specific scenarios like use tax.

## Caveats
The setup counts are rough guides and include errors made by the AI tool used to navigate the interfaces.
