---
title: "Configure Copilot single sign-on for Web"
description: "Publish|Configure channels"
date: "2024-03-16"
categories: ["Power Platform"]
tags: "copilot-studio, sso, single-sign-on, authentication"
hidden: false
slug: "configurecopilotsinglesignonforweb"
image: "/assets/images/configurecopilotsinglesignonforweb/posts-meta.svg"
---


Microsoft Copilot Studio supports single sign-on (SSO). [SSO allows copilots on your website to sign customers in if they're already signed in to the page or app where the copilot is deployed](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-sso?tabs=webApp).

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-12.56.22-pm-2136x1285.webp)
*I created a new copilot*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-12.57.12-pm-2136x1279.webp)
*I named the copilot "Blog Site Copilot"*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-12.57.27-pm-2136x1282.webp)
*The copilot was setup*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-12.59.16-pm-2136x1202.webp)
*"On Unknown Intent" the "Conversational boosting" Topic will generate an answer based on the contents of https://haddley.github.io (the Data source).*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-12.59.50-pm-2136x1200.webp)
*To test the Copilot I asked the question "What is Docker?"*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.00.29-pm-2136x1126.webp)
*I added a Message to display "System.Activity.Text"*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.01.39-pm-2136x1170.webp)
*I noted that the user's text was now echoed back before the generated answer was displayed*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.02.46-pm-2136x1170.webp)
*I restarted the session and the message from the "Conversation Start" Topic was displayed*


I wanted to publish the Copilot on a custom website.

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-8.50.49-am-1032x573.webp)
*I clicked the Publish|Go to Channels link*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-8.53.03-am-1032x572.webp)
*"Because you chose Teams Authentication, only Teams channel is available. To use other channels, change your authentication settings. Go to authentication settings."*


## Settings|Security|Authentication

By default the Copilot was configured with Authentication "Only for Teams and Power Apps".

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.05.03-pm-2136x1167.webp)
*I clicked on the Security menu item*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.05.17-pm-2136x1168.webp)
*I clicked on the Authentication tile*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.08.38-pm-1258x178.webp)
*The "Only for Teams and Power Apps" authentication option was selected by default*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-13-at-1.06.56-pm-2090x1544.webp)
*I noticed that a "Blog Site Copilot (Power Virtual Agents)" application registration was automatically created in Azure*


## Security|Authentication|No Authentication

I set the Authentication setting to No authentication. I navigated to the Demo Website channel.

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-9.17.21-am-1836x1020.webp)
*I selected the No authentication option*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-9.20.00-am-1836x1023.webp)
*I clicked the Save button*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-9.21.21-am-1836x1022.webp)
*I clicked the Copy button*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-9.22.38-am-1836x1017.webp)
*I navigated to https://web.powerva.microsoft.com/environments/b838e044-3024-ea32-b2f4-7862b85e9903/bots/cr74e_blogSiteCopilot/canvas?__version__=2*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-9.25.43-am-1836x1020.webp)
*I navigated to the Publish tab and clicked the Publish button*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-9.26.06-am-1836x1024.webp)
*I clicked the Publish button*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-14-at-10.35.51-am-1836x1085.webp)
*I returned to the demo website and asked the question "What is NGRX?"*


## Setting|Security|Manual

To configure Copilot with single sign-on, I created two Application Registrations.

A "Blog Site Copilot (**Canvas App**)" Application Registration for the Web Page [https://delightful-moss-0ad02620f.5.azurestaticapps.net](https://delightful-moss-0ad02620f.5.azurestaticapps.net/); and

A "Blog Site Copilot (**Authenticated App**)" Application Registration for Copilot Studio [https://token.botframework.com/.auth/web/redirect](https://token.botframework.com/.auth/web/redirect)

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.48.16-pm-1836x1107.webp)
*The Canvas App Registration had a Web Redirect URI https://delightful-moss-0ad02620f.5.azurestaticapps.net/*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.50.26-pm-1836x1104.webp)
*The Access tokens and ID tokens options were both checked*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.51.50-pm-1836x860.webp)
*The Canvas App Registration had a generated Client secret*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.53.06-pm-1836x792.webp)
*I reviewed the Canvas App Registration Overview*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.54.58-pm-1836x1107.webp)
*The Authenticated App Registration had a Web Redirect URI https://token.botframework.com/.auth/web/redirect*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.58.30-pm-1836x811.webp)
*I noted that the Redirect URL could be copied from the Copilot Studio Security|Authentication page*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-3.59.54-pm-1836x1105.webp)
*The Access tokens and ID tokens options were both checked*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.00.35-pm-1836x904.webp)
*The Authenticated App Registration had a generated Client secret*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.01.38-pm-1836x1104.webp)
*I noticed that the Authenticated App Registration included a scope and was configured to trust the Canvas App Registration. The Canvas App Client ID "ff20..." was added.*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.05.03-pm-1836x1053.webp)
*The Authenticated App Registration included scope: api://69552d8b-12ac-4e44-96a6-1dc285405aa5/Readfiles*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.08.04-pm-1836x778.webp)
*I reviewed the Authenticated App Registration Overview*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.06.27-pm-1836x1034.webp)
*I noticed that the Authenticated App Registration Client ID and Client Secret were added to the Copilot Studio Security|Authentication page. The "api://6955..." scope was also added.*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.13.51-pm-1836x1029.webp)
*I used code from https://github.com/microsoft/CopilotStudioSamples/blob/master/BuildYourOwnCanvasSamples/3.single-sign-on/index.html*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.12.52-pm-1836x671.webp)
*The Static Web App had URL https://delightful-moss-0ad02620f.5.azurestaticapps.net*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.16.59-pm-1836x1170.webp)
*To get this example to work I needed to load the web page and to click the "log in" button (promptly).*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.23.27-pm-1836x1036.webp)
*I reviewed the Whoami Topic*

![](assets/images/configurecopilotsinglesignonforweb/screenshot-2024-03-16-at-4.20.00-pm-1836x1030.webp)
*I noted that this part of the code posts a "signin/tokenExchange" message to the Copilot, avoiding the need for the logged-in user to sign in to the Copilot separately.*
