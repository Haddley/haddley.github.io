---
title: "Model Driven Purchase Orders"
description: "Quick View"
date: "2024-03-02"
categories: ["Business Central","Power Platform"]
tags: "model-driven-app, power-apps, purchase-orders, business-central"
slug: "modeldrivenpurchaseorders"
image: "/assets/images/modeldrivenpurchaseorders/posts-meta.svg"
---


I created a Power Platform Model Driven application to manage Business Central Purchase Orders.

:::brain-power Before you read on
You want a Power Apps app that lists Business Central purchase orders and lets a user create one. Which Business Central tables would the app need, and what is the smallest amount of information that a purchase order needs before it can be saved?
:::

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.16.37-pm-1836x827.webp)
*I reset my Develop environment*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.17.39-pm-1836x819.webp)
*I navigated to the Business Central Virtual Table app published on AppSource*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.18.12-pm-1836x821.webp)
*I selected the Develop environment and clicked the Install button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.24.39-pm-1836x372.webp)
*The Business Central Virtual Entity Dynamics 365 app installed successfully*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.25.57-pm-1836x771.webp)
*I navigated to make.powerapps.com and ran the Business Central Configuration app*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.28.13-pm-1836x773.webp)
*No tables appeared*

:::no-dumb-questions
**Q: Why did no tables appear in the Business Central Configuration app?**

A: It did not yet know which Business Central environment and company to use. I opened the Configurations page, entered Production as the environment name and Evaluation as the default company, and then the tables could be listed.

**Q: What does the Visible value do?**

A: It decides which Business Central tables appear in Dataverse. I set purchaseOrder to Yes, and then purchaseOrderLine and vendor, because I wanted those three.
:::

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.28.26-pm-1836x765.webp)
*I navigated to the Configurations page and clicked on the Business Central item*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.29.49-pm-1836x820.webp)
*I entered Production as the Environment name and Evaluation as the Default Company name*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.30.09-pm-1836x613.webp)
*I clicked the Save & Close button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.40.38-pm-1836x641.webp)
*I navigated to the Available Tables page and clicked on the purchaseOrder table*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.40.53-pm-1836x641.webp)
*I updated the Visible value to Yes. I clicked the Save & Close button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.41.50-pm-1836x398.webp)
*The purchaseOrder table was now Visible*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.43.00-pm-1836x493.webp)
*I navigated the the Power Apps Tables list and clicked on the Purchase Order Table*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.43.43-pm-1836x372.webp)
*I clicked on the Relationships link and could see that there was a relationship between the Purchase Order table and the Company table*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.44.07-pm-1836x513.webp)
*I returned to the Business Central Configuration app and selected the purchaseOrderLine table*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.44.20-pm-1836x628.webp)
*I set the purchaseOrderTable to Visible. I clicked the Save & Close button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.45.10-pm-1836x447.webp)
*The Visible property of the purchaseOrderLine table updated*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.45.45-pm-1836x511.webp)
*The purchaseOrderLine table appeared in the Power Apps Tables list*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.45.58-pm-1836x418.webp)
*I reviewed the purchaseOrder table's Relationships. A Document Id relationship was shown between the purchaseOrder table and the purchaseOrderLine table*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.46.11-pm-1836x649.webp)
*I returned to the Business Central Configuration app and selected the vendor table*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.46.24-pm-1836x644.webp)
*I set the vendor to Visible. I clicked the Save & Close button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.47.16-pm-1836x619.webp)
*The Visible property of the vendor table updated*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.47.36-pm-1836x318.webp)
*The vendor table appeared in the Power Apps Tables list*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.48.00-pm-1836x457.webp)
*I reviewed the purchaseOrder table's Relationships. A Vendor Id relationship was shown between the purchaseOrder table and the vendor table*

:::under-the-hood The relationships
Making the tables visible also created relationships between them. The purchaseOrder table has a relationship with the Company table, a Document Id relationship with purchaseOrderLine, and a Vendor Id relationship with vendor. The later steps depend on them, because the vendor lookup and the lines subgrid follow those relationships.
:::

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.48.45-pm-1836x769.webp)
*I created a new publisher*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.49.00-pm-1836x769.webp)
*I created a new Business Central solution*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.49.19-pm-1836x639.webp)
*I added a Model-driven app to the Business Central solution*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.49.43-pm-1836x658.webp)
*I named the app Business Central*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.50.35-pm-1836x769.webp)
*I added a page to the app*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.50.45-pm-1836x768.webp)
*I selected the "Dataverse table" option and clicked the Next button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.51.09-pm-1836x774.webp)
*I selected the Purchase Order table and checked the Show in navigation checkbox*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.51.56-pm-1836x774.webp)
*The Model-driven app opened.*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.54.22-pm-1836x776.webp)
*I clicked the Edit View link on the Purchase Orders view item*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.54.44-pm-1836x767.webp)
*The "All Purchase Orders" view only included the Purchase Order number (No.) column*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.55.45-pm-1836x768.webp)
*I added the Order Date, Status, Total Amount Excluding Tax and Total Amount Including Tax columns to the view*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.57.27-pm-1836x778.webp)
*I ran the model driven app. The Purchase Orders tab was selected and a list of Business Central Purchase Orders were displayed. I clicked the + New button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.57.40-pm-1836x772.webp)
*The New Purchase Order form was displayed. I clicked the Save button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.57.55-pm-1836x776.webp)
*The model driven app displayed an error (because to create a Purchase Order I needed to at least provide a Vendor)*

:::watch-it A purchase order needs a vendor
My first attempt to save a new purchase order failed, because a purchase order needs at least a vendor. The form had no Vendor Id column yet, so I edited the form and added one. If you see an error on save, check which fields the table requires.
:::

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.58.32-pm-1836x769.webp)
*I clicked the Edit form link on the Purchase Orders form*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-2.58.58-pm-1836x773.webp)
*I searched for the Vendor Id column.*


## Quick View

I configured the General tab to have [two columns](https://www.youtube.com/watch?v=LIC8DFW8fOE&t=5130s). I wanted to add a Quick View form to the right-hand column so I could select a Vendor Id on the left and see the corresponding Vendor details on the right.

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.04.18-pm-1836x633.webp)
*The Vendor Id column appeared on the Purchase Order form*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.08.35-pm-1836x481.webp)
*I dragged the Purchase Order No. field into the header of the form (into the top right of the form)*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.17.50-pm-1836x632.webp)
*I added the Order Date, Status, Total Amount Excluding Tax and Total Amount Including Tax columns into the General Section*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.18.06-pm-1836x632.webp)
*I selected the General Tab and selected 2 columns*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.18.17-pm-1836x634.webp)
*A new section "New Section" appeared in the General Tab*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.18.56-pm-1836x632.webp)
*I selected the Quick view component*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.19.19-pm-1836x631.webp)
*I selected the Vendor Id Lookup and the Vendor Information Quick View form*

:::no-dumb-questions
**Q: What is a Quick View form?**

A: A small read-only form from a related record, shown inside another form. On the purchase order I used one to show the vendor's number and address, so a user can see who the order is for without leaving the form.
:::

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.19.43-pm-1836x628.webp)
*I dragged the Quick View component to the right hand column (and hid the "New Section" label)*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.21.02-pm-1836x633.webp)
*I added the Vendor Quick View form to the solution*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.21.17-pm-1836x629.webp)
*I edited the Quick View form*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.22.30-pm-1836x627.webp)
*I added the No. field*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.22.51-pm-1836x630.webp)
*I added the Address Line 1 and Address Line 2 fields*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.23.06-pm-1836x636.webp)
*I added the City field*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.23.23-pm-1836x633.webp)
*I added the State field*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.23.34-pm-1836x633.webp)
*I added the Zip Code field*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.23.44-pm-1836x632.webp)
*I clicked Save & Publish*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.26.11-pm-1836x630.webp)
*I ran the Business Central app. I clicked the + New button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.28.17-pm-1836x632.webp)
*I selected a Vendor*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.28.28-pm-1836x631.webp)
*The Vendor Id field populated and the Quick View form appeared on the right-hand side*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.29.18-pm-1836x632.webp)
*I clicked the Save button*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.29.31-pm-1836x633.webp)
*Business Central saved the record and automatically assigned No. value 106034*

![](assets/images/modeldrivenpurchaseorders/screenshot-2024-03-02-at-6.29.47-pm-1836x629.webp)
*The new purchase order appeared at the bottom of the "All Purchase Orders" view*

:::test-drive Try it yourself
1. Make the purchaseOrder, purchaseOrderLine and vendor tables visible.
2. Build a model-driven app with a Purchase Orders view, and add a vendor lookup to the form.
3. Add a Vendor Quick View, and create a purchase order for a vendor.
4. Check the order in Business Central.
:::

:::bullet-points Recap
- The Business Central Configuration app needs an environment and a company before it lists tables.
- Making tables visible in Dataverse also created relationships between them.
- A purchase order needs a vendor before it can be saved.
- A Quick View form shows the vendor's details on the purchase order, and Business Central assigned the order number.
:::
