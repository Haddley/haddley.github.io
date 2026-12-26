---
title: "Accounting Software for a Small Business, Part 1"
description: "I did the same jobs in QuickBooks Online, Business Central, ERPNext and Odoo for a small business in Atlanta, and checked how each one worked out and booked the Georgia sales tax"
date: "2026-12-25"
categories: ["Business Central"]
tags: "accounting, sales-tax, quickbooks-online, odoo, erpnext"
hidden: false
slug: "accounting1"
image: "/assets/images/accounting1/poster.svg"
---

I did the same everyday jobs in four accounting packages: QuickBooks Online, Business Central, ERPNext and Odoo. Most of the differences were in sales tax.

**The short answer:**

- All four gave the tax that I expected, once I had set them up correctly.
- Only QuickBooks looked up the tax rate. In the other three I typed it in.
- Only Business Central worked out use tax. That is the tax I pay myself when a supplier does not charge it.

This is an example and not tax advice.

## The scenarios

The tax depends on where the business, the customer and the suppliers are. I tried four combinations.

| # | My business | My customer and suppliers | Where to read it |
|---|---|---|---|
| 1 | Georgia | Georgia, with one supplier in Tennessee | This post |
| 2 | California | California, with one supplier in another state | [Part 3](/posts/accounting3/) |
| 3 | Georgia | The same as scenario 2 | [Part 3](/posts/accounting3/) |
| 4 | California | The same as scenario 1 | [Part 3](/posts/accounting3/) |

## The business

The business is made up. It has six people and sells goods from one location in Atlanta. The suppliers are made up too.

| Who | Where | What they do |
|---|---|---|
| My business | 100 Marietta Street NW, Atlanta, GA 30303 | Sells goods, and receives the goods that it buys here |
| Peachtree Joinery, the customer | 120 Peachtree Street NE, Atlanta, GA 30303 | Buys goods for its own use, delivered to this address |
| Dogwood Office Supply | 75 Piedmont Avenue NE, Atlanta, GA 30303 | Supplies me and charges Georgia sales tax |
| Cumberland Paper Co. | 300 Union Street, Nashville, TN 37201 | Supplies me and does not charge Georgia tax |

## What should happen to the tax

There are three everyday cases. In each one the tax ends up with the state. What changes is who pays it over.

![](assets/images/accounting1/who-pays-the-tax.svg)
*The price in blue and the tax in yellow, in three transactions*

- **I sell something.** I add the tax to the invoice. It is not my income. I hold it until I pay the state.
- **I buy from a supplier that charges tax.** I pay the supplier, and the supplier pays the state. The tax is part of my cost.
- **I buy from a supplier that does not charge tax.** I pay the tax to the state myself. This is called [use tax](https://dor.georgia.gov/taxes/sales-use-tax/what-subject-sales-and-use-tax). It is also part of my cost.

The rate depends on where the buyer receives the goods. For a delivery in the City of Atlanta it is 8.9%, from the Georgia Department of Revenue's [rate chart](https://dor.georgia.gov/document/document/general-rate-chart-effective-october-1-2026-through-december-31-2026/download). I [report and pay](https://dor.georgia.gov/taxes/business-taxes/sales-use-tax/file-pay) by the 20th of the next month.

Unlike VAT or GST, I do not claim back the tax on my own purchases. That is general US practice, although I did not find a Georgia page that says so.

## Setting up the tax

### QuickBooks Online

I used Intuit's Test Drive sample company and changed its address to Atlanta. I did not type a rate. QuickBooks looked it up from the address and showed 8.90%. [Part 2](/posts/accounting2/) shows which address it uses.

![](assets/images/accounting1/qbo-invoice-taxable.jpg)
*QuickBooks showed Taxable (8.90%) on the invoice line*

### Business Central

1. I made a tax jurisdiction for Atlanta, at 8.9%.
2. I put it in a tax area called ATLANTA89.
3. I chose that area on the customer and switched on **Tax Liable**.
4. I chose it in **Company Information** too, because purchases take their tax area from there.

![](assets/images/accounting1/bc-tax-details.jpg)
*I entered 8.9% for the FURNITURE group and the SUPPLIES group*

### ERPNext

I made a tax account and a tax template at 8.9%. I could not add the account from the screens in this trial, so I used ERPNext's API.

![](assets/images/accounting1/erpnext-tax-template.jpg)
*The ERPNext template takes its rate from the new tax account*

### Odoo

I used the free Community edition. I made a tax at 8.9% and an account for it.

Odoo had given my company a generic 15% tax, because I had not entered its state when I created it. With the state entered, Odoo's code sets up 4% for Georgia. That leaves out the city and county tax, so I would still have to type 8.9%.

![](assets/images/accounting1/odoo-tax.jpg)
*In Odoo a tax is a short form with a percentage and an account*

## The invoice and the payment

I created the customer, invoiced 10 units and recorded the payment. QuickBooks, ERPNext and Odoo each came to 163.35. Business Central's sample chair has its own price, so its invoice was 1,928.00 plus 171.59 of tax.

![](assets/images/accounting1/bc-invoice.jpg)
*The Business Central invoice before I posted it*

Two things surprised me:

- Odoo labelled the tax "Tax 15%" in the invoice totals. That is the name of a tax group, not the rate.
- Business Central took off a 2% payment discount by itself.

## A supplier that charges tax

Dogwood's bill is 56.50 plus 5.03 of tax.

- **QuickBooks** has no tax line on a bill. I entered 61.53 as one expense.
- **Business Central** worked out the 5.03 and added it to the expense. I had to change the tax group on the line, because the Office Supplies account defaults to NONTAXABLE.
- **ERPNext** added a 6% purchase tax by default. I replaced it with 8.9%, booked to an expense account that I had made.
- **Odoo** needed a second tax for purchases, also booked to an expense account.

![](assets/images/accounting1/bc-purchase-invoice.jpg)
*The bill in Business Central: 56.50, tax of 5.03 and a total of 61.53*

## A supplier that does not charge tax

Cumberland's bill is 56.50, and I owe the 5.03 of use tax. In QuickBooks, ERPNext and Odoo I entered the bill and then made a journal entry for the use tax by hand.

Business Central did it in one step. I ticked **Use Tax** on the bill line. It booked the 5.03 as a cost and as tax that I owe, and I still owed the supplier 56.50. It took some finding:

1. The **Use Tax** column is hidden. I added it with **Personalize**.
2. The bill has to be **Tax Liable**, even though the supplier charges nothing.
3. The tax group must not have **Expense/Capitalize** ticked, which is the setting that Dogwood's bill needs. I used a different group with the same rate. A real business should make one for use tax.

## What each package booked

| | QuickBooks | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Tax on my sale | Georgia Department of Revenue Payable, an account it made itself | The tax jurisdiction's account. I did not open the ledger entry | The tax account that I made | The tax account that I made |
| Tax a supplier charged | Inside the expense | Inside the expense | A separate expense account | A separate expense account |
| Use tax | My journal entry | Booked with the bill | My journal entry | My journal entry |

QuickBooks and ERPNext each gave me a trial balance and a balance sheet that balanced.

![](assets/images/accounting1/qbo-balance-sheet.jpg)
*The QuickBooks balance sheet, with 13.35 owed to the Georgia Department of Revenue*

![](assets/images/accounting1/erpnext-trial-balance.jpg)
*The ERPNext trial balance, with the 13.35 of sales tax*

My Odoo install has only the Invoicing app, which has neither report. I could check single invoices with **Journal Items**. I did not rerun the reports in Business Central after setting the Georgia rate.

## How many steps

I counted each click and each typed entry for the first Atlanta sale and the first supplier bill.

| | QuickBooks | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Set up the Georgia tax | 30 | 56 | 21, plus the account through the API | 26 |
| Create the customer | 13 | 18 | 17 | 18 |
| Invoice | 14 | 14 | 14 | 16 |
| Customer payment | 2 | 8 | 5 | 2 |
| Supplier bill and payment | 16 | 47 | 31 | 37 |
| **Total** | **75** | **143** | **88** | **99** |

These are rough counts from one run, and they include my mistakes. Claude Code drove the browser, so they are higher than a practised person would need. The use tax is not counted.

## What I have not tested

- QuickBooks with a new company. The sample company already had sales tax switched on.
- The tax reports that would give me the figures for the return.
- Whether a payment discount lowers the tax. Georgia leaves a cash discount out of the taxable price, and Business Central gave a 2% discount. I did not check what it did with the tax.
- Two small districts in downtown Atlanta that have their own rows on the rate chart. I could not confirm that both Atlanta addresses are outside them.
- Bank feeds, reconciliation, correcting a paid invoice and locking a period.

Next, in [Part 2](/posts/accounting2/), the same business sells to customers in other places.
