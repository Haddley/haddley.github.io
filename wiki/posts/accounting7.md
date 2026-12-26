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
checked: "2026-12-26"
source_hash: "95e827cee944"
generated_by: gemma4:12b
---

**Summary.** I tested how ERPNext, Odoo, and Business Central handle intercompany transactions between a Georgia and a California entity. I found that while the systems track the internal transfers, they do not automatically eliminate those internal figures from consolidated reports.

## What I did
- I simulated a sale of goods from a Georgia company to a California company.
- I reported the transactions in ERPNext, Odoo, and Business Central.
- I performed manual work to remove internal figures from consolidated reports in ERPNext and Business Central.
- I evaluated the features and costs of the paid versions of these platforms.

## Claims
- ERPNext and Business Central successfully tracked the sale between the two companies.
  > "**The short answer:** ERPNext and Business Central carried a sale from one company to the other."
- I used a third company in ERPNext to post the removal of internal figures.
  > "**ERPNext:** I put both companies under a group company, and posted the removal in one more company under the same group."
- I created a third company in Business Central to handle the consolidation and manual entries.
  > "**Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal."
- Microsoft states that removing these entries is a manual task.
  > "Microsoft says that removing these entries is a manual job."
- The free version of Odoo lacks the necessary financial statements and approval steps.
  > "I tested the free one, and it was missing the combined statements and the approval step that I wanted."
- I did not run any of the systems with real volumes or for a full month.
  > "I did not run any of the three for a real month, or with real volumes."

## Outcome
I concluded that ERPNext is the most cost-effective option if internal staff can manage it, while Business Central is viable if a partner is available for setup.

## Caveats
I did not test these systems with real business volumes or for a full month of operation.
