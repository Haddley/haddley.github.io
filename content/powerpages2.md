---
title: "Power Pages"
part: 2
description: "View, create, and edit orders"
date: "2024-12-20"
categories: ["Business Central","Power Platform"]
tags: "power-pages, orders, business-central, portal"
slug: "powerpages2"
image: "/assets/images/powerpages2/posts-meta.svg"
---



I extended the Power Pages Customer Portal to allow customers to view, create, and edit their own Customer Orders.

:::brain-power Before you read on
A customer creates an order on a website and presses Submit. What should the customer see next, and how would the site know that the order belongs to that customer's company?
:::

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.20.16am-2136x846.webp)
*I created a new table*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.20.37am-2136x1097.webp)
*I set the table name to Customer Order*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.23.19am-2136x1094.webp)
*I updated the Name column to be an Autonumber*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.24.44am-2136x1099.webp)
*I added a Requested Delivery Date column*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.24.58am-2136x1099.webp)
*I set the Time zone adjustment property of the Requested Delivery Date column*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.26.25am-2136x1104.webp)
*I added an Account (Customer) column*

:::no-dumb-questions
**Q: Why did I make the Name column an Autonumber?**

A: A customer should not have to invent a name for an order. An autonumber gives each Customer Order a number automatically.

**Q: What does the Read, Update, Create and Delete permission do?**

A: It lets customers who are signed in see, change, add and remove Customer Order rows through the portal. I gave it to the Authenticated Users role.
:::

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.28.02am-2136x1094.webp)
*I created a Portal Active Customer Orders view*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.28.57am-2136x1010.webp)
*I added the Account and Requested Delivery Date columns to the view*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.30.05am-2136x1101.webp)
*I created a Portal Customer Order Main Form form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.32.05am-2136x1100.webp)
*I created a Customer Orders page*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.32.34am-2136x1100.webp)
*Authenticated Users only*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.33.25am-2136x1101.webp)
*I added h1 text and a new List*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.34.05am-2136x1100.webp)
*I created the Active Customer Orders List based on the Customer Order table*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.34.52am-2136x1096.webp)
*I create a table permission allowing customers to view their Customer Orders*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.37.35am-2136x1100.webp)
*I selected the Read, Update, Create and Delete permissions and Authenticated Users*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.45.34am-2136x1003.webp)
*I updated the Portal Customer Order Main Form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.51.04am-2136x902.webp)
*I tested the Customer Orders page*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.51.44am-2136x1100.webp)
*I added a New Customer Order page*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.52.15am-2136x956.webp)
*I added h1 text and a Form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.53.58am-2136x1100.webp)
*I created a New Customer Order (Power Pages/Basic) form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.54.08am-2136x1100.webp)
*The contents entered into the New Customer Order form will be used to create a new order*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.54.23am-2136x943.webp)
*On submit, the user is redirected to the Customer Orders form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.54.31am-2136x913.webp)
*I disabled CAPTCHA*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.54.43am-2136x856.webp)
*I disabled form filling assistance*

![](assets/images/powerpages2/screenshot-2024-12-15-at-7.55.08am-2136x1096.webp)
*I set the New Customer Order page's permissions*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.11.10am-2136x1103.webp)
*I updated the Customer Orders Create a new record list action*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.11.36am-2136x861.webp)
*I clicked the Create button*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.12.01am-2136x1094.webp)
*I selected a Requested Delivery Date and clicked the Submit button*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.12.40am-2136x721.webp)
*I could not see the new Customer Order*

:::pencil Where did the order go?
I created a Customer Order and pressed Submit, but the new order was not listed on the portal. When I opened it in a Customer Orders app, the order was there, and its Account value was not set. Why might the portal not have listed it?

:::answer
The portal list shows a customer's own orders, so an order with no Account has nothing to match. The next step fixes that. I added Basic Form Metadata that saves the current portal user's company name into the Account column, and the second order that I created had its Account set.
:::
:::

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.13.27am-2136x889.webp)
*I created a Customer Orders app*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.14.09am-2136x1101.webp)
*I added the Customer Order table*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.14.20am-2136x1101.webp)
*I saved the changes and clicked the Back button*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.15.19am-2136x673.webp)
*I selected the Customer Orders app and clicked the Play menu item*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.15.48am-2136x430.webp)
*I could see the new Customer Order*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.16.42am-2136x715.webp)
*I switched to the Portal Active Customer Orders view*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.16.56am-2136x451.webp)
*The Account value was not set*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.17.21am-2136x918.webp)
*I selected the New Customer Order (Basic) form. I clicked the + New Basic Form Metadata button*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.17.47am-2136x910.webp)
*I selected type Attribute and Attribute Logical Name Account*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.18.24am-2136x979.webp)
*I clicked the Save Value On Save checkbox and selected the Current Portal User | Company Name value*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.18.44am-2136x883.webp)
*The Basic Form Metadata details appeared in the grid*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.19.06am-2136x917.webp)
*I scrolled to the right hand side of the grid*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.19.28am-2136x1099.webp)
*I added a second Customer Order*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.19.51am-2136x1100.webp)
*The Account Value was set*

:::under-the-hood Basic Form Metadata
Form metadata adds extra behaviour to a Power Pages form. I added an attribute entry for the Account column, ticked Save Value On Save, and chose Current Portal User and Company Name. When a customer submits the form, the portal fills in the Account for them, so they never have to choose it.
:::

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.21.13am-2136x1099.webp)
*I added an Edit Customer Order page*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.21.52am-2136x1100.webp)
*I added h1 text and a Form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.22.21am-2136x966.webp)
*I created an Edit Customer Order (Power Pages/Basic) Form*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.22.33am-2136x864.webp)
*This form allows users to update an existing Customer Order*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.22.47am-2136x888.webp)
*On submit, the user is redirected to the Customer Orders page*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.22.57am-2136x853.webp)
*I disabled CAPTCHA*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.23.05am-2136x884.webp)
*I disabled form filling assistance*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.23.25am-2136x1097.webp)
*I set page permissions to Authenticated Users*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.23.54am-2136x1100.webp)
*I updated the Customer Order's Edit record action*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.24.27am-2136x686.webp)
*I clicked the edit button*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.10.53pm-2136x792.webp)
*I updated the Requested Delivery Date and clicked the Submit button. Notice that when I clicked the edit button the edit page's url includes the id of the order 14b67e1a... (the value of the hadd_customerorderid field).*

![](assets/images/powerpages2/screenshot-2024-12-15-at-8.24.56am-2136x703.webp)
*The Customer Order was updated*

![](assets/images/powerpages2/screenshot-2024-12-20-at-4.58.12pm-2136x926.webp)
*I wanted user to be redirected from the New Customer Order page directly to the Edit Customer Order page. I updated the New Customer Order's On submit value.*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.02.55pm-2136x725.webp)
*I reviewed the Customer Order table*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.37.02pm-2136x1091.webp)
*I reviewed the Customer Order (hadd_customerorderId) column*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.30.13pm-2136x869.webp)
*I reviewed the Customer Orders*

![](assets/images/powerpages2/screenshot-2024-12-20-at-4.59.06pm-2136x770.webp)
*I updated the New Customer Order Basic Form*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.05.00pm-2136x1096.webp)
*I navigated to the On Success Settings tab. I added ...Parameter Name id and ...Attribute Logical Name hadd_customerorderid*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.06.02pm-2136x732.webp)
*I created a new Customer Order and clicked Submit*

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.06.13pm-2136x735.webp)
*I was redirected to the Edit Customer page*

:::no-dumb-questions
**Q: How does the Edit page know which order to show?**

A: The edit page's URL includes the id of the order. I wanted the New Customer Order form to send the user straight to the Edit page, so on its On Success settings I passed a parameter named id from the hadd_customerorderid attribute of the order that had just been created.
:::

:::test-drive Try it yourself
1. Create a New Customer Order page with a basic form, and submit an order.
2. Add Basic Form Metadata that saves the current portal user's company into the Account column.
3. Create another order, and check that it appears in the portal list.
4. Edit the order, and check that Submit returns you to the list.
:::

:::bullet-points Recap
- The portal now lets customers view, create and edit their own Customer Orders.
- New orders had no Account until Basic Form Metadata saved the current user's company.
- Passing the order's id on success took the user straight to the Edit page.
- Table permissions gave Authenticated Users the access that the pages needed.
:::

![](assets/images/powerpages2/screenshot-2024-12-20-at-5.06.23pm-2136x777.webp)
*I clicked Submit on the Edit Page and was redirected to the Customer Orders page*
