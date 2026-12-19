---
title: "Terraform on Your Laptop"
part: 1
description: "I wrote one small Terraform file that pulls the public nginx image and runs it in Docker Desktop, then used plan, apply, a port change, a deleted container and destroy to see how Terraform works."
date: "2026-11-29"
categories: ["DevOps"]
tags: "terraform, docker, infrastructure-as-code, nginx, docker-desktop"
slug: "terraformdocker"
image: "/assets/images/terraformdocker/poster.svg"
hidden: false
---

# Learn Terraform on Your Own Laptop: One File, Docker Desktop and a Public Image

Terraform is usually shown with a cloud account, a credit card and a long list of permissions. I wanted to see how it works with none of that. Docker Desktop is already on my Mac, and Docker has a Terraform provider, so I used my own machine as the "cloud".

In this post I write one Terraform file. It pulls the public `nginx` image from Docker Hub, starts a container, and serves a web page. Then I change it, break it, and tear it down, to see what Terraform does each time.

I ran everything below on a Mac with Docker Desktop and Terraform 1.17.2. You can [download main.tf](/assets/images/terraformdocker/main.tf) and follow along.

## What you need

- **Docker Desktop**, running. On my Mac, Terraform's Docker provider found it with no configuration.
- **The Terraform command-line tool.** I used the macOS Arm build of version 1.17.2 from HashiCorp's download site. HashiCorp's [install page](https://developer.hashicorp.com/terraform/install) lists the other ways to get it. Check it works with `terraform version`.
- **An empty folder**, with the `main.tf` below saved in it. Every command in this post runs in that folder.

## What Terraform does in one sentence

I write down the things I want, and Terraform makes the real world match. If the real world already matches, it does nothing. If it does not, Terraform works out what to create, change or remove.

![](assets/images/terraformdocker/how-terraform-works.svg)
*The flow in this post: I write the file, Terraform shows a plan, and apply makes it so*

:::brain-power
Docker already has `docker run`. What does a file that describes the container give me that a command does not?
:::

## The file

This is all of `main.tf`:

```hcl
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

variable "external_port" {
  type    = number
  default = 8080
}

resource "docker_image" "nginx" {
  name         = "nginx:alpine"
  keep_locally = true
}

resource "docker_container" "web" {
  name  = "terraform-demo-web"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.external_port
  }

  upload {
    file    = "/usr/share/nginx/html/index.html"
    content = "<h1>Hello from Terraform</h1>\n"
  }
}

output "url" {
  value = "http://localhost:${var.external_port}"
}
```

There are only five kinds of block:

| Block | What it does |
|---|---|
| `terraform` | Says which provider I need. A provider is the plug-in that knows how to talk to one system, here Docker. |
| `provider` | Configures that plug-in. Empty means "use the Docker Desktop on this machine". |
| `variable` | A setting I can change without editing the rest of the file. |
| `resource` | A thing I want to exist: an image, and a container. |
| `output` | A value Terraform prints when it finishes. |

:::no-dumb-questions
**Q: What language is this?**
A: HCL, the HashiCorp Configuration Language. Terraform files end in `.tf` and are written in it, and the lock file `.terraform.lock.hcl` is HCL too.

**Q: Is HCL a programming language?**
A: Not in the usual sense. A program lists steps to carry out. HCL describes things I want to exist: blocks such as `resource`, each with named settings. Terraform works out the steps. That is why `plan` can show me what would happen before anything runs, and why running `apply` twice changes nothing the second time.
:::

The container refers to `docker_image.nginx.image_id`. That one line tells Terraform that the container depends on the image, so it creates the image first. I never write the order down.

## Step 1: `terraform init`

```PROMPT
terraform init
```

Terraform read my file, saw that I need the `kreuzwerker/docker` provider, and downloaded version 3.9.0 into a hidden `.terraform` folder. It also wrote `.terraform.lock.hcl`, which records exactly which provider version I used, so the next run gets the same one.

I only run `init` once per folder, or again when I add a provider.

### Two cheap checks

Before the first plan, two commands catch most typing mistakes without touching Docker:

```PROMPT
terraform fmt
terraform validate
```

`terraform fmt` rewrites my files into Terraform's standard layout and prints the names of any files it changed. My file was already tidy, so it printed nothing. When I made it untidy on purpose, it printed `main.tf` and fixed it. `terraform validate` checks that the file makes sense, and it said `Success! The configuration is valid.` To see it earn its place, I changed `image_id` to `imageid`, a typo, and ran it again:

```
Error: Unsupported attribute

  on main.tf line 24, in resource "docker_container" "web":
  24:   image = docker_image.nginx.imageid

This object has no argument, nested block, or exported attribute named
"imageid". Did you mean "image_id"?
```

Terraform named the line, the typo and the fix. I put the typo back. I do not repeat these two checks in the later posts, but they are worth running before any plan.

## Step 2: `terraform plan`

```PROMPT
terraform plan
```

Plan changes nothing. It compares my file with what exists, and lists what it would do. The ending was:

```
Plan: 2 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + url = "http://localhost:8080"
```

Every line starting with `+` is something that will be created. Values marked `(known after apply)`, such as the container ID, are things Docker decides, so Terraform cannot know them yet.

:::watch-it
Read the plan before you apply it. The symbols matter: `+` create, `~` change in place, `-` destroy, and `-/+` destroy then create again. The last one is the one that surprises people.
:::

## Step 3: `terraform apply`

```PROMPT
terraform apply -auto-approve
```

I used `-auto-approve` because this is a throwaway demo. Normally Terraform shows the plan and asks me to type `yes`. The result:

```
docker_image.nginx: Creating...
docker_image.nginx: Creation complete after 0s
docker_container.web: Creating...
docker_container.web: Creation complete after 1s

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

url = "http://localhost:8080"
```

The image came first and the container second, as the dependency required. I checked it two ways:

```
$ curl localhost:8080
<h1>Hello from Terraform</h1>

$ docker ps --filter name=terraform-demo
terraform-demo-web  0.0.0.0:8080->80/tcp
```

I also looked at Docker Desktop. The container Terraform created was listed there, published on port 8080 and using the `nginx:alpine` image:

![](assets/images/terraformdocker/docker-desktop-container-8080.webp)
*Docker Desktop showed the container Terraform started. Docker Desktop shortens the name, and the port shows it is the one on 8080*

Terraform also wrote a file called `terraform.tfstate`. That file is Terraform's memory. It lists the two resources it created and their IDs, and it is how Terraform knows next time what already exists.

```
$ terraform state list
docker_container.web
docker_image.nginx
```

:::no-dumb-questions
**Q: What if I run apply again?**
A: Nothing happens. I ran `terraform plan` straight afterwards and it said: "No changes. Your infrastructure matches the configuration."

**Q: Is the state file safe to delete?**
A: No. Without it Terraform forgets what it made, and the next apply tries to create the same container again. Teams keep state in a shared, locked place. On my laptop a local file is fine.
:::

:::watch-it
Keep `terraform.tfstate` out of git. It records every value Terraform handled, including generated passwords. A `.gitignore` for a Terraform folder looks like this:

```
.terraform/
*.tfstate
*.tfstate.backup
tfplan
```

Do commit your `.tf` files and `.terraform.lock.hcl`, which pins the provider version. [Part 6](/posts/terraformdocker6/) moves the state somewhere shared and protected.
:::

## Step 4: change one thing

I changed the port from 8080 to 8081 without touching the file, by passing a variable on the command line:

```PROMPT
terraform plan -var external_port=8081
```

The key lines were:

```
# docker_container.web must be replaced
~ ports {
    ~ external = 8080 -> 8081 # forces replacement
}

Plan: 1 to add, 0 to change, 1 to destroy.
```

Docker cannot change the published port of a running container, so Terraform cannot update it in place. It said `must be replaced`: destroy the old container and create a new one. The image was not touched. This is Terraform being honest about what a change really costs. Then I applied it:

```
docker_container.web: Destruction complete after 0s
docker_container.web: Creating...
docker_container.web: Creation complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
```

`curl localhost:8081` returned the page, and `docker ps` showed `0.0.0.0:8081->80/tcp`. Docker Desktop showed the same thing: a different container ID, now on port 8081.

![](assets/images/terraformdocker/docker-desktop-container-8081.webp)
*After the replacement, Docker Desktop showed a new container ID and port 8081*

## Step 5: break it by hand

Terraform compares my file with the real world every time. To see this, I deleted the container with Docker directly, behind Terraform's back:

```
$ docker rm -f terraform-demo-web
```

Then I ran plan again:

```
# docker_container.web will be created
Plan: 1 to add, 0 to change, 0 to destroy.
```

Terraform refreshed its picture from Docker, saw the container was gone, and planned to put it back. One apply later the page was back at `localhost:8081`. This is why people use Terraform instead of clicking: if someone changes or deletes something by hand, the next plan shows it.

:::fireside-chat Three witnesses disagree about the container
**My file:** I say there should be one container called `terraform-demo-web`, published on port 8081.

**State file:** I remember Terraform creating one.

**Docker:** I just looked. There is no container with that name. Someone removed it.

**State file:** Then my memory is out of date. I will believe Docker.

**My file:** So the real world no longer matches what I describe.

**Docker:** Correct. One container is missing.

**State file:** Which is why the plan says `1 to add, 0 to change, 0 to destroy`.
:::

## Step 6: `terraform destroy`

```PROMPT
terraform destroy -var external_port=8081
```

```
docker_container.web: Destruction complete after 0s
docker_image.nginx: Destruction complete after 0s

Destroy complete! Resources: 2 destroyed.
```

The container was gone. I had set `keep_locally = true` on the image, so Terraform removed its own record of the image but left `nginx:alpine` in my local Docker, which saves a download next time. I did not test it, but without that setting the provider removes the image on destroy as well.

## What I learned

:::bullet-points
- A Terraform file describes the result I want, not the steps. Terraform works out the steps.
- `init` fetches the provider, `plan` shows what would change, `apply` does it, `destroy` undoes it.
- Dependencies come from references. Because the container used the image's ID, the image was created first.
- The state file is Terraform's memory of what it made. Plan compares three things: my file, the state, and the real world.
- Some changes are in place and some are replacements. The plan says which, so read it.
- Deleting something by hand does not fool Terraform. The next plan finds it.
:::

## Where to go next

This was the smallest useful Terraform project: one file, one container. The rest of the series builds on it:

- [Part 2](/posts/terraformdocker2/) runs a C# web site, changes it, and scales it to three copies.
- [Part 3](/posts/terraformdocker3/) adds SQL Server with T-SQL stored procedures, and shows how to protect the data.
- [Part 4](/posts/terraformdocker4/) puts the site on Kubernetes and asks who fixes what, Terraform or Kubernetes.
- [Part 5](/posts/terraformdocker5/) runs dev, UAT and prod from one shared module, and moves a change through them.
- [Part 6](/posts/terraformdocker6/) moves the state into a shared, locked database.
- [Part 7](/posts/terraformdocker7/) collects the odds and ends: `for_each`, tests, a pipeline, data sources and import.

The same five blocks work for cloud resources. Only the provider changes: for Azure I would use the `azurerm` provider, and a resource group, a container app or a storage account would replace the Docker image and container. I did not run Terraform against a cloud in this series. Everything here ran on my laptop, so I could learn the workflow without a bill.

*Everything in this post ran against Docker Desktop on my own machine. The public image is `nginx:alpine` from Docker Hub, and the Terraform provider is `kreuzwerker/docker`.*
