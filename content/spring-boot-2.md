---
title: "Java Spring Boot"
part: 2
description: "Generating a Spring Boot project with start.spring.io, running it locally, and deploying it to Azure App Service with GitHub Actions"
date: "2023-10-26"
categories: ["Java", "Azure"]
tags: "spring-boot, spring-data-jpa, jpa"
slug: "spring-boot-2"
image: "/assets/images/spring-boot-2/poster.svg"
---


I used [https://start.spring.io](https://start.spring.io), Visual Studio Code, GitHub and Microsoft Azure to generate an Spring application, to run the Spring application on my laptop and to deploy the Spring application to Microsoft Azure

:::brain-power Before you read on
When you push a change to GitHub, what would have to happen for that change to appear on a live website? Write down the steps, and then see how many of them GitHub Actions does for you here.
:::

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-9.55.59-am-1895x1185.webp)
*I created a new GitHub repository (haddley-java)*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-9.56.35-am-1898x717.webp)
*I clicked the Open with GitHub Desktop menu item*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-9.57.18-am-1604x710.webp)
*I used the Open in Visual Studio Code (Insiders) button to open the repository in Visual Studio Code*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-9.57.51-am-1605x790.webp)
*I needed some sample code*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-9.59.05-am-1899x896.webp)
*https://spring.io/quickstart explains how to create a sample project*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.02.47-am-1898x693.webp)
*I logged into the Azure Portal to see what versions of Java were supported*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.03.01-am-1897x508.webp)
*I clicked the Web App Create link*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.03.26-am-1898x504.webp)
*The latest version of Java supported was 17*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.37.23-am-1897x762.webp)
*I navigated to https://start.spring.io/ and updated Group to "com.haddley" and added the Spring Web dependency*

:::no-dumb-questions
**Q: What is start.spring.io?**

A: A web page that generates the skeleton of a Spring Boot project. I chose the group name and the Spring Web dependency, clicked GENERATE, and copied the downloaded project into my repository.

**Q: Why did I look at the Java versions in the Azure portal first?**

A: The Azure Web App only runs the Java versions that it supports, and the latest version in the portal at that time was 17. I wanted the project and the runtime to match, so I chose Java 17 in both.
:::

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.38.08-am-1895x891.webp)
*I clicked the GENERATE button*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.42.36-am-1198x430.webp)
*I copied the generated file to my local copy of the haddley-java repository*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.44.21-am-1609x793.webp)
*I updated the code to include support for the /hello path and ran using ./mvnw spring-boot:run*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.44.49-am-1605x790.webp)
*Tomcat initialized with port 8080*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.45.31-am-1895x154.webp)
*I navigated to http://localhost:8080/hello*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.46.15-am-1604x709.webp)
*I checked my changes*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.46.28-am-1605x710.webp)
*I clicked Push origin to upload my changes to GitHub*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.46.43-am-1603x711.webp)
*The changes were uploaded*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.48.44-am-1895x892.webp)
*I added an Azure Resource Group (haddley-java-rg)*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.49.32-am-1897x894.webp)
*I selected the Java 17 runtime*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.49.59-am-1895x894.webp)
*I changed the Pricing plan to "Free" and clicked the Next: Deployment button*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.51.14-am-1897x462.webp)
*The Continuous deployment option was disabled so I clicked the Previous button*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.51.33-am-1896x894.webp)
*I selected the Basic B1 pricing plan*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.51.47-am-1894x891.webp)
*I enabled Continuous deployment and clicked the Authorize button*

:::watch-it Continuous deployment was not available on the Free plan
When I chose the Free pricing plan, the Continuous deployment option was disabled, so I went back and selected the Basic B1 plan. Check which features each plan allows before you choose one, and check what the plan costs.
:::

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.52.06-am-1278x719.webp)
*I clicked the Authorize AzureAppService button*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.52.20-am-1281x722.webp)
*I entered an Authorization code*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.53.10-am-1898x894.webp)
*I selected organization Haddley. I selected the haddley-java repository*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.53.31-am-1896x892.webp)
*I selected the main branch*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.53.56-am-1895x894.webp)
*I reviewed the GitHub Actions configuration*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.55.13-am-1896x891.webp)
*I clicked the Create button*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.55.45-am-1896x891.webp)
*I waited*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-10.59.45-am-1896x894.webp)
*When deployment was complete I clicked the Go to resource button*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.00.03-am-1896x892.webp)
*I reviewed the Web App overview and clicked on the https://haddley-java.azurewebsites.net link*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.00.34-am-1896x291.webp)
*I reviewed the Azure deployed application*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.01.10-am-1894x500.webp)
*I returned to the GitHub repository and reviewed the GitHub Actions workflow history*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.01.36-am-1896x892.webp)
*I reviewed the workflow summary*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.03.13-am-1897x1208.webp)
*I reviewed the workflow file*

:::under-the-hood What the workflow file does
Azure added a GitHub Actions workflow file to my repository, and the screenshot shows it. It runs when I push to the main branch, and it can also be started by hand. A build job checks out the code, sets up Java 17, runs mvn clean install, and uploads the JAR file. A deploy job waits for the build job, downloads the JAR file, and sends it to the haddley-java Web App using a publish profile that GitHub keeps as a secret. That is why pushing a commit later in this post redeployed the site.
:::

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.04.41-am-1602x791.webp)
*I updated the source code adding a home page*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.05.06-am-1604x789.webp)
*I ran the updated code locally*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.05.25-am-1895x173.webp)
*I accessed the home page at http://localhost:8080*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.06.06-am-1604x708.webp)
*I commited the update (to the main branch)*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.06.29-am-1609x709.webp)
*I pulled changes from the GitHub repository*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.06.42-am-1607x709.webp)
*I pushed my change to GitHub*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.06.53-am-1602x708.webp)
*There were no conflicts/issues*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.07.15-am-1899x595.webp)
*I returned to GitHub and saw that the Merge branch workflow had started*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.08.40-am-1898x1208.webp)
*The Merge branch workflow completed with no errors*

![](assets/images/spring-boot-2/screenshot-2023-10-26-at-11.09.30-am-1896x165.webp)
*I navigated to https://haddley-java.azurewebsites.net to view the new home page*

:::test-drive Try it yourself
1. Change the text of the home page in your project, and run it locally to check it.
2. Commit the change and push it to the main branch.
3. Watch the workflow run in the Actions tab of the GitHub repository.
4. When both jobs have finished, reload the Azure URL and look for your change.
:::

:::bullet-points Recap
- start.spring.io generates a Spring Boot project that I can run with ./mvnw spring-boot:run.
- Azure App Service can run it with a Java 17 runtime, and the Basic B1 plan allowed Continuous deployment where the Free plan did not.
- Azure created a GitHub Actions workflow that builds the JAR with Maven and deploys it when I push to main.
- A push to GitHub was enough to update the live website, with no manual upload.
:::

## References

- [How to deploy your Spring Boot app to Azure App Service with GitHub Actions](https://www.youtube.com/watch?v=CPsI1KnVSOM)