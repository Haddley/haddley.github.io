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
source_hash: "7c1fd7f49962"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo handle sales tax and use tax for transactions between Georgia and California. I found that while the software tools vary in ease of use, none of them prevent a user from charging the incorrect tax rate.

## What I did
- I performed transactions between Georgia and California in four different accounting systems.
- I tested how each system handles sales tax versus use tax.
- I manually configured tax rules and fiscal positions to simulate different business sizes.
- I compared the accuracy and ease of use of the different platforms.

## Claims
- QuickBooks Online automatically finds the correct tax rates for different locations.
  > "QuickBooks was the easiest, because it found the rates."
- ERPNext ignored the city in my rules and applied the wrong rate to a California customer.
  > "ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California."
- Odoo applied the wrong tax rate to a sale in Georgia because of the rule order.
  > "A sale to Georgia also got California's 7.25%."
- I had to manually enter the tax rates for the other three systems.
  > "In the other three I typed them."
- None of the four systems prevented me from charging the wrong tax.
  > "None of the four stopped me from charging the wrong tax."
- I used journal entries to book use tax in ERPNext and Odoo.
  > "In these runs I booked use tax in ERPNext and Odoo with journal entries."

## Outcome
I concluded that while QuickBooks is the easiest for finding rates, all four systems require the user to be diligent to ensure the correct tax is collected.

## Caveats
This post is an example and does not constitute tax advice.
