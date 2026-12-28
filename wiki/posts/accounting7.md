---
type: post
slug: accounting7
title: "Accounting Software for a Mid-Size Business (Part 3)"
date: "2026-12-27"
part: 3
builds_on: ["accounting5", "accounting6"]
topics: ["inter-company-accounting", "consolidated-reporting", "inventory-management", "software-evaluation"]
tools: ["ERPNext", "Odoo", "Business Central"]
status: current
checked: "2026-12-28"
source_hash: "55906e4c396c"
generated_by: gemma4:12b
---

**Summary.** I tested how ERPNext, Odoo, and Business Central handle consolidated reporting for a business with multiple locations. I found that while ERPNext and Business Central successfully tracked inter-company sales, they did not automatically eliminate those internal transactions from the combined reports.

## What I did
- I simulated a sale of goods from a Georgia company to a California company.
- I reported the transactions for both entities in ERPNext, Odoo, and Business Central.
- I implemented manual workarounds in ERPNext and Business Central to remove internal transaction figures from consolidated reports.
- I evaluated the limitations of the free Odoo Community edition regarding financial statements.

## Claims
- ERPNext and Business Central both successfully processed the sale between the two companies.
  > "**The short answer:** ERPNext and Business Central carried a sale from one company to the other."
- I used a group company and a third company to remove internal figures in ERPNext.
  > "**ERPNext:** I put both companies under a group company, and posted the removal in one more company under the same group."
- I created a third company and used a manual journal to handle eliminations in Business Central.
  > "**Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal."
- The free version of Odoo lacks the necessary reporting and consolidation features.
  > "**Odoo:** my free Community copy had no financial statements."
- I did not test the paid version of Odoo.
  > "Odoo's comparison of editions puts its accounting reports and consolidation in the paid Enterprise edition, which I did not try."
- I did not run any of the systems with real volume or for a full month.
  > "I did not run any of the three for a real month, or with real volumes."

## Outcome
I concluded that ERPNext is the most cost-effective option if internal staff can manage it, while Business Central is a viable option if a partner is available for setup.

## Caveats
I did not test these systems with real business volumes or for a full month of operations.
