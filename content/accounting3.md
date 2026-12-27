---
title: "Accounting Software and US Sales Tax for a Small Business"
part: 3
description: "I sold and bought between Georgia and California in QuickBooks Online, Business Central, ERPNext and Odoo, and checked which sales tax and use tax each one handled"
date: "2026-12-26"
categories: ["Business Central"]
tags: "accounting, sales-tax, use-tax, quickbooks-online, odoo, erpnext"
hidden: false
slug: "accounting3"
image: "/assets/images/accounting3/poster.svg"
---

In [Part 1](/posts/accounting1/) a made-up business in Atlanta traded mostly with people in Atlanta. In this part I sell and buy between Georgia and California, in QuickBooks Online, Business Central, ERPNext and Odoo.

This is an example and not tax advice.

## The scenarios

Scenario 1 is in Part 1. These are the other three.

| # | My business | My customer | My suppliers |
|---|---|---|---|
| 2 | Sacramento, California | Stockton, California | Sacramento and Nashville, Tennessee |
| 3 | Atlanta, Georgia | Stockton, California | Sacramento and Nashville |
| 4 | Sacramento, California | Atlanta, Georgia | Atlanta and Nashville |

## What should happen to the tax

:::brain-power
My Atlanta business posts a box of goods to a customer in California. Which state should get sales tax, if either?
:::

The answer depends on how much I sell there.

![](assets/images/accounting3/across-the-line.svg)
*My Atlanta business selling to California, and buying from it*

### Selling inside California

The [base rate](https://cdtfa.ca.gov/taxes-and-fees/know-your-rate.htm) is 7.25%, and cities and counties add district taxes. A business that sells more than $500,000 a year in California [charges the rate where the goods are delivered](https://cdtfa.ca.gov/formspubs/pub105/special-situations.htm). In Stockton that is 9%, on the state's [rate list](https://cdtfa.ca.gov/taxes-and-fees/rates.aspx), which also gives 8.75% for Sacramento.

I assumed that my California business was that big. A smaller business with nothing in Stockton [may charge 7.25%](https://cdtfa.ca.gov/formspubs/pub105/special-situations.htm), and the customer then generally owes the rest.

### Selling to the other state

If I have no presence in a state, I collect its tax only once my sales there pass a threshold, in this year or last year:

- **California:** [more than $500,000](https://cdtfa.ca.gov/industry/wayfair/).
- **Georgia:** [more than $100,000, or 200 or more sales](https://dor.georgia.gov/document/document-sut-pb/sut-2019-02/download).

Below the threshold I charge nothing, and my customer may owe use tax. Over it, I register and charge the customer's rate.

### Buying from the other state

If the supplier does not charge tax, I owe [use tax](https://cdtfa.ca.gov/taxes-and-fees/use-tax/) at my own rate: 8.9% in Atlanta and 8.75% in Sacramento. I assumed that no supplier in the other state charged tax.

:::fireside-chat Two taxes that look alike
**Sales tax:** The seller adds me to the invoice and pays me to the state.

**Use tax:** I turn up when the seller did not charge you.

**Sales tax:** So you are a second tax on the same thing?

**Use tax:** No. I stand in for you. The buyer pays me to their own state.

**Sales tax:** And whose rate do we use?

**Use tax:** For both of us here, the rate where the buyer receives the goods.
:::

### The numbers to expect

| Scenario | Sale of 150.00, below the threshold | Sale of 150.00, over it | Use tax on a bill of 56.50 |
|---|---|---|---|
| 2 | Does not apply, as I am in California | 13.50 | 4.94 on the Nashville bill |
| 3 | 0.00 | 13.50 | 5.03 on each bill |
| 4 | 0.00 | 13.35 | 4.94 on each bill |

In scenario 2 the Sacramento supplier charged the 4.94 on its own bill.

All four charged the expected sales tax rate, although ERPNext and Odoo needed the fixes described below. In Business Central the sale in scenario 4 was a 1,928.00 chair, taxed at 171.59.

The cents in this post follow each state's rounding rule. [Georgia](https://www.law.cornell.edu/regulations/georgia/Ga-Comp-R-Regs-R-560-12-1-.05) rounds up when the third decimal is more than 4, and [California](https://cdtfa.ca.gov/lawguides/vol1/sutr/1700.html) rounds half a cent or more up. So 56.50 at 8.9%, which is 5.0285, becomes 5.03.

:::pencil Sharpen your pencil
My Atlanta business has nothing in California and sells less than the threshold there.

1. I sell 300.00 of goods to a customer in Stockton (9%). How much tax is on my invoice?
2. I buy 100.00 of paper from a Nashville supplier that charges no tax. How much use tax do I owe in Atlanta (8.9%)?
3. My California sales pass the threshold and I register. What is the tax on the next 300.00 sale to Stockton?

:::answer
1. 0.00. The customer may owe use tax.
2. 8.90, to Georgia.
3. 27.00, to California.
:::
:::

### Delivery charges

Georgia taxes them. California [does not](https://cdtfa.ca.gov/formspubs/pub100/applying-sales-tax.htm), if a carrier delivers, I show the delivery charge separately on the invoice, and I charge no more than it cost. I tried this only in QuickBooks, which did not tax delivery in California.

## QuickBooks Online

I changed the sample company's address and typed no rates. QuickBooks charged 9% for Stockton.

![](assets/images/accounting3/qbo-stockton-invoice.jpg)
*QuickBooks charged the Stockton rate*

It did not ask how much my business sells. It collects tax for a state while that state's tax agency is active.

To test a sale below the threshold, I made the other state's agency inactive. That takes effect the next day. The invoice then showed no tax and a warning, and I could still save it.

![](assets/images/accounting3/qbo-cannot-calculate.jpg)
*With no agency for Georgia, QuickBooks could not calculate the tax*

QuickBooks also has an **Economic nexus** page, which lists each state and whether I have met its threshold. I did not check the figures that it uses.

For scenarios 3 and 4 I did not enter the supplier bills. In scenario 2 QuickBooks recorded what I typed, and I booked the use tax with a journal entry.

## Business Central

I moved the company's address. That did not change its tax area, so I changed it by hand. I typed in each new rate.

A sale takes its tax area from the customer. A purchase takes it from my company, even when the supplier's card says something else. That gives the right use tax.

![](assets/images/accounting3/bc-stockton-invoice.jpg)
*Business Central charged 13.50, which is 9% of 150.00*

For a sale below the threshold I switched off **Tax Liable** on the invoice. Nothing warned me if I left it on. Use tax was one step again: I ticked **Use Tax** on the bill line.

## ERPNext

I added a tax template and a tax rule for each new place. A sale with no matching rule had no tax. I booked use tax with a journal entry.

:::watch-it Tick the shipping address
My Stockton customer's address was not ticked as a shipping address. ERPNext then ignored the city in my rules, and charged the Atlanta rate to a customer in California.
:::

## Odoo

I created a second company for California, with its state. Odoo set 7.25% as its default tax.

- A sale to Stockton got 10.88 and not 13.50. I added a fiscal position for the Stockton ZIP code at 9%.
- A sale to Georgia also got California's 7.25%. A sale that leaves the state needs its own rule with no tax.
- My rule for the Atlanta ZIP code did nothing until I moved it above my rule for the whole of Georgia. Odoo takes the first rule in the list that matches.

I booked use tax with a journal entry.

## What I took from this

In these runs I booked use tax in ERPNext and Odoo with journal entries. Both can also work it out on the bill, as [Part 1](/posts/accounting1/) now shows.

| | QuickBooks | Business Central | ERPNext | Odoo |
|---|---|---|---|---|
| Finds the rate | By itself | I typed it | I typed it | I typed it, apart from the state default |
| Sale below the threshold | No active agency | Tax Liable off | No matching rule | A no-tax rule |
| Use tax | Journal entry | Tick on the bill | A tax on the bill | A tax on the bill |

QuickBooks was the easiest, because it found the rates. None of the four stopped me from charging the wrong tax. I still have to know where I must collect.

:::bullet-points
- Across a state line, I collect tax once I have a presence there or pass its threshold.
- If a supplier charges me no tax on goods for my own use, I owe use tax.
- QuickBooks finds the rates. In the other three I typed them.
- Check the tax on the first invoice to each new place.
:::

## What I have not tested

- A supplier in the other state that does charge tax. I expect its bill to work like Dogwood's in [Part 1](/posts/accounting1/), but I did not run it.
- Filing a return in either state.

Next, in [Part 4](/posts/accounting4/), I look at what each package costs.
