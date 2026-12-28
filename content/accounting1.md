---
title: "Accounting Software and US Sales Tax for a Small Business"
part: 1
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
- Only QuickBooks knew the local rates. It worked out the rate from the address. In the other three I typed each rate in.
- Business Central, ERPNext and Odoo can work out use tax on the bill. QuickBooks did not, in my test. Use tax is the tax I pay myself when a supplier does not charge it.

This is an example and not tax advice.

## The scenarios

The tax depends on where the business, the customer and the suppliers are. I tried four combinations.

| # | My business | My customer | My suppliers | Where to read it |
|---|---|---|---|---|
| 1 | Georgia | Georgia | Georgia and Tennessee | This post |
| 2 | California | California | California and Tennessee | [Part 3](/posts/accounting3/) |
| 3 | Georgia | California | California and Tennessee | [Part 3](/posts/accounting3/) |
| 4 | California | Georgia | Georgia and Tennessee | [Part 3](/posts/accounting3/) |

## The business in scenario 1

The business is made up. It has six people and sells goods from one location. In scenarios 1 and 3 it is at 100 Marietta Street NW, Atlanta, Georgia. In scenarios 2 and 4 it is at 500 Capitol Mall, Sacramento, California. The customers and suppliers are made up too.

The rest of this post is about scenario 1.

| Who | Where | What they do |
|---|---|---|
| My business | 100 Marietta Street NW, Atlanta, GA 30303 | Sells goods, and receives the goods that it buys here |
| Peachtree Joinery, the customer | 120 Peachtree Street NE, Atlanta, GA 30303 | Buys goods for its own use, delivered to this address |
| Dogwood Office Supply | 75 Piedmont Avenue NE, Atlanta, GA 30303 | Supplies me and charges Georgia sales tax |
| Cumberland Paper Co. | 300 Union Street, Nashville, TN 37201 | Supplies me and does not charge Georgia tax, because it sells too little into Georgia to have to |
| Georgia Furniture Resale, a second customer | 200 Peachtree Street NW, Atlanta, GA 30303 | Buys goods to sell them again |

Peachtree Joinery uses what it buys, so I charge it tax. Georgia Furniture Resale sells on what it buys, which is different.

Why does Cumberland not charge Georgia tax? I assumed that it has no shop, staff or stock in Georgia, and that it delivers only a little to Georgia. Such a seller has to collect the tax only once its deliveries into Georgia, in this year or last year, pass [either of two limits](https://dor.georgia.gov/document/document-sut-pb/sut-2019-02/download): more than $100,000, or 200 or more sales. Cumberland is under both.

## What should happen to the tax

There are three everyday cases where tax is due. In each one the tax ends up with the state, and what changes is who pays it over. A fourth case, with no tax, comes further down.

![](assets/images/accounting1/who-pays-the-tax.svg)
*The price in blue and the tax in yellow, in three transactions*

- **I sell something.** I add the tax to the invoice. It is not my income. I hold it until I pay the state.
- **I buy from a supplier that charges tax.** I pay the supplier, and the supplier pays the state. The tax is part of my cost.
- **I buy from a supplier that does not charge tax.** I pay the tax to the state myself. This is called [use tax](https://dor.georgia.gov/taxes/sales-use-tax/what-subject-sales-and-use-tax). It is also part of my cost.

All of it goes to the state on one return, including the local part. The state [passes that on](https://dor.georgia.gov/local-government-services) to counties, cities, school systems and MARTA, the Atlanta transit system.

The rate depends on where the buyer receives the goods. For a delivery in the City of Atlanta it is 8.9%, from the Georgia Department of Revenue's [rate chart](https://dor.georgia.gov/document/document/general-rate-chart-effective-october-1-2026-through-december-31-2026/download). I [report and pay](https://dor.georgia.gov/taxes/business-taxes/sales-use-tax/file-pay) by the 20th of the next month.

Many countries outside the USA have VAT or GST instead, and a registered business there usually claims back the tax on what it buys. With Georgia sales tax, I do not claim it back. That is general US practice, although I did not find a Georgia page that says so.

## Setting up the tax

### QuickBooks Online

I used Intuit's Test Drive sample company and changed its address to Atlanta. I did not type a rate anywhere. QuickBooks holds the rates itself, and showed 8.90% on the invoice.

| What decides the rate | |
|---|---|
| The customer's ship-to address | Used when the invoice has one |
| My business address | Used only when there is no ship-to address |
| The state's tax agency | QuickBooks charges a state's tax only while its agency is active |

It did not work out use tax. I saved a bill of 56.50 from a supplier that charged no tax, and the Georgia return stayed at 0.00. Intuit says that [use tax can be added when filing the return](https://quickbooks.intuit.com/learn-support/en-us/help-article/state-taxes/faq-filing-taxes/L7id93G7F_US_en_US) through its paid filing service, which I have not tried. [Part 2](/posts/accounting2/) shows what happens when the ship-to address is missing.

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

I created the customer, invoiced 10 units and recorded the payment. The sum is:

| | |
|---|---|
| 10 units at 15.00 | 150.00 |
| Sales tax, 8.9% of 150.00 | 13.35 |
| Invoice total | 163.35 |

All four invoices came to 163.35.

![](assets/images/accounting1/bc-invoice.jpg)
*The Business Central invoice before I posted it*

Two things surprised me:

- Odoo at first labelled the tax "Tax 15%" in the invoice totals, although it charged 8.9%. My new tax had gone into a tax group with that name. I moved it to a new group called Sales Tax, under **Advanced Options** on the tax.
- Business Central took off a 2% payment discount by itself. The customer paid 160.08, the 3.27 went to a discount account, and the tax stayed at 13.35.

## A supplier that charges tax

Dogwood's bill is 56.50 plus 5.03 of tax.

- **QuickBooks** has no tax line on a bill. I entered 61.53 as one expense.
- **Business Central** worked out the 5.03 and added it to the expense. I had to change the tax group on the line, because the Office Supplies account defaults to NONTAXABLE.
- **ERPNext** added a 6% purchase tax by default. I replaced it with 8.9%, booked to an expense account that I had made.
- **Odoo** needed a second tax for purchases, also booked to an expense account.

![](assets/images/accounting1/bc-purchase-invoice.jpg)
*The bill in Business Central: 56.50, tax of 5.03 and a total of 61.53*

## A supplier that does not charge tax

Cumberland's bill is 56.50, and I owe the 5.03 of use tax. In QuickBooks I entered the bill and then made a journal entry for the use tax by hand.

In another test run, I did this on the bill itself. A second line added 5.03 to Office Expenses, and a third line took 5.03 to GA Use Tax Payable, so the bill stayed at 56.50. I still worked out the 5.03 myself.

The other three can do it on the bill. Each booked the 5.03 as a cost and as tax that I owe, and I still owed the supplier 56.50.

- **ERPNext:** a purchase tax template with two 8.9% rows. One row is **Add**, to a cost account. The other is **Deduct**, to the use tax account.
- **Odoo:** a purchase tax of 8.9% with two tax lines, 100% to a cost account and -100% to the tax that I owe.

I set up and tested those two with a script, not on the screen.

In Business Central I ticked **Use Tax** on the bill line. It took some finding:

1. The **Use Tax** column is hidden. I added it with **Personalize**.
2. The bill has to be **Tax Liable**, even though the supplier charges nothing.
3. The tax group must not have **Expense/Capitalize** ticked, which is the setting that Dogwood's bill needs. I used a different group with the same rate. A real business should make one for use tax.

## A customer that sells the goods again

Georgia Furniture Resale is a made-up shop that buys goods from me to sell them on. It gives me a signed [resale certificate](https://dor.georgia.gov/taxes/business-taxes/sales-use-tax/nontaxable-sales) (Form ST-5), which I keep on file. I charge it no tax, because the tax is charged later, when it sells to its own customer.

I sold it the same 10 units. All four packages charged 0.00.

| Package | How I told it not to charge tax |
|---|---|
| QuickBooks | I marked the customer as tax exempt, with the reason Resale and the note "ST-5 on file" |
| Business Central | I switched off **Tax Liable** on the customer and typed "ST-5 on file" as the exemption number |
| ERPNext | I gave the customer a tax category, and a tax rule for that category with a "no tax" template |
| Odoo | I set a fiscal position with no tax on the customer |

No package checked the certificate. That is my job.

## What each package booked

| | QuickBooks | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Tax on my sale | Georgia Department of Revenue Payable, an account it made itself | The tax jurisdiction's account. I did not open the ledger entry | The tax account that I made | The tax account that I made |
| Tax a supplier charged | Inside the expense | Inside the expense | A separate expense account | A separate expense account |
| Use tax | My journal entry | Booked with the bill | Booked with the bill | Booked with the bill |

QuickBooks and ERPNext each gave me a trial balance and a balance sheet that balanced.

![](assets/images/accounting1/qbo-balance-sheet.jpg)
*The QuickBooks balance sheet, with 13.35 owed to the Georgia Department of Revenue*

![](assets/images/accounting1/erpnext-trial-balance.jpg)
*The ERPNext trial balance, with the 13.35 of sales tax*

My Odoo install has only the Invoicing app, which has neither report. I could check single invoices with **Journal Items**. In Business Central I ran only the tax report below.

## The tax reports

The return needs the tax for each county and city, so I ran what each package has.

| | QuickBooks | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Report | Sales tax liability report | Sales Taxes Collected | Sales Register | None found |
| Split by rate or place | Yes, by state, county, city and district | Yes, by tax jurisdiction | Yes, a column for each tax account | |
| Sales with no tax | One column for nontaxable and exempt | Exempt and nontaxable columns | No column of their own | |
| Use tax | Not added from my bill | Included, when switched on | Not in this report | |

![](assets/images/accounting1/qbo-sales-tax-report.jpg)
*The QuickBooks report for three sales: Atlanta, Sandy Springs (which Part 2 covers) and the reseller*

The QuickBooks report comes from a fresh copy of the sample company. It shows 24.98, which is 13.35 for Atlanta plus 11.63 for Sandy Springs. The reseller's 150.00 is in the nontaxable column. The return summary gave a due date of 20 January 2027.

:::watch-it Set the filing frequency
QuickBooks showed nothing due until I gave the Georgia agency a filing frequency and a start date.
:::

![](assets/images/accounting1/bc-sales-tax-report.jpg)
*Business Central's report for the Atlanta rate*

The ERPNext columns matched its ledger. For Odoo I added up the journal lines for each tax myself. This Business Central company also holds other test sales. That is why its report shows 738.25.

## How many steps

I counted each click and each typed entry for the first Atlanta sale and for the bill from the supplier that charges tax. Use tax and the reseller are not counted. For ERPNext and Odoo, the setup count also includes creating the product. The Business Central counts come from an earlier run with a larger sale.

Treat the numbers as a rough guide. Claude Code drove the browser, once in each package, and the counts include its wrong turns. Someone who knows the package would need fewer.

| | QuickBooks | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Set up the Georgia tax | 30 | 56 | 21, plus the account through the API | 26 |
| Create the customer | 13 | 18 | 17 | 18 |
| Invoice | 14 | 14 | 14 | 16 |
| Customer payment | 2 | 8 | 5 | 2 |
| Supplier bill and payment | 16 | 47 | 31 | 37 |
| **Total** | **75** | **143** | **88** | **99** |

## What I have not tested

- QuickBooks with a new company. The sample company already had sales tax switched on.
- Filing a return from any of these reports.
- Lowering the tax for a payment discount. Georgia leaves a cash discount out of the taxable price, but Business Central left the tax at 13.35. It has a setting called [Adjust for Payment Discount](https://learn.microsoft.com/dynamics365/business-central/localfunctionality/unitedstates/how-to-set-up-unrealized-sales-tax-and-sales-payment-discounts) on the tax jurisdiction, which I had not switched on and did not try.
- Two small districts in downtown Atlanta that have their own rows on the rate chart. I could not confirm that both Atlanta addresses are outside them.
- Bank feeds, reconciliation and correcting a paid invoice.
- Locking a period. [The mid-size series](/posts/accounting6/) tests that in three of the four packages.

Next, in [Part 2](/posts/accounting2/), the same business sells to customers in other places. [Part 4](/posts/accounting4/) looks at what each package costs.
