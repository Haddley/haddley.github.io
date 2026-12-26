---
title: "Accounting Software for a Mid-Size Business, Part 3: Two Companies"
description: "I sold goods from my Georgia company to my California company and then reported both together in ERPNext, Odoo and Business Central"
date: "2026-12-27"
categories: ["Business Central"]
tags: "accounting, intercompany, consolidation, business-central, odoo, erpnext"
hidden: true
slug: "accounting7"
image: "/assets/images/accounting7/poster.svg"
---

The made-up business now has a company in Georgia and another in California. In [Part 1](/posts/accounting5/) and [Part 2](/posts/accounting6/) I tested one company at a time.

**The short answer:** ERPNext and Business Central carried a sale from one company to the other. No package took that sale back out of the combined report by itself.

## Selling to my own company

Georgia bought 10 units at 12.00 and sold them to California at 20.00. Both sets of books should show 200.00 owed, with no sales tax, because California will sell the goods again.

| | ERPNext | Odoo Community | Business Central |
|---|---|---|---|
| Both companies agree at 200.00 | Yes | Yes | Yes |
| California bill made from the Georgia invoice | Yes, one action | No, I entered it | Yes, send and then accept |
| Setup | Internal customer and supplier | Nothing special | Intercompany codes, a customer and a supplier in each |

I did not check what the paid edition of Odoo does here.

![](assets/images/accounting7/business-central-california-invoice.jpg)
*I posted the purchase invoice in my California company, which Business Central had made from the Georgia sale*

## Reporting both together

California has not sold the goods yet. Seen as one business, I have not sold anything: I moved my own stock. So the combined report has to remove four things.

| | Georgia | California | Remove | Together |
|---|---|---|---|---|
| Sales | 200.00 | 0 | −200.00 | 0 |
| Cost of goods sold | 120.00 | 0 | −120.00 | 0 |
| Owed to Georgia | 200.00 | | −200.00 | 0 |
| Owed by California | | 200.00 | −200.00 | 0 |
| Stock | 0 | 200.00 | −80.00 | 120.00 |

:::watch-it
The last row is easy to miss. California holds the goods at 200.00, but the business paid 120.00 for them. The 80.00 in between is profit that I have not made yet.
:::

| | ERPNext | Odoo Community | Business Central |
|---|---|---|---|
| Combined report | Built in | A list of journal entries | A third company and an import |
| Removed by itself | No | No | No |
| Removed by an entry that I typed | Yes | Yes, I added up the totals | Yes |

- **ERPNext:** I put both companies under a group company, and posted the removal in one more company under the same group. The report shows it in its own column.
- **Business Central:** I made a third company, added the two companies as business units, ran the import and posted a journal. The import has to be run again for each new period. Microsoft says that [removing these entries is a manual job](https://learn.microsoft.com/dynamics365/business-central/finance-consolidated-company-reporting#eliminate-repeated-transactions).
- **Odoo:** my free Community copy had no financial statements. [Odoo's comparison of editions](https://www.odoo.com/page/editions) puts its accounting reports and consolidation in the paid Enterprise edition, which I did not try.

![](assets/images/accounting7/erpnext-consolidated-statement.jpg)
*I ran the combined report in ERPNext. The S2 Eliminations column holds my removal. The other columns include earlier test entries, so their totals are larger than in my table above*

![](assets/images/accounting7/business-central-elimination-entries.jpg)
*I posted the removal as five lines in the third Business Central company*

In all three, somebody has to work out how much margin is still in stock.

## What it costs

These are list prices that I read on 27 December 2026. I count eight people who use the books. Check the prices before you buy.

| | ERPNext | Odoo | Business Central |
|---|---|---|---|
| Plan that covers two companies | Any | [Custom](https://www.odoo.com/pricing) | [Essentials](https://www.microsoft.com/en-us/dynamics-365/products/business-central/pricing) |
| List price | [Hosting from US$10 a month](https://frappe.io/cloud/sites) | CA$73 a user each month | US$80 a user each month |
| Eight users for a year | US$120 or more | CA$7,008 | US$7,680 |

- The Odoo page showed me Canadian dollars, so I have not converted them. The price is for yearly billing, before any first-year discount.
- The ERPNext figure is for hosting only. I did not test whether the smallest plan is big enough for eight people.
- Business Central has a free [licence for an outside accountant](https://learn.microsoft.com/dynamics365/business-central/finance-accounting#inviting-a-third-party-accountant-to-your-business-central).

None of these includes help with setting up, training or support from a partner. For a business of this size, that could cost more than the software.

## Which I would choose

- **Business Central**, if I wanted stock, approvals, departments and two companies in one product, and had a partner to set it up. It had the most to configure.
- **ERPNext**, if someone in the business was willing to look after it. It cost the least and needed the least work for two companies, but its approval workflow caught me out.
- **Odoo**, only after trying the Enterprise edition. I tested the free one, and it was missing the combined statements and the approval step that I wanted.

This is my judgement from small tests with made-up data. I did not run any of the three for a real month, or with real volumes.
