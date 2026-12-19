---
title: "Power Pages"
part: 1
description: "Sales Orders"
date: "2024-10-26"
categories: ["Business Central","Power Platform"]
tags: "power-pages, sales-orders, business-central, portal"
slug: "powerpages1"
image: "/assets/images/powerpages1/posts-meta.svg"
---

I used Microsoft Power Pages to build a Customer Portal for Dynamics 365 Business Central. Power Pages is a low-code platform for external-facing business websites, and the portal gives customers visibility into their Sales Orders.

:::brain-power Before you read on
A customer should be able to sign in to a website and see only their own company's sales orders. Where does the website get the orders from, and what decides which orders each customer is allowed to see?
:::

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.44.36pm-2136x1091.webp)
*I used Microsoft Power Pages to create a Customer Portal*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.28.37pm-2136x764.webp)
*I navigated to the Assisted Setup page in Business Central*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.29.00pm-2136x677.webp)
*I selected the Set up a connection to Dataverse link*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.29.13pm-2136x1122.webp)
*I enabled data synchronization and virtual tables*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.29.25pm-2136x1106.webp)
*I accepted the terms and conditions*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.29.40pm-2136x1126.webp)
*I selected the Developer Power Platform/Dataverse environment*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.30.09pm-2136x1122.webp)
*I signed in as a Power Platform administrator*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.38.42pm-2136x1211.webp)
*I clicked the Next button*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.48.44pm-2136x1207.webp)
*I clicked the Install Business Central Virtual Table app link*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.49.03pm-2136x1282.webp)
*I clicked the Get it now button*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.49.28pm-2136x1205.webp)
*I clicked the Get it now button*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.50.41pm-2136x1281.webp)
*I selected the Develop environment*

![](assets/images/powerpages1/screenshot-2024-10-26-at-2.50.55pm-2136x1205.webp)
*I checked the I agree boxes and clicked the Install button*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.11.49pm-2136x1208.webp)
*Business Central Virtual Table was installed*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.12.15pm-2136x1205.webp)
*I clicked the Review and enable virtual tables link*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.37.02pm-2136x1212.webp)
*I selected six Virtual Tables and clicked the Enable button*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.37.14pm-2136x328.webp)
*A job queue entry was created*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.39.28pm-2136x1208.webp)
*I navigated to the Dataverse Connection Setup page*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.39.56pm-2136x1204.webp)
*I clicked the Test Connection button*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.42.09pm-2136x653.webp)
*I navigated to the Contacts list*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.42.36pm-2136x1208.webp)
*Business Central sample data includes example Contacts*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.42.55pm-2136x550.webp)
*I navigated to the Customers list*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.44.39pm-2136x1209.webp)
*Business Central sample data includes example Customers and Vendors (Accounts).I started the Business Central to Dataverse synchronization process*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.45.06pm-2136x1207.webp)
*The Contacts table in the Develop environment was initially empty*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.53.44pm-2136x1208.webp)
*The Synchronization jobs copied Contact, Account and other details from Business Central to Dataverse*

![](assets/images/powerpages1/screenshot-2024-10-26-at-3.52.09pm-2136x1209.webp)
*After the sync. the Contacts table included Contacts (connected to Accounts)*

![](assets/images/powerpages1/screenshot-2024-10-26-at-4.02.35pm-2136x1206.webp)
*Customer and Vendor details were copied from Business Central to Dataverse*

:::no-dumb-questions
**Q: What is the difference between synchronization and virtual tables here?**

A: The synchronization jobs copied contacts, accounts and other details from Business Central into Dataverse, so those rows really exist there. The Sales Order tables are virtual, so Dataverse reads them from Business Central and keeps no copy. I used both in this post.

**Q: Why did I enable six virtual tables?**

A: The portal needs Business Central data such as sales orders and their lines. I chose six virtual tables in the Review and enable virtual tables step, and Business Central created a job queue entry for the work.
:::

## Sales Orders

I connected the Customer Portal to Business Central Sales Orders using virtual tables.

![](assets/images/powerpages1/screenshot-2024-10-26-at-4.13.38pm-2136x614.webp)
*I navigated to the Sales Orders list*

![](assets/images/powerpages1/screenshot-2024-10-26-at-4.14.06pm-2136x1038.webp)
*I reviewed the Sales Orders list*

![](assets/images/powerpages1/screenshot-2024-10-26-at-4.14.38pm-2136x1202.webp)
*I navigated to the Sales Order Virtual Table*

![](assets/images/powerpages1/screenshot-2024-10-26-at-4.15.23pm-2136x1209.webp)
*I was able to see the same records*

![](assets/images/powerpages1/screenshot-2024-10-26-at-4.22.42pm-2136x1165.webp)
*I added columns to the display*

## Solution

I created a Power Platform Solution

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.01.41pm-2136x1097.webp)
*I created a Customer Portal Solution*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.01.57pm-2136x789.webp)
*I navigated into the new solution*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.02.23pm-2136x1094.webp)
*I added the Sales Order and Sales Order Line tables*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.02.31pm-2136x641.webp)
*Two tables would be added to the solution*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.03.14pm-2136x873.webp)
*I added a Portal All Sales Orders view to the Sales Order table*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.15.37pm-2136x921.webp)
*I added a Portal All Sales Orders Lines view to the Sales Order Line table*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.16.43pm-2136x1094.webp)
*I added a Portal Sales Order Main Form to the Sales Order table*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.05.35pm-2136x888.webp)
*I added a Sales Orders application to the solution*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.06.05pm-2136x1087.webp)
*I added the Sales Order table to the Sales Orders application*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.07.14pm-2136x995.webp)
*I clicked the Play button*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.07.29pm-2136x918.webp)
*I selected a Sales Order*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.21.37pm-2136x1039.webp)
*I reviewed the Sales Order Lines associated with the selected Sales Order*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.41.59pm-2136x889.webp)
*I edited the Quantity, Unit Price, Invoiced Quantity and Amount Including Tax table columns*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.44.13pm-2136x1094.webp)
*I updated the number of Decimal places*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.50.22pm-2136x1035.webp)
*I reviewed the Sales Order Lines associated with the selected Sales Order*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.52.25pm-2136x1106.webp)
*I navigated to https://make.powerpages.microsoft.com/*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.53.35pm-2136x1097.webp)
*I selected web address https://haddleycustomerportal.powerappsportals.com/*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.54.01pm-2136x1093.webp)
*The new site was set up*

![](assets/images/powerpages1/screenshot-2024-12-14-at-8.58.18pm-2136x1096.webp)
*I added a Sales Orders page*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.00.06pm-2136x1096.webp)
*The Sales Orders page only shows when an authenticated user is logged in*

:::watch-it A public site does not mean public data
Later I set the site visibility to Public, but the Sales Orders page only shows to a signed-in user, and a table permission decides which rows that user can see. Check both the page and the table permissions, because the page alone does not protect the data.
:::

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.01.33pm-2136x1100.webp)
*I added an h1 Text component. I added a List component*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.02.29pm-2136x1096.webp)
*I selected the Sales Order table. I selected the Portal All Sales Orders view. I named the List All Sales Orders.*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.03.24pm-2136x1096.webp)
*I added permissions*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.04.05pm-2136x1099.webp)
*I added a table permission. The permission will allow users to see Sales Order rows that are associated with their company (Account).*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.05.07pm-2136x629.webp)
*I added a Synthetic Relation*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.05.51pm-2136x969.webp)
*The Synthetic Relation connects CRM Account records...*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.06.19pm-2136x964.webp)
*... to Sales Order records*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.06.53pm-2136x989.webp)
*I clicked Next*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.07.19pm-2136x981.webp)
*I selected the CRM Account | Account Name field*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.07.43pm-2136x1063.webp)
*I selected the Sales Order | customerName field*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.08.07pm-2136x1034.webp)
*I clicked Next*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.08.35pm-2136x1026.webp)
*I clicked the Finish button*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.09.34pm-2136x475.webp)
*I clicked Refresh to view the new Synthetic Relation*

:::under-the-hood The synthetic relation
A user should see only the sales orders that belong to their company. The Sales Order table does not have a real relationship with the CRM Account table, so I created a synthetic relation. It matches the account's Account Name field to the sales order's customerName field, and the table permission then uses it to limit the rows to the user's own company.
:::

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.10.21pm-2136x1099.webp)
*I updated the configuration of the Power Pages Authentication External Users Microsoft Entra Application*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.11.45pm-2136x1100.webp)
*I selected the new Synthetic Relation*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.13.17pm-2136x1103.webp)
*I added the Authenticated Users Role*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.13.52pm-2136x1096.webp)
*I clicked the Close button*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.18.00pm-2136x666.webp)
*I used the Edit site header button to update the site title*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.18.43pm-2136x1106.webp)
*I set the site title to Customer Portal*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.25.00pm-2136x565.webp)
*I updated the site Style*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.30.30pm-2136x876.webp)
*I set the site visibility to Public*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.21.16pm-2136x844.webp)
*I navigated to the Robert Townes Contact record*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.21.47pm-2136x648.webp)
*I clicked the Create Invitation button*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.22.25pm-2136x747.webp)
*I clicked Save*

![](assets/images/powerpages1/screenshot-2024-12-14-at-9.22.56pm-2136x692.webp)
*I copied the Invitation Code*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.11.10pm-2136x1107.webp)
*I used the invitation code to register robert*

:::no-dumb-questions
**Q: How did Robert get in?**

A: I opened the contact record for Robert Townes, clicked Create Invitation, and copied the invitation code. Robert used the code to register on the site.
:::

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.11.57pm-2136x1100.webp)
*I clicked the Sales Orders menu item*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.12.26pm-2136x978.webp)
*I reviewed the Adatum Corporation Sales Orders*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.13.45pm-2136x1090.webp)
*I created a child permission*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.14.20pm-2136x1104.webp)
*I selected the Authenticated Users role*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.15.04pm-2136x1091.webp)
*I created a Sales Order page*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.16.09pm-2136x1008.webp)
*I added a text component and a form to the web site. I selected the Portal Sales Order Main Form*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.16.33pm-2136x833.webp)
*The form is read-only*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.16.56pm-2136x885.webp)
*On submit, the user is redirected back to the Sales Orders list page*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.17.20pm-2136x841.webp)
*I turned off the CAPTCHA*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.17.48pm-2136x810.webp)
*I turned off AI form fill*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.19.06pm-2136x936.webp)
*I updated the List. I added a View details action that will navigate the user to the Sales Order page*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.19.38pm-2136x724.webp)
*I clicked on the View details link*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.20.03pm-2136x833.webp)
*An Internal Server Error was generated*

:::watch-it A new page needs its own permissions
After I added the Sales Order page and the View details action, clicking View details produced an Internal Server Error. I then added a new table permission and a global permission, and the error went away. When you add a page that reads other tables, check that every table that it uses has a permission.
:::

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.20.54pm-2136x1100.webp)
*I added a New table permission*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.21.52pm-2136x1101.webp)
*I added a Global permission*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.22.35pm-2136x1097.webp)
*Logged in as Robert I was able to review Sales Order Lines associated with the selected Sales Order*

:::pencil Which orders does Robert see?
Robert registered with an invitation code and signed in. Which sales orders would you expect him to see, and what makes the portal show those and no others?

:::answer
He saw the Adatum Corporation sales orders, which is the company that I take his contact to belong to. The table permission uses the synthetic relation between the account and the sales order, so a customer sees the orders for their own company and not other companies' orders.
:::
:::

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.25.56pm-2136x946.webp)
*I reviewed the Table permissions*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.29.53pm-2136x895.webp)
*I added the Customer Portal Site to the solution*

![](assets/images/powerpages1/screenshot-2024-12-14-at-10.33.58pm-2136x825.webp)
*The Customer Portal solution was ready to be exported*

:::test-drive Try it yourself
1. Make a contact an invitation, register on the site with the code, and sign in.
2. Open the Sales Orders page, and check that you see only your own company's orders.
3. Remove the table permission and see what the page shows.
:::

:::bullet-points Recap
- Synchronization copied contacts and accounts to Dataverse, and virtual tables exposed sales orders without a copy.
- A synthetic relation joined accounts to sales orders, so a table permission could limit rows by company.
- Invitation codes let contacts register, and each new page needed table permissions.
- The portal solution was ready to export.
:::
