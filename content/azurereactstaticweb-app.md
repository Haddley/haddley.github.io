---
title: "Azure React Static Web App"
description: "Creating a React app, testing it locally, pushing to GitHub, and publishing to Azure Static Web Apps for free hosting"
date: "2024-01-08"
categories: ["React","Azure"]
tags: "static, azure-static-web-apps, deployment, hosting"
hidden: false
slug: "azurereactstaticweb-app"
image: "/assets/images/azurereactstaticweb-app/poster.svg"
---


I created a React app, tested it locally, pushed the code to GitHub and published to Azure.

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.31.20-pm-1836x1037.webp)
*I logged onto https://portal.azure.com using my personal account*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.31.43-pm-1836x1039.webp)
*I have a Pay-As-You-Go subscription*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.32.39-pm-1836x360.webp)
*I opened GitHub Desktop and created a new repository*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.34.02-pm-808x918.webp)
*I named the repository react-azure*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.34.26-pm-1836x1257.webp)
*I published the empty repository to GitHub. I clicked on the Open in Visual Studio Code (insiders) button*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.35.49-pm-1836x447.webp)
*I opened a terminal and ran npx create-react-app . to create a new React app.*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.36.22-pm-1836x748.webp)
*create-react-app ran*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.37.25-pm-1836x1338.webp)
*create-react-app finished. I ran npm run build to build the React project*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.37.46-pm-1836x1341.webp)
*A build folder was created*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.39.35-pm-1836x854.webp)
*I opened the build folder using Visual Studio Code and used Live Server to open the application*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.40.14-pm-1424x1060.webp)
*The sample React app was loaded from http://127.0.0.1:5000*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.40.25-pm-1836x1264.webp)
*I committed the updates*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.40.57-pm-1836x1255.webp)
*I pushed the updated to GitHub*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.42.25-pm-1836x1026.webp)
*I created a Static Web App (in the Azure portal)*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.43.14-pm-1836x1026.webp)
*I created a new Resource Group and a new Static Web App. I selected the free plan*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.43.29-pm-1836x1025.webp)
*I clicked the Sign in with GitHub Click here to login link*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.45.42-pm-1836x1027.webp)
*I logged into GitHub and clicked the Authorize Azure... button*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.46.45-pm-1836x1025.webp)
*I selected the Organization Haddley, Repository react-azure and branch main and clicked the Review + create button*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.47.04-pm-1836x1027.webp)
*I reviewed the Static Web App details and clicked the Create button*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.47.23-pm-1836x1025.webp)
*The Static Web App was deployed.*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.47.57-pm-1836x671.webp)
*A GitHub Action was added to the repository*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.48.08-pm-1836x952.webp)
*The GitHub Action built the React application*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.48.45-pm-1836x1029.webp)
*Some warnings were generated*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.49.40-pm-1836x1030.webp)
*The Azure Static Web App was updated*

![](assets/images/azurereactstaticweb-app/screen-shot-2024-01-08-at-12.50.32-pm-1836x1037.webp)
*I navigated to https://brave-flower-0913bf910.4.azurestaticapps.net*