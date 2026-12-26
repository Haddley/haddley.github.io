---
type: post
slug: accounting3
title: "Accounting Software and US Sales Tax for a Small Business (Part 3)"
date: "2026-12-26"
part: 3
builds_on: ["accounting1"]
topics: ["sales-tax", "use-tax", "economic-nexus", "accounting-software-comparison"]
tools: ["QuickBooks Online", "Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "9434157813d1"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for transactions between Georgia and California. I found that while the software tools vary in ease of use, none of them prevent a user from charging the incorrect tax rate.

## What I did
- I simulated sales and purchases between Georgia and California across four different accounting platforms.
- I tested how each system handles tax thresholds and economic nexus.
- I manually configured tax rules and fiscal positions to match specific state requirements.
- I compared the ease of use and accuracy of the different software systems.

## Claims
- QuickBooks is the easiest tool because it automatically finds the correct tax rates.
  > "QuickBooks was the easiest, because it found the rates."
- ERPNext ignored the city in my rules and charged the wrong rate to a customer in California.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo takes the first rule in the list that matches the criteria.
  > "Odoo takes the first rule in the list that matches."
- I booked use tax with a journal entry in ERPNext and Odoo.
  > "In these runs I booked use tax in ERPNext and Odoo with journal entries."
- QuickBooks did not tax delivery in California when I tested it.
  > "I tried this only in QuickBooks, which did not tax delivery in California."
- None of the four systems stopped me from charging the wrong tax.
  > "None of the four stopped me from charging the wrong tax."

## Outcome
I concluded that while some systems automate more of the process than others, the user remains responsible for knowing where they must collect tax.

## Caveats
I did not run the test for a supplier in another state that does charge tax.
