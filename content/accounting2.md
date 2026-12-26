---
title: "Accounting Software and US Sales Tax for a Small Business"
part: 2
description: "The Atlanta business from Part 1 sells to customers in other places, and I check which sales tax QuickBooks Online, Business Central, ERPNext and Odoo charge"
date: "2026-12-26"
categories: ["Business Central"]
tags: "accounting, sales-tax, quickbooks-online, odoo, erpnext"
hidden: false
slug: "accounting2"
image: "/assets/images/accounting2/poster.svg"
---

In [Part 1](/posts/accounting1/) a made-up business in Atlanta sold to one customer, also in Atlanta. In this part it sells to customers in other places. I wanted to see how each package picks the right sales tax.

This is an example and not tax advice.

## The results

All four gave the tax that I expected, after some fixes that I describe below.

In Georgia the rate depends on where the buyer receives the goods. The rates are from the Georgia Department of Revenue's [rate chart](https://dor.georgia.gov/document/document/general-rate-chart-effective-october-1-2026-through-december-31-2026/download). Each sale is 10 units at 15.00, so 150.00. For example, 8.9% tax on 150.00 is 13.35.

| Sale | Rate | QuickBooks | ERPNext | Odoo | Business Central |
|---|---|---|---|---|---|
| Delivered in Atlanta | 8.9% | 13.35 | 13.35 | 13.35 | 13.35 |
| Delivered in Decatur | 8% | 12.00 | 12.00 | 12.00 | 12.00 |
| Delivered in Sandy Springs | 7.75% | 11.63 | 11.62 | 11.63 | 11.63 |
| A Decatur customer collects from my shop | 8.9% | 13.35 | 13.35 | 13.35 | 13.35 |
| Delivered in Tennessee | No Georgia tax | 0.00 | 0.00 | 0.00 | 0.00 |
| To a reseller with a resale certificate (Form ST-5) | No tax | 0.00 | 0.00 | 0.00 | 0.00 |
| Delivered in Atlanta, plus 10.00 for delivery | 8.9% of 160.00 | 14.24 | 14.24 | 14.24 | 14.24 |

The one cent for Sandy Springs is rounding, because the exact figure is 11.625.

**Why does Tennessee get nothing?** My Atlanta business has no presence there. Such a seller has to register for Tennessee tax only once it [makes $100,000 or more in sales to Tennessee customers](https://revenue.support.tn.gov/hc/en-us/articles/360057677332-RS-1-Sales-Threshold-for-Out-of-State-Dealers). Exempt sales count towards that, and sales for resale do not. I assumed that mine are below it. My customer may owe Tennessee use tax.

## QuickBooks Online

I did not set up any rates. QuickBooks looks up the rate for the ship-to address on the invoice. If there is no ship-to address, it uses the address of the business.

I saw this with the customer in Sandy Springs. With only a billing address on the invoice, QuickBooks charged 8.90%, which is the Atlanta rate. When I clicked **Add shipping info**, it changed to 7.75%.

Here is why. Georgia taxes a sale at the place where the buyer receives the goods:

![](assets/images/accounting2/where-received.svg)
*The same 150.00 sale, delivered, collected, and delivered with only a billing address*

A billing address says where to send the bill, not where the goods go. With no ship-to address, QuickBooks behaved as if the customer had collected from my shop. I was delivering, so 8.90% was wrong: on 150.00 I would have charged 13.35 and not 11.63.

:::watch-it Keep the ship-to address on
QuickBooks fills in the ship-to address only while **Settings > Sales > Shipping** is on. Clicking **Remove shipping info** on one invoice turns that setting off for every new invoice. I did this for the customer who was collecting from my shop, and the next invoice had no ship-to address. For a pickup, leave shipping on and type the shop's address as the ship-to.
:::

I marked the reseller as tax exempt on the customer form. For Tennessee, QuickBooks showed "No tax agency" and charged nothing.

## ERPNext

I made a tax template for each rate, and tax rules that choose one. A rule can match the city, county or state of the ship-to address.

My first pickup was wrong. My county rule beat my city rule, so ERPNext charged 7.75% and not 8.9%. I changed the priority of the rules.

:::watch-it Tick the shipping address
ERPNext reads the city only from an address that is ticked as a shipping address. In [Part 3](/posts/accounting3/) I missed the tick, and every rule matched.
:::

![](assets/images/accounting2/erpnext-eight-cases.jpg)
*The invoices in ERPNext. The top seven are the sales in the table.*

## Odoo

I made a tax for each rate, and fiscal positions that choose one. A fiscal position can match a state or a range of ZIP codes, but not a city or a county. It uses the customer's address, so I set the pickup by hand on the invoice.

![](assets/images/accounting2/odoo-eight-cases.jpg)
*The invoices in Odoo. INV/2026/00007 to 00013 are the sales in the table.*

## Business Central

Business Central does not look at the address. I made a tax area for each rate and chose one for each customer. For the pickup I changed it on the invoice. For Tennessee and the reseller I switched off **Tax Liable**.

![](assets/images/accounting2/bc-eight-dekalb.jpg)
*The Decatur invoice in Business Central, with the tax area DEKALB8*

## Check the first invoice

A mistake in the setup did not give a warning in any package.

- ERPNext and Odoo charged every customer the Atlanta rate at first, because I had made it the default. After I removed the default in ERPNext, a customer with a ticked shipping address and no matching rule got no tax.
- Business Central charged no tax on the first Decatur invoice, because I had typed the wrong start date for the rate.
- QuickBooks charged the Atlanta rate when the ship-to address was missing.

So I would check the tax on the first invoice to each new place.

## What I have not tested

- QuickBooks' rates for more than these three places in Georgia.
- Add-ons that look up rates for ERPNext, Odoo and Business Central.

Next, in [Part 3](/posts/accounting3/), I sell and buy between Georgia and California. [Part 4](/posts/accounting4/) looks at what each package costs.
