---
title: "Power Pages"
part: 3
description: "Customer Order Lines"
date: "2024-12-20"
categories: ["Business Central","Power Platform"]
tags: "power-pages, order-lines, business-central, portal"
slug: "powerpages3"
image: "/assets/images/powerpages3/posts-meta.svg"
---



I extended the Power Pages Customer Portal to support Customer Order Lines, allowing customers to add, edit, and delete individual items within their orders.

:::brain-power Before you read on
An order is usually a list of items and quantities. Where would the items come from, and what would join each line to its order?
:::

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.13.41pm-2136x888.webp)
*I created a new Table in the Solution*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.14.25pm-2136x1100.webp)
*I named the table Customer Order Lines*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.16.38pm-2136x1099.webp)
*I updated the Customer Order Lines | Name field*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.18.52pm-2136x1100.webp)
*I added an Order Lookup field. The Order Lookup column created a relationship between the Customer Order and the Customer Order Line tables*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.20.50pm-2136x812.webp)
*I added the Business Central Item Virtual Table*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.22.17pm-2136x1099.webp)
*I added an Item lookup column to the Customer Order Lines table*

:::no-dumb-questions
**Q: What does the Order Lookup column do?**

A: It creates a relationship between the Customer Order table and the Customer Order Lines table, so every line belongs to one order.

**Q: Why is the Item a lookup into a Business Central virtual table?**

A: The items are Business Central data. I added the Business Central Item virtual table, and the lookup lets a customer pick an item without copying the items into Dataverse.
:::

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.23.04pm-2136x1099.webp)
*I added a Whole Number Quantity column*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.28.07pm-2136x1101.webp)
*I created a view*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.29.50pm-2136x965.webp)
*I added the Item and Quantity columns to the Portal view*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.33.29pm-2136x1103.webp)
*I added a form to the Customer Order Line table*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.34.42pm-2136x873.webp)
*I added the Item and Quantity columns to the form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.36.16pm-2136x1103.webp)
*I added a Customer Order Lines Grid to the Customer Order table's Portal form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.36.41pm-2136x1097.webp)
*I unchecked the Hide label checkbox*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.38.00pm-2136x651.webp)
*I tested the add Customer Order Line form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.38.20pm-2136x953.webp)
*I was able to add a line to an order*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.47.43pm-2136x1103.webp)
*I created a New Customer Order Line page*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.04.41pm-2136x1101.webp)
*I added a New Customer Order Line Basic form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.50.43pm-2136x913.webp)
*I selected the Creates a new record option*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.51.29pm-2136x1100.webp)
*I selected redirect to the Edit Customer Order page*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.51.38pm-2136x914.webp)
*I deselected the CATCHA options*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.51.49pm-2136x949.webp)
*I deselected the AI form filling experience*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.52.05pm-2136x1101.webp)
*I reviewed the options*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.52.21pm-2136x1097.webp)
*I reviewed the table permissions*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.53.04pm-2136x552.webp)
*I clicked the Add child permission menu item*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.54.39pm-2136x1099.webp)
*I named the child permissions entry Customer Order Lines by Customer Order. The Customer Order Lines by Customer Order permission entry allows the logged in user to view any Customer Order Line that is related to a Customer Order they have access to. Account Customer Orders permissions provides the given users to only the rows/records that relate to their organization.*

![](assets/images/powerpages3/screenshot-2025-01-13-at-12.18.23pm-2136x1106.webp)
*The Append permission was added*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.31.34pm-2136x1099.webp)
*I added Read, Update, Create, Delete and Append permissions to the Account Customer Orders Table permissions entry, allowing users to create Customer Order Lines on existing Customer Orders*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.57.56pm-2136x920.webp)
*The Edit Customer Order form displayed a grid of related Customer Order Line records*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.58.07pm-2136x952.webp)
*I added a Basic Form Metadata entry*

![](assets/images/powerpages3/screenshot-2024-12-20-at-7.59.22pm-2136x1097.webp)
*This Basic Form Metadata entry configured the grid displayed on the Edit Customer Order form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-8.01.05pm-2136x1013.webp)
*A Create button appeared on the Customer Order form's grid*

![](assets/images/powerpages3/screenshot-2024-12-20-at-8.01.20pm-2136x1027.webp)
*I was not able to lookup Items*

:::watch-it A lookup needs its own permission
When I tried to add a line, I could not look up items. I added a Global table permission, which gives access to all rows in the table, and the lookup worked. A global permission is wide, so think about whether customers should see every item.
:::

![](assets/images/powerpages3/screenshot-2024-12-20-at-8.01.58pm-2136x1096.webp)
*I added a Global table permission. The Global table permission provides access to all rows/records in given table*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.08.03pm-2136x1022.webp)
*I updated the On Success Settings to ensure that the Customer Order's id would be passed*

![](assets/images/powerpages3/screenshot-2024-12-20-at-8.02.45pm-2136x995.webp)
*I selected a Customer Order Lines | Item*

![](assets/images/powerpages3/screenshot-2024-12-20-at-8.02.56pm-2136x1011.webp)
*I entered a Quantity and clicked the Submit button*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.37.48pm-2136x982.webp)
*I was redirected back to the Edit Customer Order page*

:::under-the-hood Passing the order id along
The New Customer Order Line page needs to know which order it is adding to. I updated the On Success settings so that the Customer Order's id would be passed, and the form then redirected to the Edit Customer Order page for that order. I did the same kind of redirect for the Edit Customer Order Line page.
:::

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.48.02pm-2136x1101.webp)
*I added an Edit Customer Order Line page*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.49.09pm-2136x1097.webp)
*I added a form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.01.15pm-2136x1096.webp)
*I named the new form Edit Customer Order Line*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.50.57pm-2136x1090.webp)
*The new form allows a user to update a Customer Order Line*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.51.14pm-2136x958.webp)
*On submit, the Edit Customer Order Line page redirects to the Edit Customer Order page*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.51.23pm-2136x991.webp)
*I cleared the CAPTCHA boxes*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.51.31pm-2136x927.webp)
*I disabled AI form filling*

![](assets/images/powerpages3/screenshot-2024-12-20-at-10.56.10pm-2136x1100.webp)
*I updated the On Success Setting of the Edit Customer Order Line form*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.11.48pm-2136x1030.webp)
*I added an Edit and a Delete menu item*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.13.00pm-2136x911.webp)
*I used the Edit button to update a Customer Order Line*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.13.13pm-2136x793.webp)
*I updated the Quantity*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.13.23pm-2136x927.webp)
*I was redirected to the Customer Order with the updated line displayed*

![](assets/images/powerpages3/screenshot-2024-12-20-at-11.14.29pm-2136x817.webp)
*Clicking Submit on the Customer Order page redirected me back to the Customer Orders list page*

![](assets/images/powerpages3/screenshot-2024-12-21-at-8.35.26am-2136x1099.webp)
*I added the related Item | Unit Price and Item | Based Unit of Measure columns to the Portal Active Customer Order Lines view*

![](assets/images/powerpages3/screenshot-2024-12-21-at-8.35.38am-2136x1094.webp)
*I refreshed the Edit Customer Order page*

:::test-drive Try it yourself
1. Add a Customer Order Lines table with an Order lookup, an Item lookup and a Quantity.
2. Add the lines grid to the order form, and a page to add a line.
3. Add a line, edit its quantity, and then delete it.
4. Check that each action sends you back to the order.
:::

:::bullet-points Recap
- Customer Order Lines belong to a Customer Order through a lookup relationship.
- An Item lookup into the Business Central virtual table lets customers choose items.
- Lines can be added, edited and deleted from the order page.
- Items and lookups needed table permissions before they worked.
:::
