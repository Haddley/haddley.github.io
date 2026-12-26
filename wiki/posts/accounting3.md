---
type: post
slug: accounting3
title: "Accounting Software for a Small Business, Part 3"
date: "2026-12-26"
builds_on: ["accounting1"]
topics: ["sales-tax", "use-tax", "economic-nexus", "accounting-software-comparison"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "2f3f7b443bc4"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for a business operating across state lines. I found that while the software tools vary in ease of use, none of them prevent a user from charging the incorrect tax rate.

## What I did
- I simulated transactions between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax versus use tax based on specific state thresholds.
- I manually configured tax rules and fiscal positions to see how the software responded.
- I compared the ease of use and accuracy of the different platforms.

## Claims
- QuickBooks is the easiest tool because it automatically finds the tax rates.
  > "QuickBooks was the easiest, because it found the rates."
- ERPNext ignored the city in my rules and charged the wrong rate to a customer in California.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo took the first rule in the list that matched the criteria.
  > "Odoo takes the first rule in the list that matches."
- In ERPNext and Odoo I booked use tax with a journal entry.
  > "I booked use tax with a journal entry."
- QuickBooks charged 9% for the Stockton sale.
  > "QuickBooks charged 9% for Stockton."
- In Business Central I had to change the tax area by hand, because moving the address did not change it.
  > "That did not change its tax area, so I changed it by hand."

## Outcome
I concluded that while QuickBooks is the easiest to use, none of the four systems prevent me from charging the wrong tax.

## Caveats
This post is an example and does not constitute tax advice.
