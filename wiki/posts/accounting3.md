---
type: post
slug: accounting3
title: "Accounting Software for a Small Business, Part 3"
date: "2026-12-26"
builds_on: ["accounting1"]
topics: ["sales-tax", "use-tax", "accounting-software", "tax-nexus"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "902b6e7848c6"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for transactions between Georgia and California. I found that while the software features vary in ease of use, none of the systems prevent a user from charging the incorrect tax rate.

## What I did
- I performed transactions between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax versus use tax.
- I configured specific tax rules and fiscal positions to match regional requirements.
- I compared the ease of use and accuracy of the different platforms.

## Claims
- QuickBooks is the easiest to use because it automatically finds the tax rates.
  > "QuickBooks was the easiest, because it found the rates."
- ERPNext ignored the city in my rules and charged the wrong rate to a customer in California.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo takes the first rule in the list that matches the criteria.
  > "Odoo takes the first rule in the list that matches."
- None of the four systems stopped me from charging the wrong tax.
  > "None of the four stopped me from charging the wrong tax."
- I booked use tax with a journal entry in ERPNext and Odoo.
  > "In these runs I booked use tax in ERPNext and Odoo with journal entries."
- QuickBooks charged 9% for Stockton.
  > "QuickBooks charged 9% for Stockton."

## Outcome
I concluded that while QuickBooks is the easiest for finding rates, all four systems require the user to be diligent to ensure the correct tax is collected.

## Caveats
I did not run the scenario where a supplier in another state charges tax.
