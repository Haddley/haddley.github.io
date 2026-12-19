---
title: "Cloud Flow"
description: "A Topic that uses the Business Central Connector"
date: "2024-02-26"
categories: ["Power Platform","Microsoft Dynamics","Business Central"]
tags: "cloud-flow, power-automate, business-central, connector"
hidden: false
slug: "cloudflow"
image: "/assets/images/cloudflow/posts-meta.svg"
---




I created a Topic that used the Business Central Connector to retrieve the list of "Evaluation" Company Customers. I used a Cloud Flow to workaround an issue.

:::brain-power Before you read on
A chat topic should answer "list customers" with the names of the customers in Business Central. What would have to happen between the question and the answer?
:::

![](assets/images/cloudflow/screenshot-2024-02-26-at-11.41.15-am-1836x1146.webp)
*There were six customers setup in the "Evaluation" Company*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.07.19-am-1836x949.webp)
*I clicked the + Create|Topic|From blank menu item*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.08.17-am-1836x332.webp)
*I named the Topic "Customers"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.08.53-am-1836x865.webp)
*I added the phrases "list customers" and "customer list"*

:::no-dumb-questions
**Q: What is a Topic?**

A: A conversation path in Copilot Studio. It starts when the user types one of its trigger phrases, here list customers or customer list, and then runs the steps that I put in it.

**Q: Why did I use a cloud flow?**

A: The post says that I used a Cloud Flow to work around an issue. The flow calls the Business Central connector for the customers table, and the Topic receives its output.
:::

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.09.15-am-1836x951.webp)
*I selected the Call an action|Basic actions|Create a flow menu item*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.10.02-am-1836x198.webp)
*I renamed the flow "Customer Flow"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.10.43-am-1836x360.webp)
*I clicked the "Add an action" button*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.11.19-am-1836x722.webp)
*I searched for "Business Central" actions*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.13.23-am-1836x873.webp)
*I selected Environment "PRODUCTION"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.13.34-am-1836x857.webp)
*I selected Company "Evalutation"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.13.48-am-1836x1043.webp)
*I selected API Category "v2.0"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.14.25-am-1836x858.webp)
*I selected table name "customers"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.15.01-am-1836x400.webp)
*I added an output*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.15.10-am-1836x502.webp)
*I selected "Text"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.23.44-am-1836x436.webp)
*I clicked the fx button*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.23.56-am-1836x998.webp)
*I selected the string() function*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.24.11-am-1836x990.webp)
*I clicked the Dynamic content tab*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.24.21-am-1836x984.webp)
*I selected "body/value"*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.24.31-am-1836x766.webp)
*I clicked save and returned to the Topic*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.25.35-am-1836x1020.webp)
*I added a message to display the output of the cloud flow*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.26.07-am-1836x1040.webp)
*I copied part of the JSON*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.26.24-am-1836x1040.webp)
*I clicked the Variable management|Parse value menu item*

:::under-the-hood From text to a table
The flow returns the body of the response as text, using the string() function. The Topic cannot loop over text, so I used Parse value with a schema that I made from sample JSON, and saved the result in a table variable. Then Concat(Topic.Var1,displayName,", ") joined the customers' display names into one message.
:::

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.26.44-am-1836x1040.webp)
*I selected the output of the Cloud Flow*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.26.58-am-1836x1042.webp)
*I selected the "From sample data" option*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.27.12-am-1836x1029.webp)
*I clicked the Get schema from sample JSON link*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.40.17-am-1836x1039.webp)
*I pasted in the JSON I had copied earlier (updating the double quote characters).*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.40.31-am-1836x1037.webp)
*I clicked the Edit schema link to review the result*

:::watch-it Check the quotes in the sample JSON
When I pasted the sample JSON into Get schema from sample JSON, I had to update the double quote characters first. Copying JSON from a web page can bring in curly quotes, and the schema step will not accept them.
:::

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.40.49-am-1836x1040.webp)
*I created a new Variable to save the result (a table)*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.41.04-am-1836x1040.webp)
*I reviewed the Parse value action*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.41.51-am-1836x1037.webp)
*I created a new Message.*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.42.06-am-1836x1040.webp)
*I set the output to Concat(Topic.Var1,displayName,", ")*

![](assets/images/cloudflow/screenshot-2024-02-26-at-9.43.07-am-1836x1038.webp)
*I removed the original Message and tested the Topic by entering the phrase "list customers". The copilot provided the response I was hoping for.*

:::test-drive Try it yourself
1. Create a Topic with a trigger phrase, and a cloud flow that reads a Business Central table.
2. Return the body as text, and parse it with a schema from sample JSON.
3. Test the Topic by typing your trigger phrase.
:::

:::bullet-points Recap
- A Topic starts from trigger phrases, and a cloud flow can fetch Business Central data for it.
- The flow's output arrived as text, so Parse value turned it into a table.
- Concat joined the customers' display names into one reply.
:::
