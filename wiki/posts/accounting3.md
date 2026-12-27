---
type: post
slug: accounting3
title: "Accounting Software and US Sales Tax for a Small Business (Part 3)"
date: "2026-12-26"
part: 3
builds_on: ["accounting1"]
topics: ["sales-tax", "use-tax", "economic-nexus", "tax-rounding-rules"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-27"
source_hash: "799db0bb1c1d"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for transactions between Georgia and California. I found that while all four systems can calculate the correct rates, they differ in how they require configuration and handle specific rules.

## What I did
- I sold and bought goods between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax versus use tax.
- I configured specific tax rules and fiscal positions to match state requirements.
- I verified the rounding rules for both Georgia and California.

## Claims
- All four systems charged the expected sales tax rate, though some required manual fixes.
  > "All four charged the expected sales tax rate, although ERPNext and Odoo needed the fixes described below."
- Business Central calculated the tax for a specific chair correctly.
  > "In Business Central the sale in scenario 4 was a 1,928.00 chair, taxed at 171.59."
- QuickBooks did not tax the delivery in California.
  > "I tried this only in QuickBooks, which did not tax delivery in California."
- ERPNext ignored the city in my rules and charged the wrong rate.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo defaulted to a 7.25% tax rate.
  > "Odoo set 7.25% as its default tax."
- Odoo requires a specific fiscal position to apply the correct rate for a Stockton ZIP code.
  > "I added a fiscal position for the Stockton ZIP code at 9%."
- QuickBooks was the easiest to use because it automatically found the rates.
  > "QuickBooks was the easiest, because it found the rates."

## Outcome
I concluded that while all four systems can handle the required tax calculations, they vary in ease of use and the amount of manual configuration required to ensure accuracy.

## Caveats
This post is an example and does not constitute tax advice.
