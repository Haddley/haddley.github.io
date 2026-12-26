---
title: "Accounting Software for a Mid-Size Business"
part: 2
description: "I tested profit by department, approving a supplier bill, and locking a month in ERPNext, Odoo and Business Central"
date: "2026-12-27"
categories: ["Business Central"]
tags: "accounting, approvals, business-central, odoo, erpnext"
hidden: false
slug: "accounting6"
image: "/assets/images/accounting6/poster.svg"
---

In [Part 1](/posts/accounting5/) all three packages handled stock. This part is about control: once eight people use the books, I want to know who can do what.

**The short answer:** all three can do most of it, but the defaults are not enough. In each one I found something to switch on or tighten.

As in Part 1, I drove ERPNext and Odoo by script and used the screens in Business Central.

## Profit by department

I booked sales and expenses for a Retail and a Wholesale department, and one expense of 10 with no department. All three showed Retail 150, Wholesale 70 and the company 210.

All three also accepted the expense with no department. To stop that, I added a rule.

| | ERPNext | Odoo | Business Central |
|---|---|---|---|
| A department is called | Cost Center | Analytic account | Dimension value |
| The rule | Accounting Dimension Filter | Mandatory analytic plan | Default Dimension, "Code Mandatory" |
| Expense with no department | Refused | Refused | Refused |

![](assets/images/accounting6/erpnext-profit-by-department.jpg)
*I ran Profitability Analysis in ERPNext: Retail made 150 and Wholesale 70. The Main row holds my other test entries*

![](assets/images/accounting6/business-central-department-entries.jpg)
*I opened the entries in Business Central. The rent line with no Department Code is the expense of 10 that it accepted*

:::watch-it
Odoo checked the rule when I posted the way its screen buttons do. When my script posted without asking for the check, Odoo accepted the expense with no department. If other software posts into Odoo, I would test that.
:::

## Approving a bill

I entered a supplier bill for 500.00. It should not be possible to post or pay it until someone approves it.

| | ERPNext | Odoo Community | Business Central |
|---|---|---|---|
| What I used | A workflow that I built | User roles (I found no approval step) | The purchase invoice approval template |
| Unapproved bill refused | Yes, after a second change | Yes, for a Purchase-only user | Yes |
| Second person approved | Yes | A second user posted it | Not tested, I had one user |

Each had a catch.

- **ERPNext:** the workflow on its own did not work. The person who entered the bill submitted it directly, and ERPNext marked it Approved. I also had to remove their permission to submit. They could still pay the supplier in advance without naming the bill.
- **Odoo:** the Purchase-only user could not post or pay a bill, but could reset a posted bill to draft and change 500.00 to 5,000.00. It would then need posting again.
- **Business Central:** with one user, my own request was approved at once. A real second approver needs a second licensed user.

:::brain-power
Who enters bills in your business, and who pays them? Try to pay an unapproved bill as the first person. It is a quick test, and it found the gap in my ERPNext setup.
:::

## Who changed what

I changed a supplier's details and then looked for the old value.

- **ERPNext** and **Odoo** kept a history without any setup, in Odoo for the fields that it tracks.
- **Business Central** did not. Its change log was off. I switched it on and chose which tables to record. Changes made before that are not there.

In ERPNext, the Administrator role also has permission to delete history records. I did not try deleting one, but I would check who holds that role before relying on the history.

## Locking a month

I locked November, and then tried to post into it.

| | ERPNext | Odoo | Business Central |
|---|---|---|---|
| The setting | Accounts Frozen Till Date | Global Lock Date | Allow Posting From |
| New November entry | Refused | **Accepted, moved to today** | Refused |
| Undo an old November entry | Refused | Refused | Not tested |

Odoo did protect November, but it did not tell my script. A journal entry that I dated 20 November was posted with the date 27 December. A supplier bill kept its bill date and got a new accounting date. I did not try Odoo's other lock settings.

![](assets/images/accounting6/odoo-date-moved.jpg)
*I opened the history of an Odoo entry that I had dated 20 November. Odoo posted it on 27 December, and I cancelled it afterwards*

:::bullet-points
- Make the department compulsory, and then test it.
- Test approval as the person who is meant to be stopped.
- In Business Central, switch on the change log on the first day.
- In Odoo, check the date on anything posted after a lock.
:::

In [Part 3](/posts/accounting7/) the two companies trade with each other.
