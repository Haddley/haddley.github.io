---
title: "Azure Active Directory"
part: 1
description: "Using Microsoft Identity to Authenticate Users."
date: "2021-03-29"
categories: ["Azure","Microsoft 365"]
tags: "teams, identity, authentication, aad"
hidden: false
slug: "azure-active-directory"
image: "/assets/images/azure-active-directory/poster.svg"
---

## Microsoft Teams

Microsoft Office 365 applications including Microsoft SharePoint and Microsoft Teams use Azure Active Directory to authenticate users.

Microsoft Teams allows Guest users to be added to a Team.

Azure Active Directory supports the Teams Guest user feature.

I added John Doe with email address john@doe.com as a Guest user.

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-6.50.37-pm-1314x906.webp)
*I added John Doe as a Guest user.*


## Members and guests

After I added John Doe, his account appeared in the "Members and guests" list.

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-6.55.56-pm-1836x833.webp)
*John was added as a guest member of the Team*


## Azure Active Directory Users

In the Azure Portal I could see an external (EXT) Active Directory account had been created for John Doe.

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-7.00.35-pm-1660x932.webp)
*I viewed the Azure Active Directory Users*


## Custom Web Application

I used the same Azure Active Directory user list to authenticate users accessing a custom "Who am I" web application.


## App Registration

The key step is the creation of an "application registration".

I navigated to the Azure Active Directory service and selected the App registrations page.

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-7.28.36-pm-1836x1175.webp)
*I navigated to Azure Active Directory and selected App registrations*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-7.31.12-pm-456x178.webp)
*I clicked the "+ New registration" button*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.20.55-pm-1730x1470.webp)
*I entered the display name "who am i" and the redirect URI.*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.25.13-pm-1692x818.webp)
*I created a client secret*


## I noted these three values

Application (client) ID 63fe01c7-f396-484e-8a48-760f********
Directory (tenant) ID 1661e837-0a95-4bc6-a655-8653********
Client secret -~nGgWS3F7y~-o2etNGc0BW_ik_*******


## Test the solution

I tested the who-am-i web application by navigating to http://localhost:3000

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.30.32-pm-1050x226.webp)
*I navigated to http://localhost:3000*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.30.53-pm-1836x977.webp)
*I was redirected to the Azure Active Directory Sign in page.*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.31.03-pm-1836x982.webp)
*After I entered my credentials...*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.31.24-pm-1836x983.webp)
*...I was asked to consent to passing my details to the "who am i" application.*

![](assets/images/azure-active-directory/screen-shot-2021-03-31-at-9.31.40-pm-1836x977.webp)
*I was redirected to "/redirect" and my name was displayed*


## package.json

```json
{
  "name": "who-am-i",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "dependencies": {
    "@azure/msal-node": "^1.0.0",
    "express": "^4.17.1",
    "uuid": "^8.3.1"
  },
  "devDependencies": {},
  "scripts": {
    "start": "node index.js"
  },
  "repository": {
    "type": "git",
    "url": "git+https://github.com/Haddley/who-am-i.git"
  },
  "author": "",
  "license": "ISC",
  "bugs": {
    "url": "https://github.com/Haddley/who-am-i/issues"
  },
  "homepage": "https://github.com/Haddley/who-am-i#readme"
}
```

## index.js

```javascript
/*
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */
const express = require("express");
const msal = require('@azure/msal-node');

const SERVER_PORT = process.env.PORT || 3000;
const REDIRECT_URI = "http://localhost:3000/redirect";

// Before running the sample, you will need to replace the values in the config,
// including the clientSecret
const config = {
    auth: {
        clientId: "63fe01c7-f396-484e-8a48-760f********",
        authority: "https://login.microsoftonline.com/1661e837-0a95-4bc6-a655-8653********",
        clientSecret: "-~nGgWS3F7y~-o2etNGc0BW_ik_*******"
    },
    system: {
        loggerOptions: {
            loggerCallback(loglevel, message, containsPii) {
                console.log(message);
            },
            piiLoggingEnabled: false,
            logLevel: msal.LogLevel.Verbose,
        }
    }
};

// Create msal application object
const pca = new msal.ConfidentialClientApplication(config);

// Create Express App and Routes
const app = express();

app.get('/', (req, res) => {
    const authCodeUrlParameters = {
        scopes: ["user.read"],
        redirectUri: REDIRECT_URI,
    };

    // get url to sign user in and consent to scopes needed for application
    pca.getAuthCodeUrl(authCodeUrlParameters).then((response) => {
        res.redirect(response);
    }).catch((error) => console.log(JSON.stringify(error)));
});

app.get('/redirect', (req, res) => {
    const tokenRequest = {
        code: req.query.code,
        scopes: ["user.read"],
        redirectUri: REDIRECT_URI,
    };

    pca.acquireTokenByCode(tokenRequest).then((response) => {
        console.log("\nResponse: \n:", response);
        // Return the current user's name
        console.log(response.account.name);
        res.send(response.account.name);
        res.sendStatus(200);
    }).catch((error) => {
        console.log(error);
        res.status(500).send(error);
    });
});


app.listen(SERVER_PORT, () => console.log(`Msal Node Auth Code Sample app listening on port ${SERVER_PORT}!`))
```

## References

- [QuickStart](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-v2-nodejs-webapp-msal)
