---
title: "Terraform on Your Laptop"
part: 8
description: "TODO notes for a possible Part 8 on Kubernetes environments: copying production-like data into UAT, anonymising it, backups, migrations and protecting data. Not for publication."
date: "2026-11-30"
categories: ["DevOps", "SQL"]
image: "/assets/images/terraformdocker7/poster.svg"
tags: "terraform, kubernetes, sql-server, test-data, backups"
hidden: true
slug: "terraformdocker8"
---

# TODO: Data in the Environments (notes, not for publication)

This post is hidden. It holds notes for a possible Part 8, so the ideas are not lost. Remove `hidden: true`, write it properly, give it its own poster, and run the wiki and agent steps when it is ready.

## Where the series stands today

From [Part 3](/posts/terraformdocker3/) and Parts 5 to 7, for the dev, UAT and prod environments:

- Each environment has its own SQL Server container, outside the Kubernetes cluster, with its own Docker volume (`dev-sqldata`, `uat-sqldata`, `prod-sqldata`) and its own generated password.
- One script, `init.sql`, creates the tables and the stored procedures. Terraform runs it whenever the script changes or the database container is replaced. It creates tables only if they are missing, and it seeds the four products only when it creates the `Products` table.
- The `Visits` table is filled by real traffic, one row per pod.
- Data survives web changes and replacing the database container (shown in Part 3). It does not survive `terraform destroy`, and a rollback does not restore it.
- Nothing keeps the three databases in step with each other.

## TODO: what is missing

### 1. No copying of prod data into UAT

- [ ] Decide what UAT is for. UAT data today is only the seed script plus test traffic, so it does not resemble prod: no volume, no awkward values, no history.
- [ ] Show a copy from prod to UAT with SQL Server's `BACKUP DATABASE` and `RESTORE DATABASE`: take a `.bak` file in the prod container, copy it out with `docker cp`, copy it into the UAT container, restore it.
- [ ] Decide how Terraform fits. Is the copy a `terraform_data` step, a pipeline job, or not Terraform's job at all? My guess is a pipeline job, because it is an operation, not a resource.
- [ ] Settle how often to refresh UAT, and what happens to UAT data that testers created since the last refresh.
- [ ] Restore must not break the schema: the restored database brings its own tables and procedures, so check how `init.sql` and the restore interact. Which one wins?
- [ ] Time the restore and note the size of the backup.

### 2. No anonymising

- [ ] The current tables hold no personal data, so the demo needs a table that does, such as `Customers` with a name, an email address and a phone number (all invented).
- [ ] Show what goes wrong without anonymising: real-looking personal data, copied to UAT, visible to testers who should not see it.
- [ ] Compare the options: a scripted `UPDATE` that replaces values after the restore, dynamic data masking (which hides values from some users but does not change the stored data), and generating synthetic data instead of copying anything.
- [ ] Keep the same shape of data, so tests still mean something: consistent fake values, no broken joins, similar lengths and distributions.
- [ ] Add a check that proves nothing leaked: a query that fails the pipeline if any real-looking email address or phone number remains in UAT.
- [ ] Say plainly that the privacy rules that apply to the data are a legal question, and that I am showing a technique, not giving legal advice.

### 3. Backups and restore for every environment

- [ ] Scheduled backups of prod (and what "scheduled" means in a Terraform and Kubernetes world: a Kubernetes CronJob, or a pipeline job).
- [ ] Store backups somewhere other than the same volume. A backup inside the volume it protects is not a backup.
- [ ] Prove a restore works. Time how long it takes and test the restored data.
- [ ] Part 3 protected its volume with `prevent_destroy`, and the Part 5 module does not. Fix the module, or explain why not.

### 4. A migration tool instead of one script

- [ ] Replace `init.sql` run by `sqlcmd` with versioned migrations (EF Core migrations, a DACPAC or Flyway) that keep a history of what ran.
- [ ] Show a migration that changes the shape of a table and is promoted dev, then UAT, then prod.
- [ ] Show what a destructive migration does to the rollback story. In Part 5 a rollback restores code and procedures, not data.
- [ ] Decide between rolling back and rolling forward with a fix.

### 5. Data in the promotion pipeline

- [ ] Add data checks to the pipeline from Part 7: row counts, constraints, and stored procedure results compared before and after a release.
- [ ] Run the migration in UAT against prod-like data before prod sees it.
- [ ] Decide what blocks a release: failing data checks, a restore that was not tested, or both.

### 6. Protecting data from `terraform destroy`

- [ ] `prevent_destroy` cannot take a variable, so one module cannot switch it on for prod and off for dev. Test that claim and show the alternatives: a separate stateful directory with its own state that the app environment never destroys, or a different module for prod.
- [ ] Show the damage: destroy UAT and watch its database go (the Part 5 behaviour), then compare with the protected design.

### 7. Smaller items

- [ ] Reference data (things the site needs to work) versus test data (things testers need). Keep them apart.
- [ ] A least-privilege login for the web site, instead of the `sa` account.
- [ ] Rotating the generated passwords: what happens to the Secret, the pods and the state.
- [ ] A drift check that UAT's schema equals prod's before a release.

## Ideas for the demo

- Keep the same site and the same three environments. Add a `Customers` table with invented personal data to `init.sql`, so that there is something worth anonymising.
- Build it on the Part 6 and Part 7 setup (remote state, the pipeline), and test every claim before it goes in a post, as in the earlier parts.
- One animated diagram: prod data flows through a masking step into UAT, and a check at the end that blocks the release if anything real is left.

## Open questions

- Is the copy-and-anonymise job part of Terraform, the pipeline, or a separate tool?
- How much of this fits in one post, and what should be split into a Part 9?
- Can a restore of a SQL Server backup between two containers be shown without paid tooling? Test it first.
