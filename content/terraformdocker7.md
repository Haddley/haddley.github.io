---
title: "Terraform on Your Laptop"
part: 7
description: "Five Terraform odds and ends, tried on the Kubernetes environments from the series: for_each instead of count, terraform test, a pipeline with an approval gate before prod, a data source that reads another directory's state, and terraform import."
date: "2026-11-30"
categories: ["DevOps"]
tags: "terraform, kubernetes, for-each, terraform-test, ci-cd"
slug: "terraformdocker7"
image: "/assets/images/terraformdocker7/poster.svg"
hidden: false
---

# Terraform Odds and Ends: for_each, Tests, a Pipeline, Data Sources and Import

Six posts in, a few questions kept coming up that did not fit anywhere. Each one belongs to a moment in the series, so this post takes them in turn and points back to where they would have fitted:

- **`for_each`**, the other way to make several copies, which [Part 2](/posts/terraformdocker2/) did with `count`.
- **`terraform test`**, for the shared module from [Part 5](/posts/terraformdocker5/).
- **A pipeline**, which Part 5 described and did not build.
- **A data source**, to remove the kubeconfig file that [Part 6](/posts/terraformdocker6/) had to hand to a teammate.
- **`terraform import`**, for the container my killed apply orphaned in Part 6.

I ran everything on Docker Desktop on my Mac with Terraform 1.17.2. The module, environments and remote state are the ones from Parts 5 and 6, with the module at a new version, `v1.3.0`. One piece I could not test: I did not run any workflow on GitHub, and I say where that matters.

## `for_each` instead of `count`

In Part 2 I made three copies of the site with `count`, and each copy was found by its position: `[0]`, `[1]`, `[2]`. That works while the copies are interchangeable. Here is what happens when they are not. I gave each copy its own name, colour and port, in a list:

```hcl
variable "copies" {
  type = list(object({
    name  = string
    color = string
    port  = number
  }))
  default = [
    { name = "blue", color = "#2563eb", port = 8080 },
    { name = "green", color = "#16a34a", port = 8081 },
    { name = "amber", color = "#d97706", port = 8082 },
  ]
}
```

```hcl
resource "docker_container" "site" {
  count = length(var.copies)
  name  = "terraform-demo-site-${var.copies[count.index].name}"
  image = docker_image.site.image_id

  env = [
    "SITE_TITLE=Copy ${var.copies[count.index].name}",
    "SITE_COLOR=${var.copies[count.index].color}",
  ]

  ports {
    internal = 8080
    external = var.copies[count.index].port
  }
}
```

The three containers ran. Then I removed the middle one, `green`, from the list and asked for a plan:

```
# docker_container.site[1] must be replaced
    ~ name     = "terraform-demo-site-green" -> "terraform-demo-site-amber" # forces replacement
    ~ external = 8081 -> 8082 # forces replacement
# docker_container.site[2] will be destroyed
    # (because index [2] is out of range for count)

Plan: 1 to add, 0 to change, 2 to destroy.
```

Position `[1]` now holds `amber`, so Terraform replaces the green container with an amber one, and then destroys the old `amber` at position `[2]`, which nobody asked to touch. I removed one copy and Terraform wanted to rebuild two.

`for_each` finds each copy by a name instead. The copies live in a map:

```hcl
variable "copies" {
  type = map(object({
    color = string
    port  = number
  }))
  default = {
    blue  = { color = "#2563eb", port = 8080 }
    green = { color = "#16a34a", port = 8081 }
    amber = { color = "#d97706", port = 8082 }
  }
}
```

```hcl
resource "docker_container" "site" {
  for_each = var.copies
  name     = "terraform-demo-site-${each.key}"
  image    = docker_image.site.image_id

  env = [
    "SITE_TITLE=Copy ${each.key}",
    "SITE_COLOR=${each.value.color}",
  ]

  ports {
    internal = 8080
    external = each.value.port
  }
}
```

I removed `green` from the map in the same way:

```
# docker_container.site["green"] will be destroyed
    # (because key ["green"] is not in for_each map)

Plan: 0 to add, 0 to change, 1 to destroy.
```

![](assets/images/terraformdocker7/count-vs-for-each.svg)
*Removing the middle copy. With `count` Terraform replaces one copy and destroys another. With `for_each` it destroys only the one I removed*

Docker Desktop showed the same thing. With all three copies running, then after the removal:

![](assets/images/terraformdocker7/docker-desktop-for-each-three.webp)
*Three copies, each named by its key*

![](assets/images/terraformdocker7/docker-desktop-for-each-two.webp)
*After removing `green`. `blue` and `amber` kept the container IDs they had before, so Terraform did not touch them*

Use `count` for a number of identical copies, such as three web pods that differ only by name. Use `for_each` when each copy has its own identity, and a copy might be added or removed on its own.

## `terraform test` for the shared module

The module from Part 5 is what every environment runs, so a mistake in it reaches dev, UAT and prod. `terraform test` runs checks against a configuration, and it is a good gate before a module version is tagged and promoted.

First I made the module reject bad inputs. The environment name becomes a Kubernetes namespace and a Docker name, so it has to be a valid one:

```hcl
variable "environment" {
  type        = string
  description = "Short name of the environment, such as dev or prod. It names the namespace and prefixes the database resources."

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{0,20}$", var.environment))
    error_message = "The environment must start with a lower-case letter and use only lower-case letters, digits and hyphens, up to 21 characters, because it becomes a Kubernetes namespace and a Docker name."
  }
}
```

I added a similar rule for the number of pods, 1 to 10. Then I wrote the tests, in a file in the module's `tests` folder. They plan the module against **mocked providers**, so they need no Docker and no cluster:

```hcl
# These tests plan the module against mocked providers, so they need no Docker and no cluster.
mock_provider "docker" {}
mock_provider "kubernetes" {}
mock_provider "random" {}

variables {
  environment = "uat"
  site_title  = "Shop (UAT)"
  site_color  = "#7c3aed"
  instances   = 2
  node_port   = 30280
  host_port   = 8280
}

run "names_follow_the_environment" {
  command = plan

  assert {
    condition     = kubernetes_namespace_v1.env.metadata[0].name == "uat"
    error_message = "The namespace should be named after the environment."
  }

  assert {
    condition     = docker_container.db.name == "uat-db" && docker_volume.sqldata.name == "uat-sqldata"
    error_message = "The database container and volume should start with the environment name."
  }
}

run "pods_match_instances" {
  command = plan

  assert {
    condition     = tonumber(kubernetes_deployment_v1.site.spec[0].replicas) == 2
    error_message = "The Deployment should run as many pods as the instances input."
  }
}

run "service_uses_the_node_port" {
  command = plan

  assert {
    condition     = kubernetes_service_v1.site.spec[0].port[0].node_port == 30280
    error_message = "The Service should listen on the node port that the environment passes."
  }
}

run "rejects_a_bad_environment_name" {
  command = plan

  variables {
    environment = "Prod Env"
  }

  expect_failures = [var.environment]
}

run "rejects_too_many_pods" {
  command = plan

  variables {
    instances = 11
  }

  expect_failures = [var.instances]
}
```

Three of the runs check what the module builds: that names follow the environment, that the Deployment has as many pods as the `instances` input, and that the Service uses the node port. The last two check that bad inputs are refused, with `expect_failures`. I ran them:

```PROMPT
terraform test
```

```
tests/shop.tftest.hcl... in progress
  run "names_follow_the_environment"... pass
  run "pods_match_instances"... pass
  run "service_uses_the_node_port"... pass
  run "rejects_a_bad_environment_name"... pass
  run "rejects_too_many_pods"... pass
tests/shop.tftest.hcl... tearing down
tests/shop.tftest.hcl... pass

Success! 5 passed, 0 failed.
```

A test only helps if it fails when something is wrong. So I planted a bug in a scratch copy of the module: I hard-coded the namespace name as `"prod"` instead of using the environment. The test run failed:

```
  run "names_follow_the_environment"... fail

Error: Test assertion failed

  on tests/shop.tftest.hcl line 19, in run "names_follow_the_environment":
  19:     condition     = kubernetes_namespace_v1.env.metadata[0].name == "uat"
    │ Diff:
    │ - "prod"
    │ + "uat"

The namespace should be named after the environment.

Failure! 4 passed, 1 failed.
```

The exit code was 1, which is what stops a pipeline. The failure names the test, the line, the actual value and the expected one, and the message I wrote for it.

:::no-dumb-questions
**Q: Do these tests create real resources?**
A: Not these. With `command = plan` and mocked providers, nothing is created, and the whole run takes moments. A test can also apply for real and then destroy what it made. I did not use that here.

**Q: What can a mocked test not tell me?**
A: Whether the real Docker or Kubernetes accepts the result. It checks what my module asks for, not what the provider does with it.
:::

I tagged the module `v1.3.0` with the validation, the tests and one small visible change, a card showing the opening hours. Next, the release.

## A pipeline, with a gate before prod

Part 5 described where a pipeline fits. A pipeline runs the same stages every time, and it stops at the first stage that fails. I wrote the stages as one script, so that they run the same on my laptop and on a CI runner. It has two modes: `check`, which runs on every change, and `release`, which runs after the change is merged:

```bash
#!/usr/bin/env bash
# The stages of the pipeline, in one script so that they run the same on a laptop and on a CI runner.
#
#   ci/pipeline.sh check   environments/dev      format, validate, test, plan (saves the plan)
#   ci/pipeline.sh release environments/prod     approval gate, apply the saved plan, smoke test
#
# Needs: PG_CONN_STR for the directory (a CI secret), and APPROVED=yes to release to prod.
set -euo pipefail

mode="$1"
dir="$2"
name="$(basename "$dir")"
root="$(cd "$(dirname "$0")/.." && pwd)"

stage() { printf '\n== stage: %s\n' "$1"; }

case "$mode" in
  check)
    stage "format"
    terraform fmt -check -recursive "$root"

    stage "validate"
    (cd "$root/$dir" && terraform init -input=false -no-color > /dev/null && terraform validate -no-color)

    stage "test"
    (cd "$root/modules/shop" && terraform init -input=false -no-color > /dev/null && terraform test -no-color)

    stage "plan"
    (cd "$root/$dir" &&
      terraform plan -input=false -no-color -out=tfplan > /dev/null &&
      terraform show -no-color tfplan > plan.txt &&
      grep -E '^(Plan:|No changes)' plan.txt)
    echo "plan saved as $dir/tfplan and $dir/plan.txt"
    ;;

  release)
    stage "approval"
    if [ "$name" = "prod" ] && [ "${APPROVED:-}" != "yes" ]; then
      echo "prod needs an approval. Stopping here. Nothing has been applied."
      exit 2
    fi
    echo "approved"

    stage "apply"
    (cd "$root/$dir" && terraform apply -input=false -no-color tfplan | grep -E '^(Apply complete|Error)')

    stage "smoke test"
    url="$(cd "$root/$dir" && terraform output -raw url)"
    curl -fsS "$url" | grep -o "Environment: <b>[^<]*</b> &nbsp; Site version: <b>[^<]*" | sed 's/<[^>]*>//g; s/&nbsp;//g'
    ;;

  *)
    echo "usage: ci/pipeline.sh check|release <directory>" >&2
    exit 64
    ;;
esac
```

The script is the pipeline. The stages do what they say:

| Stage | What it catches |
|---|---|
| `format` | Untidy files, with a clear list of which ones |
| `validate` | Typos and mistakes in the configuration |
| `test` | A broken module |
| `plan` | The change itself, saved as a file the reviewer reads |
| `approval` | Prod only: a person has to say yes |
| `apply` | Applies the saved plan from the plan stage, not a new one |
| `smoke test` | The site answers with the version I expected |

I ran it on Part 6's setup, with the state in PostgreSQL. The connection string for each directory, `PG_CONN_STR`, is what a CI system would keep as a secret.

![](assets/images/terraformdocker7/pipeline.svg)
*A badly formatted change stops at the first stage. Dev and UAT pass every stage. Prod stops at the approval gate until a person approves*

**A bad change stops early.** I made a deliberate formatting mistake in prod's file and ran `check`. It stopped at the first stage and listed the file:

```
== stage: format
environments/prod/main.tf
pipeline exit code: 3
```

Validate, test and plan never ran.

**Dev and UAT release.** I moved dev's pin to `v1.3.0` and ran `check` and then `release`. Every stage passed, and UAT did the same:

```
== stage: test
Success! 5 passed, 0 failed.

== stage: plan
Plan: 2 to add, 1 to change, 2 to destroy.
plan saved as environments/dev/tfplan and environments/dev/plan.txt

== stage: approval
approved

== stage: apply
Apply complete! Resources: 2 added, 1 changed, 2 destroyed.

== stage: smoke test
Environment: dev  Site version: 1.3.0
```

**Prod stops at the gate.** I moved prod's pin and ran `check`, which passed and saved a plan. The reviewer reads `plan.txt`: the image replaced, the Deployment updated in place, the image-loading step replaced. Then I ran `release` without approval:

```
== stage: approval
prod needs an approval. Stopping here. Nothing has been applied.
exit code: 2
```

Prod still served version 1.2.0. Then I ran it again with `APPROVED=yes`, which stands in for a reviewer's click:

```
== stage: approval
approved

== stage: apply
Apply complete! Resources: 2 added, 1 changed, 2 destroyed.

== stage: smoke test
Environment: prod  Site version: 1.3.0
```

**The same stages as a GitHub Actions workflow.** Real teams keep these in their CI system. This is the same pipeline written for GitHub Actions. I did **not** run it on GitHub. My Docker and my cluster are on this laptop, so the jobs need a self-hosted runner, and I did not set one up. I checked only that the file is valid YAML:

```yaml
# The same stages as ci/pipeline.sh, written for GitHub Actions.
# I ran the script on my laptop. I did not run this workflow on GitHub.
name: terraform

on:
  pull_request:
    paths: ["modules/**", "environments/**", "platform/**"]
  push:
    branches: [main]
    paths: ["modules/**", "environments/**"]

jobs:
  check:
    runs-on: self-hosted # needs Docker and the cluster, so a hosted runner would not do
    strategy:
      matrix:
        include:
          - { directory: environments/dev, secret: PG_CONN_STR_DEV }
          - { directory: environments/uat, secret: PG_CONN_STR_UAT }
          - { directory: environments/prod, secret: PG_CONN_STR_PROD }
    env:
      PG_CONN_STR: ${{ secrets[matrix.secret] }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.17.2
      - run: ci/pipeline.sh check ${{ matrix.directory }}
      - uses: actions/upload-artifact@v4
        with:
          name: plan-${{ matrix.secret }}
          path: |
            ${{ matrix.directory }}/tfplan
            ${{ matrix.directory }}/plan.txt

  release:
    if: github.event_name == 'push'
    needs: check
    runs-on: self-hosted
    strategy:
      max-parallel: 1 # dev, then uat, then prod
      matrix:
        include:
          - { directory: environments/dev, secret: PG_CONN_STR_DEV, gate: preproduction }
          - { directory: environments/uat, secret: PG_CONN_STR_UAT, gate: preproduction }
          - { directory: environments/prod, secret: PG_CONN_STR_PROD, gate: production }
    environment: ${{ matrix.gate }} # the "production" environment has required reviewers
    env:
      PG_CONN_STR: ${{ secrets[matrix.secret] }}
      APPROVED: "yes" # reached only after the environment's reviewers approve
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.17.2
      - uses: actions/download-artifact@v4
        with:
          name: plan-${{ matrix.secret }}
          path: ${{ matrix.directory }}
      - run: ci/pipeline.sh release ${{ matrix.directory }}
```

In GitHub, an environment can be set to require reviewers, and the idea is that the `production` job then pauses until someone approves, as `APPROVED` does in my script. I have not seen that behaviour work, so treat the workflow as a starting point.

## A data source: read another directory's state

A **data source** reads something that already exists and does not create it. The most useful one here is `terraform_remote_state`, which reads another directory's outputs.

In Part 6 the environments reached the cluster through a kubeconfig file, found by a path to the platform directory. A teammate had to be given that file separately. Instead, the platform can publish what the environments need as outputs:

```hcl
# What the environments need to reach the cluster. They read these from this directory's state.
output "endpoint" {
  value = kind_cluster.shop.endpoint
}

output "cluster_ca_certificate" {
  value     = kind_cluster.shop.cluster_ca_certificate
  sensitive = true
}

output "client_certificate" {
  value     = kind_cluster.shop.client_certificate
  sensitive = true
}

output "client_key" {
  value     = kind_cluster.shop.client_key
  sensitive = true
}
```

And dev can read them from the platform's remote state:

```hcl
variable "platform_state_conn" {
  type        = string
  sensitive   = true
  description = "A connection string that may read the platform directory's state."
}

# The cluster belongs to the platform directory. Read its details from that directory's state.
data "terraform_remote_state" "platform" {
  backend = "pg"

  config = {
    conn_str             = var.platform_state_conn
    schema_name          = "platform"
    skip_schema_creation = true
    skip_table_creation  = true
    skip_index_creation  = true
  }
}

provider "kubernetes" {
  host                   = data.terraform_remote_state.platform.outputs.endpoint
  cluster_ca_certificate = data.terraform_remote_state.platform.outputs.cluster_ca_certificate
  client_certificate     = data.terraform_remote_state.platform.outputs.client_certificate
  client_key             = data.terraform_remote_state.platform.outputs.client_key
}
```

**First without permission.** In Part 6 each directory's role can see only its own schema, so dev's role could not read the platform's state. The plan said so:

```
Error: Error loading state error
error loading the remote state: pq: permission denied for schema platform
```

**Then a read-only grant.** I gave the three environment roles read access to the platform's state, and nothing more:

```hcl
resource "terraform_data" "platform_read" {
  triggers_replace = [docker_container.pg.id]
  depends_on       = [terraform_data.role]

  provisioner "local-exec" {
    command = "docker exec -e PGPASSWORD=\"$ADMIN_PASSWORD\" tfstate-db psql -U admin -d terraform_state -v ON_ERROR_STOP=1 -c \"GRANT USAGE ON SCHEMA platform TO dev, uat, prod; GRANT SELECT ON platform.states TO dev, uat, prod;\""

    environment = {
      ADMIN_PASSWORD = random_password.admin.result
    }
  }
}
```

The plan in dev then said `No changes`, and it now reaches the cluster through the platform's state. I checked what the dev role can do:

```
read platform state:   1 row visible
write platform state:  ERROR:  permission denied for table states
read prod state:       ERROR:  permission denied for schema prod
```

It can read the platform's state, and it cannot change it or look at another environment's.

**A teammate without the kubeconfig.** I committed this and made a fresh clone, as in Part 6. This time there was no kubeconfig file in it at all. In the clone's dev directory:

```
Successfully configured the backend "pg"! Terraform will automatically
use this backend unless the backend configuration changes.

No changes. Your infrastructure matches the configuration.
```

The file is no longer needed, and neither is a path between directories. Two things to know. The platform's outputs now contain the cluster's client certificate and key, so anyone who can read that state has cluster access, and the read grant above is a real decision. And the endpoint is `127.0.0.1`, so this works on my machine, not a different one. Other data sources exist, such as ones that look up a Docker network or a cloud resource by name. I only used this one.

## `terraform import`: adopt what already exists

Sometimes the real world contains something that Terraform's state does not know about. `terraform import` adds it to the state, so Terraform manages it from then on. I used the config-driven form, an `import` block, which shows up in the plan like any other change.

**A clean case: the database volume.** The volume holds the data, so it is the last thing I would want Terraform to recreate. I told Terraform to forget it, which leaves the volume itself untouched:

```
$ terraform state rm module.shop.docker_volume.sqldata
Removed module.shop.docker_volume.sqldata
```

The plan wanted to create it again: `Plan: 1 to add, 0 to change, 0 to destroy`. Then I added an import block:

```hcl
import {
  to = module.shop.docker_volume.sqldata
  id = "dev-sqldata"
}
```

```
# module.shop.docker_volume.sqldata will be imported

Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.

Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.
```

A plan afterwards said `No changes`. That is import working as it should: the resource is adopted, and nothing is created or destroyed.

**A case where it does not help: the orphaned container.** In Part 6 my killed apply left a database container that Terraform did not know about, and I deleted it. This time I tried to adopt it. I removed the stale entry from the state, wrote an import block with the container's ID, and planned:

```
# module.shop.docker_container.db must be replaced
# (imported from "5b993316c9e8...")
# Warning: this will destroy the imported resource
    + env = (sensitive value) # forces replacement
    + networks_advanced { # forces replacement
    + volumes { # forces replacement

Plan: 1 to import, 2 to add, 0 to change, 2 to destroy.
```

The provider could not fill in the container's environment, network and volumes from the one that already existed, so it saw a difference in each and wanted to replace the very container I was adopting. That defeats the purpose. I did not apply it. I removed the import block, deleted the orphan, and applied normally: `No changes` afterwards, and the site answered on 1.3.0.

The lesson is about the resource type. Import is clean when a resource's settings can be read back and match the configuration, as with the volume. For a container with many settings it may not be. Run the plan before you apply an import, and read it.

## Where each one fits

| What | Where I would use it |
|---|---|
| `for_each` | Copies with their own identity, which might be added or removed one at a time |
| `terraform test` | A shared module, before each version is tagged |
| A pipeline | Every change, with a gate before prod |
| A data source | Reading what another directory or system owns, without copying it |
| `terraform import` | Adopting something that exists and whose settings round-trip |

:::bullet-points
- `count` finds copies by position, so removing one from the middle disturbs the rest. `for_each` finds them by name.
- `terraform test` with mocked providers checks a module in moments, with no Docker or cluster. Make sure a test can fail, by breaking something on purpose.
- A pipeline is the same stages in the same order every time. Applying the saved plan means what was reviewed is what runs.
- A data source reads. With `terraform_remote_state` it replaces a file path between directories, and read access to a state is a permission to grant carefully.
- `terraform import` adopts what exists, but read the plan: some resources come out as a replacement.
:::

## Where this falls short

- **No workflow ran on GitHub.** I ran the pipeline as a script on my laptop. The GitHub Actions file is valid YAML and nothing more. I did not test its expressions, its secrets or the approval behaviour.
- **The approval is simulated.** `APPROVED=yes` is a variable I set, not a person's review.
- **The tests are mocked.** They check what the module asks for, not what Docker or Kubernetes does. A real apply test would cover more and cost more.
- **The data source depends on a read grant and on one machine.** It exposes cluster credentials in the platform's outputs, and the endpoint works only on this laptop.
- **Import for a container did not work.** I tried two resources from the Docker provider, a volume and a container, and they behaved differently. Other providers and other resources may behave differently again.
- **The `import` block, not the older command.** I did not run the `terraform import` command itself.
- **Cloud backends are still untested.** Everything here used PostgreSQL for state, as in Part 6.

*Everything in this post ran on Docker Desktop on my own machine, with Terraform 1.17.2, the `kreuzwerker/docker` provider 3.9.0, the `hashicorp/random` provider 3.9.1, the `hashicorp/kubernetes` provider 3.6.0, the `tehcyx/kind` provider 0.13.0, the official `postgres:17-alpine` image, a kind node running Kubernetes 1.37.0, and Microsoft's public .NET 10 and `mssql/server:2022-latest` images.*
