---
title: "Accounting Software for a Mid-Size Business"
part: 1
description: "I worked out the cost of goods sold, moved stock between two warehouses and corrected a stock count in ERPNext, Odoo and Business Central"
date: "2026-12-27"
categories: ["Business Central"]
tags: "accounting, inventory, business-central, odoo, erpnext"
hidden: false
slug: "accounting5"
image: "/assets/images/accounting5/poster.svg"
---

In [the small business series](/posts/accounting1/) I compared four accounting packages on sales tax. Here the same made-up business has grown: two companies, two warehouses, 25 staff, and about eight people who use the books.

I ran the same eight jobs in three packages: ERPNext, Odoo and Business Central. This part covers the three stock jobs.

**The short answer:** all three gave the right figures. Odoo needed one setting before a stock count showed up as a loss.

- I used ERPNext 16 and the free Community edition of Odoo 20 on my own computer, and a Business Central sandbox.
- I drove ERPNext and Odoo through their APIs, which means by script. I used the screens in Business Central. So I cannot say which screens are easier.
- I did not test QuickBooks here.

## Cost of goods sold

I made two items, one for each costing method. For each one, I bought 10 units at 10.00, then 10 more at 12.00, and sold 15. I worked out the answers by hand first.

| Costing method | Cost of goods sold | Stock left |
|---|---|---|
| First in, first out | 10 × 10.00 + 5 × 12.00 = 160.00 | 60.00 |
| Average | 15 × 11.00 = 165.00 | 55.00 |

All three matched, with both methods.

:::watch-it
Business Central booked 165.00 for the first in, first out item at first, and then added a 5.00 correction. The final figure was right, but I would check that the cost adjustment has run before I trust a report.
:::

## Moving stock between warehouses

I moved all the remaining units, worth 115.00, to the second warehouse. The total value should not change.

| | ERPNext | Odoo | Business Central |
|---|---|---|---|
| How I moved it | Stock Entry, Material Transfer | Internal transfer | Item Reclassification Journal |
| Value before and after | 115.00 | 115.00 | 115.00 |
| New ledger entries | None | None | None |

I did not test goods that are still in transit, or freight added to the cost.

## Counting the stock

I counted 4 units of each item where the books said 5. The stock should fall from 115.00 to 92.00, and the missing 23.00 should show as a cost.

| | ERPNext | Odoo | Business Central |
|---|---|---|---|
| How I entered the count | Stock Reconciliation | Inventory adjustment | Physical Inventory Journal |
| Stock value after | 92.00 | 92.00 | 92.00 |
| Ledger after | 92.00 | **115.00, not changed** | 23.00 taken out |
| The 23.00 went to | Stock Adjustment | Nowhere yet | Cost of Materials |

![](assets/images/accounting5/erpnext-stock-count.jpg)
*My script entered a count of 4 and 4 in ERPNext, which showed a difference of 23.00 against Stock Adjustment*

![](assets/images/accounting5/business-central-count-entries.jpg)
*I posted the count in Business Central, which took out one unit of each item, at 12.00 and 11.00*

### The Odoo setting

In my Odoo database the "Inventory adjustment" location had no Loss Account. Without one, the count changed the stock but not the ledger. The difference reached the ledger only when I posted a stock closing entry, and it went to an asset account, not a cost.

I set the Loss Account to Cost of Goods Sold and counted again. Each count then posted at once, and the loss reduced the profit.

![](assets/images/accounting5/odoo-loss-account.jpg)
*The Inventory adjustment location in Odoo, after my script set its Loss Account to Cost of Goods Sold*

:::bullet-points
- Costing: all three were right.
- Transfers: all three kept the value the same.
- Counts: in Odoo, set the Loss Account before the first count.
:::

In [Part 2](/posts/accounting6/) I look at departments, approvals and locking a month.
