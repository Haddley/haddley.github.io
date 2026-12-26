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
source_hash: "463d7cacae43"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for a business operating across state lines. I found that while some systems automate rate lookups, none of the systems prevent a user from charging the incorrect tax.

## What I did
- I simulated transactions between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax versus use tax based on specific state thresholds.
- I manually configured tax rules and fiscal positions to see how the software responded.
- I compared the ease of use and accuracy of the different platforms.

## Claims
- QuickBooks automatically calculated the correct tax rate for a sale in Stockton.
  > "QuickBooks charged 9% for Stockton."
- I manually entered the tax rates for the other three systems.
  > "In the other three I typed them."
- ERPNext ignored the city in my rules and applied the wrong rate to a California customer.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo charged California's default rate on a sale to Georgia.
  > "A sale to Georgia also got California's 7.25%."
- QuickBooks was the easiest tool because it found the rates automatically.
  > "QuickBooks was the easiest, because it found the rates."
- None of the four systems prevented me from charging the wrong tax.
  > "None of the four stopped me from charging the wrong tax."

## Outcome
I concluded that while QuickBooks is the easiest for finding rates, the user remains responsible for knowing where they must collect tax.

## Caveats
This post is an example and does not constitute tax advice.
