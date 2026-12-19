---
title: "Terraform on Your Laptop"
part: 3
description: "I added a SQL Server container to the C# web site with Terraform, wrote the database layer as T-SQL stored procedures, and watched what Terraform replaced, kept and refused to destroy."
date: "2026-11-29"
categories: ["DevOps", "SQL"]
tags: "terraform, docker, sql-server, stored-procedures, csharp"
slug: "terraformdocker3"
image: "/assets/images/terraformdocker3/poster.svg"
hidden: false
---

# Terraform, a C# Web Site and SQL Server: Replace the App and Keep the Data

In [Part 1](/posts/terraformdocker/) I ran a public image with Terraform. In [Part 2](/posts/terraformdocker2/) I built a C# web site and scaled it to three copies. The site had no memory, though. Every time Terraform replaced a container, nothing survived.

In this post I give the site a database layer: SQL Server, in its own Docker container, with all of its data access written as T-SQL stored procedures. Then I change the app, change a stored procedure, delete the database container by hand, and try to destroy everything. After each step I look at the plan and at the web site.

I ran everything on Docker Desktop on my Mac with Terraform 1.17.2. You can download the files: [main.tf](/assets/images/terraformdocker3/main.tf), [init.sql](/assets/images/terraformdocker3/init.sql), [Program.cs](/assets/images/terraformdocker3/Program.cs), [site.csproj](/assets/images/terraformdocker3/site.csproj), [Dockerfile](/assets/images/terraformdocker3/Dockerfile) and [terraform.tfvars](/assets/images/terraformdocker3/terraform.tfvars). The starting point is where Part 2 ended: three copies of version 2.0 of the site.

## What the database is for

I gave the database two small jobs, because each one shows something about Terraform:

- **A visit counter.** Every page view calls a stored procedure that adds one to a counter for the container that served it. All three web copies share one database, so the page can show visits per container and a total. This shows three copies sharing one source of truth.
- **A product list.** The page reads four products through another stored procedure. This is the data I later change the query for, to show Terraform noticing a change to database code.

Both are things I want to outlive any one web container. That is the point of the demo: I can replace the web containers freely, but the data has to stay.

:::no-dumb-questions
**Q: Is SQL Server another Docker container?**
A: Yes. It is Microsoft's public `mcr.microsoft.com/mssql/server:2022-latest` image, running as a container of its own next to the three web containers. The web containers reach it by its name, `terraform-demo-db`, over a Docker network that Terraform also creates.

**Q: Does it run on a Mac with Apple silicon?**
A: It did on mine. The image is built for Intel (`amd64`) processors, so I set `platform = "linux/amd64"` on the image, and Docker Desktop ran it under emulation. It was ready for connections in a few seconds. The image is large, 2.21 GB on disk, so the first pull takes a while.
:::

## The database layer: T-SQL

All of the database code lives in one script, `init.sql`. It creates the database, the two tables and three stored procedures. I wrote it so I can run it any number of times: it creates things only if they are missing, and `CREATE OR ALTER PROCEDURE` replaces a procedure with the new definition.

```sql
IF DB_ID(N'ShopDemo') IS NULL
    CREATE DATABASE ShopDemo;
GO

USE ShopDemo;
GO

IF OBJECT_ID(N'dbo.Visits', N'U') IS NULL
    CREATE TABLE dbo.Visits (
        Instance   nvarchar(64) NOT NULL PRIMARY KEY,
        VisitCount int          NOT NULL
    );
GO

IF OBJECT_ID(N'dbo.Products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Products (
        Id    int IDENTITY(1,1) PRIMARY KEY,
        Name  nvarchar(100) NOT NULL,
        Price decimal(10,2) NOT NULL
    );

    INSERT dbo.Products (Name, Price) VALUES
        (N'Garden gloves', 12.50),
        (N'Watering can',  24.00),
        (N'Tomato seeds',   4.20),
        (N'Compost 20 L',   9.80);
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_RecordVisit
    @Instance nvarchar(64)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Visits
       SET VisitCount = VisitCount + 1
     WHERE Instance = @Instance;

    IF @@ROWCOUNT = 0
        INSERT dbo.Visits (Instance, VisitCount) VALUES (@Instance, 1);
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetVisitSummary
AS
BEGIN
    SET NOCOUNT ON;

    SELECT COALESCE(Instance, N'Total') AS Instance,
           SUM(VisitCount)              AS VisitCount
      FROM dbo.Visits
     GROUP BY ROLLUP (Instance)
     ORDER BY GROUPING(Instance), Instance;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetProducts
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Name, Price
      FROM dbo.Products
     ORDER BY Name;
END
GO
```

Three things in the T-SQL are worth a note:

- `usp_RecordVisit` updates the row and, if no row was updated (`@@ROWCOUNT = 0`), inserts one.
- `usp_GetVisitSummary` uses `GROUP BY ROLLUP (Instance)`, which adds a total row at the end of the per-container rows.
- `usp_GetProducts` sorts by name. That is the line I change in Step 4.

## The C# side

The web site no longer builds SQL. It only calls the stored procedures through `Microsoft.Data.SqlClient`:

```csharp
await using var conn = new SqlConnection(connectionString);
await conn.OpenAsync();

await using (var cmd = new SqlCommand("dbo.usp_RecordVisit", conn) { CommandType = CommandType.StoredProcedure })
{
    cmd.Parameters.AddWithValue("@Instance", Environment.MachineName);
    await cmd.ExecuteNonQueryAsync();
}

await using (var cmd = new SqlCommand("dbo.usp_GetVisitSummary", conn) { CommandType = CommandType.StoredProcedure })
await using (var reader = await cmd.ExecuteReaderAsync())
{
    while (await reader.ReadAsync())
        visits.Append($"<tr><td>{WebUtility.HtmlEncode(reader.GetString(0))}</td><td>{reader.GetInt32(1)}</td></tr>");
}
```

The connection string arrives as an environment variable, `DB_CONNECTION`, which Terraform sets. If the database is unreachable, the page shows a "Database error" message instead of crashing. That matters in Step 5.

## The Terraform changes

I kept everything from Part 2 and added six resources. First, a password. I did not want to type or store one, so Terraform generates it:

```hcl
resource "random_password" "sa" {
  length      = 20
  min_upper   = 2
  min_lower   = 2
  min_numeric = 2
  min_special = 1
  special     = true
  # Characters that are safe in a connection string
  override_special = "!#-_"
}
```

Then a network for the containers to talk on, and a volume to hold the data:

```hcl
resource "docker_network" "demo" {
  name = "terraform-demo-net"
}

resource "docker_volume" "sqldata" {
  name = "terraform-demo-sqldata"
}
```

The database image and container come next:

```hcl
resource "docker_image" "sql" {
  name         = "mcr.microsoft.com/mssql/server:2022-latest"
  platform     = "linux/amd64"
  keep_locally = true
}

resource "docker_container" "db" {
  name  = "terraform-demo-db"
  image = docker_image.sql.image_id

  env = [
    "ACCEPT_EULA=Y",
    "MSSQL_SA_PASSWORD=${random_password.sa.result}",
  ]

  networks_advanced {
    name = docker_network.demo.name
  }

  volumes {
    volume_name    = docker_volume.sqldata.name
    container_path = "/var/opt/mssql"
  }

  healthcheck {
    test         = ["CMD-SHELL", "/opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P \"$MSSQL_SA_PASSWORD\" -Q 'SELECT 1' || exit 1"]
    interval     = "5s"
    timeout      = "3s"
    retries      = 20
    start_period = "5s"
  }

  wait         = true
  wait_timeout = 120
}
```

Two details in the container matter:

- The **`healthcheck`** runs a trivial query every five seconds, and **`wait = true`** makes Terraform wait until it passes. Terraform does not move on to the next resource until SQL Server is really accepting connections.
- The **`volumes`** block mounts the volume at `/var/opt/mssql`, where SQL Server keeps its data files. The data therefore lives in the volume, not in the container.

Next is the step that applies the T-SQL script:

```hcl
resource "terraform_data" "db_schema" {
  triggers_replace = [
    filesha1("${path.module}/db/init.sql"),
    docker_container.db.id,
  ]

  provisioner "local-exec" {
    command = "docker cp ${path.module}/db/init.sql terraform-demo-db:/tmp/init.sql && docker exec -e SQLCMDPASSWORD=\"$SA_PASSWORD\" terraform-demo-db /opt/mssql-tools18/bin/sqlcmd -C -b -S localhost -U sa -i /tmp/init.sql"

    environment = {
      SA_PASSWORD = random_password.sa.result
    }
  }
}
```

`terraform_data` is a resource that does no infrastructure work of its own. Here it runs the script with `sqlcmd` inside the database container. Its `triggers_replace` list holds two things: the fingerprint of `init.sql`, and the ID of the database container. If either changes, Terraform runs the script again.

Finally, the web containers get the connection string, join the network, and wait for the schema step:

```hcl
resource "docker_container" "site" {
  count = var.instances
  name  = "terraform-demo-site-${count.index + 1}"
  image = docker_image.site.image_id

  env = [
    "SITE_TITLE=${var.site_title}",
    "SITE_COLOR=${var.site_color}",
    "DB_CONNECTION=Server=terraform-demo-db;Database=ShopDemo;User Id=sa;Password=${random_password.sa.result};TrustServerCertificate=True",
  ]

  networks_advanced {
    name = docker_network.demo.name
  }

  depends_on = [terraform_data.db_schema]

  ports {
    internal = 8080
    external = 8080 + count.index
  }
}
```

:::watch-it
The password is generated and stored by Terraform. It is marked sensitive, so the plan shows `(sensitive value)` instead of the text. But it is still written in plain text in the `terraform.tfstate` file. That file must never go into source control, and on a team it belongs in a protected shared store. This is a demo on my laptop, not a pattern for production. [Part 6](/posts/terraformdocker6/) shows a shared store with a lock.
:::

## Step 1: add the database layer

```PROMPT
terraform init
terraform plan
terraform apply -auto-approve
```

`init` downloaded one more provider, `hashicorp/random`. The plan said:

```
# docker_container.db will be created
    + env = (sensitive value)
# docker_container.site[0] must be replaced
    ~ env = (sensitive value) # forces replacement
# docker_container.site[1] must be replaced
# docker_container.site[2] must be replaced
# docker_image.site must be replaced
# docker_image.sql will be created
# docker_network.demo will be created
# docker_volume.sqldata will be created
# random_password.sa will be created
# terraform_data.db_schema will be created

Plan: 10 to add, 0 to change, 4 to destroy.
```

The three web containers are replaced because their settings changed: they now have a connection string, and the password inside it is hidden. The web image is rebuilt because the C# code now uses SQL Server. The apply went in dependency order:

```
docker_container.db: Creation complete after 6s
terraform_data.db_schema: Provisioning with 'local-exec'...
terraform_data.db_schema: Creation complete after 0s
docker_container.site[1]: Creation complete after 1s
docker_container.site[2]: Creation complete after 1s
docker_container.site[0]: Creation complete after 1s

Apply complete! Resources: 10 added, 0 changed, 4 destroyed.
```

The database container took 6 seconds because Terraform waited for the health check. The schema step ran only after that, and the web containers started last. I never wrote that order down. It comes from the references and from `depends_on`.

I opened a page on each of the three ports and then took a screenshot of the first one:

![](assets/images/terraformdocker3/step1-first-visit.webp)
*Version 3.0 on port 8080. Each container has counted its own visits, and the products come from the database*

Docker Desktop listed four containers: the database, which publishes no port, and the three web copies on ports 8080 to 8082:

![](assets/images/terraformdocker3/docker-desktop-containers-4.webp)
*Docker Desktop showed the SQL Server container and the three web containers. The database row has the SQL Server image and no port*

## Step 2: three copies, one database

I loaded the pages on all three ports several times, and then opened the third:

![](assets/images/terraformdocker3/step2-shared-counter.webp)
*Port 8082 showed the visits recorded by all three containers, not only its own*

The counts are the same whichever copy answers, because they are all asking the same database. With three copies of Part 2's site, each would have kept its own count, and the total would have been unknowable.

## Step 3: change the C# code

I changed `Program.cs`: the version became `3.1` and I added one card saying the shop opens from 9am to 5pm.

```PROMPT
terraform plan
```

```
# docker_container.site[0] must be replaced
# docker_container.site[1] must be replaced
# docker_container.site[2] must be replaced
# docker_image.site must be replaced
    ~ "source_hash" = "c60f139be72a549a714739ec41bc8d52079fcc67" -> "cd9b0f34da0913e67b2b642fd55f91a42252d206"

Plan: 4 to add, 0 to change, 4 to destroy.
```

Look at what is missing. The database container, the volume, the network, the password and the schema step are not in the plan. Only the web image and the three web containers are. Terraform changes the parts that depend on the changed code and leaves the rest alone.

```
docker_image.site: Creation complete after 3s
docker_container.site[2]: Creation complete after 0s
docker_container.site[1]: Creation complete after 0s
docker_container.site[0]: Creation complete after 0s

Apply complete! Resources: 4 added, 0 changed, 4 destroyed.
```

![](assets/images/terraformdocker3/step3-code-change.webp)
*Version 3.1 with the new card. The visit counts are still there, even though every web container is new*

The old containers are gone, but their rows are still in the table, so the page lists them too. The data survived because it lives in the database, not in the containers.

## Step 4: change a stored procedure

I edited one line in `init.sql`, so that the products appear most expensive first:

```sql
     ORDER BY Price DESC;
```

```PROMPT
terraform plan
```

```
# terraform_data.db_schema must be replaced
    ~ triggers_replace = [
        ~ "e0250276e782b5892184a4b8d6245015bb83f37e" -> "980b712e5f61d5b4f66fdd784a285c450cb5a1ba",
          "e57e52e0dbfef1833b68186c5666c8b2d7bf1d98acfebfbc8f9bc17ec1c65768",
      ]

Plan: 1 to add, 0 to change, 1 to destroy.
```

One resource, and nothing else. The fingerprint of `init.sql` changed, so Terraform ran the script again. `CREATE OR ALTER PROCEDURE` replaced the procedure and left the tables and their data alone. The web containers were not touched:

```
terraform_data.db_schema: Destruction complete after 0s
terraform_data.db_schema: Provisioning with 'local-exec'...
terraform_data.db_schema: Creation complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
```

![](assets/images/terraformdocker3/step4-procedure-change.webp)
*The products now run from $24.00 down to $4.20. The web site was not rebuilt or restarted, because only the stored procedure changed*

This is the part I like most. A change to database code is visible in the plan, in version control and in a reviewable diff, like any other change.

## Step 5: lose the database container

Next I did what an unlucky colleague might do. I removed the database container by hand:

```
$ docker rm -f terraform-demo-db
```

The web site noticed straight away:

![](assets/images/terraformdocker3/step5-database-down.webp)
*With the database gone, the page showed a database error and did not crash*

Docker Desktop showed three web containers and no database:

![](assets/images/terraformdocker3/docker-desktop-containers-no-db.webp)
*Docker Desktop with the database container missing*

```PROMPT
terraform plan
```

```
# docker_container.db has been deleted
# docker_container.db will be created
# terraform_data.db_schema must be replaced

Plan: 2 to add, 0 to change, 1 to destroy.
```

Terraform saw that the container was gone and planned to recreate it. It also planned to run the schema script again, because the schema step lists the database container's ID as one of its triggers. The web containers and the volume were not in the plan.

```
docker_container.db: Creation complete after 7s
terraform_data.db_schema: Provisioning with 'local-exec'...
terraform_data.db_schema: Creation complete after 0s

Apply complete! Resources: 2 added, 0 changed, 1 destroyed.
```

:::fireside-chat The container and the volume argue about who owns the data
**Container:** When someone deletes me, everything inside me goes with me.

**Volume:** Not SQL Server's data files. It writes them to `/var/opt/mssql`, and I am mounted there.

**Container:** So when Terraform creates my replacement?

**Volume:** It mounts me again and finds every row where it left it.

**Container:** Then the script that runs afterwards cannot damage anything?

**Volume:** It creates only what is missing, and `CREATE OR ALTER` only replaces the procedures. The rows stay.
:::

![](assets/images/terraformdocker3/step5-data-survived.webp)
*The new database container came up with all of the visit counts intact, because the data lives in the volume*

![](assets/images/terraformdocker3/docker-desktop-containers-db-back.webp)
*Docker Desktop with a new database container next to the three web containers that were never touched*

![](assets/images/terraformdocker3/replace-keep-data.svg)
*What Terraform replaced and what it kept: the web containers and the database container came and went, and the volume never changed*

## Step 6: try to destroy everything

Destroying the demo would also destroy the volume, and with it all of the data. That is fine for a demo and a disaster for a real database, so I added a guard to the volume:

```hcl
resource "docker_volume" "sqldata" {
  name = "terraform-demo-sqldata"

  lifecycle {
    prevent_destroy = true
  }
}
```

Applying this changed nothing: "No changes. Your infrastructure matches the configuration." Then I tried to destroy everything:

```PROMPT
terraform destroy
```

```
Error: Instance cannot be destroyed

  on main.tf line 46:
  46: resource "docker_volume" "sqldata" {

Resource docker_volume.sqldata has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target option.
```

Terraform refused, and nothing was destroyed: all four containers were still running afterwards. To clean up I removed the guard on purpose and ran `terraform destroy` again:

```
Destroy complete! Resources: 10 destroyed.
```

![](assets/images/terraformdocker3/docker-desktop-containers-destroyed.webp)
*After I removed the guard and destroyed everything, Docker Desktop had no containers left*

## What Terraform gave me

| What I changed | What Terraform did |
|---|---|
| Added a database layer | Created the network, volume, password, image and container in the right order, and waited until SQL Server was ready |
| Changed the C# code | Replaced the web image and the three web containers, and left the database alone |
| Changed a stored procedure | Re-ran only the schema script, and touched no containers |
| Deleted the database container by hand | Recreated only that container and re-ran the idempotent script, and the data was still there |
| Tried to destroy everything | Refused, because I had marked the volume as protected |

:::bullet-points
- Data belongs in a volume, so containers can be replaced without losing it.
- `healthcheck` with `wait = true` makes Terraform wait for the database, not only for the container to start.
- A plan lists only what depends on a change. The database stayed out of the plan when I changed the C# code.
- `triggers_replace` lets Terraform notice changes to a file, here the T-SQL script, as well as to infrastructure.
- A generated password never appears in my files or in the plan, but it is in the state file.
- `prevent_destroy` is a cheap seat belt for anything that holds data.
:::

## Where this falls short

- **A shortcut for the schema.** Running `sqlcmd` from `terraform_data` is simple enough to read in a blog post. Real projects usually apply database changes with a migration tool in the delivery pipeline, such as EF Core migrations, a DACPAC or Flyway, with versioned scripts and a history of what ran. Terraform is better at the infrastructure around it.
- **A throwaway password and the `sa` account.** The web site logs in as the SQL Server administrator. A real site would use a login with only the permissions it needs, and it would execute only the stored procedures.
- **A development licence.** The container runs SQL Server's Developer edition by default, which is licensed for development and testing, not for production.
- **A single database container.** One container on one laptop gives me data that survives replacement, not high availability or backups.
- **Emulation.** On Apple silicon, the Intel-only image runs under emulation, which is slower than native.

The workflow is the same one I used in Parts 1 and 2: plan, apply and destroy. The difference is that now it covers a stateful layer, and I had to think about which changes touch data and which do not. [Part 4](/posts/terraformdocker4/) moves the same site onto Kubernetes.

*Everything in this post ran on Docker Desktop on my own machine, with Terraform 1.17.2, the `kreuzwerker/docker` provider 3.9.0, the `hashicorp/random` provider 3.9.1, Microsoft's public .NET 10 images and the public `mssql/server:2022-latest` image.*
