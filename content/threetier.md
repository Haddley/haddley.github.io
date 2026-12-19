---
title: "Blazor WASM API SQL Server Stored Procedure"
description: "Three Tiers"
date: "2023-03-25"
categories: [".NET"]
tags: "blazor, web-api, sql-server, stored-procedures"
slug: "threetier"
image: "/assets/images/threetier/posts-meta.svg"
---



I used the Visual Studio ASP.NET Core SPA template to demonstrate how Blazor WebAssembly, ASP.NET Core, and Microsoft SQL Server work together.


## ChatGPT

**How do I create an ASP.NET application that connects to SQL Server and has a Blazor Web Assembly UI using Individual authentication?**

To create an ASP.NET application that connects to SQL Server and has a Blazor Web Assembly UI using Individual authentication, you can follow these steps:

Create a new ASP.NET Core Web Application project in Visual Studio.
Choose Blazor WebAssembly as the project template.
Choose Individual Accounts as the authentication type.
Choose the ASP.NET Core hosted option, which will create a separate server project and a client-side Blazor WebAssembly project.
Click Create to create the project.
In the server project, open the appsettings.json file and add a connection string to your SQL Server database.
Install the Microsoft.EntityFrameworkCore.SqlServer NuGet package in the server project.
Create a DbContext class that inherits from Microsoft.EntityFrameworkCore.DbContext and represents your database schema.
In the DbContext class, add a DbSet property for each entity you want to work with.
In the ConfigureServices method of the server's Startup.cs file, add a call to AddDbContext to register your DbContext with the application's dependency injection system.
In the client-side Blazor project, create a service class that uses HttpClient to call the server-side API methods you want to use.
Use dependency injection to inject the service class into your Blazor components, and call its methods as needed.

![](assets/images/threetier/screen-shot-2023-03-25-at-3.33.18-pm-1430x872.webp)
*Visual Studio 2022 for Mac (ASP.NET Core is cross platform)*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.33.48-pm-1536x1086.webp)
*Blazor WebAssembly App template*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.34.12-pm-1536x1090.webp)
*Individual Authentication (local app.db database)*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.34.35-pm-1536x1085.webp)
*I named the project/solution haddley_blazor_api (notice that in names the ASP.NET Core code generators seem to prefer underscores over dashes)*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.35.13-pm-1536x841.webp)
*I reviewed the generated projects*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.35.48-pm-1536x926.webp)
*I ran the ASP.NET Core web site*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.35.58-pm-1536x926.webp)
*I created an account and logged in*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.37.36-pm-1536x328.webp)
*dotnet add package Microsoft.EntityFrameworkCore.SqlServer --version 6.0.15*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.48.59-pm-1536x230.webp)
*dotnet ef dbcontext scaffold "server=192.168.0.3;initial catalog=ToDo;user id=sa;password=Passw0rd123" Microsoft.EntityFrameworkCore.SqlServer -o Models --data-annotations --force*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.49.13-pm-1536x492.webp)
*I reviewed the entity framework classes generated from the database schema*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.55.33-pm-1536x956.webp)
*I selected the API Controller with actions using Entity Framework*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.55.58-pm-1484x706.webp)
*I created a ToControl to handle requests to /api/ToDo*

![](assets/images/threetier/screen-shot-2023-03-25-at-3.59.20-pm-1536x790.webp)
*I reviewed the generated controller code*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.00.31-pm-1536x287.webp)
*I tested the ToDo controller by navigating to /api/ToDo.*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.03.07-pm-630x238.webp)
*I moved the Item.cs file to the Shared project (so that it could be used by the Server and the Client projects.*

![](assets/images/threetier/screen-shot-2023-03-25-at-5.33.26-pm-1536x649.webp)
*builder.Services.AddDbContext(options => options.UseSqlServer("server=192.168.0.3;initial catalog=ToDo;user id=sa;password=Passw0rd123"));*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.17.07-pm-1536x593.webp)
*I was able to login*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.17.27-pm-1536x384.webp)
*I was able to view the todo items using the new Razor page.*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.18.52-pm-1536x268.webp)
*I updated the application's navigation menu*

![](assets/images/threetier/screen-shot-2023-03-25-at-5.36.49-pm-1536x482.webp)
*I created a stored procedure to return the to do items*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.45.22-pm-1536x278.webp)
*I updated the API implementation to use the stored procedure*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.45.49-pm-1536x348.webp)
*I reviewed the To Do page (populated using the stored procedure)*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.53.15-pm-1536x670.webp)
*I updated the stored procedure to prefix each description with "Urgent "*

![](assets/images/threetier/screen-shot-2023-03-25-at-4.53.26-pm-1536x503.webp)
*I refreshed the To Do page*