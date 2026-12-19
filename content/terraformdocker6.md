---
title: "Terraform on Your Laptop"
part: 6
description: "Remote state and locking on a laptop, for the Kubernetes environments from Part 5: Terraform state moved from local files into PostgreSQL, one schema and one role per directory, tested with a lock clash, a refused credential, a killed apply and a teammate's fresh clone."
date: "2026-11-30"
categories: ["DevOps", "SQL"]
tags: "terraform, kubernetes, remote-state, state-locking, postgresql"
slug: "terraformdocker6"
image: "/assets/images/terraformdocker6/poster.svg"
hidden: false
---

# Terraform Remote State: Keep State in a Shared, Locked Place

Four posts in this series said the same thing in different words: "a team would keep the state file in a shared, locked place". In [Part 1](/posts/terraformdocker/) I said I would try that. In [Part 3](/posts/terraformdocker3/) I warned that the state file holds secrets. In [Part 5](/posts/terraformdocker5/) I gave each environment its own state file, and said that on a team each one needs its own protected home. This post does it.

Until now every state file has been an ordinary file in the directory where I ran Terraform. That is fine for one person on one laptop, and it breaks down in three ways. The state exists on one machine only. Two people can run `apply` at the same time and overwrite each other. And the file holds generated passwords, so it needs protecting like a secret.

The fix is a **remote backend**: Terraform keeps the state in a shared service instead of a file, and locks it while a command runs. In this post I move Part 5's four directories (the cluster platform and the dev, UAT and prod environments on Kubernetes) onto a remote backend. Then I try to break it with a lock clash, a refused credential, a killed apply and a teammate's fresh clone.

I ran everything on Docker Desktop on my Mac with Terraform 1.17.2.

![](assets/images/terraformdocker6/remote-state.svg)
*Four local state files move into one database. Each directory gets its own schema and its own role, and one role is refused access to another's schema*

## Which backend, and why PostgreSQL

On a real team the state usually goes to cloud storage, such as an S3 bucket or an Azure storage account. I wanted something that runs on my laptop with no cloud account. I tried a local S3-compatible server first, and the images would not pull: `minio/minio` failed to pull from Docker Hub, and the copy on Quay asked for a login. So I used a backend that is built into Terraform and needs only a public image: `pg`, which stores state in PostgreSQL and uses the database for locking.

The ideas carry over to the cloud backends: state in a shared service, a lock around each command, and separate access for each environment. The details differ, and I note where, at the end.

:::no-dumb-questions
**Q: What is a backend?**
A: The place where Terraform keeps its state. The default is the `local` backend: a `terraform.tfstate` file in the working directory. A remote backend keeps it somewhere shared.

**Q: Do I have to change my Terraform files?**
A: One block, `backend "pg" {...}`, inside the `terraform` block. The resources do not change.

**Q: What about the state I already have?**
A: `terraform init -migrate-state` copies it into the new backend.
:::

## The state store: created by Terraform, with its own state

Something has to create the database that will hold the state, and it cannot keep its own state in itself. So the state store lives in a small `bootstrap` directory whose own state stays in a local file. That is the usual answer to the chicken-and-egg problem, and it is the one directory that I would back up carefully.

The `bootstrap` directory starts a PostgreSQL container, and then it creates one **role** and one **schema** for each of my four directories: `platform`, `dev`, `uat` and `prod`. Each role owns its schema and has no rights on the others. Each schema has one table, `states`, where that directory's state will live. Here is the part that creates a role:

```hcl
resource "terraform_data" "role" {
  for_each = local.directories

  triggers_replace = [docker_container.pg.id]
  depends_on       = [terraform_data.sequence]

  provisioner "local-exec" {
    command = <<-EOT
      docker exec -e PGPASSWORD="$ADMIN_PASSWORD" tfstate-db psql -U admin -d terraform_state -v ON_ERROR_STOP=1 -c "
        CREATE ROLE ${each.key} LOGIN PASSWORD '$ROLE_PASSWORD';
        CREATE SCHEMA ${each.key} AUTHORIZATION ${each.key};
        REVOKE ALL ON SCHEMA ${each.key} FROM PUBLIC;
        CREATE TABLE ${each.key}.states (id bigint NOT NULL DEFAULT nextval('public.global_states') PRIMARY KEY, name text, data text);
        CREATE UNIQUE INDEX states_by_name ON ${each.key}.states (name);
        ALTER TABLE ${each.key}.states OWNER TO ${each.key};"
    EOT

    environment = {
      ADMIN_PASSWORD = random_password.admin.result
      ROLE_PASSWORD  = random_password.role[each.key].result
    }
  }
}
```

The passwords are generated, and the bootstrap directory hands back one connection string for each directory:

```hcl
output "connection_strings" {
  description = "One connection string for each directory. Each role can reach only its own schema."
  sensitive   = true
  value = {
    for d in local.directories :
    d => "postgres://${d}:${random_password.role[d].result}@localhost:5544/terraform_state?sslmode=disable"
  }
}
```

You can download the files: [bootstrap/main.tf](/assets/images/terraformdocker6/shop-infra/bootstrap/main.tf), [platform/main.tf](/assets/images/terraformdocker6/shop-infra/platform/main.tf) and [environments/dev/main.tf](/assets/images/terraformdocker6/shop-infra/environments/dev/main.tf). The UAT and prod files differ from dev only in the schema name and the values from Part 5.

The plan was `14 to add`. Then I asked PostgreSQL what it had made:

```
  Schema  |  Name  | Type  |  Owner
----------+--------+-------+----------
 dev      | states | table | dev
 platform | states | table | platform
 prod     | states | table | prod
 uat      | states | table | uat
```

:::watch-it
I hit two problems building this, and both are worth knowing. First, the `pg` backend wants to create a shared sequence in PostgreSQL's `public` schema, and a limited role is rightly not allowed to. So I create the tables myself and tell the backend to skip creating them, with the `skip_*_creation` settings below. Second, my four role scripts ran in parallel and collided on shared database objects: first on creating the sequence, and then on a single `GRANT` for it. The sequence is now its own step, and the grant is another step that waits for all four roles. Parallel provisioners that touch the same database object need ordering.
:::

## The starting point: Part 5's environments, with local state

I recreated Part 5's setup at version 1.2.0 with ordinary local state: the platform (1 resource) and dev, UAT and prod (11 resources each). Each directory had a `terraform.tfstate` file, about 12 KB for the platform and about 29 KB for each environment:

```
12233  platform/terraform.tfstate
28842  environments/dev/terraform.tfstate
28842  environments/uat/terraform.tfstate
28862  environments/prod/terraform.tfstate
```

## The backend block

In each directory I added a `backend` block to the `terraform` block. This is dev's:

```hcl
terraform {
  backend "pg" {
    schema_name          = "dev"
    skip_schema_creation = true
    skip_table_creation  = true
    skip_index_creation  = true
  }
```

Notice what is missing: the connection string. A backend block cannot use variables, and a password should not live in a file anyway. The backend reads the connection string from an environment variable, `PG_CONN_STR`. I set it for each directory from the bootstrap output, and each directory gets its own role's string:

```
export PG_CONN_STR="$(terraform -chdir=../../bootstrap output -json connection_strings \
  | python3 -c 'import sys,json; print(json.load(sys.stdin)["dev"])')"
```

## Migrate the state

```PROMPT
terraform init -migrate-state
```

Terraform noticed the existing local state and asked what to do:

```
Initializing the backend...
Do you want to copy existing state to the new backend?
  Pre-existing state was found while migrating the previous "local" backend to the
  newly configured "pg" backend. No existing state was found in the newly
  configured "pg" backend. Do you want to copy this state to the new "pg"
  backend? Enter "yes" to copy and "no" to start with an empty state.

  Enter a value: yes

Successfully configured the backend "pg"! Terraform will automatically
use this backend unless the backend configuration changes.
```

I answered `yes` in dev. For the other three I used `-force-copy`, which answers it for me. Then I checked three things.

**The local files are empty.** Terraform left the files in place, but emptied them: all four were 0 bytes.

**A plan still sees everything.** In each directory:

```
platform: No changes. Your infrastructure matches the configuration.
dev:      No changes. Your infrastructure matches the configuration.
uat:      No changes. Your infrastructure matches the configuration.
prod:     No changes. Your infrastructure matches the configuration.
```

**The state is in the database.** I asked PostgreSQL, as its administrator, what was in each schema:

```
dev      | default | 28841 | t
platform | default | 12233 | f
prod     | default | 28861 | t
uat      | default | 28841 | t
```

The columns are the directory, the Terraform workspace (`default`, because I did not use workspaces), the size in bytes, and whether the state contains a field called `result`. That is where the `random` provider stores a generated password. Dev, UAT and prod contain one. The platform does not.

![](assets/images/terraformdocker6/docker-desktop-state-store.webp)
*Docker Desktop with everything running: the cluster node, the three environment databases and `tfstate-db`, the new state store, on port 5544*

:::watch-it
The state is still a place for secrets. Moving it into a database does not make it safe by itself. It means I now have one place to protect: restrict who can reach it, encrypt it, and back it up. The bootstrap directory also holds the administrator password, in its own local state.
:::

## Locking: two commands at once

A lock stops two commands from changing the same state at the same moment. I tested it in dev. In one terminal I started an apply that replaces the database container. That takes about ten seconds, because Terraform waits for SQL Server to be healthy. Three seconds in, I ran a plan in a second terminal:

```
Error: Error acquiring the state lock

Error message: Workspace is already locked: default
Lock Info:
  ID:        ffdc3bb9-c4cf-0bb3-d896-fb96dc27336c
  Operation: OperationTypePlan
  Who:       <user>@<laptop>
  Version:   1.17.2

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again.
```

The second command was refused at once. Look closely at the "Lock Info". It describes my second command, a plan, not the apply that holds the lock. With this backend it does not tell me who holds the lock. Other backends may record the holder, and I did not test them.

I ran a third command, with `-lock-timeout=60s`. It printed `Acquiring state lock. This may take a few moments...`, waited for the apply to finish, and then ran: `No changes`.

![](assets/images/terraformdocker6/state-lock.svg)
*One state, one lock. The second command is refused at once, and the third waits for its turn*

## Access: each directory has its own key

The roles make the isolation real. I tried dev's credentials against prod's directory:

```
$ cd environments/prod
$ PG_CONN_STR=<dev's connection string> terraform plan
Error: pq: permission denied for schema prod
```

And prod's own credentials in the same directory:

```
No changes. Your infrastructure matches the configuration.
```

In Part 5, separate directories meant a command in dev could not change prod by accident. Now someone holding only dev's credentials cannot read prod's state at all.

## A crash: kill the apply

What happens to the lock if a run dies? I started the same apply again, waited four seconds, and killed Terraform with `kill -9`, so it had no chance to clean up.

The lock was not left behind. A plan straight afterwards ran without waiting. This backend ties the lock to the database connection, so when the process died, the connection closed and the lock went with it. In a backend where the lock is a stored record, a crash can leave it behind, and `terraform force-unlock` removes it. I did not need it here.

But the infrastructure was left half-changed. The plan showed:

```
# module.shop.docker_container.db has been deleted
# module.shop.docker_container.db will be created
# module.shop.terraform_data.db_schema must be replaced

Plan: 2 to add, 0 to change, 1 to destroy.
```

I ran the apply to repair it, and it failed:

```
Error: Unable to create container: Error response from daemon: Conflict. The
container name "/dev-db" is already in use by container "<id>". You have to
remove (or rename) that container to be able to reuse that name.
```

The killed run had already asked Docker to create the new database container. It existed, healthy, but Terraform's state did not record it. I removed the orphan with `docker rm -f dev-db`, applied again, and the result was `Apply complete! Resources: 2 added, 0 changed, 0 destroyed.` A plan said `No changes`, and the site answered on its port.

A lock is not a transaction. It stops two commands clashing, and it does not make one command all-or-nothing. A killed apply can leave real resources that the state does not know about, and the fix is to find them and clean up.

## A teammate: a fresh clone

I committed the backend blocks and the bootstrap directory to the repository, and then I made a fresh clone in another folder, as a teammate would. It had no state files, because they are not in git. There was one catch: the cluster's connection file, `platform/kubeconfig`, is a credential and is not in git either, so I copied it in, as a teammate would get it from me. Then in the clone's dev directory, with dev's connection string:

```
$ terraform init
Successfully configured the backend "pg"! Terraform will automatically
use this backend unless the backend configuration changes.

$ terraform plan
No changes. Your infrastructure matches the configuration.
```

The clone saw exactly what I saw, with zero local state files. That is what "shared" means.

## Clean up

I destroyed the directories through the remote backend, then the state store itself:

```
prod: Destroy complete! Resources: 11 destroyed.
uat: Destroy complete! Resources: 11 destroyed.
dev: Destroy complete! Resources: 11 destroyed.
platform: Destroy complete! Resources: 1 destroyed.
bootstrap: Destroy complete! Resources: 14 destroyed.
```

The order matters: the state store is last, because the other four need it to run. Docker's `kind` network was left behind again, as in Parts 4 and 5, so I removed it by hand.

![](assets/images/terraformdocker6/docker-desktop-all-destroyed.webp)
*After everything was destroyed, Docker Desktop had no containers left*

:::fireside-chat Two commands, one state
**Apply:** I am about to change the cluster, and I need the state to say what I did.

**Plan:** I only want to read it.

**Database:** One of you at a time, please. Apply was here first.

**Plan:** Can I wait?

**Database:** Ask for a lock timeout, and I will tell you when it is free.

**Apply:** And if I crash halfway?

**Database:** Then your connection closes and I release the lock. I cannot tell you what you left behind.
:::

## What remote state gave me

| What I wanted | What happened |
|---|---|
| State that is not on one laptop | A teammate's fresh clone read it with no local files |
| Two commands must not collide | The second was refused at once, and a timeout made the third wait |
| Each environment keeps its own state | Separate schemas, so a plan in one directory saw only its own |
| Dev cannot reach prod's state | Dev's credentials got `permission denied for schema prod` |
| A crash must not jam the state | The lock released itself, and the half-made container was my cleanup |
| No change to the resources | Every plan said `No changes` after the migration |

:::bullet-points
- A remote backend keeps state in a shared place and locks it around each command.
- `terraform init -migrate-state` moves the state, and a plan afterwards proves nothing changed.
- Give each directory its own credentials, so isolation covers the state as well as the resources.
- The state is still full of secrets. It needs protecting, backing up and restricting.
- A lock stops clashes. It does not undo a crashed apply.
- The state store itself has to come from somewhere. The bootstrap directory is that somewhere.
:::

## Where this falls short

- **One PostgreSQL container on a laptop.** It has no replication and no backups. A real state store needs both. Cloud storage services typically offer both, and often keep old versions of the state as well. This backend keeps one copy of each state, and I did not test restoring an old one.
- **The lock information.** With this backend it described my own command, not the holder. A cloud backend may do better, and I did not test one.
- **Connection strings in environment variables.** They keep passwords out of the files, but they are still in my shell. A real setup would get them from a secret manager or a login, per person.
- **The bootstrap directory's state is a local file.** That one file is the keys to the rest.
- **The `pg` backend is not the common choice.** Most teams use S3, Azure Blob Storage or Google Cloud Storage. The ideas are the same, and the configuration is different.
- **The kubeconfig is shared by hand.** In Part 5 the environments read the cluster's connection file from the platform directory. A teammate has to get that file separately. A real setup would let each person log in to the cluster. [Part 7](/posts/terraformdocker7/) removes the file by reading the cluster's details from the platform's state.
- **No pipeline.** I still ran every command myself. Part 5 describes where a pipeline fits, and a pipeline needs exactly this: a shared, locked state and a credential for each environment. [Part 7](/posts/terraformdocker7/) builds one.
- **Parallel provisioners.** My bootstrap hit races between local provisioners, and I fixed them by adding ordering. The point holds for any resource that runs commands against one shared object.

*Everything in this post ran on Docker Desktop on my own machine, with Terraform 1.17.2, the `kreuzwerker/docker` provider 3.9.0, the `hashicorp/random` provider 3.9.1, the `hashicorp/kubernetes` provider 3.6.0, the `tehcyx/kind` provider 0.13.0, the official `postgres:17-alpine` image, a kind node running Kubernetes 1.37.0, and Microsoft's public .NET 10 and `mssql/server:2022-latest` images.*
