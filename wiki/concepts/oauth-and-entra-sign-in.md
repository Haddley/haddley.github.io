---
type: concept
slug: oauth-and-entra-sign-in
title: "OAuth and Microsoft Entra sign-in"
description: "I use OAuth to sign users and bots in to my own servers and to other services, with Microsoft Entra ID, GitHub and Google as the providers: the client, the resource, the redirect address, the secret and the approval screen."
posts: [al-go-workflows, grokmath4, grokgoogleads5, grokgoogleads1, grokgoogleadsprivacy, businesscentralmcpclaudecode, configurecopilotsinglesignonforweb, spring-boot-6, customconnectorsappregistrations, azure-active-directory2, azure-active-directory]
status: current
checked: "2026-12-17"
manual: true
---

**Summary.** I used OAuth in eleven posts, with Microsoft Entra ID as the provider in seven, GitHub in one and Google in three. The same pieces came up each time: an app registration for the client, a second one for the resource when the resource is my own, the address that the provider sends the browser back to, a secret or PKCE, the scopes, and an approval screen. The post that goes furthest is the Grok Bot one, where I signed a bot in to my own MCP server through Entra and then followed the approval screens, the service principal and the clean-up.

## The idea
- In OAuth an application gets access to a resource for a user, and the application never sees the user's password.
- When both sides are mine, each has its own app registration: one for the client, such as a custom connector or a Grok client, and one for the resource, which is my API or my MCP server.
- The client's registration holds the redirect address, which is where the provider sends the browser back, with a one-time code after the sign-in. Microsoft also calls it the reply address or reply URL.
- A web client has a secret, which is a password for the application and stays out of the repository. A client that cannot keep a secret is a public client, and it uses PKCE and no secret.
- Scopes say what the client may do, and they name either the resource's scope, such as `access_as_user` or `user_impersonation`, or the provider's, such as the Google Ads `adwords` scope.
- The first sign-in asks the user to approve what the client may do. With Entra a missing service principal stops the sign-in before that screen, and a pre-authorized client skips the screen.
- Entra's own error says why a sign-in failed, and the client's page may hide it. I found the real reason by replaying the request and reading the error in the address bar.
- Google's consent screen has a Testing mode in which the refresh token expires after seven days, so I set it to In production.
- Files that hold a secret or a refresh token are credentials, and I keep them out of Git.

## Claims
- A GitHub workflow that deploys to Business Central signs in as an app of its own, which I registered in the Azure Portal.
  > "To deploy, the workflows need their own identity. I registered an app in the Azure Portal." — al-go-workflows
- With no user signed in, the app takes an application permission, which an administrator grants.
  > "*I chose Application permissions and ticked Automation.ReadWrite.All*" — al-go-workflows
  > "*I clicked Grant admin consent*" — al-go-workflows
- After the demo I deleted that app registration, and Azure can restore it for 30 days.
  > "I deleted the app registration in the Azure portal. Azure can restore a deleted registration for 30 days." — al-go-workflows
- In OAuth an application accesses a resource on behalf of a user.
  > "In OAuth 2 an application accesses a resource on behalf of a user." — customconnectorsappregistrations
- With GitHub as the provider, my application never sees the user's password.
  > "The application sends the browser to GitHub, the user signs in there, and GitHub sends the browser back with proof, so my application never sees the GitHub password." — spring-boot-6
- For the Power Apps custom connector I made a separate client registration, apart from the registration of the API.
  > "Instead I created a client application registration for the Power Apps Custom Connector." — customconnectorsappregistrations
- A resource registration has to provide at least one scope.
  > "*I noted that the resource must provide at least one scope*" — customconnectorsappregistrations
- The service principal says what the app can do in the tenant and who can access it.
  > "The service principal defines what the app can do in the specific tenant, who can access the app, and what resources the app can access." — customconnectorsappregistrations
- The custom connector signs in through a redirect address that Microsoft's connector service owns.
  > "*I noticed that the redirect URL was set to https://global.consent.azure-apim.net/redirect*" — customconnectorsappregistrations
- When I registered a web app in Entra, I entered a display name and the redirect address.
  > "*I entered the display name "who am i" and the redirect URI.*" — azure-active-directory
- The first sign-in with Entra asks the user to consent.
  > "*...I was asked to consent to passing my details to the "who am i" application.*" — azure-active-directory
- The Entra quickstart updated the redirect address of my single-page app to my local address.
  > "*I allowed the Quickstart to update the Redirect URI to "http://localhost:3000/"*" — azure-active-directory2
- A single-page app signs in through a public client from the MSAL library.
  > "As authPopup.js (or authRedirect.js) is loaded myMSALObj is set to a new msal.PublicClientApplication instance using msalConfig." — azure-active-directory2
- Copilot Studio single sign-on needed two app registrations.
  > "To configure Copilot with single sign-on, I created two Application Registrations." — configurecopilotsinglesignonforweb
- The Copilot Studio registration has a fixed web redirect address, which Copilot Studio shows on its Security page.
  > "*The Authenticated App Registration had a Web Redirect URI https://token.botframework.com/.auth/web/redirect*" — configurecopilotsinglesignonforweb
  > "*I noted that the Redirect URL could be copied from the Copilot Studio Security|Authentication page*" — configurecopilotsinglesignonforweb
- A client secret is a password for the application.
  > "A client secret is a password for the application." — spring-boot-6
- With GitHub I registered the application, received a client id and a client secret, and gave GitHub the callback address.
  > "I registered the application in GitHub's Developer settings and received a client id and a client secret, and I told GitHub the callback URL that it may send the browser back to." — spring-boot-6
- The real client values stay out of the repository.
  > "Keep the real values in environment variables or in a file that Git ignores, and generate a new secret if one is ever exposed." — spring-boot-6
- To connect Claude Code to Business Central I used a bridge that handles the HTTP transport and the Microsoft sign-in on Claude Code's behalf.
  > "Business Central's MCP server speaks HTTP rather than stdio, though, so the bridge between the two is `mcp-remote`, an npm package that handles the HTTP transport and the Microsoft sign-in on Claude Code's behalf." — businesscentralmcpclaudecode
- That client needs a loopback redirect address, which I registered on the Mobile and desktop applications platform.
  > "The MCP OAuth flow needs a loopback redirect URI to listen on locally during sign-in." — businesscentralmcpclaudecode
  > "I went to Authentication, clicked Add a Redirect URI, and chose the "Mobile and desktop applications" platform." — businesscentralmcpclaudecode
  > "I entered `http://localhost:33418/oauth/callback` as the redirect URI and clicked Configure." — businesscentralmcpclaudecode
- The Google OAuth consent screen must be In production, because a Testing app's refresh token expires after seven days.
  > "An app left in Testing mode has a refresh token that expires after seven days, and then every call fails until I sign in again." — grokgoogleads5
- The consent page shows the app name of the Cloud project and not the name of the OAuth client.
  > "The consent page shows the app name of the Cloud project, not the name of the OAuth client." — grokgoogleads5
- A browser that is already signed in can authorize the wrong login, so I read the consent page before I click Allow.
  > "A browser already signed in as the admin can quietly authorize the wrong login, so I read the consent page before I clicked Allow." — grokgoogleads5
- The key file holds a client secret and a refresh token, so it is a secret.
  > "The file `google-ads.yaml` is a secret: it holds the client secret and a refresh token." — grokgoogleads5
- The local Google Ads agent's key file holds a refresh token.
  > "The script writes `google-ads.yaml`, which holds a refresh token." — grokgoogleads1
- Google has no read-only scope for the Google Ads API.
  > "Google offers no read-only scope for the Google Ads API, so the bot uses the same `adwords` scope." — grokgoogleadsprivacy
- For Grok Bot I made the client a public client with no secret.
  > "I made a second app registration, for my tenant only: a public client with no secret, because Grok's form says that PKCE only is recommended." — grokmath4
- Entra cannot register a client on request, so Grok needs a client ID that I create.
  > "so Grok needs a client ID from me." — grokmath4
- OAuth calls the reply address the redirect URI, and Entra keeps it on the client's registration.
  > "OAuth calls it the redirect URI, and Entra keeps it on the client's registration." — grokmath4
- Grok's reply address is fixed, and I read it from the sign-in request that Grok builds.
  > "its reply address is `https://grok.com/connectors-oauth-exchange-code/`." — grokmath4
- When the sign-in failed, Grok's popup hid the cause.
  > "This time Grok's popup ended on its own page, **Unable to authorize app**, which says nothing about the cause." — grokmath4
- Microsoft refused the sign-in until the server's registration had a service principal.
  > "the server's app registration had no service principal (an enterprise application) in my tenant." — grokmath4
- A pre-authorized client gets no approval screen.
  > "A pre-authorized client gets no approval screen from Microsoft, and I did not test whether the allowed list was needed." — grokmath4
- A ticked box on Microsoft's second approval screen made the approval cover everyone in the organization.
  > "The grants that it made are for everyone in the organization (`AllPrincipals`), for the scopes `user_impersonation` and `offline_access`." — grokmath4

## Where the posts differ
- The redirect address is the client's address. For a tool on my own machine it is a loopback address, for a bot or a service in the cloud it is a fixed address that the service owns, and for my own web app it is my own address.
  > "I entered `http://localhost:33418/oauth/callback` as the redirect URI and clicked Configure." — businesscentralmcpclaudecode
  > "its reply address is `https://grok.com/connectors-oauth-exchange-code/`." — grokmath4
  > "*The Authenticated App Registration had a Web Redirect URI https://token.botframework.com/.auth/web/redirect*" — configurecopilotsinglesignonforweb
- A web client has a secret and a public client has none.
  > "A client secret is a password for the application." — spring-boot-6
  > "I made a second app registration, for my tenant only: a public client with no secret, because Grok's form says that PKCE only is recommended." — grokmath4
- The provider changes what I register and who approves. Entra needs registrations and, for a resource of my own, a service principal. GitHub needs a client id, a secret and a callback. Google needs a consent screen.
  > "the server's app registration had no service principal (an enterprise application) in my tenant." — grokmath4
  > "I registered the application in GitHub's Developer settings and received a client id and a client secret, and I told GitHub the callback URL that it may send the browser back to." — spring-boot-6
  > "An app left in Testing mode has a refresh token that expires after seven days, and then every call fails until I sign in again." — grokgoogleads5

## What I concluded
Every OAuth sign-in in these posts came down to the same questions: who the client is, what the resource is, where the provider sends the browser back, whether the client has a secret or uses PKCE, and what the user approves. I register the redirect address exactly as the client sends it, with the slash at the end, and I keep secrets and refresh tokens out of Git. When a sign-in fails, I read the provider's own error and not the client's page. With Entra, an approval can cover the whole organization, so for a test I delete the registrations, the service principals and the grants afterwards.
