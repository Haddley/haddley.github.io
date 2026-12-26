---
type: post
slug: accounting7
title: "Accounting Software for a Mid-Size Business (Part 3)"
date: "2026-12-27"
part: 3
builds_on: ["accounting5", "accounting6"]
topics: ["multi-company-accounting", "inter-company-transfers", "financial-consolidation", "software-evaluation"]
tools: ["ERPNext", "Odoo", "Business Central"]
status: current
checked: "2026-12-26"
source_hash: "32cbb3e5972a"
generated_by: gemma4:12b
---

**Summary.** I tested how ERPNext, Odoo, and Business Central handle consolidated reporting for a business with two locations. I found that while the systems track internal transfers, they do not automatically eliminate those internal transactions from combined reports.

## What I did
- I simulated a sale of goods from a Georgia company to a California company.
- I tested the reporting capabilities of ERPNext, Odoo, and Business Central.
- I implemented manual workarounds to remove internal transactions from consolidated reports.
- I evaluated the features and costs of each platform for a mid-sized business.

## Claims
- ERPNext and Business Central both recorded the sale between the two companies.
  > "**The short answer:** ERPNext and Business Central carried a sale from one company to the other."
- I used a group company and a specific column to handle the removal in ERPNext.
  > "**ERPNext:** I put both companies under a group company, and posted the removal in one more company under the same group."
- I created a third company and used a manual journal to handle eliminations in Business Central.
  > "**Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal."
- The free version of Odoo lacks the necessary financial statements for my needs.
  > "**Odoo:** my free Community copy had no financial statements."
- Business Central is the best choice if I require a partner for setup and specific features.
  > "**Business Central**, if I wanted stock, approvals, departments and two companies in one product, and had a partner to set it up."
- ERPNext is the best choice if someone in the business can manage the system.
  > "**ERPNext**, if someone in the business was willing to look after it."

## Outcome
I concluded that ERPNext is the most cost-effective option for two companies if internal staff can manage it, while Business Central is better for complex requirements with partner support.

## Caveats
I did not run any of the three systems for a real month or with real volumes.
