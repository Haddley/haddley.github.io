---
title: "AL-Go workflows"
description: "Build, test, deploy and release"
date: "2026-12-17"
categories: ["Business Central","DevOps","Microsoft Dynamics"]
tags: "al-go, github-actions, al-language, unit-testing, app-registration, ci-cd"
hidden: false
slug: "al-go-workflows"
image: "/assets/images/al-go-workflows/posts-meta.svg"
---

I used the [AL-Go for GitHub](https://github.com/microsoft/AL-Go) workflows to build two Business Central apps, run their unit tests, deploy them to a sandbox and release them to production.

In [an earlier post](/posts/al-go-pte/) I set up AL-Go with Docker on a Windows laptop. This time GitHub Actions did the building.

:::brain-power Before you read on
You change one line of an app. What has to happen before a user sees that change in production? Write the steps down, then count how many of them you would like to do by hand.
:::

## Create the repository

![](assets/images/al-go-workflows/gh-01-use-this-template.webp)
*I opened the AL-Go-PTE template and clicked Use this template*

![](assets/images/al-go-workflows/gh-02-new-repository.webp)
*I named the repository al-go-workflows-demo and made it public*

![](assets/images/al-go-workflows/gh-03-repository-created.webp)
*GitHub created the repository*

![](assets/images/al-go-workflows/gh-04-actions-first-run.webp)
*The first CI/CD run started by itself*

## Add an app

![](assets/images/al-go-workflows/gh-05-create-a-new-app.webp)
*I ran the Create a new app workflow, cleared Include Sample code and ticked Direct Commit*

## Build it

![](assets/images/al-go-workflows/gh-06-run-cicd.webp)
*I ran the CI/CD workflow by hand*

:::no-dumb-questions
**Q: Why did I run CI/CD by hand? The app was committed to main.**
A: A commit that a workflow makes with its own token does not start another workflow. The commits that I push myself do.
:::

![](assets/images/al-go-workflows/gh-07-cicd-success.webp)
*The build passed in 17 minutes 45 seconds*

![](assets/images/al-go-workflows/gh-08-cicd-artifacts.webp)
*The build produced the app as an artifact, and warned me about what was still missing*

## A codeunit for maths

I cloned the repository and added a codeunit to the Maths app. Business Central has its own `Math` codeunit in the `System.Utilities` namespace, so I used it for the trigonometry.

```al
namespace Haddley.Maths;

using System.Utilities;

codeunit 50100 Maths
{
    procedure DistanceInKm(FromLatitude: Decimal; FromLongitude: Decimal; ToLatitude: Decimal; ToLongitude: Decimal): Decimal
    var
        Math: Codeunit Math;
        HaversineValue: Decimal;
    begin
        // The haversine formula: the distance between two points on a sphere
        HaversineValue :=
            Math.Sin(ToRadians(ToLatitude - FromLatitude) / 2) * Math.Sin(ToRadians(ToLatitude - FromLatitude) / 2) +
            Math.Cos(ToRadians(FromLatitude)) * Math.Cos(ToRadians(ToLatitude)) *
            Math.Sin(ToRadians(ToLongitude - FromLongitude) / 2) * Math.Sin(ToRadians(ToLongitude - FromLongitude) / 2);

        exit(Round(2 * EarthRadiusInKm() * Math.Atan2(Math.Sqrt(HaversineValue), Math.Sqrt(1 - HaversineValue)), 0.1));
    end;

    procedure PercentOf(Part: Decimal; Whole: Decimal): Decimal
    var
        ZeroWholeErr: Label 'The whole cannot be zero.';
    begin
        if Whole = 0 then
            Error(ZeroWholeErr);

        exit(Round(Part / Whole * 100, 0.01));
    end;

    local procedure ToRadians(AngleInDegrees: Decimal): Decimal
    var
        Math: Codeunit Math;
    begin
        exit(AngleInDegrees * Math.Pi() / 180);
    end;

    local procedure EarthRadiusInKm(): Decimal
    begin
        exit(6371);
    end;
}
```

I also added a small page called Maths Calculator, so that the app has something to show on screen.

## Unit tests

In Business Central a unit test is a procedure marked `[Test]` inside a codeunit with `Subtype = Test`. Tests live in their own app.

![](assets/images/al-go-workflows/gh-09-create-a-new-test-app.webp)
*I ran the Create a new test app workflow*

The new test app already depended on `Library Assert`. I added a dependency on the Maths app to its `app.json`, and then the tests.

```al
codeunit 50150 "Maths Tests"
{
    Subtype = Test;

    var
        Assert: Codeunit "Library Assert";
        Maths: Codeunit Maths;

    [Test]
    procedure DistanceFromAtlantaToChicago()
    var
        Distance: Decimal;
    begin
        // [WHEN] I ask for the distance from Atlanta to Chicago
        Distance := Maths.DistanceInKm(33.749, -84.388, 41.8781, -87.6298);

        // [THEN] it is about 947.5 km
        Assert.AreNearlyEqual(947.5, Distance, 1, 'Atlanta to Chicago');
    end;

    [Test]
    procedure PercentOfRejectsAZeroWhole()
    begin
        // [WHEN] I divide by zero
        asserterror Maths.PercentOf(1, 0);

        // [THEN] I get my own error message
        Assert.ExpectedError('The whole cannot be zero.');
    end;
}
```

`asserterror` says that the next line must fail. `Assert.ExpectedError` then checks that it failed for the reason that I expected.

:::pencil Write a test
Write a test that checks that 3 of 4 is 75 percent.

:::answer
```al
[Test]
procedure ThreeOfFourIsSeventyFivePercent()
begin
    Assert.AreEqual(75, Maths.PercentOf(3, 4), '3 of 4');
end;
```
:::
:::

## A second app for customer locations

I ran Create a new app and Create a new test app again. The second app, Customer Locations, depends on the Maths app.

![](assets/images/al-go-workflows/gh-10-create-customer-locations.webp)
*I created the Customer Locations app*

The app adds a latitude and a longitude to the Customer table.

```al
tableextension 50200 "Customer Location" extends Customer
{
    fields
    {
        field(50200; Latitude; Decimal)
        {
            Caption = 'Latitude';
            DecimalPlaces = 0 : 6;
        }
        field(50201; Longitude; Decimal)
        {
            Caption = 'Longitude';
            DecimalPlaces = 0 : 6;
        }

        // When the City changes, move the customer on the map
        modify(City)
        {
            trigger OnAfterValidate()
            var
                CityCoordinates: Codeunit "City Coordinates";
            begin
                if not CityCoordinates.SetLocationFromCity(Rec) then begin
                    Rec.Latitude := 0;
                    Rec.Longitude := 0;
                end;
            end;
        }
    }
}
```

The coordinates come from the city. I listed the three cities that my CRONUS customers use: Atlanta, Chicago and Miami. An install codeunit fills in the customers that are already there.

```al
codeunit 50201 "Customer Locations Install"
{
    Subtype = Install;

    trigger OnInstallAppPerCompany()
    var
        CityCoordinates: Codeunit "City Coordinates";
    begin
        // Fill in the existing customers from the City that they already have
        CityCoordinates.SetLocationsForAllCustomers();
    end;
}
```

The map is the Leaflet map from my [Map Extension](/posts/mapextension/) post, in a control add-in.

```javascript
function ShowLocation(latitude, longitude, customerName) {
    ...
        // The map style: satellite pictures
        L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri'
        }).addTo(map);
    ...
}
```

The tests make their own customers, so they do not depend on the demo data.

```al
[Test]
procedure ChangingTheCityMovesTheLocation()
var
    Customer: Record Customer;
begin
    // [GIVEN] a test customer with no location
    CreateCustomer(Customer, 'TEST-MOVE', '');

    // [WHEN] the city is entered
    Customer.Validate(City, 'Chicago');

    // [THEN] the location follows it
    Assert.AreEqual(41.8781, Customer.Latitude, 'Latitude');
    Assert.AreEqual(-87.6298, Customer.Longitude, 'Longitude');
end;
```

All of the code is in [al-go-workflows-demo](https://github.com/Haddley/al-go-workflows-demo).

## Let GitHub sign in to Business Central

To deploy, the workflows need their own identity. I registered an app in the Azure Portal.

![](assets/images/al-go-workflows/az-01-app-registrations.webp)
*I opened App registrations and clicked New registration*

![](assets/images/al-go-workflows/az-02-register-an-application.webp)
*I named the app AL-Go deployment, for my tenant only*

![](assets/images/al-go-workflows/az-03-app-overview.webp)
*The overview shows the Application (client) ID and the Directory (tenant) ID*

![](assets/images/al-go-workflows/az-04-api-permissions.webp)
*I opened API permissions and clicked Add a permission*

![](assets/images/al-go-workflows/az-05-business-central-api.webp)
*I chose Dynamics 365 Business Central*

![](assets/images/al-go-workflows/az-06-automation-permission.webp)
*I chose Application permissions and ticked Automation.ReadWrite.All*

![](assets/images/al-go-workflows/az-07-permission-added.webp)
*The permission was added, and was not yet granted*

![](assets/images/al-go-workflows/az-08-grant-admin-consent.webp)
*I clicked Grant admin consent*

![](assets/images/al-go-workflows/az-09-consent-granted.webp)
*The permission was granted*

![](assets/images/al-go-workflows/az-10-certificates-and-secrets.webp)
*I opened Certificates & secrets*

![](assets/images/al-go-workflows/az-11-add-a-client-secret.webp)
*I added a client secret*

![](assets/images/al-go-workflows/az-12-client-secret-created.webp)
*Azure shows the value once, so I copied it straight away*

Business Central has to know the app too. In each environment I opened Microsoft Entra Applications, entered the client ID, and gave it the `D365 AUTOMATION` and `EXTEN. MGT. - ADMIN` permission sets.

![](assets/images/al-go-workflows/bc-01-user-will-be-created.webp)
*Enabling the app creates a user for it*

![](assets/images/al-go-workflows/bc-02-entra-application-sandbox.webp)
*The app in SandboxRun11, with its two permission sets*

![](assets/images/al-go-workflows/bc-03-entra-application-production.webp)
*The same in Production*

:::watch-it The card locks while the app is enabled
I set State to Disabled, added the two permission sets, and set it to Enabled again.
:::

## Environments and secrets

![](assets/images/al-go-workflows/gh-11-new-environment.webp)
*I created a GitHub environment with the same name as my sandbox*

![](assets/images/al-go-workflows/gh-12-environments.webp)
*I added Production (Production) for the production environment*

The name in brackets tells AL-Go that this is production, so CI/CD does not deploy to it.

![](assets/images/al-go-workflows/gh-14-new-secret-authcontext.webp)
*I added a repository secret named AUTHCONTEXT*

The value is one line of JSON.

```json
{"TenantID":"<tenant id>","ClientID":"<client id>","ClientSecret":"<client secret>"}
```

![](assets/images/al-go-workflows/gh-15-secrets-list.webp)
*GitHub lists the name of a secret and never shows its value again*

"Update AL-Go System Files" changes workflow files, which the token that a workflow is given may not do. It needs a secret of its own, so I created a fine-grained personal access token for this one repository.

![](assets/images/al-go-workflows/gh-16-new-token.webp)
*I named the token and gave it 7 days*

![](assets/images/al-go-workflows/gh-17-token-permissions.webp)
*I chose one repository, with Contents, Pull requests and Workflows read and write, and Actions read-only*

![](assets/images/al-go-workflows/gh-18-token-confirm.webp)
*I checked the summary and generated the token*

![](assets/images/al-go-workflows/gh-19-new-secret-ghtokenworkflow.webp)
*I pasted it into a secret named GHTOKENWORKFLOW*

:::watch-it Anyone who holds these can act as your pipeline
I did not put either value in a file or a chat. I gave the token one repository and a short life. Delete the client secret when you no longer need it.
:::

## Deploy to the sandbox

My next push built the apps and then ran a job called Deploy to SandboxRun11. The job was green, but nothing was installed.

![](assets/images/al-go-workflows/gh-20-cicd-with-deploy.webp)
*The run passed, including Deploy to SandboxRun11*

![](assets/images/al-go-workflows/gh-21-test-results-nine.webp)
*All nine tests passed: five for Customer Locations and four for Maths*

![](assets/images/al-go-workflows/gh-22-no-authentication-context.webp)
*The annotations told me that no authentication context was found*

:::watch-it A green deploy job does not always mean that it deployed
I saved the secret while that run was already going. GitHub reads repository secrets when a run is queued, so that run never saw it. Read the annotations.
:::

I used the Publish To Environment workflow instead. `latest` means the newest build, and `current` means the newest release.

![](assets/images/al-go-workflows/bc-04-sandbox-before.webp)
*Before: a customer in SandboxRun11 with no location*

![](assets/images/al-go-workflows/gh-23-publish-latest-to-sandbox.webp)
*I published the latest build to SandboxRun11*

![](assets/images/al-go-workflows/gh-24-publish-succeeded.webp)
*The publish took under four minutes*

:::watch-it This deployment route is being retired
AL-Go published my apps through the Business Central automation API, because my app registration only has `Automation.ReadWrite.All`. Microsoft lists the extension upload in that API as deprecated, with removal planned for 2027 release wave 1. The preferred route is the admin center API, which needs the `AdminCenter.ReadWrite.All` permission and an entry under Authorized Microsoft Entra apps in the admin center.
:::

![](assets/images/al-go-workflows/bc-05-sandbox-map.webp)
*Trey Research, in Chicago, now has a map*

![](assets/images/al-go-workflows/bc-06-sandbox-location.webp)
*The latitude, longitude and distance came from the City*

![](assets/images/al-go-workflows/bc-07-sandbox-maths-calculator.webp)
*The Maths Calculator page from the Maths app*

![](assets/images/al-go-workflows/bc-08-sandbox-extensions.webp)
*Extension Management lists both apps as version 1.0.5.0*

![](assets/images/al-go-workflows/bc-09-sandbox-customer-list.webp)
*The Customer List has the map too*

## Release

![](assets/images/al-go-workflows/gh-25-create-release.webp)
*I ran Create release, with tag 1.0.0 and +0.1 as the new version number*

![](assets/images/al-go-workflows/gh-26-release-v1.webp)
*The release holds the apps and the test apps*

The workflow also raised both apps to version 1.1, ready for the next change.

## Promote to Production

![](assets/images/al-go-workflows/bc-10-production-before.webp)
*Before: the same customer in Production*

![](assets/images/al-go-workflows/gh-27-publish-current-to-production.webp)
*I published the current release to Production*

![](assets/images/al-go-workflows/bc-11-production-map.webp)
*Production now has the map*

![](assets/images/al-go-workflows/bc-12-production-location.webp)
*The existing customers were filled in from their City by the install codeunit*

![](assets/images/al-go-workflows/bc-13-production-maths-calculator.webp)
*The Maths Calculator in Production*

![](assets/images/al-go-workflows/bc-14-production-extensions.webp)
*Production lists both apps as version 1.0.5.0*

:::no-dumb-questions
**Q: Why does the Source column say No?**
A: The column says whether the source code of an app can be downloaded from that page. The `app.json` that AL-Go created for each of my apps has `"allowDownloadingSource": false`.

**Q: What is the banner about orphaned data?**
A: Data that was kept when an app was uninstalled or unpublished. Every entry in my Production was a Microsoft app, and none came from this work. I left it alone, because deleting the data cannot be undone.
:::

## Update AL-Go System Files

Every CI/CD run had warned me that there were updates for my AL-Go system. AL-Go does not want me to edit its workflow files by hand. It has a workflow that replaces them.

![](assets/images/al-go-workflows/gh-28-update-al-go-system-files.webp)
*I ran Update AL-Go System Files, and left Direct Commit unticked*

![](assets/images/al-go-workflows/gh-33-update-pull-request.webp)
*The workflow opened a pull request*

The pull request removed the Power Platform workflows and two Copilot review workflows, took the Power Platform build step out of CI/CD, and recorded the version of the template in the settings.

![](assets/images/al-go-workflows/gh-34-pull-request-build-running.webp)
*Pull Request Build ran on it*

![](assets/images/al-go-workflows/gh-35-checks-passed.webp)
*All checks passed, so I merged the pull request*

## Change the map style

I wanted the map to show road and place names. In the tile address for Google Maps, `lyrs=y` is the hybrid style: satellite pictures with names on top. I edited the file in GitHub.

![](assets/images/al-go-workflows/gh-29-edit-map-file.webp)
*I opened CustomerMap.js in the GitHub editor*

![](assets/images/al-go-workflows/gh-30-map-style-changed.webp)
*I changed the tile layer*

```javascript
// The map style: Google hybrid, satellite pictures with road and place names
L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: 'Map data &copy; Google'
}).addTo(map);
```

![](assets/images/al-go-workflows/gh-31-new-branch.webp)
*I committed the change to a new branch*

![](assets/images/al-go-workflows/gh-32-pull-request.webp)
*I opened a pull request*

:::watch-it Google tiles and Google Maps terms
Loading tiles straight from that Google address is outside the Google Maps terms of service, and Google can block it. I did it here for a demonstration. For a real app, use the Google Maps Platform with a key, or a tile service whose terms allow your use.
:::

![](assets/images/al-go-workflows/gh-36-map-checks-passed.webp)
*The checks passed, so I merged the map change*

## Release 1.1 and promote the change

Merging was all that the sandbox needed. CI/CD built the apps as version 1.1.7.0 and deployed them to SandboxRun11.

![](assets/images/al-go-workflows/gh-37-merge-build-passed.webp)
*The build of the merged change passed, including Deploy to SandboxRun11*

![](assets/images/al-go-workflows/gh-38-no-updates-available.webp)
*All nine tests passed, and the warning about updates was gone*

![](assets/images/al-go-workflows/bc-15-sandbox-new-map.webp)
*SandboxRun11 shows road and place names on the map*

I checked the map in the sandbox, then ran Create release again with tag 1.1.0.

![](assets/images/al-go-workflows/gh-39-release-v1-1.webp)
*Release v1.1 lists the two pull requests as what changed*

Then I ran Publish To Environment with `current` and `Production`, as before.

![](assets/images/al-go-workflows/bc-16-production-new-map.webp)
*Production has the new map style*

![](assets/images/al-go-workflows/bc-17-production-two-versions.webp)
*Extension Management lists 1.1.7.0 as installed, and keeps 1.0.5.0*

:::no-dumb-questions
**Q: Why are there two versions of each app?**
A: Only one version of each is installed, the one that is ticked. Upgrading leaves the old version published but not installed. I can unpublish it to take it off the list, starting with Customer Locations because it depends on Maths.
:::

:::bullet-points Recap
- AL-Go for GitHub gave me workflows to create apps, build, test, release and publish.
- My unit tests ran inside the build.
- CI/CD deploys to sandbox environments. Production takes a release and Publish To Environment.
- GitHub needs a Microsoft Entra app with the Automation permission, and Business Central needs to know about it.
- Read the annotations, because a green job can still have done nothing.
:::

:::test-drive Try it yourself
1. Create a repository from the AL-Go-PTE template and run Create a new app with the sample code.
2. Run CI/CD and read the build summary.
3. Add a test that fails, push it, and watch what happens to the build.
4. Create a release and publish it to a sandbox.
:::

## References

- [al-go-workflows-demo](https://github.com/Haddley/al-go-workflows-demo), the code in this post
- [AL-Go for GitHub](https://github.com/microsoft/AL-Go)
- [AL-Go-PTE template](https://github.com/microsoft/AL-Go-PTE)
- [Register a sandbox environment](https://github.com/microsoft/AL-Go/blob/main/Scenarios/RegisterSandboxEnvironment.md)
- [Update AL-Go system files](https://github.com/microsoft/AL-Go/blob/main/Scenarios/UpdateAlGoSystemFiles.md)
- [Automation APIs](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/administration/itpro-introduction-to-automation-apis), including the deprecation notice and unpublishing
- [AL-Go-PTE](/posts/al-go-pte/), my earlier post
- [Map Extension](/posts/mapextension/), where the map came from
