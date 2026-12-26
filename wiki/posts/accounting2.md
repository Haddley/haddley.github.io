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
source_hash: "eed1e77fe66a"
generated_by: gemma4:12b
---

**Summary.** I tested how QuickBooks Online, Business Central, ERPNext, and Odoo calculate sales tax for a business selling to different locations. I found that each system requires specific configurations to correctly identify the tax rate based on shipping addresses and local rules.

## What I did
- I tested four different accounting packages to see how they select the correct sales tax.
- I configured tax rules and templates in ERPNext and Odoo.
- I set up tax areas in Business Central.
- I adjusted settings in QuickBooks to handle shipping addresses and tax exemptions.
- I identified and corrected configuration errors in each system.

## Claims
- All four systems provided the expected tax rates after I implemented specific fixes.
  > "All four gave the tax that I expected, after some fixes that I describe below."
- QuickBooks uses the ship-to address to determine the tax rate.
  > "QuickBooks looks up the rate for the ship-to address on the invoice."
- ERPNext requires a ticked shipping address to read the city for tax rules.
  > "ERPNext reads the city only from an address that is ticked as a shipping address."
- Business Central uses tax areas to determine the rate for each customer.
  > "I made a tax area for each rate and chose one for each customer."
- I discovered that a mistake in the setup did not trigger a warning in any of the packages.
  > "A mistake in the setup did not give a warning in any package."
- Business Central failed to charge tax on one invoice because I entered the wrong start date.
  > "Business Central charged no tax on the first Decatur invoice, because I had typed the wrong start date for the rate."

## Outcome
I determined that each software package requires unique configuration steps to correctly calculate multi-state sales tax. I also identified specific edge cases where missing data or incorrect dates caused calculation errors.

## Caveats
This post is an example and does not constitute tax advice.
