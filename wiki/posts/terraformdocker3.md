---
type: post
slug: terraformdocker3
title: "Terraform on Your Laptop (Part 3)"
date: "2026-11-29"
series: Terraform on Your Laptop
part: 3
builds_on: ["terraformdocker2"]
topics: ["terraform", "docker", "sql-server", "t-sql"]
tools: ["Terraform", "SQL Server", "Docker Desktop", "T-SQL"]
status: current
checked: "2026-11-30"
source_hash: "528c17a9b6c3"
---

**Summary.** I add a SQL Server container to the C# site, write the data access as T-SQL stored procedures, and watch what Terraform replaces, keeps and refuses to destroy.

## What I did
- I wrote one idempotent T-SQL script with tables and three stored procedures.
- I let Terraform create the network, volume, password, image, container and schema step in order.
- I changed the C# and then a stored procedure, and compared the plans.
- I deleted the database container by hand and saw the data survive in the volume.
- I marked the volume prevent_destroy and tried to destroy everything.

## Claims
- The visit counts survive replacing the web containers.
  > "The data survived because it lives in the database, not in the containers."
- A health check plus wait makes Terraform wait for SQL Server.
  > "Terraform does not move on to the next resource until SQL Server is really accepting connections."
- Changing a stored procedure replaces only the schema step.
  > "One resource, and nothing else."
- A recreated database container kept all its data because the data lives in the volume.
  > "The new database container came up with all of the visit counts intact, because the data lives in the volume"
- prevent_destroy made Terraform refuse to destroy the volume.
  > "Terraform refused, and nothing was destroyed: all four containers were still running afterwards."
- The generated password is still stored in plain text in the state file.
  > "But it is still written in plain text in the terraform.tfstate file."

## Outcome
Replacing containers is safe for data when the data lives in a volume, and database code changes show up in the plan like any other change.

## Caveats
Running sqlcmd from Terraform is a shortcut, not a migration tool. The site logs in as the administrator.
