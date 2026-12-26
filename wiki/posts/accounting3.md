---
type: post
slug: accounting3
title: "Accounting Software for a Small Business, Part 3"
date: "2026-12-26"
builds_on: ["accounting1"]
topics: ["sales-tax-calculation", "use-tax-accounting", "economic-nexus", "multi-state-commerce"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "5be0dc8c9b18"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for transactions between Georgia and California. I found that while the software varies in ease of use, none of the systems prevent a user from charging the incorrect tax rate.

## What I did
- I performed transactions between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax based on different business sizes and thresholds.
- I manually configured tax rules and fiscal positions to simulate specific regional requirements.
- I recorded use tax using both bill lines and journal entries across the platforms.

## Claims
- QuickBooks is the easiest tool because it automatically finds the tax rates.
  > "QuickBooks was the easiest, because it found the rates."
- ERPNext ignored the city in my rules and charged the wrong rate to a customer in California.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo takes the first rule in the list that matches the criteria.
  > "Odoo takes the first rule in the list that matches."
- I booked use tax with a journal entry in both ERPNext and Odoo.
  > "In these runs I booked use tax in ERPNext and Odoo with journal entries."
- QuickBooks did not ask how much my business sells.
  > "It did not ask how much my business sells."
- None of the four systems stopped me from charging the wrong tax.
  > "None of the four stopped me from charging the wrong tax."

## Outcome
I concluded that while some systems automate rate lookups better than others, the responsibility to verify and apply the correct tax remains with the user.

## Caveats
I did not run the scenario where a supplier in another state charges tax on a bill.
