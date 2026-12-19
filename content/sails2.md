---
title: "Sails"
part: 2
description: "Sails and the Azure Cosmos DB API for MongoDB"
date: "2021-10-12"
categories: ["DevOps", "Azure"]
tags: "sails-js, cosmos-db, mongodb"
slug: "sails2"
image: "/assets/images/sails2/posts-meta.svg"
---


## Articles api

```bash
% sails generate api articles
```


![](assets/images/sails2/screen-shot-2021-10-12-at-1.43.22-pm-1836x1048.webp)
*I generated the articles API*


## Blueprint API

Once the articles API was created, I used the Blueprint API to create article items. I navigated to http://localhost:1337/articles.

![](assets/images/sails2/screen-shot-2021-10-12-at-1.57.37-pm-1564x272.webp)
*/articles*

![](assets/images/sails2/screen-shot-2021-10-12-at-2.03.46-pm-1836x347.webp)
*/articles/Create?title=<title>&body=<body>*


## Push to GitHub

The new code was published to https://haddley-sails.azurewebsites.net after I pushed it to the GitHub repository.

![](assets/images/sails2/screen-shot-2021-10-12-at-2.13.20-pm-1836x1036.webp)
*I pushed to GitHub*

![](assets/images/sails2/screen-shot-2021-10-12-at-2.13.32-pm-1836x1037.webp)
*GitHub action in progress*

![](assets/images/sails2/screen-shot-2021-10-12-at-6.25.29-pm-1836x1032.webp)
*GitHub action completed*


## Creating and Destroying items

Once the articles model update was published to Azure, I used the Blueprint API to create and remove (destroy) article items. I navigated to https://haddley-sails.azurewebsites.net/articles.

![](assets/images/sails2/screen-shot-2021-10-12-at-6.29.01-pm-1836x627.webp)
*/articles/Create?...*

![](assets/images/sails2/screen-shot-2021-10-12-at-6.39.02-pm-1836x630.webp)
*/articles/Destroy?...*

![](assets/images/sails2/screen-shot-2021-10-12-at-6.39.24-pm-1836x633.webp)
*/articles*


## Azure Cosmos DB API for MongoDB

In the screenshots above I had been using local disk storage with the sails-disk adapter. I updated the application to use the Azure Cosmos DB for MongoDB.

![](assets/images/sails2/screen-shot-2021-10-12-at-7.13.43-pm-1836x1024.webp)
*Overview*

![](assets/images/sails2/screen-shot-2021-10-12-at-7.50.49-pm-1836x1161.webp)
*I updated connections.js*

![](assets/images/sails2/screen-shot-2021-10-12-at-7.58.40-pm-1836x695.webp)
*I updated the model*

![](assets/images/sails2/screen-shot-2021-10-12-at-7.56.29-pm-1836x634.webp)
*/articles*

![](assets/images/sails2/screen-shot-2021-10-12-at-7.51.20-pm-1836x1071.webp)
*Data Explorer*

![](assets/images/sails2/screen-shot-2021-10-12-at-8.00.37-pm-1228x264.webp)
*I pushed the changes to GitHub*

![](assets/images/sails2/screen-shot-2021-10-12-at-8.38.22-pm-1836x998.webp)
*GitHub action in progress*

![](assets/images/sails2/screen-shot-2021-10-12-at-8.39.28-pm-1836x633.webp)
*https://haddley-sails.azurewebsites.net/articles connected to Azure Cosmos DB for MongoDB*
## References

- [Build a Sails.js App](https://www.youtube.com/watch?v=AmjiDC_JUt4)