---
title: "Terraform on Your Laptop"
part: 2
description: "I put a small C# web site into Terraform on Docker Desktop, then changed the title, changed the code and scaled to three copies, and watched Terraform apply only what changed each time."
date: "2026-11-29"
categories: ["DevOps"]
tags: "terraform, docker, csharp, aspnet-core, infrastructure-as-code"
slug: "terraformdocker2"
image: "/assets/images/terraformdocker2/poster.svg"
hidden: false
---

# Terraform and a C# Web Site: Change It Three Ways and Watch What Terraform Does

In [Part 1](/posts/terraformdocker/) I used Terraform to run a public `nginx` image. That showed the commands, but nginx never changed, so I did not see the real benefit of Terraform: what happens when I change things.

In this post I give Terraform something that changes. It is a small C# web site. I change its title and colour, then its code, then I scale it from one copy to three. After each change I look at the plan and at the web site in a browser.

Everything ran on Docker Desktop on my Mac with Terraform 1.17.2. The only images are public ones from Microsoft: `mcr.microsoft.com/dotnet/sdk:10.0` to build and `mcr.microsoft.com/dotnet/aspnet:10.0` to run. You can download the files: [main.tf](/assets/images/terraformdocker2/main.tf), [terraform.tfvars](/assets/images/terraformdocker2/terraform.tfvars), [site.csproj](/assets/images/terraformdocker2/site.csproj), [Program.cs](/assets/images/terraformdocker2/Program.cs) and [Dockerfile](/assets/images/terraformdocker2/Dockerfile). The first version of `Program.cs` is [Program-v1.cs](/assets/images/terraformdocker2/Program-v1.cs).

## The web site

The site is an ASP.NET Core minimal app. It reads a title and a colour from environment variables and shows its version and the name of the container that served the page. This is version 1.0:

```csharp
var app = WebApplication.CreateBuilder(args).Build();

var title = Environment.GetEnvironmentVariable("SITE_TITLE") ?? "Hello";
var color = Environment.GetEnvironmentVariable("SITE_COLOR") ?? "#2563eb";
var version = "1.0";

app.MapGet("/", () => Results.Content($$"""
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>{{title}}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #f4f6f8; }
    header { background: {{color}}; color: white; padding: 32px 40px; }
    main { padding: 24px 40px; }
    .card { background: white; border-radius: 8px; padding: 16px 20px; margin-bottom: 16px; }
  </style>
</head>
<body>
  <header><h1>{{title}}</h1></header>
  <main>
    <div class="card">Site version: <b>{{version}}</b></div>
    <div class="card">Served by container: <b>{{Environment.MachineName}}</b></div>
  </main>
</body>
</html>
""", "text/html"));

app.Run();
```

Inside a container, `Environment.MachineName` is the container ID. That lets me see which copy answered, which matters later when I run three.

The `Dockerfile` builds the site in one image and runs it in a smaller one:

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY site.csproj .
RUN dotnet restore
COPY Program.cs .
RUN dotnet publish -c Release -o /out --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "site.dll"]
```

I did not need the .NET SDK on my Mac, because the build runs inside Docker.

## The Terraform file

`main.tf` has the same five kinds of block as Part 1, with three new ideas:

```hcl
variable "site_title" {
  type    = string
  default = "Hello from Terraform"
}

variable "site_color" {
  type    = string
  default = "#2563eb"
}

variable "instances" {
  type    = number
  default = 1
}

resource "docker_image" "site" {
  name = "terraform-demo-site:latest"

  build {
    context = "${path.module}/app"
  }

  triggers = {
    source_hash = sha1(join("", [
      for f in sort(fileset("${path.module}/app", "*")) :
      filesha1("${path.module}/app/${f}")
    ]))
  }
}

resource "docker_container" "site" {
  count = var.instances
  name  = "terraform-demo-site-${count.index + 1}"
  image = docker_image.site.image_id

  env = [
    "SITE_TITLE=${var.site_title}",
    "SITE_COLOR=${var.site_color}",
  ]

  ports {
    internal = 8080
    external = 8080 + count.index
  }
}

output "urls" {
  value = [for c in docker_container.site : "http://localhost:${c.ports[0].external}"]
}
```

The three new ideas:

- **`build` and `triggers`.** Terraform builds the image from my `app` folder. The `triggers` line fingerprints every file in that folder. When a file changes, the fingerprint changes, and Terraform knows the image is out of date.
- **`count`.** `count = var.instances` makes that many containers from one block. Instance 1 uses port 8080, instance 2 uses 8081, and so on.
- **`env`.** The title and colour reach the C# program as environment variables, so I can change them without touching the code.

:::brain-power
The container uses `docker_image.site.image_id`. What do you think happens to the container when the image is rebuilt?
:::

(I find out in Step 3.) In the `app` folder I placed `Program.cs`, `site.csproj` and `Dockerfile`.

## Step 1: first apply

```PROMPT
terraform init
terraform plan
terraform apply -auto-approve
```

The plan said `Plan: 2 to add, 0 to change, 0 to destroy.` The first time I ran this, the image took 24 seconds because Docker had to download the .NET SDK. Later builds took a second or two. Then the container started:

```
docker_image.site: Creation complete after 24s
docker_container.site[0]: Creation complete after 0s

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

urls = [
  "http://localhost:8080",
]
```

I opened `http://localhost:8080`:

![](assets/images/terraformdocker2/step1-first-apply.webp)
*Version 1.0 of the site, built and started by one apply*

Docker Desktop listed the new container, started from the image Terraform had just built:

![](assets/images/terraformdocker2/docker-desktop-containers-1.webp)
*Docker Desktop showed one running container on port 8080. It shortens the name, so I tell the copies apart by their ports*

## Step 2: change the title and colour

I wanted a different title and colour. I did not edit any C#. I changed two variables:

```PROMPT
terraform plan -var "site_title=Spring Sale" -var "site_color=#16a34a"
```

```
# docker_container.site[0] must be replaced
~ env = [ # forces replacement
    - "SITE_COLOR=#2563eb",
    - "SITE_TITLE=Hello from Terraform",
    + "SITE_COLOR=#16a34a",
    + "SITE_TITLE=Spring Sale",
  ]

Plan: 1 to add, 0 to change, 1 to destroy.
```

I read the plan before applying. It told me three things. Only the container changes, so the image is left alone. The change to `env` forces a replacement, because a container's environment is fixed when it starts. And the exact old and new values were on the screen.

```
docker_container.site[0]: Destroying...
docker_container.site[0]: Creation complete after 0s
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
```

![](assets/images/terraformdocker2/step2-title-colour.webp)
*The title and colour changed, and the version is still 1.0 because the code did not change*

Then I saved the two values in a file called `terraform.tfvars`, so I would not have to type them again. Terraform reads that file automatically. A plan afterwards said: "No changes. Your infrastructure matches the configuration."

:::fireside-chat Terraform and Docker argue about changing a running container
**Terraform:** The title and colour changed. Can you update the environment of the running container?

**Docker:** No. A container's environment is set when it starts. I cannot change it afterwards.

**Terraform:** Then I will destroy the container and create a new one with the new values.

**Docker:** What about the image?

**Terraform:** Nothing about it changed, so I will leave it alone.

**Docker:** That is why the plan says `forces replacement`.

**Terraform:** I would rather tell you than pretend the change is free.
:::

## Step 3: change the C# code

Now I changed the program itself. In `Program.cs` I set `version` to `"2.0"` and added one more card:

```csharp
<div class="card">New in 2.0: free delivery on orders over $50</div>
```

I did not run `docker build`. I ran `terraform plan`:

```
# docker_image.site must be replaced
~ triggers = { # forces replacement
    ~ "source_hash" = "5d7eb35d2263c4f470abda967da8e59b29c27e59" -> "7541efac318c849b98a534d1de4f27919396421c"
  }

# docker_container.site[0] must be replaced
~ image = "sha256:71e774805a83..." -> (known after apply) # forces replacement

Plan: 2 to add, 0 to change, 2 to destroy.
```

This answers the question from earlier. The fingerprint of my files changed, so Terraform rebuilt the image. Then, because the container uses the image ID, it replaced the container too. I never told it to do that. The dependency did the work.

```
docker_container.site[0]: Destruction complete after 0s
docker_image.site: Destruction complete after 0s
docker_image.site: Creation complete after 2s
docker_container.site[0]: Creation complete after 0s
Apply complete! Resources: 2 added, 0 changed, 2 destroyed.
```

The rebuild took a second or two, because Docker reused the layers it already had.

![](assets/images/terraformdocker2/change-flows.svg)
*One edit to the code flows down the chain: the fingerprint changes, the image is rebuilt, and the container is replaced*

![](assets/images/terraformdocker2/step3-code-change.webp)
*Version 2.0 with the new card, and a new container ID. The title and colour from Step 2 stayed*

## Step 4: scale to three copies

I added one line to `terraform.tfvars`:

```
instances = 3
```

```PROMPT
terraform plan
```

```
# docker_container.site[1] will be created
# docker_container.site[2] will be created

Plan: 2 to add, 0 to change, 0 to destroy.

  ~ urls = [
        "http://localhost:8080",
      + "http://localhost:8081",
      + "http://localhost:8082",
    ]
```

Look at the end of the first line: `0 to change, 0 to destroy`. The container already running was not touched. Terraform added only the two that were missing. Here are the three, side by side:

![](assets/images/terraformdocker2/step4-three-instances.webp)
*Three copies of the same site. Each has a different container ID, so I can tell they are separate*

Docker Desktop listed the same three containers, all from the same image, on ports 8080, 8081 and 8082:

![](assets/images/terraformdocker2/docker-desktop-containers-3.webp)
*Docker Desktop showed three running containers made from one image, with the same container IDs as the three web pages above. It shortens the names, so I tell them apart by the ports*

:::no-dumb-questions
**Q: I could have run `docker run` twice. What is better here?**
A: With `docker run` I have to remember the options, the ports and the environment for each copy. With Terraform they are written once. To go from three copies to five I change one number and read the plan.
:::

I used `count` for the copies here. [Part 7](/posts/terraformdocker7/) shows what `count` does when I remove a copy from the middle, and how `for_each` avoids it.

## Step 5: someone deletes a copy by hand

I removed the second container with Docker, as if a colleague had cleaned up:

```
$ docker rm -f terraform-demo-site-2
```

```PROMPT
terraform plan
```

```
# docker_container.site[1] will be created
Plan: 1 to add, 0 to change, 0 to destroy.
```

Docker Desktop showed the gap straight away. The container on port 8081 had gone:

![](assets/images/terraformdocker2/docker-desktop-containers-drift.webp)
*After I removed copy 2 by hand, Docker Desktop listed only two containers, on ports 8080 and 8082*

Terraform noticed that copy 2 was gone and planned to put back exactly that one. After the apply, `http://localhost:8081` answered again, from a new container:

![](assets/images/terraformdocker2/docker-desktop-containers-restored.webp)
*The apply put copy 2 back, with a new container ID. The other two were not touched*

## Step 6: clean up

```PROMPT
terraform destroy
```

```
docker_container.site[1]: Destruction complete after 0s
docker_container.site[2]: Destruction complete after 0s
docker_container.site[0]: Destruction complete after 0s
docker_image.site: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.
```

Docker Desktop showed an empty Containers list:

![](assets/images/terraformdocker2/docker-desktop-containers-destroyed.webp)
*After destroy, Docker Desktop had no containers left*

Destroy removed the three containers and the image Terraform had built. When I checked Docker, no containers and no `terraform-demo-site` image were left. I did not use `keep_locally` here, so the built image was removed.

## What Terraform gave me

| What I wanted | What Terraform did |
|---|---|
| Change the title and colour | Showed the old and new values, and replaced only the container |
| Change the C# code | Noticed the source had changed, rebuilt the image and replaced the container |
| Run three copies | Added the two missing copies and left the running one alone |
| Recover from a manual delete | Found the missing copy and recreated only that one |
| Remove everything | Destroyed exactly what it had created |

The file is also the documentation. Anyone can read `main.tf` and see what is running, where, and with which settings.

:::bullet-points
- Every change started with a plan, so I saw exactly what would happen before it happened.
- The plan was the smallest change needed. A new title replaced a container. A new code version rebuilt the image. A new copy added one container.
- Dependencies did the ordering. The container followed the image because it referred to its ID.
- `count` turned one block into many, and changing the number was the whole scale-up.
- Drift is caught on the next plan, whoever caused it.
:::

## Where this falls short

I want to be honest about the limits of this demo:

- **Replacement means a gap.** Terraform destroys the old container and then creates the new one, so for a moment the site is down. A real service would use rolling updates behind a load balancer. [Part 4](/posts/terraformdocker4/) shows rolling updates, using Kubernetes.
- **Building images is not usually Terraform's job.** On a team, a build pipeline builds the image, pushes it to a registry, and Terraform deploys a specific version. I used the `build` block here because it makes the demo small enough to read.
- **The state file is local.** It lives in my folder. A team would keep it in a shared, locked place, and [Part 6](/posts/terraformdocker6/) moves it into one.
- **These are copies, not a real cluster.** Three containers on one laptop show the idea. They do not give me real availability.

The workflow does not change when the target does. The same plan, apply and destroy would work for an Azure container app or a set of virtual machines. Only the provider and the resource types change.

*Everything in this post ran on Docker Desktop on my own machine, using Terraform 1.17.2, the `kreuzwerker/docker` provider 3.9.0 and the public .NET 10 images from Microsoft's container registry.*
