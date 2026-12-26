---
type: post
slug: accounting2
title: "Accounting Software for a Small Business, Part 2"
date: "2026-12-26"
builds_on: ["accounting1", "accounting3"]
topics: ["sales-tax-calculation", "accounting-software-comparison", "tax-rule-configuration"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "a43bae1fe36d"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo calculate sales tax for a business selling to different locations. I found that each system requires specific configurations to correctly identify the tax rate based on shipping addresses and rules.

## What I did
- I tested four different accounting packages to see how they select the correct sales tax.
- I configured tax rules and templates in ERPNext and Odoo.
- I configured tax areas in Business Central.
- I adjusted settings in QuickBooks to ensure it recognized shipping addresses.
- I identified and corrected configuration errors in each system.

## Claims
- QuickBooks uses the ship-to address to determine the tax rate.
  > "QuickBooks looks up the rate for the ship-to address on the invoice."
- ERPNext charged the wrong rate on my first pickup, because my county rule beat my city rule.
  > "My county rule beat my city rule, so ERPNext charged 7.75% and not 8.9%."
- Odoo uses fiscal positions to select the correct tax rate.
  > "I made a tax for each rate, and fiscal positions that choose one."
- Business Central uses tax areas to determine the rate.
  > "I made a tax area for each rate and chose one for each customer."
- I made a mistake in the setup that did not trigger a warning in any package.
  > "A mistake in the setup did not give a warning in any package."
- Business Central failed to charge tax on one invoice because of an incorrect date.
  > "Business Central charged no tax on the first Decatur invoice, because I had typed the wrong start date for the rate."

## Outcome
I determined that all four systems provided the expected tax rates after I implemented the necessary configurations. I also identified specific ways each system handles missing addresses or rule priorities.

## Caveats
This post is an example and does not constitute tax advice.
