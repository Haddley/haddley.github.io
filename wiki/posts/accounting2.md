---
type: post
slug: accounting2
title: "Accounting Software and US Sales Tax for a Small Business (Part 2)"
date: "2026-12-26"
part: 2
builds_on: ["accounting1", "accounting3"]
topics: ["sales-tax-calculation", "accounting-software-comparison", "tax-rule-configuration"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "47c89b33d71b"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo calculate sales tax for a business selling to different locations. I found that each system requires specific configurations to correctly identify the tax rate based on the shipping destination.

## What I did
- I tested four different accounting packages to see how they select the correct sales tax.
- I configured QuickBooks to use shipping addresses to determine the tax rate.
- I created tax templates and rules in ERPNext to match specific locations.
- I set up fiscal positions and tax areas in Odoo and Business Central.
- I identified and corrected configuration errors that caused incorrect tax calculations.

## Claims
- QuickBooks uses the ship-to address to determine the tax rate.
  > "QuickBooks looks up the rate for the ship-to address on the invoice."
- ERPNext uses a rule priority system to select the correct tax rate.
  > "My county rule beat my city rule, so ERPNext charged 7.75% and not 8.9%."
- Odoo uses fiscal positions to match a state or a range of ZIP codes.
  > "A fiscal position can match a state or a range of ZIP codes, but not a city or a county."
- Business Central uses tax areas to determine the rate for each customer.
  > "I made a tax area for each rate and chose one for each customer."
- A mistake in the setup did not give a warning in any package.
  > "A mistake in the setup did not give a warning in any package."
- Business Central charged no tax on the first Decatur invoice because of an incorrect start date.
  > "Business Central charged no tax on the first Decatur invoice, because I had typed the wrong start date for the rate."

## Outcome
I determined that all four systems provide the expected tax rates once I implemented the specific configurations required by each platform.

## Caveats
This post is an example and does not constitute tax advice.
