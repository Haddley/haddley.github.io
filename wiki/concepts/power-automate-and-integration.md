---
type: concept
slug: power-automate-and-integration
title: "Power Automate and integration"
description: "I explore how Power Automate serves as a versatile integration engine to connect diverse systems like SharePoint, Business Central, and Azure AI Foundry."
posts: [sharepointdevicerequest2, sharepointdevicerequest, powerautomateai, businesscentralbusinessevents, azurefunctionsbc, azurelogicappbc, businesscentralpart25integratingwithdataverseusingdataflows, powerautomatereports, cloudflow, createactionbasedonaflow]
status: current
checked: "2026-12-19"
source_hash: "04e5d6a71780"
generated_by: gemma4:12b
---

**Summary.** I explore how Power Automate serves as a versatile integration engine to connect diverse systems like SharePoint, Business Central, and Azure AI Foundry. I demonstrate various methods for data movement, including webhooks, OData feeds, and direct API integrations to automate workflows and notifications.

## The idea
- Power Automate connects disparate systems like Business Central and Dataverse using OData and webhooks.
- I use Power Automate to automate notifications and process data from AI models.
- I implement custom logic and validation using Power Automate to enhance user experiences in SharePoint.
- I utilize Power Automate to transform data formats, such as converting JSON text into usable tables.
- I integrate Power Automate directly into business applications to trigger actions on specific records.

## Claims
- I integrated the AI model call into the Power Automate workflow.
  > "I added an Azure AI Foundry model call to a Power Automate Flow." — powerautomateai
- I used the Parse JSON action to extract specific values from the response.
  > "*I used Parse JSON to extract the category, score, confidence and explaination values*" — powerautomateai
- I used a Cloud Flow to bypass a specific technical limitation by converting text into a table.
  > "I used a Cloud Flow to workaround an issue." — cloudflow
- I used a Logic App to connect different applications through a trigger and action mechanism.
  > "Uses **triggers** (when something happens) → **actions** (then do something)" — azurelogicappbc
- I used a Power Automate instant flow to process submissions directly from a canvas app.
  > "That approach is straightforward, but it ties everything to the SharePoint list — the flow only fires when a list item is written, every submission is visible in the list view, and the form can only do what a customised list form supports." — sharepointdevicerequest2
- I used a Power Automate flow to automatically email a report as a PDF file.
  > "I created a Flow that emails a Report as a PDF file." — powerautomatereports
- I used a Power Automate flow to ensure the flow only appears for customer records.
  > "As the caption says, TABLE18 is the customer table, so the flow appears as a menu item for customers and not for other records." — createactionbasedonaflow
- I used a Power Automate flow to update the record and send an email based on a user's response.
  > "In the yes branch, it updates the record with Blocked set to ALL and emails the customer with the subject Blocked." — createactionbasedonaflow

## Where the posts differ
- I show two different ways to handle SharePoint submissions: one using a standard form and another using a canvas app with an instant flow.
  > "I built a Device Request list in SharePoint Online to let IT staff submit requests for new equipment." — sharepointdevicerequest
  > "That approach is straightforward, but it ties everything to the SharePoint list — the flow only fires when a list item is written, every submission is visible in the list view, and the form can only do what a customised list form supports." — sharepointdevicerequest2

## What I concluded
Power Automate provides a robust framework for connecting diverse platforms and automating complex business logic. By choosing the right integration method, such as webhooks or direct actions, you can create seamless workflows across your entire technology stack.
