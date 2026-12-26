---
type: post
slug: accounting3
title: "Accounting Software for a Small Business, Part 3"
date: "2026-12-26"
builds_on: ["accounting1"]
topics: ["sales-tax", "use-tax", "multi-state-commerce", "accounting-software-comparison"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "31142661cc29"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for transactions between Georgia and California. I found that while the software tools vary in ease of use, none of them prevent a user from charging the incorrect tax rate.

## What I did
- I performed transactions between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax versus use tax based on specific state thresholds.
- I manually configured tax rules and fiscal positions to simulate different business scenarios.
- I compared the ease of use and accuracy of the software for multi-state tax calculations.

## Claims
- QuickBooks is the easiest tool because it automatically finds the tax rates.
  > "QuickBooks was the easiest, because it found the rates."
- ERPNext ignored the city in my rules and charged the wrong rate to a customer in California.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo took the first rule in the list that matched the criteria.
  > "Odoo takes the first rule in the list that matches."
- I booked use tax with a journal entry in QuickBooks, ERPNext and Odoo. In Business Central I ticked Use Tax on the bill.
  > "I booked use tax with a journal entry."
- QuickBooks did not tax delivery in California when I tried it.
  > "I tried this only in QuickBooks, which did not tax delivery in California."
- None of the four systems stopped me from charging the wrong tax.
  > "None of the four stopped me from charging the wrong tax."

## Outcome
I concluded that while some software automates rate lookups better than others, the user remains responsible for ensuring the correct tax is applied.

## Caveats
This post is an example and does not constitute tax advice.
