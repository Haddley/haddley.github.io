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
checked: "2026-12-27"
source_hash: "2397626b92a1"
generated_by: gemma4:12b
---

**Summary.** I tested three different accounting packages to see how they handle stock movements, cost of goods sold, and stock counts. I found that all three systems produced the correct figures for these specific tasks.

## What I did
- I performed three specific stock jobs in ERPNext, Odoo, and Business Central.
- I calculated the cost of goods sold for items using two different costing methods.
- I moved stock between two warehouses to verify value consistency.
- I performed a stock count to correct inventory levels and adjust the ledger.

## Claims
- All three systems produced the correct figures for the stock jobs.
  > "**The short answer:** all three gave the right figures."
- Odoo required a specific setting to show a stock count as a loss.
  > "Odoo needed one setting before a stock count showed up as a loss."
- Business Central required a stock closing entry to move the difference to the ledger.
  > "The difference reached the ledger only when I posted a stock closing entry, and it went to an asset account, not a cost."
- The stock transfer did not change the total value of the items.
  > "Transfers: all three kept the value the same."
- I used the API for ERPNext and Odoo but used the screen for Business Central.
  > "I drove ERPNext and Odoo through their APIs, which means by script."

## Outcome
I concluded that all three systems correctly calculated costs and handled transfers, though they required different configurations for stock counts.

## Caveats
I did not test goods that are in transit or freight added to the cost.
