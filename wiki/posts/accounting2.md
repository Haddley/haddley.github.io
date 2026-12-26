---
type: post
slug: accounting2
title: "Accounting Software for a Small Business, Part 2"
date: "2026-12-26"
builds_on: ["accounting1", "accounting3"]
topics: ["sales-tax-calculation", "accounting-software-comparison", "e-commerce-tax-rules", "software-configuration"]
tools: ["QuickBooks Online", "Microsoft Dynamics 365 Business Central", "ERPNext", "Odoo"]
status: current
checked: "2026-12-26"
source_hash: "49eaf2d15510"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo calculate sales tax for a business selling to different locations. I found that each system requires specific configurations to correctly identify the appropriate tax rates based on shipping addresses and rules.

## What I did
- I tested four different accounting packages to see how they select the correct sales tax.
- I configured tax templates, rules, and fiscal positions for ERPNext and Odoo.
- I adjusted settings in QuickBooks to manage ship-to address logic.
- I identified and corrected configuration errors in each system to ensure accurate tax calculations.

## Claims
- All four systems provided the expected tax rates after I implemented specific fixes.
  > "All four gave the tax that I expected, after some fixes that I describe below."
- QuickBooks uses the ship-to address to determine the tax rate.
  > "QuickBooks looks up the rate for the ship-to address on the invoice."
- ERPNext charged the incorrect rate because my county rule took priority over my city rule.
  > "My county rule beat my city rule, so ERPNext charged 7.75% and not 8.9%."
- Business Central failed to charge tax on one invoice because I entered the wrong start date.
  > "Business Central charged no tax on the first Decatur invoice, because I had typed the wrong start date for the rate."
- Odoo and ERPNext initially charged the default Atlanta rate for every customer.
  > "ERPNext and Odoo charged every customer the Atlanta rate at first, because I had made it the default."
- QuickBooks charged the Atlanta rate when the ship-to address was missing.
  > "QuickBooks charged the Atlanta rate when the ship-to address was missing."

## Outcome
I determined that each software package requires unique configuration steps to handle multi-state sales tax correctly. I successfully configured all four systems to produce the expected tax amounts.

## Caveats
I did not check whether Tennessee would expect any tax.
