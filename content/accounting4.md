---
title: "Accounting Software for a Small Business, Part 4"
description: "What QuickBooks Online, Business Central, ERPNext and Odoo would cost each month for my small made-up business, and what the licence price leaves out"
date: "2026-12-27"
categories: ["Business Central"]
tags: "accounting, pricing, quickbooks-online, odoo, erpnext"
hidden: false
slug: "accounting4"
image: "/assets/images/accounting4/poster.svg"
---

In [Part 1](/posts/accounting1/), [Part 2](/posts/accounting2/) and [Part 3](/posts/accounting3/) I set up sales tax in four accounting packages. In this part I work out what each one would cost.

The prices are in US dollars. I looked them up on 27 December 2026. They change, so check them before you buy.

## Who needs to sign in

My made-up business has six people, but only three use the books:

- me, the owner
- a bookkeeper who works for me
- an outside accountant

It sells goods, so I also price it with stock tracking. My tests in the first three parts did not track stock.

## The price each month

| | QuickBooks Online | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| With stock tracking | 140.00 (Plus) | 160.00 | 10.00 or more | 62.20 |
| Without stock tracking | 85.00 (Essentials) | 160.00 | 10.00 or more | 0.00 or 62.20 |
| With stock tracking, for a year | 1,680.00 | 1,920.00 | 120.00 or more | 746.40 |

These are list prices for the software only. I left out offers for new customers.

How I got each figure:

- **QuickBooks:** [Intuit's price list](https://quickbooks.intuit.com/pricing/) gives Essentials for 3 users and Plus for 5 users, each with accountant access on top. Stock tracking needs [Plus or Advanced](https://quickbooks.intuit.com/learn-support/en-us/help-article/inventory-management/set-track-inventory-quickbooks-online/L22FZLBGN_US_en_US), or an extra add-on that I did not price.
- **Business Central:** [Essentials is 80.00 a user each month](https://www.microsoft.com/en-us/dynamics-365/products/business-central/pricing), paid yearly. I count two users. The accountant can have a free [External Accountant licence](https://learn.microsoft.com/dynamics365/business-central/finance-accounting#inviting-a-third-party-accountant-to-your-business-central).
- **ERPNext:** the software is free. I priced hosting by [Frappe](https://frappe.io/cloud/sites), the company that makes it, from 10.00 a month for one site, however many users. I did not test whether the smallest plan is big enough.
- **Odoo:** the [Standard plan](https://www.odoo.com/pricing) is 31.10 a user each month, paid yearly. I count two users. The accountant is free on Odoo Online if [their firm is registered with Odoo](https://www.odoo.com/documentation/20.0/applications/finance/accounting.html), and costs another 31.10 if not. Odoo shows prices in local currency, and I did not see the US dollar figure on the price page myself.

:::watch-it
Odoo also has a free plan for one app. Without stock tracking, the Accounting app might be enough. I did not try it. My Odoo tests used the free Community edition on my own computer, which had no balance sheet.
:::

## What the licence leaves out

The licence is only part of the cost.

| | QuickBooks Online | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Hosting | Included | Included | The monthly price above | Included on Odoo Online |
| Support | I did not check | Not from the price above. I would pay a partner | I did not find which plans include it | [Email support is included](https://www.odoo.com/pricing) |
| Help to set it up | Not priced | Not priced | Not priced | Not priced |
| Tax rates | Found for me | I typed them | I typed them | I typed them, mostly |

I did not price help with setting up for any of the four. It could easily cost more than the software.

Business Central is bought [through a Microsoft partner](https://learn.microsoft.com/dynamics365/business-central/dev-itpro/deployment/licensing). In my tests it also took the most finding. The **Use Tax** column, for example, was hidden.

ERPNext is the cheapest on paper. I ran it on my own computer, which cost nothing, but then I am the one who updates it and keeps backups.

## Filing the tax return

Filing on the [Georgia Tax Center](https://dor.georgia.gov/taxes/sales-use-tax) website is free, whichever package I use.

QuickBooks can also file for me. Intuit's Georgia page gives [40.00 for each filing](https://quickbooks.intuit.com/accounting/sales-tax/calculator/georgia/), and its help page says that I [need a subscription called Sales Tax Essentials](https://quickbooks.intuit.com/learn-support/en-us/help-article/state-taxes/faq-filing-taxes/L7id93G7F_US_en_US). I did not find the price of that subscription. Filing each month would be at least 480.00 a year. I have not used it.

## Which I would choose

For this business:

- **QuickBooks**, if I want the least work. It costs more than Odoo or ERPNext, but it found the tax rates.
- **Odoo**, if I want to pay less and do not mind typing the rates in.
- **ERPNext**, if someone is happy to look after it.
- **Business Central**, if I expected to need things that the business does not need today: a second company that sells to the first, stock in two warehouses, an approval before a bill is paid, or profit shown by department. I have since tested those four jobs. ERPNext did them all, although I had to build the approval step myself. The free edition of Odoo handled the warehouses and the departments, but I had to enter the second company's bill by hand, and I found no approval step for a bill. Business Central cost the most here, before paying a partner.

This is my judgement from a small test with made-up data. I did not run any of the four for a real month.
