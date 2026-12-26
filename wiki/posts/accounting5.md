---
type: post
slug: accounting5
title: "Accounting Software for a Mid-Size Business (Part 1)"
date: "2026-12-27"
part: 1
builds_on: ["accounting1", "accounting6"]
topics: ["cost-of-goods-sold", "inventory-management", "stock-transfers", "stock-counts"]
tools: ["ERPNext", "Odoo", "Business Central"]
status: current
checked: "2026-12-26"
source_hash: "64c6d4465033"
generated_by: gemma4:12b
---

**Summary.** I tested three different accounting packages to see how they handle cost of goods sold, stock transfers, and stock counts. All three systems produced the correct figures for these specific tasks.

## What I did
- I performed three stock jobs in ERPNext, Odoo, and Business Central.
- I calculated the cost of goods sold by hand before testing the software.
- I moved stock between two warehouses.
- I performed a stock count and adjusted the ledger.

## Claims
- All three systems produced the correct figures for the stock tasks.
  > "**The short answer:** all three gave the right figures."
- Business Central required a specific step to ensure the cost adjustment ran before trusting a report.
  > "The final figure was right, but I would check that the cost adjustment has run before I trust a report."
- The stock count in Business Central only updated the ledger after I posted a stock closing entry.
  > "The difference reached the ledger only when I posted a stock closing entry, and it went to an asset account, not a cost."
- I had to set the Loss Account to Cost of Goods Sold in Odoo before the first count.
  > "Counts: in Odoo, set the Loss Account before the first count."
- The total value of the stock did not change during the transfer between warehouses.
  > "Transfers: all three kept the value the same."

## Outcome
I concluded that all three systems correctly calculated costs and handled transfers, though they required different configurations for stock counts.

## Caveats
I did not test goods that are still in transit or freight added to the cost.
