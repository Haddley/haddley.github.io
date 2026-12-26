---
type: post
slug: accounting2
title: "Accounting Software for a Small Business, Part 2"
date: "2026-12-26"
builds_on: ["accounting1", "accounting3"]
topics: ["sales-tax-calculation", "accounting-software-configuration", "e-commerce-tax-rules"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "fc9ffa14c93d"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo calculate sales tax for a business selling to different locations. I found that each system handles shipping addresses and tax rules differently, which can lead to incorrect rates if not configured correctly.

## What I did
- I tested four different accounting packages to see how they select the correct sales tax.
- I configured specific tax rules and templates in ERPNext and Odoo.
- I adjusted settings in QuickBooks to handle shipping addresses.
- I identified specific configuration errors that caused incorrect tax calculations in each system.

## Claims
- QuickBooks uses the ship-to address to determine the tax rate.
  > "QuickBooks looks up the rate for the ship-to address on the invoice."
- ERPNext charged the wrong rate because my county rule took priority over my city rule.
  > "My county rule beat my city rule, so ERPNext charged 7.75% and not 8.9%."
- Odoo used the customer address and required manual entry for pickups.
  > "It uses the customer's address, so I set the pickup by hand on the invoice."
- Business Central failed to charge tax on one invoice because of an incorrect start date.
  > "Business Central charged no tax on the first Decatur invoice, because I had typed the wrong start date for the rate."
- ERPNext and Odoo initially charged the wrong rate because I set a default.
  > "ERPNext and Odoo charged every customer the Atlanta rate at first, because I had made it the default."
- I would check the tax on the first invoice to each new location.
  > "So I would check the tax on the first invoice to each new place."

## Outcome
I determined that each software package requires specific configurations to correctly handle multi-state sales tax. I concluded that I must verify the tax on the first invoice to any new location.

## Caveats
This post is an example and not tax advice.
