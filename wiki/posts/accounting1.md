---
type: post
slug: accounting1
title: "Accounting Software for a Small Business, Part 1"
date: "2026-12-25"
builds_on: []
topics: ["sales-tax-calculation", "use-tax-accounting", "software-comparison", "accounting-automation"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo", "Claude Code"]
status: current
checked: "2026-12-26"
source_hash: "9fc8b291fa23"
generated_by: gemma4:12b
---

**Summary.** I performed the same accounting tasks across QuickBooks Online, Business Central, ERPNext, and Odoo for a small business in Atlanta. I evaluated how each system handled sales tax, use tax, and reporting for specific local scenarios.

## What I did
- I performed identical daily accounting tasks in four different software packages.
- I configured and tested sales tax calculations for various locations.
- I recorded purchases from suppliers with and without tax.
- I generated and analyzed tax reports for each system.
- I tracked the number of interactions required to complete tasks in each package.

## Claims
- Only QuickBooks automatically determined the tax rate from the address.
  > "Only QuickBooks knew the tax rates."
- Business Central, ERPNext, and Odoo can calculate use tax on a bill.
  > "Business Central, ERPNext and Odoo can work out use tax on the bill."
- I had to manually enter a journal entry for use tax in QuickBooks.
  > "In QuickBooks I entered the bill and then made a journal entry for the use tax by hand."
- I used the ERPNext API to add a tax account because I could not do it from the screen.
  > "I could not add the account from the screens in this trial, so I used ERPNext's API."
- Business Central did not adjust the tax amount for a payment discount.
  > "Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35."
- I used a script to test the two tax lines in Odoo.
  > "I set up and tested those two with a script, not on the screen."

## Outcome
I determined that while all four systems produced the correct tax amounts, they differed significantly in their ease of use and automation for specific tasks like use tax and discount adjustments.

## Caveats
The data for the number of clicks and entries is a rough guide because it includes errors made by the automated browser driver.
