---
title: "Power Apps, Custom Connectors and API Management"
description: "Azure API Management Service"
date: "2021-08-02"
categories: ["Power Platform","Azure"]
tags: "power-apps, custom-connector, api-management"
hidden: false
slug: "api-management"
image: "/assets/images/api-management/posts-meta.svg"
---

I used the API Management Service to control how API services are exposed to employees by applying authentication, authorization, and usage limits.

![](assets/images/api-management/screen-shot-2021-08-01-at-6.03.37-pm-1554x1140.webp)
*I navigated to the Azure API Management services page*

![](assets/images/api-management/screen-shot-2021-08-01-at-7.19.56-pm-1516x1412.webp)
*I created haddley-api*

![](assets/images/api-management/screen-shot-2021-08-01-at-7.20.41-pm-1518x1412.webp)
*haddley-api was being created*

![](assets/images/api-management/screen-shot-2021-08-01-at-7.22.37-pm-1794x962.webp)
*haddley-api deployment was in progress*

![](assets/images/api-management/screen-shot-2021-08-01-at-8.21.56-pm-1796x954.webp)
*haddley-api deployment was complete*

![](assets/images/api-management/screen-shot-2021-08-01-at-8.22.22-pm-1796x962.webp)
*I reviewed the haddley-api overview*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.14.22-pm-1628x768.webp)
*I identified an existing web service API (no authentication)*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.14.51-pm-1624x772.webp)
*The existing API included Swagger*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.15.06-pm-1626x768.webp)
*I noted the URL to the swagger.json definition*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.18.25-pm-1836x1089.webp)
*I added the API to API Management*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.19.01-pm-1128x766.webp)
*I provided the URL to swagger.json*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.27.46-pm-1836x1089.webp)
*I reviewed the API details*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.28.02-pm-1836x1088.webp)
*I tested /Book GET*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.28.18-pm-1836x1086.webp)
*The test was successful*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.29.00-pm-1836x1088.webp)
*I created a Power Connector (for Power Apps)*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.45.40-pm-1836x1089.webp)
*I provided a connector name*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.46.25-pm-1836x1089.webp)
*The new custom connector was added*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.46.49-pm-1836x1082.webp)
*I edited the connector to review it*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.47.03-pm-1836x1085.webp)
*I noticed that an API key/subscription was required*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.47.37-pm-1836x1079.webp)
*I created a new connection based on the custom connector*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.48.00-pm-1836x1089.webp)
*I was required to provide a subscription key*

![](assets/images/api-management/screen-shot-2021-08-03-at-12.33.42-am-1594x746.webp)
*I used Chrome to call the API Management service without the subscription key*

![](assets/images/api-management/screen-shot-2021-08-03-at-12.31.47-am-1836x1047.webp)
*I used Postman to call the API Management service without the subscription key*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.49.47-pm-1836x1088.webp)
*I noticed the subscription key was provided in the API Management test page*

![](assets/images/api-management/screen-shot-2021-08-03-at-12.32.01-am-1836x1143.webp)
*I used Postman to call the API Management service with the subscription key*

![](assets/images/api-management/screen-shot-2021-08-02-at-9.24.05-pm-1836x694.webp)
*I copied the subscription key from the API Management Subscriptions page*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.50.07-pm-1836x1086.webp)
*I entered the subscription key*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.50.26-pm-1836x1083.webp)
*The new connection was created*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.50.47-pm-1836x1087.webp)
*I created a test Power App*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.51.04-pm-1836x1087.webp)
*I started with a blank Power App*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.51.28-pm-1836x1084.webp)
*I added a data source*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.51.51-pm-1836x1088.webp)
*The connector was added*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.52.27-pm-1836x1084.webp)
*I added a button and configured the "OnSelect" handler*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.52.41-pm-1836x1084.webp)
*On select, books were retrieved and stored in a "colBooks" collection*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.53.09-pm-1836x1088.webp)
*I previewed the app*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.53.18-pm-1836x1090.webp)
*I pressed the button*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.53.44-pm-1836x1088.webp)
*I navigated to Collections to review the result*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.54.29-pm-1836x1085.webp)
*I added a gallery control and set its items property to the colBooks collection*

![](assets/images/api-management/screen-shot-2021-08-02-at-8.54.54-pm-1836x1086.webp)
*I updated the gallery control to display book titles and ISBN numbers*

![](assets/images/api-management/screen-shot-2021-08-02-at-9.00.16-pm-1836x1082.webp)
*I added a new subscription*

![](assets/images/api-management/screen-shot-2021-08-02-at-9.01.26-pm-1836x1086.webp)
*I copied the subscription key*

![](assets/images/api-management/screen-shot-2021-08-02-at-9.04.27-pm-1836x420.webp)
*I edited the connection*

![](assets/images/api-management/screen-shot-2021-08-02-at-9.04.37-pm-1836x1087.webp)
*I updated the subscription key*

## References

- [How to import APIs to Power Apps using Azure API Management](https://www.youtube.com/watch?v=06CRN18kH1k)
