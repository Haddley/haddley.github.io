---
title: "Microsoft SQL Server"
part: 1
description: "Microsoft SQL Server 2019 Docker image."
date: "2021-03-14"
categories: ["SQL"]
tags: "sql-server, docker, database, t-sql"
slug: "mssqlserver"
image: "/assets/images/mssqlserver/posts-meta.svg"
---


## Docker image

I downloaded and ran the amd64 Docker image from [https://hub.docker.com/_/microsoft-mssql-server](https://hub.docker.com/_/microsoft-mssql-server)

**$ docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=Passw0rd****123" -p 1433:1433 --name sql -d mcr.microsoft.com/mssql/server:****2019-latest**

![](assets/images/mssqlserver/image-28-651x336.webp)
*docker run*

![](assets/images/mssqlserver/screen-shot-2021-03-14-at-5.03.27-pm-1538x1266.webp)
*Azure Data Studio - New Connection*

![](assets/images/mssqlserver/screen-shot-2021-03-14-at-5.05.30-pm-1540x1264.webp)
*I connected to the database instance running on 192.168.68.109*


## RESTORE DATABASE

I opened a shell for the Docker image and downloaded the AdventureWorks2019.bak database backup.

**$ cd /usr**

**$ wget https://github.com/Microsoft/sql-server-samples/releases/download/adventureworks/AdventureWorks2019.bak**

I opened a database query window and ran this query.

```sql
RESTORE DATABASE AdventureWorks2019 
FROM DISK = N'/usr/AdventureWorks2019.bak'
WITH MOVE 'AdventureWorks2017' TO '/usr/AdventureWorks2019.mdf',
MOVE 'AdventureWorks2017_Log' TO '/usr/AdventureWorks2019_Log.ldf'
```

![](assets/images/mssqlserver/screen-shot-2021-03-14-at-5.56.57-pm-1836x1029.webp)
*RESTORE DATABASE*

![](assets/images/mssqlserver/screen-shot-2021-03-14-at-6.08.10-pm-1836x1031.webp)
*AdventureWorks Products*


## Product names in a .NET Core console app

```bash
% dotnet new sln
```

```bash
% dotnet new console -o dotnet-sql 
```

```bash
% dotnet sln add ./dotnet-sql/dotnet-sql.csproj
```

```bash
% cd dotnet-sql
% dotnet new gitignore
```

I added the [NuGet](/posts/nuget/) package.

```bash
% dotnet add package System.Data.SqlClient
```

![](assets/images/mssqlserver/screen-shot-2021-03-15-at-7.10.16-pm-1836x1133.webp)
*dotnet add package System.Data.SqlClient*


## Program.cs

I wrote code to retrieve details from the Product table using C#.

![](assets/images/mssqlserver/screen-shot-2021-03-16-at-8.49.39-pm-1126x740.webp)
*dotnet run*


## Product names in a Node console app

**$ node index.js**

I wrote code to retrieve details from the Product table using JavaScript and the `mssql` node module.

![](assets/images/mssqlserver/screen-shot-2021-03-25-at-5.50.18-pm-1134x734.webp)
*node index.js*


## Product names in a Java console app

**$ javac Program.java**

then

**$ java -cp ".:/Users/neilhaddley/sqljdbc_9.2/enu/mssql-jdbc-9.2.1.jre11.jar" Program**

or

**$ export CLASSPATH=.:/Users/neilhaddley/sqljdbc_9.2/enu/mssql-jdbc-9.2.1.jre11.jar

$ java Program**

I wrote code to retrieve details from the Product table using Java.

![](assets/images/mssqlserver/screen-shot-2021-03-25-at-5.48.28-pm-1134x736.webp)
*java Program.java*