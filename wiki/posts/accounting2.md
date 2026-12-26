---
type: post
slug: accounting2
title: "Accounting Software and US Sales Tax for a Small Business (Part 2)"
date: "2026-12-26"
part: 2
builds_on: ["accounting1", "accounting3"]
topics: ["sales-tax-calculation", "accounting-software-comparison", "multi-state-commerce", "software-configuration"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "1aa6f0f1726d"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo calculate sales tax for a business selling to different locations. I found that each system requires specific configurations to correctly identify the tax rate based on the shipping destination.

## What I did
- I tested how four different software packages determine the correct sales tax for various locations.
- I identified specific configuration errors in each system that led to incorrect tax calculations.
- I adjusted settings and rules in ERPNext, Odoo, and Business Central to ensure accuracy.
- I verified that all four systems provided the expected tax rates after I implemented the necessary fixes.

## Claims
- QuickBooks uses the ship-to address to determine the tax rate.
  > "QuickBooks looks up the rate for the ship-to address on the invoice."
- ERPNext requires a specific rule priority to correctly distinguish between city and county rates.
  > "I changed the priority of the rules."
- Odoo uses fiscal positions to select a tax based on state or ZIP code.
  > "A fiscal position can match a state or a range of ZIP codes, but not a city or a county."
- Business Central uses tax areas assigned to customers to determine the rate.
  > "I made a tax area for each rate and chose one for each customer."
- A mistake in the setup did not trigger a warning in any of the software packages.
  > "A mistake in the setup did not give a warning in any package."
- I would check the tax on the first invoice to each new location.
  > "So I would check the tax on the first invoice to each new place."

## Outcome
I determined that while all four systems can calculate the correct tax, they require different configuration methods to handle shipping addresses and regional rules.

## Caveats
This post is an example and does not constitute tax advice.
