---
title: "Model Driven Apps"
part: 1
description: "Setting up users and Dataverse security roles in a Model-Driven Power App — assigning roles to each user based on their duties"
date: "2023-09-18"
categories: ["Power Platform"]
tags: "model-driven-app, power-apps, users, dataverse"
slug: "modeldriven1"
image: "/assets/images/modeldriven1/posts-meta.svg"
---



The illustration below shows the p8lf organization structure. I assigned Dataverse security roles to each user based on their duties.

![](assets/images/modeldriven1/screenshot-2023-09-19-at-7.50.16-am-1586x1204.webp)
*p8lf users*


## Environments

Power Apps environments are logical containers for building, testing, and deploying apps, flows, and solutions. I used them to isolate development from production, manage access, and control deployment across the project lifecycle. I created a Develop environment alongside the default p8lf environment provided by Microsoft.

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.26.35-pm-1836x744.webp)
*I created the Develop environment. The p8lf (default) environment was provided by Microsoft.*


## Solutions

In Power Platform, Solutions are containers for grouping related components — apps, flows, custom connectors — into packages that can be deployed across environments. I used Solutions to organise assets, manage versions, and transport components from the Develop environment to production.

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.43.15-pm-2136x586.webp)
*Solutions in the Develop environment*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.37.13-pm-1836x998.webp)
*Publishers in the Develop environment*


## Suggestions

As a demonstration I created a Suggestions model driven app.

The steps are shown below.

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.43.42-pm-1836x997.webp)
*I created a Suggestions solution in the Develop environment*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.46.11-pm-1836x998.webp)
*I added a Suggestion table to the Suggestions solution*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.47.44-pm-1836x996.webp)
*I updated the type of the Name column from Single line of text to Autonumber*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.49.21-pm-1836x997.webp)
*I added an Autonumber prefix (and updated Required to Optional)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.51.34-pm-1836x996.webp)
*I added a Suggested Details column*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.53.37-pm-1836x993.webp)
*I updated the Active Suggestions view (I clicked the Save and publish button)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.36.49-pm-1836x642.webp)
*I updated the Main form (I clicked the Save and publish button)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-6.58.41-pm-1836x998.webp)
*I created a model driven app*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.00.19-pm-1836x996.webp)
*I added a page to the model driven app*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.01.12-pm-1836x334.webp)
*I clicked the Publish button*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.02.02-pm-1836x452.webp)
*I clicked the Export solution button*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.03.54-pm-1836x1000.webp)
*I clicked the Export button*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.04.40-pm-1836x245.webp)
*I downloaded the solution*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.05.54-pm-1836x564.webp)
*I switched to the p8lf (default) environment*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.07.34-pm-1836x372.webp)
*I imported the managed solution*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.12.13-pm-1836x476.webp)
*The suggestions solution was imported successfully*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.13.50-pm-1836x341.webp)
*The Suggestion table was created*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.14.49-pm-1836x439.webp)
*The Suggestions app was created*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.15.41-pm-1836x619.webp)
*Clicking the Suggestions button on the navigation menu opened the Active Suggestions view*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.44.05-pm-1836x486.webp)
*I created a new Suggestion and clicked Save & Close*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.44.17-pm-1836x520.webp)
*I can see my suggestions*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.47.23-pm-1836x726.webp)
*What can Isaiah see?*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-7.57.27-pm-1836x842.webp)
*Logged into office.com as IsaiahL@p8lf.onmicrosoft.com*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.02.05-pm-1836x842.webp)
*Isaiah is unable to run the Suggestions app*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.04.42-pm-1836x931.webp)
*I checked what security roles were enabled for Isaiah*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.05.36-pm-1836x928.webp)
*Basic User security role was enabled*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.05.46-pm-1836x925.webp)
*Environment Maker security role was enabled*


## Environments and Solutions

The [Basic User](https://learn.microsoft.com/en-us/power-platform/admin/database-security) role grants access to core business tables and lets users run apps and manage their own records. The [Environment Maker](https://learn.microsoft.com/en-us/power-platform/admin/database-security) role lets users create resources — apps, connections, flows — but doesn't grant access to data. Neither role was sufficient for Isaiah to access the Suggestions table or run the app.

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.11.10-pm-1836x787.webp)
*Isaiah is unable to access the Suggestions table (or to run the Suggestions app)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.15.37-pm-1836x695.webp)
*I returned to the Develop environment and added a Security role*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.22.13-pm-1836x339.webp)

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.22.45-pm-1836x208.webp)
*The quarter yellow circle shows that the permissions apply to the record owner.Suggestion table permissions (User)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.26.15-pm-1836x740.webp)
*I exported the updated solution*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.31.45-pm-1836x255.webp)
*I imported the updated solution*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.34.49-pm-1836x612.webp)
*I added Suggestions Maker role to user Isaiah*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.36.36-pm-1836x198.webp)
*Security roles have been updated for Isaiah Langer*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.41.06-pm-1836x461.webp)
*Isaiah added a Suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-8.41.16-pm-1836x410.webp)
*Isaiah could only see his suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.22.05-pm-1836x422.webp)
*Lidia can not see Isaiah's suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.22.45-pm-1836x494.webp)
*Lidia added a suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.22.57-pm-1836x516.webp)
*Lidia can only see her suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.37.04-pm-1836x426.webp)
*Lynne can not see Lidia or Isaiah's suggestions*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.37.35-pm-1836x489.webp)
*Lynne added a suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.37.46-pm-1836x497.webp)
*Lynne can only see her suggestion*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.41.31-pm-1836x719.webp)
*I can see all of the suggestions because I am an administrator*


## Business Units

Lee and Lidia are in the same Manufacturing business unit. As Director of Manufacturing, I wanted Lee to be able to read and manage all suggestions made by anyone in his business unit.

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.50.55-pm-2136x1004.webp)
*I added a security role that will allow a user to manage Suggestions for their Business Unit*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.52.04-pm-2136x1002.webp)
*The half yellow circle shows that the permissions apply to the business unit.Suggestion table permissions (Business Unit)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.55.39-pm-1754x1258.webp)
*I created a Sales & Marketing business unit*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.56.22-pm-1758x558.webp)
*I created an Operations business unit*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.56.44-pm-1758x610.webp)
*I created a Manufacturing business unit*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-10.05.25-pm-2136x996.webp)
*The org6bf9e824 Business Unit is the parent of the Sales & Marketing, Manufacturing and Operations Business Units*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-9.57.19-pm-2136x423.webp)
*I set the Business Unit for Adele Vance (and the other users)*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-10.00.23-pm-2136x359.webp)
*I updated Lee Gu's security roles*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-10.06.14-pm-2136x1240.webp)
*I added the Suggestions for Business Unit Security Role*

![](assets/images/modeldriven1/screenshot-2023-09-18-at-10.11.03-pm-2136x588.webp)
*Lee can see the Suggestion made by Lindia because Lee has the Suggestions For Business Role and Lindia and Lee are both in the Manufacturing Business Unit*